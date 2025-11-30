'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { sendTestEmail, sendMorningPlannerNotification, sendDailyReviewNotification } from '@/lib/actions/notification-actions';
import { Loader2, Mail, Send, CheckCircle, XCircle } from 'lucide-react';

export function EmailTester() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);

  const handleSendTest = async (type: 'test' | 'morning' | 'review') => {
    setLoading(true);
    setResult(null);
    
    try {
      let res;
      switch (type) {
        case 'test':
          res = await sendTestEmail();
          break;
        case 'morning':
          res = await sendMorningPlannerNotification();
          break;
        case 'review':
          res = await sendDailyReviewNotification();
          break;
      }
      setResult(res);
    } catch (error) {
      setResult({ success: false, error: String(error) });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="p-6">
      <div className="flex items-center gap-2 mb-4">
        <Mail className="w-5 h-5" />
        <h3 className="text-lg font-semibold">📧 邮件测试工具</h3>
      </div>
      
      <div className="space-y-3">
        <Button 
          onClick={() => handleSendTest('test')} 
          disabled={loading}
          className="w-full justify-start"
        >
          {loading ? (
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          ) : (
            <Send className="w-4 h-4 mr-2" />
          )}
          发送测试邮件
        </Button>
        
        <Button 
          onClick={() => handleSendTest('morning')} 
          disabled={loading}
          variant="outline"
          className="w-full justify-start"
        >
          {loading ? (
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          ) : (
            <span className="mr-2">☀️</span>
          )}
          发送晨间计划通知
        </Button>
        
        <Button 
          onClick={() => handleSendTest('review')} 
          disabled={loading}
          variant="outline"
          className="w-full justify-start"
        >
          {loading ? (
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          ) : (
            <span className="mr-2">🌙</span>
          )}
          发送每日回顾通知
        </Button>
      </div>

      {result && (
        <div className={`mt-4 p-4 rounded-lg border ${
          result.success 
            ? 'bg-green-50 border-green-200 text-green-800 dark:bg-green-950 dark:border-green-800 dark:text-green-200' 
            : 'bg-red-50 border-red-200 text-red-800 dark:bg-red-950 dark:border-red-800 dark:text-red-200'
        }`}>
          <div className="flex items-center gap-2">
            {result.success ? (
              <CheckCircle className="w-5 h-5" />
            ) : (
              <XCircle className="w-5 h-5" />
            )}
            <p className="font-semibold">
              {result.success ? '发送成功！' : '发送失败'}
            </p>
          </div>
          {result.success && (
            <p className="text-sm mt-2">
              请检查你的邮箱（包括垃圾邮件文件夹）
            </p>
          )}
          {result.messageId && (
            <p className="text-xs mt-1 font-mono opacity-70">
              ID: {result.messageId}
            </p>
          )}
          {result.error && (
            <p className="text-sm mt-2">
              错误: {result.error}
            </p>
          )}
        </div>
      )}

      <div className="mt-4 p-3 bg-muted rounded-lg text-sm text-muted-foreground">
        <p className="font-medium mb-1">💡 提示：</p>
        <ul className="list-disc list-inside space-y-1 text-xs">
          <li>确保个人资料中已启用邮件通知</li>
          <li>邮件可能需要 1-2 分钟到达</li>
          <li>如果未收到，请检查垃圾邮件文件夹</li>
        </ul>
      </div>
    </Card>
  );
}
