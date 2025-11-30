'use client';

import { useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { useTranslations } from '@/lib/contexts/i18n-context';

interface TaskStatusChartProps {
  tasks: any[];
}

const COLORS = {
  todo: '#93c5fd',
  'in-progress': '#60a5fa',
  done: '#34d399',
};

export function TaskStatusChart({ tasks }: TaskStatusChartProps) {
  const t = useTranslations('analytics');
  
  const STATUS_LABELS = {
    todo: t('todo'),
    'in-progress': t('inProgress'),
    done: t('completed'),
  };
  
  const statusData = useMemo(() => {
    const counts = {
      todo: 0,
      'in-progress': 0,
      done: 0,
    };
    
    tasks.forEach(task => {
      if (counts[task.status as keyof typeof counts] !== undefined) {
        counts[task.status as keyof typeof counts]++;
      }
    });
    
    return Object.entries(counts).map(([status, count]) => ({
      name: STATUS_LABELS[status as keyof typeof STATUS_LABELS],
      value: count,
      status,
    }));
  }, [tasks]);
  
  const total = statusData.reduce((sum, item) => sum + item.value, 0);
  
  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('taskStatus')}</CardTitle>
        <CardDescription>{t('statusOverview')}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={statusData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name}: ${((percent || 0) * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {statusData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[entry.status as keyof typeof COLORS]} />
                ))}
              </Pie>
              <Tooltip 
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0];
                    return (
                      <div className="rounded-lg border border-gray-200 bg-white p-3 shadow-xl dark:bg-gray-900 dark:border-gray-700">
                        <p className="font-semibold text-gray-900 dark:text-gray-50">{data.name}</p>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {data.value} tasks ({((data.value as number / total) * 100).toFixed(1)}%)
                        </p>
                      </div>
                    );
                  }
                  return null;
                }}
              />
            </PieChart>
          </ResponsiveContainer>
          
          <div className="flex flex-col justify-center space-y-4">
            {statusData.map((item) => (
              <div key={item.status} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div 
                    className="w-4 h-4 rounded-sm" 
                    style={{ backgroundColor: COLORS[item.status as keyof typeof COLORS] }}
                  />
                  <span className="font-medium text-gray-900 dark:text-gray-50">{item.name}</span>
                </div>
                <span className="text-2xl font-bold text-gray-900 dark:text-gray-50">{item.value}</span>
              </div>
            ))}
            <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-gray-600 dark:text-gray-400">{t('totalTasks')}</span>
                <span className="text-2xl font-extrabold text-gray-900 dark:text-gray-50">{total}</span>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
