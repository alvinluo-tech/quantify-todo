import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';
import { trackSession } from '@/lib/actions/session-actions';

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');
  const next = searchParams.get('next') ?? '/dashboard';

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    
    if (!error) {
      // Track session immediately after successful login
      try {
        await trackSession();
      } catch (err) {
        console.error('Failed to track session on login:', err);
        // Don't block the redirect if session tracking fails
      }
      
      return NextResponse.redirect(`${origin}${next}`);
    }
  }

  // 如果出错，重定向到登录页
  return NextResponse.redirect(`${origin}/login`);
}
