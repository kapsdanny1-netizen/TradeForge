import 'server-only';
import FCSClient from 'fcsapi-websocket';
import {fcsSymbols,parseFcsQuote,FcsQuote} from './fcs-quote';

type Quote = FcsQuote;
type Listener = (quote:Quote)=>void;
type State = {started:boolean;quotes:Map<string,Quote>;listeners:Set<Listener>};
const globalState=globalThis as typeof globalThis & {__tradeforgeFcs?:State};
const state=globalState.__tradeforgeFcs ??= {started:false,quotes:new Map(),listeners:new Set()};
function start(){
 if(state.started || !process.env.FCS_WEBSOCKET_KEY)return;
 state.started=true;
 const client=new FCSClient(process.env.FCS_WEBSOCKET_KEY,'wss://ws-v4.fcsapi.com/ws');
 client.focusTimeout=0;
 client.reconnectlimit=0; // The client library treats zero as unlimited retries.
 client.reconnectDelay=15000;
 client.onconnected=()=>{for(const symbol of fcsSymbols)client.join(symbol,symbol.startsWith('NASDAQ:')?'1D':'60')};
 client.onmessage=(data:unknown)=>{
  const quote=parseFcsQuote(data);if(!quote)return;
  state.quotes.set(quote.pair,quote);for(const listener of state.listeners)listener(quote);
 };
 // Never log provider errors: they can contain the connection URL and credential.
 client.onerror=()=>{};
 void client.connect().catch(()=>{state.started=false});
}
export function subscribeFcs(listener:Listener){
 state.listeners.add(listener);start();
 const now=Date.now();for(const quote of state.quotes.values())if(now-quote.updatedAt<180000)listener(quote);
 return ()=>state.listeners.delete(listener);
}
