'use client';

import { useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { useTranslations } from '@/lib/contexts/i18n-context';

interface ActivityHeatmapProps {
  tasks: any[];
}

export function ActivityHeatmap({ tasks }: ActivityHeatmapProps) {
  const t = useTranslations('analytics');
  
  const heatmapData = useMemo(() => {
    const last30Days = Array.from({ length: 30 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - (29 - i));
      date.setHours(0, 0, 0, 0);
      return date;
    });
    
    return last30Days.map(date => {
      const nextDay = new Date(date);
      nextDay.setDate(nextDay.getDate() + 1);
      
      // Count tasks completed on this day
      const completedTasks = tasks.filter(task => {
        if (task.status !== 'done') return false;
        const updatedAt = new Date(task.updated_at);
        return updatedAt >= date && updatedAt < nextDay;
      }).length;
      
      // Sum estimated time for completed tasks
      const hoursLogged = tasks
        .filter(task => {
          if (task.status !== 'done') return false;
          const updatedAt = new Date(task.updated_at);
          return updatedAt >= date && updatedAt < nextDay;
        })
        .reduce((sum, task) => sum + (task.estimated_time || 0), 0) / 60;
      
      const activity = completedTasks + Math.round(hoursLogged);
      
      return {
        date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        completedTasks,
        hoursLogged: Math.round(hoursLogged * 10) / 10,
        activity,
      };
    });
  }, [tasks]);
  
  const maxActivity = Math.max(...heatmapData.map(d => d.activity), 1);
  
  const getColor = (value: number) => {
    const intensity = value / maxActivity;
    if (intensity === 0) return '#f3f4f6';
    if (intensity < 0.25) return '#dbeafe';
    if (intensity < 0.5) return '#93c5fd';
    if (intensity < 0.75) return '#60a5fa';
    return '#3b82f6';
  };
  
  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('activityHeatmap')}</CardTitle>
        <CardDescription>{t('last30Days')}</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={heatmapData} barGap={2}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" vertical={false} />
            <XAxis 
              dataKey="date" 
              angle={-45}
              textAnchor="end"
              height={80}
              interval={2}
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
                      <p className="font-semibold text-gray-900 dark:text-gray-50 mb-1">{data.date}</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">{t('completed')}: {data.completedTasks} tasks</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Time: {data.hoursLogged}h logged</p>
                    </div>
                  );
                }
                return null;
              }}
            />
            <Bar dataKey="activity" radius={[8, 8, 0, 0]} maxBarSize={40}>
              {heatmapData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={getColor(entry.activity)} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
