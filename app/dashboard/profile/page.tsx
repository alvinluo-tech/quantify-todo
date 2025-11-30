import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { ProfileClient } from '@/components/features/profile/profile-client';
import { getUserPreferences } from '@/lib/actions/profile-actions';

export default async function ProfilePage() {
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  
  if (error || !user) {
    redirect('/login');
  }
  
  // 获取用户偏好设置
  const preferencesResult = await getUserPreferences();
  const preferences = preferencesResult.success ? preferencesResult.data : null;
  
  return <ProfileClient user={user} initialPreferences={preferences} />;
}
