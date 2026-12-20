import {createServerClient} from '@supabase/ssr';
import {cookies} from 'next/headers';
import {supabaseConfig} from './config';
export function createSupabaseServer(){
 const config=supabaseConfig();if(!config)throw new Error('Authentication is not configured.');
 const store=cookies();return createServerClient(config.url,config.key,{cookies:{getAll(){return store.getAll()},setAll(entries){try{entries.forEach(({name,value,options})=>store.set(name,value,options))}catch{/* Middleware refreshes sessions for Server Components. */}}}});
}
