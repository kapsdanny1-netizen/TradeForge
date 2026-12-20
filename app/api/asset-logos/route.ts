import {NextResponse} from 'next/server';
import {fetchAssetLogos} from '@/lib/asset-logos';
export const dynamic='force-dynamic';
type Result=Awaited<ReturnType<typeof fetchAssetLogos>>;
let cached:{until:number;data:Result}|undefined;
let pending:Promise<Result>|undefined;
export async function GET(){
 if(cached&&cached.until>Date.now())return NextResponse.json(cached.data,{headers:{'Cache-Control':'no-store'}});
 pending??=fetchAssetLogos({finnhubKey:process.env.FINNHUB_API_KEY}).finally(()=>{pending=undefined});
 const data=await pending;
 cached={until:Date.now()+(data.retryAfter?data.retryAfter*1000:86400000),data};
 return NextResponse.json(data,{headers:{'Cache-Control':'no-store'}});
}
