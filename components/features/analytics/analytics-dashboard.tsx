'use client';

import { ActivityHeatmap } from './charts/activity-heatmap';
import { TaskStatusChart } from './charts/task-status-chart';
import { PriorityDistribution } from './charts/priority-distribution';
import { CompletionTrend } from './charts/completion-trend';
import { ProductivityMetrics } from './charts/productivity-metrics';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useTranslations } from '@/lib/contexts/i18n-context';

interface AnalyticsDashboardProps {
  tasks: any[];
}

export function AnalyticsDashboard({ tasks }: AnalyticsDashboardProps) {
  const t = useTranslations('analytics');
  
  return (
    <div className="space-y-4 sm:space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-xl sm:text-2xl font-bold">{t('title')}</CardTitle>
          <CardDescription className="text-sm sm:text-base">
            {t('description')}
          </CardDescription>
        </CardHeader>
      </Card>
      
      {/* Key Metrics */}
      <ProductivityMetrics tasks={tasks} />
      
      {/* Completion Trend */}
      <CompletionTrend tasks={tasks} />
      
      {/* Grid Layout for Status and Priority */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        <TaskStatusChart tasks={tasks} />
        <PriorityDistribution tasks={tasks} />
      </div>
      
      {/* Activity Heatmap */}
      <ActivityHeatmap tasks={tasks} />
    </div>
  );
}
