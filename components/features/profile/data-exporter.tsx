'use client';

import { useState, useTransition } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Download, FileJson, ListTodo, Settings } from 'lucide-react';
import { exportUserData, exportTasksOnly, exportPreferencesOnly } from '@/lib/actions/export-actions';
import { useTranslations } from '@/lib/contexts/i18n-context';

export function DataExporter() {
  const [isPending, startTransition] = useTransition();
  const [message, setMessage] = useState('');
  const t = useTranslations('export');

  const downloadJSON = (data: any, filename: string) => {
    const jsonString = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleExportAll = () => {
    startTransition(async () => {
      const result = await exportUserData();
      if (result.success && result.data) {
        const timestamp = new Date().toISOString().split('T')[0];
        downloadJSON(result.data, `taskmaster-export-${timestamp}.json`);
        setMessage(t('exportSuccess'));
      } else {
        setMessage(`${t('exportError')} ${result.error || t('exportFailed')}`);
      }
      setTimeout(() => setMessage(''), 3000);
    });
  };

  const handleExportTasks = () => {
    startTransition(async () => {
      const result = await exportTasksOnly();
      if (result.success && result.data) {
        const timestamp = new Date().toISOString().split('T')[0];
        downloadJSON(result.data, `taskmaster-tasks-${timestamp}.json`);
        setMessage(t('tasksExportSuccess'));
      } else {
        setMessage(`${t('exportError')} ${result.error || t('exportFailed')}`);
      }
      setTimeout(() => setMessage(''), 3000);
    });
  };

  const handleExportPreferences = () => {
    startTransition(async () => {
      const result = await exportPreferencesOnly();
      if (result.success && result.data) {
        const timestamp = new Date().toISOString().split('T')[0];
        downloadJSON(result.data, `taskmaster-preferences-${timestamp}.json`);
        setMessage(t('preferencesExportSuccess'));
      } else {
        setMessage(`${t('exportError')} ${result.error || t('exportFailed')}`);
      }
      setTimeout(() => setMessage(''), 3000);
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Download className="h-5 w-5" />
          {t('title')}
        </CardTitle>
        <CardDescription>
          {t('description')}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {message && (
          <div className="p-3 rounded-lg bg-muted text-sm">
            {message}
          </div>
        )}

        <div className="grid gap-3 sm:grid-cols-3">
          <Button
            variant="outline"
            className="h-auto py-4 flex-col gap-2"
            onClick={handleExportAll}
            disabled={isPending}
          >
            <FileJson className="h-6 w-6" />
            <div className="text-center">
              <div className="font-medium">{t('exportAll')}</div>
              <div className="text-xs text-muted-foreground mt-1">
                {t('exportAllDesc')}
              </div>
            </div>
          </Button>

          <Button
            variant="outline"
            className="h-auto py-4 flex-col gap-2"
            onClick={handleExportTasks}
            disabled={isPending}
          >
            <ListTodo className="h-6 w-6" />
            <div className="text-center">
              <div className="font-medium">{t('exportTasks')}</div>
              <div className="text-xs text-muted-foreground mt-1">
                {t('exportTasksDesc')}
              </div>
            </div>
          </Button>

          <Button
            variant="outline"
            className="h-auto py-4 flex-col gap-2"
            onClick={handleExportPreferences}
            disabled={isPending}
          >
            <Settings className="h-6 w-6" />
            <div className="text-center">
              <div className="font-medium">{t('exportPreferences')}</div>
              <div className="text-xs text-muted-foreground mt-1">
                {t('exportPreferencesDesc')}
              </div>
            </div>
          </Button>
        </div>

        <div className="p-4 rounded-lg bg-muted/50 text-sm space-y-2">
          <h4 className="font-medium">{t('instructionsTitle')}</h4>
          <ul className="space-y-1 text-muted-foreground ml-4">
            <li>{t('instruction1')}</li>
            <li>{t('instruction2')}</li>
            <li>{t('instruction3')}</li>
            <li>{t('instruction4')}</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}
