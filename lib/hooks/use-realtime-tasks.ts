'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Task } from '@/lib/supabase/types';
import { RealtimePostgresChangesPayload } from '@supabase/supabase-js';

/**
 * Supabase 实时订阅 Hook
 * 监听 tasks 表的变化（INSERT, UPDATE, DELETE）并自动更新本地状态
 */
export function useRealtimeTasks(initialTasks: Task[]) {
  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const supabase = createClient();

  useEffect(() => {
    // 初始化时更新任务列表
    setTasks(initialTasks);
  }, [initialTasks]);

  useEffect(() => {
    // 创建实时订阅频道
    const channel = supabase
      .channel('tasks-changes')
      .on(
        'postgres_changes',
        {
          event: '*', // 监听所有事件：INSERT, UPDATE, DELETE
          schema: 'public',
          table: 'tasks',
        },
        (payload: RealtimePostgresChangesPayload<Task>) => {
          console.log('Realtime event:', payload.eventType, payload);

          if (payload.eventType === 'INSERT' && payload.new) {
            // 新增任务
            setTasks((current) => {
              // 避免重复添加
              if (current.some(t => t.id === payload.new.id)) {
                return current;
              }
              return [...current, payload.new as Task];
            });
          }

          if (payload.eventType === 'UPDATE' && payload.new) {
            // 更新任务
            setTasks((current) =>
              current.map((task) =>
                task.id === payload.new.id ? (payload.new as Task) : task
              )
            );
          }

          if (payload.eventType === 'DELETE' && payload.old) {
            // 删除任务
            setTasks((current) =>
              current.filter((task) => task.id !== payload.old.id)
            );
          }
        }
      )
      .subscribe((status) => {
        console.log('Realtime subscription status:', status);
      });

    // 清理：取消订阅
    return () => {
      console.log('Unsubscribing from realtime channel');
      supabase.removeChannel(channel);
    };
  }, [supabase]);

  return tasks;
}
