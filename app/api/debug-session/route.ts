import { createClient } from '@/lib/supabase/server';
import { headers } from 'next/headers';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const supabase = await createClient();
    
    // Get user
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    
    // Get session
    const { data: { session }, error: sessionError } = await supabase.auth.getSession();
    
    // Get headers
    const headersList = await headers();
    const userAgent = headersList.get('user-agent') || '';
    const forwardedFor = headersList.get('x-forwarded-for');
    const realIp = headersList.get('x-real-ip');
    const ipAddress = forwardedFor?.split(',')[0] || realIp || 'unknown';
    
    // Check sessions table
    let sessionsData = null;
    let sessionsError = null;
    if (user) {
      const { data, error } = await supabase
        .from('user_sessions')
        .select('*')
        .eq('user_id', user.id);
      sessionsData = data;
      sessionsError = error;
    }
    
    // Check RLS policies
    let policiesData = null;
    if (user) {
      const { data } = await supabase
        .from('user_sessions')
        .select('count')
        .eq('user_id', user.id);
      policiesData = data;
    }
    
    return NextResponse.json({
      timestamp: new Date().toISOString(),
      user: {
        id: user?.id || null,
        email: user?.email || null,
        authenticated: !!user,
        error: userError?.message || null,
      },
      session: {
        exists: !!session,
        accessToken: session?.access_token ? `${session.access_token.substring(0, 20)}...` : null,
        expiresAt: session?.expires_at || null,
        error: sessionError?.message || null,
      },
      request: {
        userAgent,
        ipAddress,
        headers: {
          'x-forwarded-for': forwardedFor,
          'x-real-ip': realIp,
        },
      },
      database: {
        sessionsCount: sessionsData?.length || 0,
        sessions: sessionsData || [],
        error: sessionsError?.message || null,
        canRead: !!policiesData,
      },
    });
  } catch (error) {
    return NextResponse.json(
      { error: String(error) },
      { status: 500 }
    );
  }
}
