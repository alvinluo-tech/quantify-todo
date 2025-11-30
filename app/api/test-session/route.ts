import { createClient } from '@/lib/supabase/server';
import { headers } from 'next/headers';
import { NextResponse } from 'next/server';
import { trackSession } from '@/lib/actions/session-actions';

export async function GET() {
  try {
    const supabase = await createClient();
    
    // Get user and session
    const { data: { user } } = await supabase.auth.getUser();
    const { data: { session } } = await supabase.auth.getSession();
    
    if (!user || !session) {
      return NextResponse.json({
        success: false,
        error: 'Not authenticated',
      });
    }
    
    // Get headers
    const headersList = await headers();
    const userAgent = headersList.get('user-agent') || '';
    
    // Track session
    const trackResult = await trackSession();
    
    // Get all sessions
    const { data: sessions } = await supabase
      .from('user_sessions')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });
    
    return NextResponse.json({
      success: true,
      trackResult,
      currentSession: {
        accessToken: session.access_token.substring(0, 50),
        expiresAt: session.expires_at,
      },
      userAgent,
      allSessions: sessions?.map(s => ({
        id: s.id,
        sessionId: s.session_id,
        deviceType: s.device_type,
        browser: s.browser,
        os: s.os,
        isCurrent: s.is_current,
        createdAt: s.created_at,
        lastActive: s.last_active,
      })),
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: String(error) },
      { status: 500 }
    );
  }
}
