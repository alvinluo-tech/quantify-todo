import { Resend } from 'resend';

// Initialize Resend with API key
const resend = new Resend(process.env.RESEND_API_KEY);

interface EmailOptions {
  to: string;
  subject: string;
  html: string;
}

export async function sendEmail({ to, subject, html }: EmailOptions) {
  if (!process.env.RESEND_API_KEY) {
    console.warn('RESEND_API_KEY not configured. Email not sent.');
    return { success: false, error: 'Email service not configured' };
  }

  try {
    const { data, error } = await resend.emails.send({
      from: process.env.EMAIL_FROM || 'TaskMaster <onboarding@resend.dev>',
      to,
      subject,
      html,
    });

    if (error) {
      console.error('Error sending email:', error);
      return { success: false, error: error.message };
    }

    return { success: true, data };
  } catch (error) {
    console.error('Error sending email:', error);
    return { success: false, error: 'Failed to send email' };
  }
}

// Email templates
export function getMorningPlannerEmailTemplate(displayName: string) {
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; border-radius: 10px 10px 0 0; }
          .content { background: #ffffff; padding: 30px; border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 10px 10px; }
          .button { display: inline-block; background: #667eea; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 20px 0; }
          .footer { text-align: center; margin-top: 20px; color: #6b7280; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>☀️ 早上好，${displayName}！</h1>
          </div>
          <div class="content">
            <p>新的一天开始了，让我们一起规划今天的任务吧！</p>
            <p>现在是开始晨间计划的最佳时机：</p>
            <ul>
              <li>✅ 回顾今天的待办事项</li>
              <li>🎯 设定今天的重点任务</li>
              <li>⏰ 安排任务的优先级</li>
            </ul>
            <a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard" class="button">开始规划</a>
            <p>祝你今天高效愉快！</p>
          </div>
          <div class="footer">
            <p>TaskMaster - 量化你的进步</p>
            <p>不想收到此类邮件？在设置中关闭晨间计划提醒。</p>
          </div>
        </div>
      </body>
    </html>
  `;
}

export function getDailyReviewEmailTemplate(displayName: string, stats: { completed: number; total: number }) {
  const completionRate = stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0;
  
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; border-radius: 10px 10px 0 0; }
          .content { background: #ffffff; padding: 30px; border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 10px 10px; }
          .stats { display: flex; justify-content: space-around; margin: 20px 0; }
          .stat { text-align: center; }
          .stat-number { font-size: 36px; font-weight: bold; color: #667eea; }
          .stat-label { color: #6b7280; font-size: 14px; }
          .button { display: inline-block; background: #667eea; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 20px 0; }
          .footer { text-align: center; margin-top: 20px; color: #6b7280; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🌙 ${displayName}，今天辛苦了！</h1>
          </div>
          <div class="content">
            <p>让我们回顾一下今天的成果：</p>
            <div class="stats">
              <div class="stat">
                <div class="stat-number">${stats.completed}</div>
                <div class="stat-label">已完成</div>
              </div>
              <div class="stat">
                <div class="stat-number">${stats.total}</div>
                <div class="stat-label">总任务</div>
              </div>
              <div class="stat">
                <div class="stat-number">${completionRate}%</div>
                <div class="stat-label">完成率</div>
              </div>
            </div>
            <p>花几分钟时间反思今天：</p>
            <ul>
              <li>📊 查看完成的任务</li>
              <li>💭 思考改进的地方</li>
              <li>📝 为明天做准备</li>
            </ul>
            <a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard/analytics" class="button">查看详细分析</a>
          </div>
          <div class="footer">
            <p>TaskMaster - 量化你的进步</p>
            <p>不想收到此类邮件？在设置中关闭每日回顾提醒。</p>
          </div>
        </div>
      </body>
    </html>
  `;
}

export function getTaskReminderEmailTemplate(displayName: string, task: { title: string; due_date: string }) {
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #f59e0b 0%, #ef4444 100%); color: white; padding: 30px; border-radius: 10px 10px 0 0; }
          .content { background: #ffffff; padding: 30px; border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 10px 10px; }
          .task-box { background: #fef3c7; border-left: 4px solid #f59e0b; padding: 15px; margin: 20px 0; border-radius: 4px; }
          .button { display: inline-block; background: #f59e0b; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 20px 0; }
          .footer { text-align: center; margin-top: 20px; color: #6b7280; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>⏰ 任务提醒</h1>
          </div>
          <div class="content">
            <p>你好 ${displayName}，</p>
            <p>以下任务即将到期：</p>
            <div class="task-box">
              <h3 style="margin: 0 0 10px 0;">${task.title}</h3>
              <p style="margin: 0; color: #6b7280;">截止时间：${task.due_date}</p>
            </div>
            <p>不要忘记完成这个任务哦！</p>
            <a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard" class="button">查看任务</a>
          </div>
          <div class="footer">
            <p>TaskMaster - 量化你的进步</p>
            <p>不想收到此类邮件？在设置中关闭任务提醒。</p>
          </div>
        </div>
      </body>
    </html>
  `;
}
