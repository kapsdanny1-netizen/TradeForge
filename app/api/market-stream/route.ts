import {subscribeFcs} from '@/lib/fcs-server';
export const runtime='nodejs';
export const dynamic='force-dynamic';
export function GET(request:Request){
 const encoder=new TextEncoder();let cleanup=()=>{};
 const stream=new ReadableStream({
  start(controller){
   let closed=false;
   const send=(data:string)=>{if(!closed)try{controller.enqueue(encoder.encode(data))}catch{cleanup()}};
   send(': connected\n\n');
   const unsubscribe=subscribeFcs(quote=>send(`data: ${JSON.stringify(quote)}\n\n`));
   const heartbeat=setInterval(()=>send(': heartbeat\n\n'),20000);
   cleanup=()=>{if(closed)return;closed=true;clearInterval(heartbeat);unsubscribe();request.signal.removeEventListener('abort',cleanup);try{controller.close()}catch{}};
   request.signal.addEventListener('abort',cleanup,{once:true});
   if(request.signal.aborted)cleanup();
  },
  cancel(){cleanup()}
 });
 return new Response(stream,{headers:{'Content-Type':'text/event-stream','Cache-Control':'no-cache, no-transform','Connection':'keep-alive','X-Accel-Buffering':'no'}});
}
