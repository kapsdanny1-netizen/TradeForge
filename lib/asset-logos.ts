type Fetcher=typeof fetch;
// IDs disambiguate similarly named tokens. Verify them against the CMC map response.
const assets:Record<string,{id:number;symbol:string}>={'BTC/USDT':{id:1,symbol:'BTC'},'ETH/USDT':{id:1027,symbol:'ETH'},'BNB/USDT':{id:1839,symbol:'BNB'},'SOL/USDT':{id:5426,symbol:'SOL'},'XRP/USDT':{id:52,symbol:'XRP'}};
const symbols=['AAPL','TSLA','NVDA','AMZN','MSFT'];
function isSafeLogo(value:unknown,provider:'cmc'|'finnhub'):value is string{
 if(typeof value!=='string')return false;try{const u=new URL(value);return u.protocol==='https:'&&(provider==='cmc'?u.hostname==='s2.coinmarketcap.com':u.hostname==='static.finnhub.io'||u.hostname==='static2.finnhub.io')}catch{return false}
}
export async function fetchAssetLogos(options:{fetcher?:Fetcher;finnhubKey?:string}={}){
 const request=options.fetcher??fetch;const logos:Record<string,string>={};let failed=false;
 const cmc=async(url:URL)=>{const res=await request(url,{headers:{Accept:'application/json'},signal:AbortSignal.timeout(7000),cache:'no-store'});if(!res.ok)throw Error('CMC unavailable');const body=await res.json();if(!body?.status||String(body.status.error_code)!=='0'||!body.data)throw Error('Invalid CMC response');return body.data};
 const crypto=(async()=>{
  const map=new URL('https://pro-api.coinmarketcap.com/public-api/v1/cryptocurrency/map');map.searchParams.set('symbol',Object.values(assets).map(x=>x.symbol).join(','));
  const entries=await cmc(map);if(!Array.isArray(entries))throw Error('Invalid CMC map');
  const verified=Object.entries(assets).filter(([,a])=>entries.some((x:{id:number;symbol:string})=>x.id===a.id&&x.symbol===a.symbol));
  if(!verified.length)throw Error('No verified assets');
  const endpoint=new URL('https://pro-api.coinmarketcap.com/public-api/v2/cryptocurrency/info');endpoint.searchParams.set('id',verified.map(([,a])=>a.id).join(','));endpoint.searchParams.set('aux','logo');
  const data=await cmc(endpoint);for(const [pair,a] of verified){const logo=data[String(a.id)]?.logo;if(isSafeLogo(logo,'cmc'))logos[pair]=logo}
 })().catch(()=>{failed=true});
 const stocks=options.finnhubKey?Promise.all(symbols.map(async symbol=>{
  try{const url=new URL('https://finnhub.io/api/v1/stock/profile2');url.searchParams.set('symbol',symbol);
   const res=await request(url,{headers:{Accept:'application/json','X-Finnhub-Token':options.finnhubKey!},signal:AbortSignal.timeout(7000),cache:'no-store'});if(!res.ok)throw Error('Finnhub unavailable');const profile=await res.json();if(profile.ticker===symbol&&isSafeLogo(profile.logo,'finnhub'))logos[symbol]=profile.logo;
  }catch{failed=true}
 })):Promise.resolve([]);
 await Promise.all([crypto,stocks]);return {logos,retryAfter:failed?60:0};
}
