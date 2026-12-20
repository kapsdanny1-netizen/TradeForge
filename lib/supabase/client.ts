'use client';
import {createBrowserClient} from '@supabase/ssr';
import {supabaseConfig} from './config';
export function createSupabaseBrowser(){
 const config=supabaseConfig();if(!config)throw new Error('Sign-in is temporarily unavailable because authentication is not configured. Please contact support.');
 return createBrowserClient(config.url,config.key);
}
