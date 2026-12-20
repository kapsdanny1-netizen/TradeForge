import {test} from 'node:test';
import assert from 'node:assert/strict';
import {fetchAssetLogos} from '../lib/asset-logos';
import {initialAssets,formatPrice} from '../lib/market';
const success=(data:unknown)=>Response.json({status:{error_code:0},data});
test('assets start without fabricated prices',()=>{assert.ok(initialAssets.every(asset=>asset.price===null&&asset.status==='unavailable'));assert.equal(formatPrice(null,'EUR/USD'),'—')});
test('verifies CMC IDs, uses metadata logos, and rejects unrelated hosts',async()=>{
 const calls:string[]=[];const fetcher:typeof fetch=async input=>{const url=new URL(String(input));calls.push(url.pathname);if(url.pathname.endsWith('/map'))return success([{id:1,symbol:'BTC'},{id:1027,symbol:'ETH'},{id:999,symbol:'BTC'}]);assert.equal(url.searchParams.get('id'),'1,1027');return success({'1':{logo:'https://s2.coinmarketcap.com/static/img/coins/64x64/1.png'},'1027':{logo:'https://example.org/unsafe.png'}})};
 const result=await fetchAssetLogos({fetcher});assert.equal(result.logos['BTC/USDT'],'https://s2.coinmarketcap.com/static/img/coins/64x64/1.png');assert.equal(result.logos['ETH/USDT'],undefined);assert.equal(result.retryAfter,0);assert.equal(calls.length,2);
});
test('rate limits trigger a retry interval without inventing logos',async()=>{
 const result=await fetchAssetLogos({fetcher:async()=>new Response(null,{status:429})});assert.deepEqual(result.logos,{});assert.equal(result.retryAfter,60);
});
test('stock profile credentials use headers and logo is accepted only for matching ticker',async()=>{
 const fetcher:typeof fetch=async(input,init)=>{const u=new URL(String(input));if(u.hostname==='pro-api.coinmarketcap.com')return new Response(null,{status:503});assert.equal(new Headers(init?.headers).get('X-Finnhub-Token'),'test-key');assert.equal(u.search.includes('test-key'),false);const symbol=u.searchParams.get('symbol');return Response.json({ticker:symbol,logo:'https://static.finnhub.io/logo/test.png'})};
 const result=await fetchAssetLogos({fetcher,finnhubKey:'test-key'});assert.equal(result.logos.AAPL,'https://static.finnhub.io/logo/test.png');assert.equal(result.retryAfter,60);
});
