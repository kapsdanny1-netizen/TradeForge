import {test} from 'node:test';
import assert from 'node:assert/strict';
import {EventEmitter} from 'node:events';
import {startFcsRelay} from '../lib/fcs-relay';
class MockSocket extends EventEmitter {
 readyState=1;sent:string[]=[];terminated=false;
 send(message:string){this.sent.push(message)}
 terminate(){this.terminated=true;this.emit('close')}
}
test('relays only verified price messages and closes upstream',()=>{
 const mock=new MockSocket();const quotes:unknown[]=[];
 const stop=startFcsRelay('test-only',q=>quotes.push(q),()=>mock as never);
 mock.emit('message',Buffer.from(JSON.stringify({type:'welcome'})));
 const joined=mock.sent.map(x=>JSON.parse(x));
 assert.ok(joined.some(x=>x.symbol==='FX:EURUSD'&&x.type==='join_symbol'));
 assert.ok(joined.some(x=>x.symbol==='NASDAQ:AAPL'&&x.timeframe==='1D'));
 mock.emit('message',Buffer.from(JSON.stringify({type:'ping'})));
 assert.equal(JSON.parse(mock.sent.at(-1)!).type,'pong');
 mock.emit('message',Buffer.from(JSON.stringify({type:'price',symbol:'FX:EURUSD',prices:{c:1.05}})));
 mock.emit('message',Buffer.from(JSON.stringify({type:'price',symbol:'FX:UNKNOWN',prices:{c:1}})));
 assert.equal(quotes.length,1);assert.equal((quotes[0] as {pair:string}).pair,'EUR/USD');
 stop();assert.equal(mock.terminated,true);
});
