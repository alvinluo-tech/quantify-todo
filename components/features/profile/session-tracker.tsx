'use client';

import { useEffect, useRef } from 'react';
import { trackSession } from '@/lib/actions/session-actions';

/**
 * SessionTracker - 自动跟踪用户会话
 * 在用户进入 Dashboard 时自动记录会话信息
 */
export function SessionTracker() {
  const hasTracked = useRef(false);

  useEffect(() => {
    // 防止重复跟踪
    if (hasTracked.current) {
      console.log('[SessionTracker] Already tracked, skipping');
      return;
    }

    const track = async () => {
      console.log('[SessionTracker] Starting session tracking...');
      try {
        const result = await trackSession();
        console.log('[SessionTracker] Track result:', result);
        
        if (result.success) {
          hasTracked.current = true;
          if ((result as any).created) {
            console.log('✅ New session created');
          } else if ((result as any).updated) {
            console.log('✅ Existing session updated');
          } else {
            console.log('✅ Session tracked');
          }
        } else {
          console.error('❌ Failed to track session:', result.error);
          
          // 如果失败，3秒后重试一次
          setTimeout(async () => {
            if (!hasTracked.current) {
              console.log('[SessionTracker] Retrying...');
              const retryResult = await trackSession();
              if (retryResult.success) {
                hasTracked.current = true;
                console.log('✅ Session tracked on retry');
              } else {
                console.error('❌ Retry failed:', retryResult.error);
              }
            }
          }, 3000);
        }
      } catch (error) {
        console.error('❌ Error tracking session:', error);
      }
    };

    track();
  }, []); // 只在组件挂载时执行一次

  return null; // 此组件不渲染任何内容
}
