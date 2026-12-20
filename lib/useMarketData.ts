'use client';
import {useEffect,useState} from 'react';
import {Asset,initialAssets} from './market';
const FRESH_MS=180000;
export function useMarketData(){
 const [assets,setAssets]=useState<Asset[]>(initialAssets);
 useEffect(()=>{
  let active=true;let ws:WebSocket|undefined;let reconnect:ReturnType<typeof setTimeout>|undefined;
  const freshFcs=(a:Asset)=>a.source==='FCS'&&a.status==='live'&&!!a.updatedAt&&Date.now()-a.updatedAt<FRESH_MS;
  const refresh=async()=>{try{const response=await fetch('/api/quotes',{cache:'no-store'});if(!response.ok)throw Error();const {items}=await response.json();if(!active||!Array.isArray(items))return;setAssets(previous=>previous.map(a=>{if(freshFcs(a))return a;const q=items.find((i:Asset)=>i.pair===a.pair);if(!q){if(a.assetClass==='Crypto'&&a.source==='Binance'&&a.status==='live'&&a.updatedAt&&Date.now()-a.updatedAt<FRESH_MS)return a;return a.status==='live'||a.status==='reference'?{...a,status:'stale'}:a;}if(a.updatedAt&&q.updatedAt<a.updatedAt)return a;return {...a,...q,source:'Fallback'}}))}catch{if(active)setAssets(previous=>previous.map(a=>freshFcs(a)?a:a.status==='live'||a.status==='reference'?{...a,status:'stale'}:a))}};
  const events=new EventSource('/api/market-stream');
  events.onmessage=event=>{try{const q=JSON.parse(event.data);if(q.source!=='FCS'||!Number.isFinite(q.price)||q.price<=0||!Number.isFinite(q.updatedAt)||Date.now()-q.updatedAt>FRESH_MS)return;setAssets(old=>old.map(a=>a.pair===q.pair?{...a,...q}:a))}catch{}};
  const connect=()=>{if(!active)return;try{ws=new WebSocket('wss://stream.binance.com:9443/stream?streams=btcusdt@ticker/ethusdt@ticker/bnbusdt@ticker/solusdt@ticker/xrpusdt@ticker');ws.onmessage=e=>{try{const d=JSON.parse(e.data).data;const price=Number(d.c),change=Number(d.P),pair=String(d.s).replace('USDT','/USDT');if(!Number.isFinite(price)||price<=0)return;setAssets(old=>old.map(a=>a.pair===pair&&!freshFcs(a)?{...a,price,change:Number.isFinite(change)?change:null,status:'live',source:'Binance',updatedAt:Date.now()}:a))}catch{}};ws.onclose=()=>{if(active)reconnect=setTimeout(connect,15000)};ws.onerror=()=>ws?.close()}catch{reconnect=setTimeout(connect,15000)}};
  refresh();const poll=setInterval(refresh,60000);connect();const stale=setInterval(()=>setAssets(old=>old.map(a=>a.status==='live'&&a.updatedAt&&Date.now()-a.updatedAt>FRESH_MS?{...a,status:'stale'}:a)),30000);
  return()=>{active=false;events.close();clearInterval(poll);clearInterval(stale);if(reconnect)clearTimeout(reconnect);ws?.close()};
 },[]);return assets;
}
