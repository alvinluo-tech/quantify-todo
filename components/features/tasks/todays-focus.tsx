'use client';

import { useMemo } from 'react';
import { getTodaysTasks, filterByEstimatedTime, filterByEnergyLevel, sortByScore } from '@/lib/utils/task-scoring';
import { Task } from '@/types/task';
import { TaskItem } from './task-item';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Clock, Zap, Target } from 'lucide-react';
import { useUIStore } from '@/lib/store/ui-store';
import { useTranslations } from '@/lib/contexts/i18n-context';

interface TodaysFocusProps {
  tasks: Task[];
  onUpdateTask?: (taskId: string, data: Partial<Task>) => void;
  onUpdateProgress?: (taskId: string, progress: number) => void;
  onDeleteTask?: (taskId: string) => void;
}

export function TodaysFocus({ tasks, onUpdateTask, onUpdateProgress, onDeleteTask }: TodaysFocusProps) {
  const t = useTranslations('todaysFocus');
  // 使用 Zustand 管理快速过滤器（全局 UI 状态）
  const { quickFilter, setQuickFilter } = useUIStore();
  
  const todaysTasks = useMemo(() => {
    let filtered = getTodaysTasks(tasks);
    
    // Apply quick filters
    switch (quickFilter) {
      case 'quick':
        filtered = filterByEstimatedTime(filtered, 30);
        break;
      case 'high_focus':
        filtered = filterByEnergyLevel(filtered, 'high_focus');
        break;
      case 'low_energy':
        filtered = filterByEnergyLevel(filtered, 'low_energy');
        break;
    }
    
    // Sort by computed score
    return sortByScore(filtered);
  }, [tasks, quickFilter]);
  
  const stats = useMemo(() => {
    const total = todaysTasks.length;
    const completed = todaysTasks.filter(t => t.status === 'done').length;
    const inProgress = todaysTasks.filter(t => t.status === 'in-progress' || t.status === 'todo').length;
    const totalTime = todaysTasks
      .filter(t => t.status !== 'done' && t.estimated_time)
      .reduce((sum, t) => sum + (t.estimated_time || 0), 0);
    
    return { total, completed, inProgress, totalTime };
  }, [todaysTasks]);
  
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">{t('title')}</CardTitle>
          <CardDescription>
            {t('description')}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Stats Dashboard */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 lg:gap-6 p-1">
            <div className="flex flex-col items-center justify-center py-2 sm:py-3">
              <Target className="text-blue-600 dark:text-blue-400 mb-1.5 sm:mb-2" size={18} />
              <div className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-gray-50">
                {stats.total}
              </div>
              <div className="text-xs font-medium text-gray-500 dark:text-gray-400 mt-1">{t('totalTasks')}</div>
            </div>
            <div className="flex flex-col items-center justify-center py-2 sm:py-3">
              <div className="w-5 h-5 rounded-full bg-green-500 flex items-center justify-center mb-1.5 sm:mb-2">
                <div className="w-2 h-2 rounded-full bg-white"></div>
              </div>
              <div className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-gray-50">
                {stats.completed}
              </div>
              <div className="text-xs font-medium text-gray-500 dark:text-gray-400 mt-1">{t('completed')}</div>
            </div>
            <div className="flex flex-col items-center justify-center py-2 sm:py-3">
              <Zap className="text-orange-500 dark:text-orange-400 mb-1.5 sm:mb-2" size={18} />
              <div className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-gray-50">
                {stats.inProgress}
              </div>
              <div className="text-xs font-medium text-gray-500 dark:text-gray-400 mt-1">{t('inProgress')}</div>
            </div>
            <div className="flex flex-col items-center justify-center py-2 sm:py-3">
              <Clock className="text-purple-600 dark:text-purple-400 mb-1.5 sm:mb-2" size={18} />
              <div className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-gray-50">
                {Math.round(stats.totalTime / 60)}h
              </div>
              <div className="text-xs font-medium text-gray-500 dark:text-gray-400 mt-1">{t('estTime')}</div>
            </div>
          </div>
          
          {/* Quick filters */}
          <div className="flex flex-wrap gap-1.5 sm:gap-2">
            <Button
              size="sm"
              variant={quickFilter === 'all' ? 'default' : 'outline'}
              onClick={() => setQuickFilter('all')}
            >
              <Target size={16} className="mr-1" />
              {t('allTasks')}
            </Button>
            <Button
              size="sm"
              variant={quickFilter === 'quick' ? 'default' : 'outline'}
              onClick={() => setQuickFilter('quick')}
            >
              <Clock size={16} className="mr-1" />
              {t('quickTasks')}
            </Button>
            <Button
              size="sm"
              variant={quickFilter === 'high_focus' ? 'default' : 'outline'}
              onClick={() => setQuickFilter('high_focus')}
            >
              <Zap size={16} className="mr-1" />
              {t('highFocus')}
            </Button>
            <Button
              size="sm"
              variant={quickFilter === 'low_energy' ? 'default' : 'outline'}
              onClick={() => setQuickFilter('low_energy')}
            >
              {t('lowEnergy')}
            </Button>
          </div>
        </CardContent>
      </Card>
      
      {/* Task list */}
      <div className="space-y-3">
        {todaysTasks.length === 0 ? (
          <Card className="p-12 text-center border border-gray-200 dark:border-gray-800 shadow-sm">
            <div className="mx-auto max-w-md space-y-5">
              <div className="text-6xl">🎯</div>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-gray-50">{t('noTasksToday')}</h3>
              <p className="text-gray-600 dark:text-gray-400">
                {t('allCaughtUp')}
              </p>
              <Button 
                size="lg" 
                onClick={() => useUIStore.getState().openModal('morningPlanner')}
                className="mt-4"
              >
                <Target size={18} className="mr-2" />
                {t('startPlanning')}
              </Button>
            </div>
          </Card>
        ) : (
          todaysTasks.map((task) => (
            <TaskItem 
              key={task.id} 
              task={task} 
              allTasks={tasks}
              onUpdateTask={onUpdateTask}
              onUpdateProgress={onUpdateProgress}
              onDeleteTask={onDeleteTask}
            />
          ))
        )}
      </div>
    </div>
  );
}
