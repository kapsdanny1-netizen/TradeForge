export type FcsQuote = {pair:string;price:number;change:null;status:'live';source:'FCS';updatedAt:number};
const symbols:Record<string,string>={
 'FX:EURUSD':'EUR/USD','FX:GBPUSD':'GBP/USD','FX:USDJPY':'USD/JPY','FX:USDCHF':'USD/CHF','FX:AUDUSD':'AUD/USD','FX:USDCAD':'USD/CAD','FX:NZDUSD':'NZD/USD',
 'BINANCE:BTCUSDT':'BTC/USDT','BINANCE:ETHUSDT':'ETH/USDT','BINANCE:BNBUSDT':'BNB/USDT','BINANCE:SOLUSDT':'SOL/USDT','BINANCE:XRPUSDT':'XRP/USDT',
 'NASDAQ:AAPL':'AAPL','NASDAQ:TSLA':'TSLA','NASDAQ:NVDA':'NVDA','NASDAQ:AMZN':'AMZN','NASDAQ:MSFT':'MSFT'
};
export const fcsSymbols=Object.keys(symbols);
export function parseFcsQuote(data:unknown,now=Date.now()):FcsQuote|null{
 if(!data||typeof data!=='object')return null;
 const message=data as {type?:unknown;symbol?:unknown;prices?:{c?:unknown;t?:unknown}};
 if(message.type!=='price'||typeof message.symbol!=='string'||!message.prices)return null;
 const symbol=message.symbol.toUpperCase();const pair=symbols[symbol];const price=Number(message.prices.c);
 if(!pair||!Number.isFinite(price)||price<=0)return null;
 // A provider candle's timestamp is the start of the interval, not tick time.
 // Reject old historical candles rather than claiming they are current quotes.
 if(message.prices.t!==undefined){const raw=Number(message.prices.t);if(!Number.isFinite(raw)||raw<=0)return null;const timestamp=raw<1e12?raw*1000:raw;const maxAge=symbol.startsWith('NASDAQ:')?36*3600000:2*3600000;if(timestamp>now+300000||now-timestamp>maxAge)return null}
 return {pair,price,change:null,status:'live',source:'FCS',updatedAt:now};
}
