'use client';

import { MorningPlanner } from '@/components/features/planning/morning-planner';
import { DailyReview } from '@/components/features/planning/daily-review';
import { useUIStore } from '@/lib/store/ui-store';
import { useTimeCheck, useMorningPlanner, useDailyReview } from '@/lib/hooks/use-time-check';
import { useEffect, useState } from 'react';
import { Task } from '@/lib/supabase/types';
import { createClient } from '@/lib/supabase/client';

export function GlobalModals() {
  const { modals, closeModal } = useUIStore();
  const { showMorningPlanner: shouldShowMorning, showDailyReview: shouldShowReview } = useTimeCheck();
  const morningPlanner = useMorningPlanner();
  const dailyReview = useDailyReview();
  const [tasks, setTasks] = useState<Task[]>([]);
  
  // 获取任务数据
  useEffect(() => {
    const fetchTasks = async () => {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      
      if (user) {
        const { data } = await supabase
          .from('tasks')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false });
        
        if (data) {
          setTasks(data as Task[]);
        }
      }
    };
    
    // 当模态框打开时获取最新数据
    if (modals.morningPlanner || morningPlanner.isOpen || modals.dailyReview || dailyReview.isOpen) {
      fetchTasks();
    }
  }, [modals.morningPlanner, morningPlanner.isOpen, modals.dailyReview, dailyReview.isOpen]);
  
  // 自动打开逻辑
  useEffect(() => {
    if (shouldShowMorning && !morningPlanner.isOpen && !morningPlanner.hasShownToday) {
      morningPlanner.open();
    }
  }, [shouldShowMorning, morningPlanner.isOpen, morningPlanner.hasShownToday]);
  
  useEffect(() => {
    if (shouldShowReview && !dailyReview.isOpen) {
      dailyReview.open();
    }
  }, [shouldShowReview, dailyReview.isOpen]);
  
  return (
    <>
      <MorningPlanner 
        open={morningPlanner.isOpen || modals.morningPlanner} 
        onClose={() => {
          morningPlanner.close();
          closeModal('morningPlanner');
        }} 
        tasks={tasks} 
      />
      <DailyReview 
        open={dailyReview.isOpen || modals.dailyReview} 
        onClose={() => {
          dailyReview.close();
          closeModal('dailyReview');
        }} 
        tasks={tasks} 
      />
    </>
  );
}
