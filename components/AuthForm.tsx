'use client';
import {useEffect,useState} from 'react';
import Link from 'next/link';
import {useRouter} from 'next/navigation';
import {ArrowLeft,ArrowRight,Sparkles} from 'lucide-react';
import {createSupabaseBrowser} from '@/lib/supabase/client';
import {safeNext} from '@/lib/supabase/config';
export default function AuthForm({mode}:{mode:'login'|'register'}){
 const router=useRouter();const [email,setEmail]=useState('');const [password,setPassword]=useState('');const [busy,setBusy]=useState(false);const [error,setError]=useState('');const [notice,setNotice]=useState('');
 useEffect(()=>{const issue=new URLSearchParams(window.location.search).get('error');if(issue==='confirmation')setError('The confirmation link is invalid or expired. Please try registering again or sign in.');if(issue==='configuration')setError('Sign-in is temporarily unavailable because authentication is not configured. Please contact support.');},[]);
 async function submit(event:React.FormEvent<HTMLFormElement>){event.preventDefault();if(busy)return;setBusy(true);setError('');setNotice('');
  try{
   const supabase=createSupabaseBrowser();
   if(mode==='register'){
    const redirect=new URL('/auth/callback',window.location.origin);redirect.searchParams.set('next',safeNext(new URLSearchParams(window.location.search).get('next')));
    const {data,error}=await supabase.auth.signUp({email:email.trim(),password,options:{emailRedirectTo:redirect.toString()}});
    if(error)throw error;
    // The provider must have email confirmations enabled; never grant a new signup an instant session.
    if(data.session){await supabase.auth.signOut();throw new Error('Email confirmation is not enabled. Please contact support.')}
    setNotice('Check your email for a confirmation link and open it in this browser. If you already have an account, please sign in.');setPassword('');
   }else{
    const {error}=await supabase.auth.signInWithPassword({email:email.trim(),password});if(error)throw error;
    const {data:{user},error:verifyError}=await supabase.auth.getUser();
    if(verifyError||!user?.email_confirmed_at){await supabase.auth.signOut();throw new Error('Please verify your email before signing in.')}
    router.replace(safeNext(new URLSearchParams(window.location.search).get('next')));router.refresh();
   }
  }catch(err){setError(err instanceof Error?err.message:'Unable to authenticate. Please try again.')}
  finally{setBusy(false)}
 }
 return <div className="auth-page"><div className="auth-logo"><Link href="/" className="brand"><span className="brand-mark"><span/></span>tradeforge<span className="brand-dot">.</span></Link></div><div className="auth-card"><div className="auth-icon"><Sparkles size={22}/></div><div className="section-label">WELCOME TO TRADEFORGE</div><h1>{mode==='login'?'Welcome back.':'Start something great.'}</h1><p>{mode==='login'?'Sign in to open your market workspace.':'Create an account and verify your email to get started.'}</p><div className="auth-tabs"><Link className={mode==='login'?'active':''} href="/login">Log in</Link><Link className={mode==='register'?'active':''} href="/register">Create account</Link></div><form onSubmit={submit}><label>Email address<input type="email" placeholder="you@example.com" value={email} onChange={e=>setEmail(e.target.value)} autoComplete="email" required/></label><label>Password<input type="password" placeholder={mode==='login'?'Enter your password':'Create a password'} value={password} onChange={e=>setPassword(e.target.value)} autoComplete={mode==='login'?'current-password':'new-password'} required minLength={6}/></label>{mode==='register'&&<p className="auth-disclaimer">We’ll send you an email to verify your address before you can access the dashboard.</p>}{notice&&<p className="auth-notice" role="status">{notice}</p>}{error&&<p className="auth-error" role="alert">{error}</p>}<button type="submit" className="btn auth-submit" disabled={busy}>{busy?'Please wait…':mode==='login'?'Log in':'Create account'} <ArrowRight size={16}/></button></form><Link className="back-home" href="/"><ArrowLeft size={15}/> Back to home</Link></div></div>;
}
