'use client';
import {useEffect,useRef,useState} from 'react';
import {ColorType,createChart,UTCTimestamp} from 'lightweight-charts';
import {precisionOf} from '@/lib/market';
import type {ChartBar} from '@/lib/chart-data';
type State={loading:boolean;error:string;source:string;last:number};
export default function MarketChart({pair,timeframe}:{pair:string;timeframe:string}){
 const ref=useRef<HTMLDivElement>(null);const [state,setState]=useState<State>({loading:true,error:'',source:'',last:0});
 useEffect(()=>{
  if(!ref.current)return;const el=ref.current;let active=true;let pending=false;let abort:AbortController|undefined;
  setState({loading:true,error:'',source:'',last:0});
  const chart=createChart(el,{width:el.clientWidth,height:el.clientHeight,layout:{background:{type:ColorType.Solid,color:'#101a20'},textColor:'#758891',fontSize:10},grid:{vertLines:{color:'#1b2930'},horzLines:{color:'#1b2930'}},rightPriceScale:{borderColor:'#26373d'},timeScale:{borderColor:'#26373d',timeVisible:true}});
  const series=chart.addCandlestickSeries({upColor:'#30cbb0',downColor:'#ed7880',borderVisible:false,wickUpColor:'#30cbb0',wickDownColor:'#ed7880',priceFormat:{type:'price',precision:precisionOf(pair),minMove:10**-precisionOf(pair)}});
  let initialized=false;
  const refresh=async()=>{if(pending)return;pending=true;abort=new AbortController();try{
   const query=new URLSearchParams({pair,timeframe});const response=await fetch(`/api/chart?${query}`,{cache:'no-store',signal:abort.signal});const data=await response.json();
   if(!response.ok)throw new Error(data.error||'Market chart unavailable.');if(!Array.isArray(data.bars)||!data.bars.length)throw new Error('No historical bars are available for this instrument.');if(!active)return;
   const bars:ChartBar[]=data.bars;series.setData(bars.map(bar=>({...bar,time:bar.time as UTCTimestamp})));if(!initialized){chart.timeScale().fitContent();initialized=true}setState({loading:false,error:'',source:data.source,last:bars[bars.length-1].time});
  }catch(error){if(active)setState(previous=>({...previous,loading:false,error:error instanceof Error?error.message:'Market chart unavailable.'}))}finally{pending=false}};
  refresh();const timer=setInterval(refresh,15000);const observer=new ResizeObserver(()=>chart.applyOptions({width:el.clientWidth,height:el.clientHeight}));observer.observe(el);
  return()=>{active=false;abort?.abort();clearInterval(timer);observer.disconnect();chart.remove()};
 },[pair,timeframe]);
 return <><div className="chart-canvas" ref={ref}/><div className="chart-data-status">{state.loading?'Loading market bars…':state.error?`${state.error}${state.last?' Last successful bars remain visible.':''}`:`${state.source} · last bar ${new Date(state.last*1000).toLocaleString()} · refreshes every 15s`}</div></>;
}
