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

  // Generate a unique session identifier combining multiple factors
  // This ensures different browsers/devices get different session records
  const sessionFingerprint = `${deviceType}_${browser}_${os}_${userAgent.substring(0, 100)}`;
  
  // Check if session already exists for this exact device/browser/UA combination
  const { data: existingSession } = await supabase
    .from('user_sessions')
    .select('id, session_id')
    .eq('user_id', user.id)
    .eq('device_type', deviceType)
    .eq('browser', browser)
    .eq('os', os)
    .eq('ip_address', ipAddress)
    .maybeSingle();

  const currentSessionId = `${user.id.substring(0, 8)}_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;

  // Always mark all other sessions as not current first
  await supabase
    .from('user_sessions')
    .update({ is_current: false })
    .eq('user_id', user.id);

  if (existingSession) {
    // Update existing session - keep the same session_id to avoid unique constraint
    const { error: updateError } = await supabase
      .from('user_sessions')
      .update({ 
        last_active: new Date().toISOString(),
        user_agent: userAgent, // Update UA in case of browser updates
        is_current: true,
        expires_at: new Date(session.expires_at! * 1000).toISOString(),
      })
      .eq('id', existingSession.id);
    
    if (updateError) {
      console.error('Error updating session:', updateError);
      return { success: false, error: updateError.message };
    }
    
    return { success: true, updated: true };
  }

  // Create new session record with unique session_id
  const { error } = await supabase
    .from('user_sessions')
    .insert({
      user_id: user.id,
      session_id: currentSessionId, // Use generated unique ID instead of access_token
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

  return { success: true, created: true };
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
  // Check for Edge first (before Chrome, since Edge contains 'chrome' in UA)
  if (/edg\//i.test(userAgent)) return 'Edge';
  if (/opr\//i.test(userAgent) || /opera/i.test(userAgent)) return 'Opera';
  if (/chrome/i.test(userAgent)) return 'Chrome';
  if (/firefox/i.test(userAgent)) return 'Firefox';
  if (/safari/i.test(userAgent) && !/chrome/i.test(userAgent)) return 'Safari';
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
