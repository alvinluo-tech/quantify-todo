'use client';

import { useState, useEffect, useTransition } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Monitor, Smartphone, Tablet, MapPin, Clock, X } from 'lucide-react';
import { getUserSessions, revokeSession, revokeAllOtherSessions } from '@/lib/actions/session-actions';
import { formatDistanceToNow } from 'date-fns';
import { zhCN, enUS } from 'date-fns/locale';
import { useTranslations, useI18n } from '@/lib/contexts/i18n-context';

interface Session {
  id: string;
  session_id: string;
  ip_address: string | null;
  user_agent: string | null;
  device_type: string | null;
  browser: string | null;
  os: string | null;
  country: string | null;
  city: string | null;
  last_active: string;
  created_at: string;
  is_current: boolean;
}

export function SessionsManager() {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [isPending, startTransition] = useTransition();
  const [message, setMessage] = useState('');
  const { locale } = useI18n();
  const t = useTranslations('sessions');

  useEffect(() => {
    loadSessions();
  }, []);

  const loadSessions = async () => {
    const result = await getUserSessions();
    if (result.success) {
      setSessions(result.data);
    }
  };

  const handleRevokeSession = async (sessionId: string) => {
    if (!confirm(t('confirmRevoke'))) return;

    startTransition(async () => {
      const result = await revokeSession(sessionId);
      if (result.success) {
        setMessage(t('revokeSuccess'));
        await loadSessions();
      } else {
        setMessage(`${t('revokeError')} ${result.error}`);
      }
      setTimeout(() => setMessage(''), 3000);
    });
  };

  const handleRevokeAll = async () => {
    if (!confirm(t('confirmRevokeAll'))) return;

    startTransition(async () => {
      const result = await revokeAllOtherSessions();
      if (result.success) {
        setMessage(t('revokeAllSuccess'));
        await loadSessions();
      } else {
        setMessage(`${t('revokeError')} ${result.error}`);
      }
      setTimeout(() => setMessage(''), 3000);
    });
  };

  const getDeviceIcon = (deviceType: string | null) => {
    switch (deviceType?.toLowerCase()) {
      case 'mobile':
        return <Smartphone className="h-5 w-5" />;
      case 'tablet':
        return <Tablet className="h-5 w-5" />;
      default:
        return <Monitor className="h-5 w-5" />;
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>{t('title')}</CardTitle>
            <CardDescription>{t('description')}</CardDescription>
          </div>
          {sessions.filter(s => !s.is_current).length > 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleRevokeAll}
              disabled={isPending}
            >
              {t('revokeAll')}
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* 说明提示 */}
        <div className="p-3 rounded-lg bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 text-sm text-blue-800 dark:text-blue-200">
          <p className="flex items-start gap-2">
            <span className="mt-0.5">ℹ️</span>
            <span>{t('note')}</span>
          </p>
        </div>

        {message && (
          <div className="p-3 rounded-lg bg-muted text-sm">
            {message}
          </div>
        )}

        {sessions.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <p>{t('noSessions')}</p>
          </div>
        ) : (
          <div className="space-y-3">
            {sessions.map((session) => (
              <div
                key={session.id}
                className={`flex items-start gap-4 p-4 rounded-lg border ${
                  session.is_current ? 'bg-primary/5 border-primary' : 'bg-card'
                }`}
              >
                <div className="mt-1 text-muted-foreground">
                  {getDeviceIcon(session.device_type)}
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="font-medium">
                      {session.browser || t('unknownBrowser')} on {session.os || t('unknownOS')}
                    </h4>
                    {session.is_current && (
                      <span className="px-2 py-0.5 text-xs bg-primary text-primary-foreground rounded-full">
                        {t('currentSession')}
                      </span>
                    )}
                  </div>
                  
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
                    {session.ip_address && (
                      <div className="flex items-center gap-1">
                        <MapPin className="h-3 w-3" />
                        {session.ip_address}
                        {session.city && session.country && (
                          <span> · {session.city}, {session.country}</span>
                        )}
                      </div>
                    )}
                    <div className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {t('lastActive')}: {formatDistanceToNow(new Date(session.last_active), { 
                        addSuffix: true,
                        locale: locale === 'zh' ? zhCN : enUS
                      })}
                    </div>
                  </div>

                  <div className="text-xs text-muted-foreground mt-1">
                    {session.device_type} · {t('createdAt')} {new Date(session.created_at).toLocaleString(locale === 'zh' ? 'zh-CN' : 'en-US')}
                  </div>
                </div>

                {!session.is_current && (
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleRevokeSession(session.id)}
                    disabled={isPending}
                    className="shrink-0"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                )}
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
