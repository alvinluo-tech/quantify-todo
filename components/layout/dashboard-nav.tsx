'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { ListTodo, Target, BarChart3 } from 'lucide-react';
import { useTranslations } from '@/lib/contexts/i18n-context';

export function DashboardNav() {
  const pathname = usePathname();
  const t = useTranslations('nav');
  
  const isActive = (path: string) => pathname === path;
  
  return (
    <nav className="border-b border-gray-200 bg-white dark:bg-gray-950 dark:border-gray-800">
      <div className="container mx-auto px-3 sm:px-4">
        <div className="flex gap-0.5 sm:gap-1">
          <Link
            href="/dashboard/today"
            className={`relative flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 lg:px-5 py-2.5 sm:py-3 lg:py-3.5 font-semibold transition-all text-sm sm:text-base ${
              isActive('/dashboard/today')
                ? 'text-blue-600 dark:text-blue-400'
                : 'text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100'
            }`}
          >
            <Target size={16} className="sm:w-[18px] sm:h-[18px]" />
            <span className="hidden min-[450px]:inline">{t('todaysFocus')}</span>
            <span className="min-[450px]:hidden">{t('today')}</span>
            {isActive('/dashboard/today') && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 dark:bg-blue-400 rounded-full" />
            )}
          </Link>
          <Link
            href="/dashboard"
            className={`relative flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 lg:px-5 py-2.5 sm:py-3 lg:py-3.5 font-semibold transition-all text-sm sm:text-base ${
              isActive('/dashboard')
                ? 'text-blue-600 dark:text-blue-400'
                : 'text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100'
            }`}
          >
            <ListTodo size={16} className="sm:w-[18px] sm:h-[18px]" />
            <span>{t('allTasks')}</span>
            {isActive('/dashboard') && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 dark:bg-blue-400 rounded-full" />
            )}
          </Link>
          <Link
            href="/dashboard/analytics"
            className={`relative flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 lg:px-5 py-2.5 sm:py-3 lg:py-3.5 font-semibold transition-all text-sm sm:text-base ${
              isActive('/dashboard/analytics')
                ? 'text-blue-600 dark:text-blue-400'
                : 'text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100'
            }`}
          >
            <BarChart3 size={16} className="sm:w-[18px] sm:h-[18px]" />
            <span>{t('analytics')}</span>
            {isActive('/dashboard/analytics') && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 dark:bg-blue-400 rounded-full" />
            )}
          </Link>
        </div>
      </div>
    </nav>
  );
}
