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

export function DashboardHeader() {
  const user = useUser();
  const router = useRouter();
  const { greeting } = useTimeCheck();
  const { openModal } = useUIStore();
  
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
    <header className="sticky top-0 z-10 border-b bg-gradient-to-r from-white via-blue-50/30 to-white dark:from-gray-950 dark:via-blue-950/20 dark:to-gray-950 shadow-sm backdrop-blur-sm">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">Quantified Self Todo</h1>
            <p className="text-sm text-gray-600 dark:text-gray-400" suppressHydrationWarning>
              {greeting}, {user?.email?.split('@')[0]} · Progress {">"} Completion
            </p>
          </div>
          
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              onClick={() => openModal('morningPlanner')}
              title="打开晨间计划 - 拖拽任务设置优先级"
            >
              <ListOrdered size={18} className="mr-2" />
              晨间计划
            </Button>
            <Button
              variant="outline"
              onClick={() => openModal('dailyReview')}
              title="每日回顾 - 回顾今日任务并迁移到明天"
            >
              <Sunset size={18} className="mr-2" />
              每日回顾
            </Button>
            
            <div className="h-6 w-px bg-gray-300 dark:bg-gray-700 mx-1" />
            
            <Button
              variant="outline"
              onClick={handleLogout}
            >
              <LogOut size={18} className="mr-2" />
              登出
            </Button>
            <Link href="/dashboard/profile" title="个人中心">
              <Avatar className="h-9 w-9 cursor-pointer ring-2 ring-transparent hover:ring-blue-500 transition-all">
                <AvatarImage src={user?.user_metadata?.avatar_url} />
                <AvatarFallback className="bg-gradient-to-br from-blue-500 to-indigo-600 text-white text-sm font-semibold">
                  {getInitials(user?.user_metadata?.display_name)}
                </AvatarFallback>
              </Avatar>
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
