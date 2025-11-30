import { createClient as createSupabaseClient } from '@supabase/supabase-js';

/**
 * 创建 Supabase Admin Client
 * 用于服务器端的管理操作（如 Cron Jobs）
 * 需要 SUPABASE_SERVICE_ROLE_KEY 环境变量
 */
export function createAdminClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

  if (!supabaseUrl || !supabaseServiceKey) {
    throw new Error('Missing Supabase admin credentials');
  }

  return createSupabaseClient(supabaseUrl, supabaseServiceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
