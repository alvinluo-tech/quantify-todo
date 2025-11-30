'use client';

import { useEffect } from 'react';
import { trackSession } from '@/lib/actions/session-actions';

/**
 * SessionTracker - 自动跟踪用户会话
 * 在用户进入 Dashboard 时自动记录会话信息
 */
export function SessionTracker() {
  useEffect(() => {
    // 跟踪当前会话
    trackSession().catch(error => {
      console.error('Failed to track session:', error);
    });
  }, []); // 只在组件挂载时执行一次

  return null; // 此组件不渲染任何内容
}
