import WebSocket from 'ws';
import {fcsSymbols,parseFcsQuote,type FcsQuote} from './fcs-quote';

type RelaySocket = Pick<WebSocket,'on'|'send'|'terminate'|'readyState'>;
type SocketFactory = (url:string)=>RelaySocket;

/** One bounded upstream connection per SSE viewer. The key never leaves the server. */
export function startFcsRelay(key:string,onQuote:(quote:FcsQuote)=>void,createSocket:SocketFactory=url=>new WebSocket(url)){
 let socket:RelaySocket|undefined;
 let retry:ReturnType<typeof setTimeout>|undefined;
 let heartbeat:ReturnType<typeof setInterval>|undefined;
 let stopped=false;
 const connect=()=>{
  if(stopped)return;
  const url=new URL('wss://ws-v4.fcsapi.com/ws');url.searchParams.set('access_key',key);
  try{socket=createSocket(url.toString())}catch{retry=setTimeout(connect,5000);return}
  const current=socket;
  const send=(data:object)=>{if(!stopped&&current.readyState===WebSocket.OPEN){try{current.send(JSON.stringify(data))}catch{/* reconnect on close */}}};
  current.on('message',(raw)=>{
   let message:{type?:string};try{message=JSON.parse(raw.toString())}catch{return}
   if(!message||typeof message!=='object')return;
   if(message.type==='welcome'){
    for(const symbol of fcsSymbols)send({type:'join_symbol',symbol,timeframe:symbol.startsWith('NASDAQ:')?'1D':'60'});
    if(heartbeat)clearInterval(heartbeat);
    heartbeat=setInterval(()=>send({type:'ping',timestamp:Date.now()}),25000);
   }else if(message.type==='ping')send({type:'pong',timestamp:Date.now()});
   else{const quote=parseFcsQuote(message);if(quote&&!stopped)onQuote(quote)}
  });
  // Provider errors may include the credential-bearing URL; never log them.
  current.on('error',()=>{});
  current.on('close',()=>{if(heartbeat){clearInterval(heartbeat);heartbeat=undefined}if(!stopped)retry=setTimeout(connect,5000)});
 };
 connect();
 return ()=>{stopped=true;if(retry)clearTimeout(retry);if(heartbeat)clearInterval(heartbeat);socket?.terminate()};
}
