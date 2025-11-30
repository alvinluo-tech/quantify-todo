'use client';

import { useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Clock, Zap, Target, TrendingUp } from 'lucide-react';
import { useTranslations } from '@/lib/contexts/i18n-context';

interface ProductivityMetricsProps {
  tasks: any[];
}

export function ProductivityMetrics({ tasks }: ProductivityMetricsProps) {
  const t = useTranslations('analytics');
  
  const metrics = useMemo(() => {
    const completedTasks = tasks.filter(t => t.status === 'done');
    const inProgressTasks = tasks.filter(t => t.status === 'in-progress');
    
    // Completion rate
    const completionRate = tasks.length > 0 
      ? Math.round((completedTasks.length / tasks.length) * 100) 
      : 0;
    
    // Average completion time (days from creation to completion)
    const avgCompletionTime = completedTasks.length > 0
      ? completedTasks.reduce((sum, task) => {
          const created = new Date(task.created_at);
          const updated = new Date(task.updated_at);
          const days = (updated.getTime() - created.getTime()) / (1000 * 60 * 60 * 24);
          return sum + days;
        }, 0) / completedTasks.length
      : 0;
    
    // Tasks completed this week
    const weekStart = new Date();
    weekStart.setDate(weekStart.getDate() - 7);
    const completedThisWeek = completedTasks.filter(task => {
      const updated = new Date(task.updated_at);
      return updated >= weekStart;
    }).length;
    
    // Total estimated time (completed tasks)
    const totalTimeLogged = completedTasks.reduce((sum, task) => {
      return sum + (task.estimated_time || 0);
    }, 0);
    
    return {
      completionRate,
      avgCompletionTime: avgCompletionTime.toFixed(1),
      completedThisWeek,
      totalTimeLogged: Math.round(totalTimeLogged / 60),
      inProgressCount: inProgressTasks.length,
    };
  }, [tasks]);
  
  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('title')}</CardTitle>
        <CardDescription>{t('description')}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div className="p-3 sm:p-4 lg:p-5 rounded-lg bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-950/30 dark:to-blue-900/30 border border-blue-200 dark:border-blue-800">
            <div className="flex items-center justify-between mb-2 sm:mb-3">
              <Target className="text-blue-600 dark:text-blue-400" size={20} />
              <div className="text-[10px] sm:text-xs font-semibold text-blue-600 dark:text-blue-400 bg-blue-100 dark:bg-blue-900/50 px-1.5 sm:px-2 py-0.5 sm:py-1 rounded">
                Overall
              </div>
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-gray-50 mb-1">
              {metrics.completionRate}%
            </div>
            <div className="text-xs font-medium text-gray-600 dark:text-gray-400">
              {t('completionRate')}
            </div>
          </div>
          
          <div className="p-3 sm:p-4 lg:p-5 rounded-lg bg-gradient-to-br from-green-50 to-green-100 dark:from-green-950/30 dark:to-green-900/30 border border-green-200 dark:border-green-800">
            <div className="flex items-center justify-between mb-2 sm:mb-3">
              <TrendingUp className="text-green-600 dark:text-green-400" size={20} />
              <div className="text-[10px] sm:text-xs font-semibold text-green-600 dark:text-green-400 bg-green-100 dark:bg-green-900/50 px-1.5 sm:px-2 py-0.5 sm:py-1 rounded">
                7 {t('days')}
              </div>
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-gray-50 mb-1">
              {metrics.completedThisWeek}
            </div>
            <div className="text-xs font-medium text-gray-600 dark:text-gray-400">
              {t('completedThisWeek')}
            </div>
          </div>
          
          <div className="p-3 sm:p-4 lg:p-5 rounded-lg bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-950/30 dark:to-purple-900/30 border border-purple-200 dark:border-purple-800">
            <div className="flex items-center justify-between mb-2 sm:mb-3">
              <Clock className="text-purple-600 dark:text-purple-400" size={20} />
              <div className="text-[10px] sm:text-xs font-semibold text-purple-600 dark:text-purple-400 bg-purple-100 dark:bg-purple-900/50 px-1.5 sm:px-2 py-0.5 sm:py-1 rounded">
                Avg
              </div>
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-gray-50 mb-1">
              {metrics.avgCompletionTime}
            </div>
            <div className="text-xs font-medium text-gray-600 dark:text-gray-400">
              {t('avgCompletionTime')}
            </div>
          </div>
          
          <div className="p-3 sm:p-4 lg:p-5 rounded-lg bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-950/30 dark:to-orange-900/30 border border-orange-200 dark:border-orange-800">
            <div className="flex items-center justify-between mb-2 sm:mb-3">
              <Zap className="text-orange-600 dark:text-orange-400" size={20} />
              <div className="text-[10px] sm:text-xs font-semibold text-orange-600 dark:text-orange-400 bg-orange-100 dark:bg-orange-900/50 px-1.5 sm:px-2 py-0.5 sm:py-1 rounded">
                Total
              </div>
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-gray-50 mb-1">
              {metrics.totalTimeLogged}h
            </div>
            <div className="text-xs font-medium text-gray-600 dark:text-gray-400">
              {t('totalTimeLogged')}
            </div>
          </div>
        </div>
        
        <div className="mt-4 sm:mt-6 p-3 sm:p-4 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm sm:text-base font-semibold text-gray-700 dark:text-gray-300">
                {t('activeInProgress')}
              </div>
              <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                {t('description')}
              </div>
            </div>
            <div className="text-3xl sm:text-4xl font-extrabold text-blue-600 dark:text-blue-400">
              {metrics.inProgressCount}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
