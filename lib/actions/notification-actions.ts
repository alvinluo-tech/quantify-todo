'use server';

import { createClient } from '@/lib/supabase/server';
import { sendEmail, getMorningPlannerEmailTemplate, getDailyReviewEmailTemplate, getTaskReminderEmailTemplate } from '@/lib/email/email-service';

export async function sendMorningPlannerNotification() {
  const supabase = await createClient();
  
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError || !user) {
    return { success: false, error: 'Not authenticated' };
  }

  // Get user preferences
  const { data: preferences } = await supabase
    .from('user_preferences')
    .select('morning_planner_notification, email_notifications')
    .eq('user_id', user.id)
    .single();

  if (!preferences?.morning_planner_notification || !preferences?.email_notifications) {
    return { success: false, error: 'Notifications disabled' };
  }

  const displayName = user.user_metadata?.display_name || 'User';
  const email = user.email!;

  return await sendEmail({
    to: email,
    subject: '☀️ 开始你的晨间计划',
    html: getMorningPlannerEmailTemplate(displayName),
  });
}

export async function sendDailyReviewNotification() {
  const supabase = await createClient();
  
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError || !user) {
    return { success: false, error: 'Not authenticated' };
  }

  // Get user preferences
  const { data: preferences } = await supabase
    .from('user_preferences')
    .select('daily_review_notification, email_notifications')
    .eq('user_id', user.id)
    .single();

  if (!preferences?.daily_review_notification || !preferences?.email_notifications) {
    return { success: false, error: 'Notifications disabled' };
  }

  // Get today's task stats
  const today = new Date().toISOString().split('T')[0];
  
  const { data: allTasks } = await supabase
    .from('tasks')
    .select('id, status')
    .eq('user_id', user.id)
    .gte('created_at', today);

  const total = allTasks?.length || 0;
  const completed = allTasks?.filter(t => t.status === 'completed').length || 0;

  const displayName = user.user_metadata?.display_name || 'User';
  const email = user.email!;

  return await sendEmail({
    to: email,
    subject: '🌙 今天的回顾时间到了',
    html: getDailyReviewEmailTemplate(displayName, { completed, total }),
  });
}

export async function sendTaskReminder(taskId: string) {
  const supabase = await createClient();
  
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError || !user) {
    return { success: false, error: 'Not authenticated' };
  }

  // Get user preferences
  const { data: preferences } = await supabase
    .from('user_preferences')
    .select('task_reminders, email_notifications')
    .eq('user_id', user.id)
    .single();

  if (!preferences?.task_reminders || !preferences?.email_notifications) {
    return { success: false, error: 'Notifications disabled' };
  }

  // Get task details
  const { data: task } = await supabase
    .from('tasks')
    .select('title, due_date')
    .eq('id', taskId)
    .eq('user_id', user.id)
    .single();

  if (!task) {
    return { success: false, error: 'Task not found' };
  }

  const displayName = user.user_metadata?.display_name || 'User';
  const email = user.email!;

  return await sendEmail({
    to: email,
    subject: `⏰ 任务提醒：${task.title}`,
    html: getTaskReminderEmailTemplate(displayName, task),
  });
}

// Test email function
export async function sendTestEmail() {
  const supabase = await createClient();
  
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError || !user) {
    return { success: false, error: 'Not authenticated' };
  }

  const displayName = user.user_metadata?.display_name || 'User';
  const email = user.email!;

  return await sendEmail({
    to: email,
    subject: '✅ TaskMaster 测试邮件',
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <h2>你好 ${displayName}！</h2>
        <p>这是一封测试邮件，用于验证你的邮件通知功能正常工作。</p>
        <p>如果你收到了这封邮件，说明邮件服务配置成功！</p>
        <p style="color: #6b7280; font-size: 14px; margin-top: 30px;">
          TaskMaster - 量化你的进步
        </p>
      </div>
    `,
  });
}
