import {NextResponse,type NextRequest} from 'next/server';
import {createSupabaseServer} from '@/lib/supabase/server';
import {safeNext} from '@/lib/supabase/config';
export const dynamic='force-dynamic';
export async function GET(request:NextRequest){
 const code=request.nextUrl.searchParams.get('code');
 const next=safeNext(request.nextUrl.searchParams.get('next'));
 if(code){try{const client=createSupabaseServer();const {error}=await client.auth.exchangeCodeForSession(code);if(!error){const {data:{user},error:verifyError}=await client.auth.getUser();if(!verifyError&&user?.email_confirmed_at)return NextResponse.redirect(new URL(next,request.url))}}catch{/* Show a generic error without logging tokens. */}}
 return NextResponse.redirect(new URL('/login?error=confirmation',request.url));
}
