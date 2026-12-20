/** Server-side CoinMarketCap client. Never expose this module or its key to the browser. */
type Envelope<T>={status?:{error_code?:number|string};data?:T};
type CoinMapItem={id:number;name:string;symbol:string;slug:string};
type SimplePrice={id:number;name?:string;symbol?:string;quotes?:Array<{price?:number;symbol?:string}>};
type Options={fetcher?:typeof fetch;wait?:(ms:number)=>Promise<void>;now?:()=>number;ttlMs?:number};

export function createCmcClient(apiKey:string,options:Options={}){
 if(!apiKey.trim())throw new Error('CMC_PRO_API_KEY is not set.');
 const fetcher=options.fetcher??fetch;
 const wait=options.wait??(ms=>new Promise<void>(resolve=>setTimeout(resolve,ms)));
 const now=options.now??Date.now;
 const ttl=options.ttlMs??60_000;
 const cache=new Map<string,{expires:number;value:unknown}>();
 const inFlight=new Map<string,Promise<unknown>>();
 async function request<T>(path:string,params:Record<string,string>):Promise<T>{
  const url=new URL(path,'https://pro-api.coinmarketcap.com');
  for(const [key,value] of Object.entries(params).sort(([a],[b])=>a.localeCompare(b)))url.searchParams.set(key,value);
  const cacheKey=url.pathname+url.search;const cached=cache.get(cacheKey);
  if(cached&&cached.expires>now())return cached.value as T;
  const existing=inFlight.get(cacheKey);if(existing)return existing as Promise<T>;
  const work=(async()=>{
   for(let attempt=0;attempt<2;attempt++){
    const response=await fetcher(url,{headers:{Accept:'application/json','X-CMC_PRO_API_KEY':apiKey},cache:'no-store',signal:AbortSignal.timeout(15_000)});
    let payload:Envelope<T>|undefined;
    try{payload=await response.json() as Envelope<T>}catch{/* Some HTTP errors do not contain JSON. */}
    const errorCode=payload?.status?.error_code;
    // Inspect the CMC status on every response, including HTTP failures.
    const validCode=errorCode!==undefined&&errorCode!==null&&/^\d+$/.test(String(errorCode));
    // CMC may return HTTP 429 with or without an envelope. Retry once after 60 seconds.
    if(response.status===429&&attempt===0){await wait(60_000);continue}
    if(!response.ok)throw new Error(`CoinMarketCap request failed (HTTP ${response.status}${validCode?`, API error ${errorCode}`:''}).`);
    if(!validCode)throw new Error('CoinMarketCap returned a response without a valid status.error_code.');
    if(Number(errorCode)!==0)throw new Error(`CoinMarketCap returned API error ${errorCode}.`);
    if(payload?.data===undefined)throw new Error('CoinMarketCap returned a response without data.');
    cache.set(cacheKey,{expires:now()+ttl,value:payload.data});return payload.data;
   }
   throw new Error('CoinMarketCap retry limit reached.');
  })();
  inFlight.set(cacheKey,work);
  try{return await work}finally{inFlight.delete(cacheKey)}
 }
 return {
  /** Map results include name, symbol and slug: inspect these before choosing an ID. */
  map:(limit=100,start=1)=>{if(!Number.isSafeInteger(limit)||limit<1||limit>5000||!Number.isSafeInteger(start)||start<1)throw new Error('Map limit must be 1–5000 and start must be positive.');return request<CoinMapItem[]>('/v1/cryptocurrency/map',{limit:String(limit),start:String(start)})},
  /** Uses the documented bundled ID parameter. */
  prices:(ids:number[])=>{if(!ids.length||ids.some(id=>!Number.isSafeInteger(id)||id<=0))throw new Error('Provide one or more positive numeric CoinMarketCap IDs.');const unique=[...new Set(ids)].sort((a,b)=>a-b);return request<SimplePrice[]>('/v2/simple/price',{id:unique.join(',')})}
 };
}
