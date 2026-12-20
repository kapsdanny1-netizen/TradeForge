'use client';
import {useEffect,useState} from 'react';
import {CircleDollarSign} from 'lucide-react';
import type {Asset} from '@/lib/market';
export default function AssetIcon({asset,logo,large=false}:{asset:Asset;logo?:string;large?:boolean}){
 const [broken,setBroken]=useState(false);useEffect(()=>setBroken(false),[logo]);
 return <span className={'pair-flag '+(large?'large':'')} aria-label={asset.assetClass==='Forex'?`${asset.name} currency flag`:`${asset.name} ${logo&&!broken?'logo':'logo unavailable'}`}>
  {asset.assetClass==='Forex'?asset.flag:logo&&!broken?<img src={logo} alt="" onError={()=>setBroken(true)} referrerPolicy="no-referrer"/>:<CircleDollarSign size={large?19:15} aria-hidden="true"/>}
 </span>;
}
