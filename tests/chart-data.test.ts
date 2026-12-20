import {test} from 'node:test';
import assert from 'node:assert/strict';
import {chartSupported,getChartBars} from '../lib/chart-data';
test('crypto charts use the actual USDT pair and filter malformed bars',async()=>{
 const fetcher:typeof fetch=async input=>{const u=new URL(String(input));assert.equal(u.origin,'https://api.binance.com');assert.equal(u.searchParams.get('symbol'),'BTCUSDT');assert.equal(u.searchParams.get('interval'),'5m');return Response.json([[1700000000000,'100','110','90','105'],[1700000000100,'x','1','2','3'],null])};
 const result=await getChartBars('BTC/USDT','5m',{fetcher});assert.equal(result.source,'Binance');assert.equal(result.currency,'USDT');assert.equal(result.bars.length,1);
});
test('unavailable instruments do not invoke a provider',async()=>{
 assert.equal(chartSupported('EUR/USD','1H'),false);assert.equal(chartSupported('AAPL','1H'),false);await assert.rejects(getChartBars('EUR/USD','1H'),/Unsupported/);await assert.rejects(getChartBars('AAPL','1H'),/Unsupported/);
});
