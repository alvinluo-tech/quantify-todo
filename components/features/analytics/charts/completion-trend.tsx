'use client';

import { useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { useTranslations } from '@/lib/contexts/i18n-context';

interface CompletionTrendProps {
  tasks: any[];
}

export function CompletionTrend({ tasks }: CompletionTrendProps) {
  const t = useTranslations('analytics');
  
  const trendData = useMemo(() => {
    const last14Days = Array.from({ length: 14 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - (13 - i));
      date.setHours(0, 0, 0, 0);
      return date;
    });
    
    return last14Days.map(date => {
      const nextDay = new Date(date);
      nextDay.setDate(nextDay.getDate() + 1);
      
      // Tasks completed on this day
      const completed = tasks.filter(task => {
        if (task.status !== 'done') return false;
        const updatedAt = new Date(task.updated_at);
        return updatedAt >= date && updatedAt < nextDay;
      }).length;
      
      // Tasks created on this day
      const created = tasks.filter(task => {
        const createdAt = new Date(task.created_at);
        return createdAt >= date && createdAt < nextDay;
      }).length;
      
      return {
        date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        completed,
        created,
      };
    });
  }, [tasks]);
  
  const totalCompleted = trendData.reduce((sum, day) => sum + day.completed, 0);
  const totalCreated = trendData.reduce((sum, day) => sum + day.created, 0);
  const avgCompleted = (totalCompleted / 14).toFixed(1);
  const avgCreated = (totalCreated / 14).toFixed(1);
  
  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('completionTrend')}</CardTitle>
        <CardDescription>{t('last14Days')}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-3 sm:gap-4 mb-4 sm:mb-6">
          <div className="p-4 rounded-lg bg-green-50 dark:bg-green-950/30 border border-green-200 dark:border-green-800">
            <div className="text-xs sm:text-sm font-medium text-green-700 dark:text-green-300 mb-1">
              {t('avgCompletedPerDay')}
            </div>
            <div className="text-2xl sm:text-3xl font-bold text-green-600 dark:text-green-400">
              {avgCompleted}
            </div>
          </div>
          <div className="p-4 rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800">
            <div className="text-xs sm:text-sm font-medium text-blue-700 dark:text-blue-300 mb-1">
              {t('avgCreatedPerDay')}
            </div>
            <div className="text-2xl sm:text-3xl font-bold text-blue-600 dark:text-blue-400">
              {avgCreated}
            </div>
          </div>
        </div>
        
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={trendData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" vertical={false} />
            <XAxis 
              dataKey="date" 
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
                  return (
                    <div className="rounded-lg border border-gray-200 bg-white p-3 shadow-xl dark:bg-gray-900 dark:border-gray-700">
                      <p className="font-semibold text-gray-900 dark:text-gray-50 mb-1">
                        {payload[0].payload.date}
                      </p>
                      <p className="text-sm text-green-600 dark:text-green-400">
                        {t('completed')}: {payload[0].value}
                      </p>
                      <p className="text-sm text-blue-600 dark:text-blue-400">
                        Created: {payload[1].value}
                      </p>
                    </div>
                  );
                }
                return null;
              }}
            />
            <Legend 
              wrapperStyle={{ paddingTop: '20px' }}
              iconType="line"
            />
            <Line 
              type="monotone" 
              dataKey="completed" 
              stroke="#34d399" 
              strokeWidth={3}
              dot={{ fill: '#34d399', r: 4 }}
              activeDot={{ r: 6 }}
              name={t('completed')}
            />
            <Line 
              type="monotone" 
              dataKey="created" 
              stroke="#60a5fa" 
              strokeWidth={3}
              dot={{ fill: '#60a5fa', r: 4 }}
              activeDot={{ r: 6 }}
              name="Created"
            />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
