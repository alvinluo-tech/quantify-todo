import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';

/**
 * 测试工具：显示所有用户的通知配置和下一次发送时间
 * 访问: http://localhost:3000/api/test/notification-schedule
 */
export async function GET(request: NextRequest) {
  try {
    const supabase = createAdminClient();
    
    const now = new Date();
    const currentHour = now.getHours();
    const currentMinute = now.getMinutes();
    const currentTime = `${currentHour.toString().padStart(2, '0')}:${currentMinute.toString().padStart(2, '0')}`;

    // 获取所有用户偏好
    const { data: users, error } = await supabase
      .from('user_preferences')
      .select(`
        user_id,
        email_notifications,
        morning_planner_notification,
        morning_planner_time,
        daily_review_notification,
        daily_review_time
      `);

    if (error) throw error;

    // 获取用户邮箱
    const usersWithDetails = await Promise.all(
      (users || []).map(async (pref) => {
        const { data } = await supabase.auth.admin.getUserById(pref.user_id);
        const user = data.user;
        
        return {
          userId: pref.user_id,
          email: user?.email || 'Unknown',
          displayName: user?.user_metadata?.display_name || 'User',
          emailNotifications: pref.email_notifications,
          morningPlanner: {
            enabled: pref.morning_planner_notification,
            time: pref.morning_planner_time,
            willSendNow: pref.morning_planner_notification && 
                        pref.morning_planner_time?.substring(0, 5) === currentTime,
          },
          dailyReview: {
            enabled: pref.daily_review_notification,
            time: pref.daily_review_time,
            willSendNow: pref.daily_review_notification && 
                        pref.daily_review_time?.substring(0, 5) === currentTime,
          },
        };
      })
    );

    return NextResponse.json({
      success: true,
      currentTime,
      serverTime: now.toISOString(),
      totalUsers: usersWithDetails.length,
      users: usersWithDetails,
      summary: {
        emailNotificationsEnabled: usersWithDetails.filter(u => u.emailNotifications).length,
        morningPlannerEnabled: usersWithDetails.filter(u => u.morningPlanner.enabled).length,
        dailyReviewEnabled: usersWithDetails.filter(u => u.dailyReview.enabled).length,
        willSendMorningPlannerNow: usersWithDetails.filter(u => u.morningPlanner.willSendNow).length,
        willSendDailyReviewNow: usersWithDetails.filter(u => u.dailyReview.willSendNow).length,
      },
    });

  } catch (error) {
    console.error('Test error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : String(error) 
      },
      { status: 500 }
    );
  }
}
