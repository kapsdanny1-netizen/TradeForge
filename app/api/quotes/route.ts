import {NextResponse} from 'next/server';
export const dynamic = 'force-dynamic';
type Item={pair:string;price:number;change:number|null;status:'live'|'reference'|'stale';updatedAt:number};
let cache:{time:number;items:Item[]}|undefined;
async function json(url:string){const res=await fetch(url,{cache:'no-store',signal:AbortSignal.timeout(5000)});if(!res.ok)throw new Error(`Provider HTTP ${res.status}`);return res.json()}
export async function GET(){
 if(cache && Date.now()-cache.time<55000)return NextResponse.json({items:cache.items},{headers:{'Cache-Control':'no-store'}});
 const now=Date.now();
 const [forex,crypto,stocks]=await Promise.allSettled([
  (async()=>{const d=await json('https://api.frankfurter.dev/v1/latest?base=USD&symbols=EUR,GBP,JPY,CHF,AUD,CAD,NZD');if(!d.rates)throw Error('Invalid forex response');return Object.entries(d.rates).flatMap(([currency,value])=>{const v=Number(value);if(!Number.isFinite(v)||v<=0)return [];const inverted=['EUR','GBP','AUD','NZD'].includes(currency);return [{pair:inverted?`${currency}/USD`:`USD/${currency}`,price:inverted?1/v:v,change:null,status:'reference' as const,updatedAt:Date.parse(`${d.date}T00:00:00Z`)||now}]})})(),
  (async()=>{const symbols=['BTCUSDT','ETHUSDT','BNBUSDT','SOLUSDT','XRPUSDT'];const d=await json(`https://api.binance.com/api/v3/ticker/24hr?symbols=${encodeURIComponent(JSON.stringify(symbols))}`);if(!Array.isArray(d))throw Error('Invalid crypto response');return d.flatMap((x:{symbol:string;lastPrice:string;priceChangePercent:string})=>{const price=Number(x.lastPrice),change=Number(x.priceChangePercent);if(!symbols.includes(x.symbol)||!Number.isFinite(price)||price<=0)return [];return [{pair:x.symbol.replace('USDT','/USDT'),price,change:Number.isFinite(change)?change:null,status:'live' as const,updatedAt:now}]})})(),
  (async()=>{const key=process.env.FINNHUB_API_KEY;if(!key)return [];const symbols=['AAPL','TSLA','NVDA','AMZN','MSFT'];const result=await Promise.allSettled(symbols.map(async pair=>{const d=await json(`https://finnhub.io/api/v1/quote?symbol=${pair}&token=${encodeURIComponent(key)}`);if(!Number.isFinite(d.c)||d.c<=0||!Number.isFinite(d.t)||d.t<=0)throw Error('Invalid stock quote');return {pair,price:d.c,change:Number.isFinite(d.dp)?d.dp:null,status:(now-d.t*1000>180000?'stale':'live') as 'stale'|'live',updatedAt:d.t*1000}}));return result.flatMap(r=>r.status==='fulfilled'?[r.value]:[])})()
 ]);
 const items:Item[]=[];for(const r of [forex,crypto,stocks])if(r.status==='fulfilled')items.push(...r.value);cache={time:now,items};return NextResponse.json({items},{headers:{'Cache-Control':'no-store'}});
}
