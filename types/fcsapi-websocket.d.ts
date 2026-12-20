declare module 'fcsapi-websocket' {
 export default class FCSClient {
  constructor(key:string,url?:string);
  focusTimeout:number;reconnectlimit:number;reconnectDelay:number;
  onconnected:(()=>void)|null;onmessage:((data:unknown)=>void)|null;onerror:((error:unknown)=>void)|null;
  connect():Promise<unknown>;join(symbol:string,timeframe:string):void;
 }
}
