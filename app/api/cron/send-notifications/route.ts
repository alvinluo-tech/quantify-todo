import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { sendEmail, getMorningPlannerEmailTemplate, getDailyReviewEmailTemplate } from '@/lib/email/email-service';

// 这个 API 路由将被 Vercel Cron Job 调用
export async function GET(request: NextRequest) {
  // 验证请求来自 Vercel Cron
  const authHeader = request.headers.get('authorization');
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const supabase = createAdminClient();
  const now = new Date();
  const currentHour = now.getHours();
  const currentMinute = now.getMinutes();
  const currentTime = `${currentHour.toString().padStart(2, '0')}:${currentMinute.toString().padStart(2, '0')}`;

  try {
    // 获取所有启用了通知的用户及其偏好设置
    const { data: users, error } = await supabase
      .from('user_preferences')
      .select(`
        user_id,
        email_notifications,
        morning_planner_notification,
        morning_planner_time,
        daily_review_notification,
        daily_review_time
      `)
      .eq('email_notifications', true);

    if (error) throw error;
    if (!users || users.length === 0) {
      return NextResponse.json({ 
        success: true, 
        message: 'No users with notifications enabled',
        sent: 0 
      });
    }

    const results = {
      morningPlanner: 0,
      dailyReview: 0,
      errors: [] as string[],
    };

    // 遍历所有用户
    for (const pref of users) {
      try {
        // 获取用户信息（使用 admin client）
        const { data, error: userError } = await supabase.auth.admin.getUserById(pref.user_id);
        if (userError || !data.user || !data.user.email) continue;
        
        const user = data.user;
        const email = user.email;
        
        // TypeScript 类型守卫
        if (!email) continue;

        const displayName = user.user_metadata?.display_name || 'User';

        // 检查是否需要发送晨间计划
        if (pref.morning_planner_notification && pref.morning_planner_time) {
          const morningTime = pref.morning_planner_time.substring(0, 5); // HH:mm
          if (morningTime === currentTime) {
            const result = await sendEmail({
              to: email,
              subject: '☀️ 开始你的晨间计划',
              html: getMorningPlannerEmailTemplate(displayName),
            });
            
            if (result.success) {
              results.morningPlanner++;
            } else {
              results.errors.push(`Morning planner failed for ${email}: ${result.error}`);
            }
          }
        }

        // 检查是否需要发送每日回顾
        if (pref.daily_review_notification && pref.daily_review_time) {
          const reviewTime = pref.daily_review_time.substring(0, 5); // HH:mm
          if (reviewTime === currentTime) {
            // 获取今天的任务统计
            const today = new Date().toISOString().split('T')[0];
            const { data: tasks } = await supabase
              .from('tasks')
              .select('id, status')
              .eq('user_id', pref.user_id)
              .gte('created_at', today);

            const total = tasks?.length || 0;
            const completed = tasks?.filter(t => t.status === 'completed').length || 0;

            const result = await sendEmail({
              to: email,
              subject: '🌙 今天的回顾时间到了',
              html: getDailyReviewEmailTemplate(displayName, { completed, total }),
            });
            
            if (result.success) {
              results.dailyReview++;
            } else {
              results.errors.push(`Daily review failed for ${email}: ${result.error}`);
            }
          }
        }
      } catch (userError) {
        results.errors.push(`Error processing user ${pref.user_id}: ${userError}`);
      }
    }

    return NextResponse.json({
      success: true,
      timestamp: now.toISOString(),
      currentTime,
      totalUsers: users.length,
      sent: {
        morningPlanner: results.morningPlanner,
        dailyReview: results.dailyReview,
      },
      errors: results.errors.length > 0 ? results.errors : undefined,
    });

  } catch (error) {
    console.error('Cron job error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : String(error) 
      },
      { status: 500 }
    );
  }
}
