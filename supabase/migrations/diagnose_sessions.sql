-- 🔍 会话管理问题诊断脚本
-- 在 Supabase Dashboard → SQL Editor 中执行此脚本来诊断问题

-- ============================================
-- 1. 检查表是否存在
-- ============================================
SELECT 
  CASE 
    WHEN EXISTS (
      SELECT FROM pg_tables
      WHERE schemaname = 'public'
      AND tablename = 'user_sessions'
    ) THEN '✅ 表已创建'
    ELSE '❌ 表不存在 - 请执行 create_user_sessions.sql'
  END AS table_status;

-- ============================================
-- 2. 检查 RLS 是否启用
-- ============================================
SELECT 
  tablename,
  CASE 
    WHEN rowsecurity THEN '✅ RLS 已启用'
    ELSE '❌ RLS 未启用'
  END AS rls_status
FROM pg_tables
LEFT JOIN pg_class ON pg_tables.tablename = pg_class.relname
WHERE schemaname = 'public' AND tablename = 'user_sessions';

-- ============================================
-- 3. 检查所有 RLS 策略
-- ============================================
SELECT 
  policyname AS "策略名称",
  cmd AS "操作类型",
  CASE 
    WHEN cmd = 'SELECT' THEN '✅'
    WHEN cmd = 'INSERT' THEN '⚠️ 必需'
    WHEN cmd = 'UPDATE' THEN '⚠️ 必需'
    WHEN cmd = 'DELETE' THEN '✅'
    ELSE '❓'
  END AS "重要性",
  qual AS "USING 条件",
  with_check AS "WITH CHECK 条件"
FROM pg_policies
WHERE tablename = 'user_sessions'
ORDER BY cmd;

-- ============================================
-- 4. 检查缺失的策略
-- ============================================
WITH required_policies AS (
  SELECT unnest(ARRAY['SELECT', 'INSERT', 'UPDATE', 'DELETE']) AS cmd
),
existing_policies AS (
  SELECT DISTINCT cmd FROM pg_policies WHERE tablename = 'user_sessions'
)
SELECT 
  rp.cmd AS "缺失的策略类型",
  CASE 
    WHEN rp.cmd = 'INSERT' OR rp.cmd = 'UPDATE' 
    THEN '❌ 严重 - 会导致无法创建/更新会话'
    ELSE '⚠️ 建议添加'
  END AS "严重程度"
FROM required_policies rp
LEFT JOIN existing_policies ep ON rp.cmd = ep.cmd
WHERE ep.cmd IS NULL;

-- ============================================
-- 5. 检查当前用户的会话数据
-- ============================================
SELECT 
  COUNT(*) AS "当前用户的会话数量",
  COUNT(CASE WHEN is_current THEN 1 END) AS "当前会话数量",
  MAX(last_active) AS "最后活跃时间"
FROM public.user_sessions
WHERE user_id = auth.uid();

-- ============================================
-- 6. 尝试测试插入（如果失败会显示错误）
-- ============================================
-- 取消注释下面的代码来测试插入权限
/*
INSERT INTO public.user_sessions (
  user_id, 
  session_id, 
  device_type, 
  browser, 
  os,
  ip_address
) VALUES (
  auth.uid(), 
  'diagnostic-test-' || gen_random_uuid()::text, 
  'Desktop', 
  'Test Browser', 
  'Test OS',
  '127.0.0.1'
);

-- 如果上面的插入成功，查询并删除测试数据
DELETE FROM public.user_sessions 
WHERE session_id LIKE 'diagnostic-test-%' 
AND user_id = auth.uid();
*/

-- ============================================
-- 📝 结果说明
-- ============================================
-- 如果看到 "缺失的策略类型" 包含 INSERT 或 UPDATE：
--   → 执行 fix_user_sessions_policies.sql 修复
--
-- 如果表不存在：
--   → 执行 create_user_sessions.sql 创建表
--
-- 如果有会话数据但应用中看不到：
--   → 检查 SessionTracker 组件是否加载
--   → 检查浏览器控制台是否有错误
