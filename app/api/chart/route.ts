import {NextResponse} from 'next/server';
import {chartSupported,getChartBars} from '@/lib/chart-data';
export const dynamic='force-dynamic';
export async function GET(request:Request){
 const params=new URL(request.url).searchParams;const pair=params.get('pair')||'';const timeframe=params.get('timeframe')||'';
 if(!chartSupported(pair,timeframe))return NextResponse.json({error:'Historical charts are not available for this instrument.'},{status:400,headers:{'Cache-Control':'no-store'}});
 try{const result=await getChartBars(pair,timeframe);return NextResponse.json(result,{headers:{'Cache-Control':'no-store'}})}
 catch{return NextResponse.json({error:'Market chart unavailable. Check provider access and try again.'},{status:503,headers:{'Cache-Control':'no-store'}})}
}
