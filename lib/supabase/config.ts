export function supabaseConfig(){
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL;
 const key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY||process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
 return url&&key?{url,key}:null;
}
export function safeNext(value:string|null){
 // Restrict redirects to known dashboard paths; never allow external or protocol-relative URLs.
 return value&&['/terminal','/portfolio','/calendar','/risk','/journal','/settings'].includes(value)?value:'/terminal';
}
