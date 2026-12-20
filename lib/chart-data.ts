export type ChartBar={time:number;open:number;high:number;low:number;close:number};
const crypto:Record<string,string>={'BTC/USDT':'BTCUSDT','ETH/USDT':'ETHUSDT','BNB/USDT':'BNBUSDT','SOL/USDT':'SOLUSDT','XRP/USDT':'XRPUSDT'};
const frames:Record<string,string>={'1m':'1m','5m':'5m','15m':'15m','1H':'1h','4H':'4h','1D':'1d'};
export function chartSupported(pair:string,timeframe:string){return !!frames[timeframe]&&!!crypto[pair]}
export async function getChartBars(pair:string,timeframe:string,config:{fetcher?:typeof fetch}={}){
 if(!chartSupported(pair,timeframe))throw new Error('Unsupported instrument or timeframe.');
 const url=new URL('https://api.binance.com/api/v3/klines');
 url.searchParams.set('symbol',crypto[pair]);url.searchParams.set('interval',frames[timeframe]);url.searchParams.set('limit','200');
 const response=await (config.fetcher??fetch)(url,{headers:{Accept:'application/json'},cache:'no-store',signal:AbortSignal.timeout(8000)});
 if(!response.ok)throw new Error(`Market data provider returned HTTP ${response.status}.`);
 const raw:unknown=await response.json();
 if(!Array.isArray(raw))throw new Error('Market data provider returned an invalid response.');
 const bars=raw.filter(Array.isArray).map((bar:unknown[])=>({time:Math.floor(Number(bar[0])/1000),open:Number(bar[1]),high:Number(bar[2]),low:Number(bar[3]),close:Number(bar[4])}))
 .filter((bar:ChartBar)=>Object.values(bar).every(Number.isFinite)&&bar.time>0&&bar.open>0&&bar.high>=Math.max(bar.open,bar.close,bar.low)&&bar.low>0&&bar.low<=Math.min(bar.open,bar.close))
 .sort((a:ChartBar,b:ChartBar)=>a.time-b.time);
 const unique=bars.filter((bar:ChartBar,i:number)=>i===0||bar.time!==bars[i-1].time);
 return {bars:unique,source:'Binance',currency:'USDT'};
}
