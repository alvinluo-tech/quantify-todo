'use client';

import { useUser } from '@/lib/contexts/user-context';
import { createClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { LogOut, Calendar, Moon, ListOrdered, Sunset } from 'lucide-react';
import { useTimeCheck } from '@/lib/hooks/use-time-check';
import { useUIStore } from '@/lib/store/ui-store';
import { useTranslations, useI18n } from '@/lib/contexts/i18n-context';

export function DashboardHeader() {
  const user = useUser();
  const router = useRouter();
  const { greetingPeriod } = useTimeCheck();
  const { openModal } = useUIStore();
  const { locale } = useI18n();
  const t = useTranslations('header');
  
  const getGreeting = () => {
    const greetings = {
      morning: t('goodMorning'),
      afternoon: t('goodAfternoon'),
      evening: t('goodEvening')
    };
    return greetings[greetingPeriod];
  };
  
  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/login');
    router.refresh();
  };
  
  const getInitials = (name: string | undefined) => {
    if (!name) return user?.email?.[0]?.toUpperCase() || 'U';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };
  
  return (
    <header className="sticky top-0 z-10 border-b border-gray-200 bg-white/80 dark:bg-gray-950/80 dark:border-gray-800 backdrop-blur-md shadow-sm">
      <div className="container mx-auto px-3 sm:px-4 py-3 sm:py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-lg sm:text-xl lg:text-2xl font-bold tracking-tight bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">{t('appName')}</h1>
            <p className="text-xs sm:text-sm font-medium text-gray-500 dark:text-gray-400 mt-0.5" suppressHydrationWarning>
              {getGreeting()}, {user?.email?.split('@')[0]}
            </p>
          </div>
          
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Planning Actions Group */}
            <div className="flex items-center gap-1.5 sm:gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => openModal('morningPlanner')}
                title={t('morningPlanner')}
                className="h-8 w-8 sm:h-9 sm:w-9 p-0"
              >
                <ListOrdered size={18} />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => openModal('dailyReview')}
                title={t('dailyReview')}
                className="h-8 w-8 sm:h-9 sm:w-9 p-0"
              >
                <Sunset size={18} />
              </Button>
            </div>
            
            <div className="h-6 w-px bg-gray-200 dark:bg-gray-700" />
            
            {/* User Actions Group */}
            <div className="flex items-center gap-1.5 sm:gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={handleLogout}
                title={t('logout')}
                className="h-8 w-8 sm:h-9 sm:w-9 p-0"
              >
                <LogOut size={16} className="sm:w-[18px] sm:h-[18px]" />
              </Button>
              <Link href="/dashboard/profile" title={t('profile')}>
                <Avatar className="h-8 w-8 sm:h-9 sm:w-9 cursor-pointer ring-2 ring-transparent hover:ring-blue-500 transition-all">
                  <AvatarImage src={user?.user_metadata?.avatar_url} />
                  <AvatarFallback className="bg-gradient-to-br from-blue-500 to-indigo-600 text-white text-sm font-semibold">
                    {getInitials(user?.user_metadata?.display_name)}
                  </AvatarFallback>
                </Avatar>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
