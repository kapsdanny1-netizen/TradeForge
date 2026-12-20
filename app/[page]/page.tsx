import {redirect} from 'next/navigation';
import Workspace from '@/components/Workspace';
import {createSupabaseServer} from '@/lib/supabase/server';
export const dynamic='force-dynamic';
export default async function Page({params}:{params:{page:string}}){
 let user:{id:string;email?:string;email_confirmed_at?:string}|null=null;
 try{const client=createSupabaseServer();const result=await client.auth.getUser();if(!result.error)user=result.data.user}catch{/* Fail closed when authentication is unavailable. */}
 if(!user?.email_confirmed_at)redirect('/login');
 return <Workspace page={params.page} user={{id:user.id,email:user.email||''}}/>;
}
