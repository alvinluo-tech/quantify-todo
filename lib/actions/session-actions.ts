'use server';

import { createClient } from '@/lib/supabase/server';
import { headers } from 'next/headers';

interface SessionInfo {
  id: string;
  session_id: string;
  ip_address: string | null;
  user_agent: string | null;
  device_type: string | null;
  browser: string | null;
  os: string | null;
  country: string | null;
  city: string | null;
  last_active: string;
  created_at: string;
  is_current: boolean;
}

export async function getUserSessions() {
  const supabase = await createClient();
  
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError || !user) {
    return { success: false, error: 'Not authenticated', data: [] };
  }

  const { data, error } = await supabase
    .from('user_sessions')
    .select('*')
    .eq('user_id', user.id)
    .order('last_active', { ascending: false });

  if (error) {
    return { success: false, error: error.message, data: [] };
  }

  return { success: true, data: data as SessionInfo[] };
}

export async function trackSession() {
  const supabase = await createClient();
  
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError || !user) {
    return { success: false, error: 'Not authenticated' };
  }

  const { data: { session } } = await supabase.auth.getSession();
  if (!session) {
    return { success: false, error: 'No active session' };
  }

  const headersList = await headers();
  const userAgent = headersList.get('user-agent') || '';
  const forwardedFor = headersList.get('x-forwarded-for');
  const realIp = headersList.get('x-real-ip');
  const ipAddress = forwardedFor?.split(',')[0] || realIp || 'unknown';

  // Parse user agent
  const deviceType = getDeviceType(userAgent);
  const browser = getBrowser(userAgent);
  const os = getOS(userAgent);

  // Check if session already exists
  const { data: existingSession } = await supabase
    .from('user_sessions')
    .select('id')
    .eq('session_id', session.access_token.substring(0, 50))
    .single();

  if (existingSession) {
    // Update last active time
    await supabase
      .from('user_sessions')
      .update({ last_active: new Date().toISOString() })
      .eq('id', existingSession.id);
    
    return { success: true };
  }

  // Mark all other sessions as not current
  await supabase
    .from('user_sessions')
    .update({ is_current: false })
    .eq('user_id', user.id);

  // Create new session record
  const { error } = await supabase
    .from('user_sessions')
    .insert({
      user_id: user.id,
      session_id: session.access_token.substring(0, 50), // Store first 50 chars as identifier
      ip_address: ipAddress,
      user_agent: userAgent,
      device_type: deviceType,
      browser,
      os,
      last_active: new Date().toISOString(),
      expires_at: new Date(session.expires_at! * 1000).toISOString(),
      is_current: true,
    });

  if (error) {
    console.error('Error tracking session:', error);
    return { success: false, error: error.message };
  }

  return { success: true };
}

export async function revokeSession(sessionId: string) {
  const supabase = await createClient();
  
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError || !user) {
    return { success: false, error: 'Not authenticated' };
  }

  // Get session info
  const { data: session } = await supabase
    .from('user_sessions')
    .select('*')
    .eq('id', sessionId)
    .eq('user_id', user.id)
    .single();

  if (!session) {
    return { success: false, error: 'Session not found' };
  }

  // Don't allow revoking current session this way
  if (session.is_current) {
    return { success: false, error: 'Cannot revoke current session. Please sign out instead.' };
  }

  // Delete session record
  const { error } = await supabase
    .from('user_sessions')
    .delete()
    .eq('id', sessionId)
    .eq('user_id', user.id);

  if (error) {
    return { success: false, error: error.message };
  }

  return { success: true };
}

export async function revokeAllOtherSessions() {
  const supabase = await createClient();
  
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError || !user) {
    return { success: false, error: 'Not authenticated' };
  }

  // Delete all sessions except current
  const { error } = await supabase
    .from('user_sessions')
    .delete()
    .eq('user_id', user.id)
    .eq('is_current', false);

  if (error) {
    return { success: false, error: error.message };
  }

  return { success: true };
}

// Helper functions
function getDeviceType(userAgent: string): string {
  if (/mobile/i.test(userAgent)) return 'Mobile';
  if (/tablet|ipad/i.test(userAgent)) return 'Tablet';
  return 'Desktop';
}

function getBrowser(userAgent: string): string {
  if (/edg/i.test(userAgent)) return 'Edge';
  if (/chrome/i.test(userAgent)) return 'Chrome';
  if (/firefox/i.test(userAgent)) return 'Firefox';
  if (/safari/i.test(userAgent)) return 'Safari';
  if (/opera/i.test(userAgent)) return 'Opera';
  return 'Unknown';
}

function getOS(userAgent: string): string {
  if (/windows/i.test(userAgent)) return 'Windows';
  if (/mac/i.test(userAgent)) return 'MacOS';
  if (/linux/i.test(userAgent)) return 'Linux';
  if (/android/i.test(userAgent)) return 'Android';
  if (/iphone|ipad/i.test(userAgent)) return 'iOS';
  return 'Unknown';
}
