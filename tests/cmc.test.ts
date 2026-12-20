import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createCmcClient} from '../lib/cmc';
const ok=(data:unknown,code:number|string=0)=>Response.json({status:{error_code:code},data});
test('bundles sorted IDs, sends a header, and caches/coalesces requests',async()=>{
 let calls=0;const fake:typeof fetch=async (input,init)=>{calls++;const url=new URL(String(input));assert.equal(url.pathname,'/v2/simple/price');assert.equal(url.searchParams.get('id'),'1,1027');assert.equal(new Headers(init?.headers).get('X-CMC_PRO_API_KEY'),'test-key');return ok([{id:1},{id:1027}],'0')};
 const client=createCmcClient('test-key',{fetcher:fake});
 const [a,b]=await Promise.all([client.prices([1027,1,1]),client.prices([1,1027])]);
 assert.deepEqual(a,b);await client.prices([1,1027]);assert.equal(calls,1);
});
test('retries 429 once after 60 seconds',async()=>{
 let calls=0;const delays:number[]=[];const client=createCmcClient('test-key',{wait:async ms=>{delays.push(ms)},fetcher:async()=>++calls===1?new Response('{}',{status:429}):ok([{id:1}])});
 assert.deepEqual(await client.prices([1]),[{id:1}]);assert.deepEqual(delays,[60000]);assert.equal(calls,2);
});
test('checks CMC status even on HTTP 200 and rejects invalid IDs',async()=>{
 const client=createCmcClient('test-key',{fetcher:async()=>ok([],1001)});
 await assert.rejects(client.prices([1]),/API error 1001/);
 assert.throws(()=>client.prices([0]),/positive numeric/);
});
test('map uses the documented endpoint and caches results',async()=>{
 let calls=0;const client=createCmcClient('test-key',{fetcher:async input=>{calls++;assert.equal(new URL(String(input)).pathname,'/v1/cryptocurrency/map');return ok([{id:1,name:'Bitcoin',symbol:'BTC',slug:'bitcoin'}])}});
 assert.equal((await client.map())[0].id,1);await client.map();assert.equal(calls,1);
});
