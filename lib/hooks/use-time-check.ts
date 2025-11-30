'use client';

import { useEffect, useState } from 'react';
import { TimeService } from '@/lib/services/time-service';

interface TimeCheckResult {
  showMorningPlanner: boolean;
  showDailyReview: boolean;
  greetingPeriod: 'morning' | 'afternoon' | 'evening';
}

export function useTimeCheck(): TimeCheckResult {
  const [showMorningPlanner, setShowMorningPlanner] = useState(false);
  const [showDailyReview, setShowDailyReview] = useState(false);
  const [greetingPeriod, setGreetingPeriod] = useState<'morning' | 'afternoon' | 'evening'>('morning');
  
  useEffect(() => {
    // 检查是否需要显示晨间计划器（只检查一次）
    if (TimeService.shouldShowMorningPlanner()) {
      // 延迟1秒显示，让用户先看到主界面
      const timer = setTimeout(() => {
        setShowMorningPlanner(true);
      }, 1000);
      
      return () => clearTimeout(timer);
    }
  }, []);
  
  // 监听 storage 变化，如果标记已显示则重置状态
  useEffect(() => {
    const handleStorageChange = () => {
      if (!TimeService.shouldShowMorningPlanner()) {
        setShowMorningPlanner(false);
      }
    };
    
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);
  
  useEffect(() => {
    // 检查是否需要显示每日回顾
    const checkDailyReview = () => {
      if (TimeService.shouldShowDailyReview()) {
        setShowDailyReview(true);
      }
    };
    
    // 立即检查一次
    checkDailyReview();
    
    // 每分钟检查一次
    const interval = setInterval(checkDailyReview, 60000);
    
    return () => clearInterval(interval);
  }, []);
  
  useEffect(() => {
    // 设置问候语时段
    setGreetingPeriod(TimeService.getGreetingPeriod());
  }, []);
  
  return {
    showMorningPlanner,
    showDailyReview,
    greetingPeriod,
  };
}

export function useMorningPlanner() {
  const [isOpen, setIsOpen] = useState(false);
  const [hasShownToday, setHasShownToday] = useState(false);
  
  const open = () => {
    if (!hasShownToday) {
      setIsOpen(true);
    }
  };
  
  const close = () => {
    setIsOpen(false);
    setHasShownToday(true);
    TimeService.markMorningPlannerShown();
  };
  
  return { isOpen, open, close, hasShownToday };
}

export function useDailyReview() {
  const [isOpen, setIsOpen] = useState(false);
  
  const open = () => setIsOpen(true);
  
  const close = () => {
    setIsOpen(false);
    TimeService.markDailyReviewCompleted();
  };
  
  return { isOpen, open, close };
}
