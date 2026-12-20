export type AssetClass = 'Forex' | 'Crypto' | 'Stocks';
export type QuoteStatus = 'demo' | 'live' | 'reference' | 'stale';
export type Asset = {pair:string;name:string;price:number;change:number|null;flag:string;assetClass:AssetClass;status:QuoteStatus;updatedAt?:number;source?:'FCS'|'Binance'|'Fallback'};
export const initialAssets: Asset[] = [
  {pair:'EUR/USD',name:'Euro / US Dollar',price:1.08472,flag:'🇪🇺',assetClass:'Forex'},
  {pair:'GBP/USD',name:'British Pound / US Dollar',price:1.27386,flag:'🇬🇧',assetClass:'Forex'},
  {pair:'USD/JPY',name:'US Dollar / Japanese Yen',price:149.582,flag:'🇺🇸',assetClass:'Forex'},
  {pair:'USD/CHF',name:'US Dollar / Swiss Franc',price:.88342,flag:'🇺🇸',assetClass:'Forex'},
  {pair:'AUD/USD',name:'Australian Dollar / US Dollar',price:.65928,flag:'🇦🇺',assetClass:'Forex'},
  {pair:'USD/CAD',name:'US Dollar / Canadian Dollar',price:1.35841,flag:'🇺🇸',assetClass:'Forex'},
  {pair:'NZD/USD',name:'New Zealand Dollar / US Dollar',price:.61234,flag:'🇳🇿',assetClass:'Forex'},
  {pair:'BTC/USDT',name:'Bitcoin',price:67000,flag:'₿',assetClass:'Crypto'},
  {pair:'ETH/USDT',name:'Ethereum',price:3400,flag:'Ξ',assetClass:'Crypto'},
  {pair:'BNB/USDT',name:'BNB',price:580,flag:'◈',assetClass:'Crypto'},
  {pair:'SOL/USDT',name:'Solana',price:145,flag:'◎',assetClass:'Crypto'},
  {pair:'XRP/USDT',name:'XRP',price:.52,flag:'✕',assetClass:'Crypto'},
  {pair:'AAPL',name:'Apple Inc.',price:190,flag:'A',assetClass:'Stocks'},
  {pair:'TSLA',name:'Tesla Inc.',price:220,flag:'T',assetClass:'Stocks'},
  {pair:'NVDA',name:'NVIDIA Corp.',price:120,flag:'N',assetClass:'Stocks'},
  {pair:'AMZN',name:'Amazon.com Inc.',price:185,flag:'a',assetClass:'Stocks'},
  {pair:'MSFT',name:'Microsoft Corp.',price:420,flag:'M',assetClass:'Stocks'},
].map(a=>({...a,assetClass:a.assetClass as AssetClass,status:'demo' as QuoteStatus,change:null}));
export const assetClassOf=(pair:string):AssetClass=>initialAssets.find(a=>a.pair===pair)?.assetClass||'Forex';
export const precisionOf=(pair:string)=>assetClassOf(pair)==='Forex'?(pair.includes('JPY')?3:5):pair==='XRP/USDT'?4:2;
export const formatPrice=(n:number,pair:string)=>n.toFixed(precisionOf(pair));
export const unitsFor=(pair:string,size:number)=>assetClassOf(pair)==='Forex'?size*100000:size;
// Forex is quoted either in USD or as USD/XXX; other assets are USD/USDT-denominated.
export const usdValue=(pair:string,price:number,size:number)=>unitsFor(pair,size)*price/(assetClassOf(pair)==='Forex'&&pair.startsWith('USD/')?price:1);
export const pnlValue=(pair:string,entry:number,current:number,size:number,side:'BUY'|'SELL')=>(current-entry)*(side==='BUY'?1:-1)*unitsFor(pair,size)/(assetClassOf(pair)==='Forex'&&pair.startsWith('USD/')?current:1);
