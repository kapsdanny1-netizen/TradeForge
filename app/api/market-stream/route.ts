import {startFcsRelay} from '@/lib/fcs-relay';
export const runtime='nodejs';
export const dynamic='force-dynamic';
// Finish before the Vercel function limit; EventSource reconnects automatically.
export const maxDuration=60;
const SESSION_MS=45_000;
export function GET(request:Request){
 const encoder=new TextEncoder();let cleanup=()=>{};
 const stream=new ReadableStream({
  start(controller){
   let closed=false;
   const send=(data:string)=>{if(!closed)try{controller.enqueue(encoder.encode(data))}catch{cleanup()}};
   send('retry: 3000\n: connected\n\n');
   const key=process.env.FCS_WEBSOCKET_KEY;
   const stop=key&&key!=='fcs_socket_demo'?startFcsRelay(key,quote=>send(`data: ${JSON.stringify(quote)}\n\n`)):()=>{};
   const heartbeat=setInterval(()=>send(': heartbeat\n\n'),15000);
   const deadline=setTimeout(()=>cleanup(),SESSION_MS);
   cleanup=()=>{if(closed)return;closed=true;clearInterval(heartbeat);clearTimeout(deadline);stop();request.signal.removeEventListener('abort',cleanup);try{controller.close()}catch{}};
   request.signal.addEventListener('abort',cleanup,{once:true});
   if(request.signal.aborted)cleanup();
  },
  cancel(){cleanup()}
 });
 return new Response(stream,{headers:{'Content-Type':'text/event-stream','Cache-Control':'no-cache, no-transform','Connection':'keep-alive','X-Accel-Buffering':'no'}});
}
