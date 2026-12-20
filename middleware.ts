import {createServerClient} from '@supabase/ssr';
import {NextResponse,type NextRequest} from 'next/server';
import {supabaseConfig} from './lib/supabase/config';
export async function middleware(request:NextRequest){
 const path=request.nextUrl.pathname;
 // Public landing, authentication routes, and public market-data APIs stay accessible.
 if(path==='/'||path==='/login'||path==='/register'||path.startsWith('/auth/')||path.startsWith('/api/'))return NextResponse.next();
 const config=supabaseConfig();
 const redirect=()=>{const url=request.nextUrl.clone();url.pathname='/login';url.search='';if(['/terminal','/portfolio','/calendar','/risk','/journal','/settings'].includes(path))url.searchParams.set('next',path);if(!config)url.searchParams.set('error','configuration');return NextResponse.redirect(url)};
 if(!config)return redirect();
 let response=NextResponse.next({request});
 const client=createServerClient(config.url,config.key,{cookies:{getAll(){return request.cookies.getAll()},setAll(entries){entries.forEach(({name,value})=>request.cookies.set(name,value));response=NextResponse.next({request});entries.forEach(({name,value,options})=>response.cookies.set(name,value,options))}}});
 try{const {data:{user},error}=await client.auth.getUser();if(error||!user||!user.email_confirmed_at)return redirect();return response}catch{return redirect()}
}
export const config={matcher:['/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)']};
