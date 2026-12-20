'use client';
import {useEffect,useState} from 'react';
export function useAssetLogos(){
 const [logos,setLogos]=useState<Record<string,string>>({});
 useEffect(()=>{let active=true;let timer:ReturnType<typeof setTimeout>|undefined;let controller:AbortController;
  const load=async()=>{controller=new AbortController();try{const response=await fetch('/api/asset-logos',{signal:controller.signal});if(!response.ok)throw Error();const data=await response.json();if(!active)return;if(data?.logos)setLogos(data.logos);if(data?.retryAfter>0)timer=setTimeout(load,Math.max(60,data.retryAfter)*1000)}catch{if(active)timer=setTimeout(load,60000)}};
  load();return()=>{active=false;controller?.abort();if(timer)clearTimeout(timer)};
 },[]);return logos;
}
