import {test} from 'node:test';
import assert from 'node:assert/strict';
import {parseFcsQuote} from '../lib/fcs-quote';
const now=Date.UTC(2026,0,5,12);
test('normalizes subscribed forex, crypto and stock prices',()=>{
 for(const [symbol,pair] of [['FX:EURUSD','EUR/USD'],['BINANCE:BTCUSDT','BTC/USDT'],['NASDAQ:AAPL','AAPL']]){
  assert.deepEqual(parseFcsQuote({type:'price',symbol,prices:{c:'123.45',t:now/1000}},now),{pair,price:123.45,change:null,status:'live',source:'FCS',updatedAt:now});
 }
});
test('rejects non-price, unknown, invalid and old candle messages',()=>{
 for(const message of [{type:'welcome'}, {type:'price',symbol:'FX:UNKNOWN',prices:{c:1}}, {type:'price',symbol:'FX:EURUSD',prices:{c:-1}}, {type:'price',symbol:'FX:EURUSD',prices:{c:1,t:(now-3*3600000)/1000}}, {type:'price',symbol:'NASDAQ:AAPL',prices:{c:1,t:(now-48*3600000)/1000}}])assert.equal(parseFcsQuote(message,now),null);
});
