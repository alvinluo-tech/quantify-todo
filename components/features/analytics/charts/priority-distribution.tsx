'use client';

import { useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { useTranslations } from '@/lib/contexts/i18n-context';

interface PriorityDistributionProps {
  tasks: any[];
}

const PRIORITY_COLORS = ['#e5e7eb', '#93c5fd', '#fb923c', '#f87171'];

export function PriorityDistribution({ tasks }: PriorityDistributionProps) {
  const t = useTranslations('analytics');
  
  const PRIORITY_LABELS = [t('low'), t('medium'), t('high'), t('urgent')];
  
  const priorityData = useMemo(() => {
    const counts = [0, 0, 0, 0];
    const completed = [0, 0, 0, 0];
    
    tasks.forEach(task => {
      if (task.priority >= 0 && task.priority <= 3) {
        counts[task.priority]++;
        if (task.status === 'done') {
          completed[task.priority]++;
        }
      }
    });
    
    return counts.map((count, index) => ({
      priority: PRIORITY_LABELS[index],
      total: count,
      completed: completed[index],
      pending: count - completed[index],
      completionRate: count > 0 ? Math.round((completed[index] / count) * 100) : 0,
    }));
  }, [tasks]);
  
  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('priorityDistribution')}</CardTitle>
        <CardDescription>{t('priorityBreakdown')}</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={priorityData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" vertical={false} />
            <XAxis 
              dataKey="priority" 
              tick={{ fill: '#6b7280', fontSize: 12 }}
              axisLine={{ stroke: '#e5e7eb' }}
            />
            <YAxis 
              tick={{ fill: '#6b7280', fontSize: 12 }}
              axisLine={{ stroke: '#e5e7eb' }}
            />
            <Tooltip 
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  const data = payload[0].payload;
                  return (
                    <div className="rounded-lg border border-gray-200 bg-white p-3 shadow-xl dark:bg-gray-900 dark:border-gray-700">
                      <p className="font-semibold text-gray-900 dark:text-gray-50 mb-2">{data.priority}</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Total: {data.total} tasks</p>
                      <p className="text-sm text-green-600 dark:text-green-400">{t('completed')}: {data.completed}</p>
                      <p className="text-sm text-blue-600 dark:text-blue-400">{t('pending')}: {data.pending}</p>
                      <p className="text-sm font-semibold text-gray-700 dark:text-gray-300 mt-1">
                        {t('completionRate2')}: {data.completionRate}%
                      </p>
                    </div>
                  );
                }
                return null;
              }}
            />
            <Bar dataKey="completed" stackId="a" fill="#34d399" radius={[0, 0, 0, 0]} />
            <Bar dataKey="pending" stackId="a" radius={[8, 8, 0, 0]}>
              {priorityData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={PRIORITY_COLORS[index]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
        
        <div className="mt-4 sm:mt-6 grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3 lg:gap-4">
          {priorityData.map((item, index) => (
            <div key={item.priority} className="text-center p-3 rounded-lg bg-gray-50 dark:bg-gray-900">
              <div 
                className="w-3 h-3 rounded-full mx-auto mb-2" 
                style={{ backgroundColor: PRIORITY_COLORS[index] }}
              />
              <div className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">
                {item.priority}
              </div>
              <div className="text-lg sm:text-xl lg:text-2xl font-bold text-gray-900 dark:text-gray-50">
                {item.total}
              </div>
              <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                {item.completionRate}% done
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
