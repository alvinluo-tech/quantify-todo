'use client';

import { useState, useTransition, useRef, useEffect } from 'react';
import { User } from '@supabase/supabase-js';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { User as UserIcon, Bell, Palette, Clock, Mail, Shield, Trash2, Save, Upload, Download } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { UserPreferences } from '@/lib/supabase/types';
import { useTheme } from '@/lib/contexts/theme-context';
import { useTranslations, useI18n } from '@/lib/contexts/i18n-context';
import { LanguageSwitcher } from '@/components/features/language-switcher';
import { SessionsManager } from './sessions-manager';
import { DataExporter } from './data-exporter';
import { EmailTester } from './email-tester';
import { 
  updateUserPreferences, 
  updateDisplayName, 
  updatePassword,
  uploadAvatar,
  deleteAccount 
} from '@/lib/actions/profile-actions';

interface ProfileClientProps {
  user: User;
  initialPreferences: UserPreferences | null;
}

export function ProfileClient({ user, initialPreferences }: ProfileClientProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [message, setMessage] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { theme: currentTheme, setTheme: setGlobalTheme } = useTheme();
  const { locale, setLocale } = useI18n();
  const t = useTranslations('profile');
  
  // 个人信息状态
  const [displayName, setDisplayName] = useState(user.user_metadata?.display_name || '');
  const [email] = useState(user.email || '');
  const [avatarUrl, setAvatarUrl] = useState(user.user_metadata?.avatar_url || '');
  
  // 通知设置
  const [emailNotifications, setEmailNotifications] = useState(initialPreferences?.email_notifications ?? true);
  const [morningPlannerNotification, setMorningPlannerNotification] = useState(initialPreferences?.morning_planner_notification ?? true);
  const [dailyReviewNotification, setDailyReviewNotification] = useState(initialPreferences?.daily_review_notification ?? true);
  const [taskReminders, setTaskReminders] = useState(initialPreferences?.task_reminders ?? true);
  
  // 偏好设置
  const [theme, setTheme] = useState(initialPreferences?.theme || 'system');
  const [language, setLanguage] = useState(initialPreferences?.language || 'zh-CN');
  
  // Sync theme with global theme context
  useEffect(() => {
    if (theme !== currentTheme) {
      setGlobalTheme(theme as "light" | "dark" | "system");
    }
  }, [theme, currentTheme, setGlobalTheme]);
  const [startOfWeek, setStartOfWeek] = useState(initialPreferences?.start_of_week || 'monday');
  const [dateFormat, setDateFormat] = useState(initialPreferences?.date_format || 'YYYY-MM-DD');
  const [timeFormat, setTimeFormat] = useState(initialPreferences?.time_format || '24h');
  
  // 时间设置
  const [morningPlannerTime, setMorningPlannerTime] = useState(initialPreferences?.morning_planner_time || '09:00');
  const [dailyReviewTime, setDailyReviewTime] = useState(initialPreferences?.daily_review_time || '18:00');
  const [workingHoursStart, setWorkingHoursStart] = useState(initialPreferences?.working_hours_start || '09:00');
  const [workingHoursEnd, setWorkingHoursEnd] = useState(initialPreferences?.working_hours_end || '18:00');
  
  // 密码修改
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  const showMessage = (msg: string, isError = false) => {
    setMessage(isError ? `❌ ${msg}` : `✅ ${msg}`);
    setTimeout(() => setMessage(''), 3000);
  };
  
  const handleSaveProfile = async () => {
    startTransition(async () => {
      const result = await updateDisplayName(displayName);
      if (result.success) {
        showMessage(t('saved'));
        router.refresh();
      } else {
        showMessage(result.error || t('error'), true);
      }
    });
  };
  
  const handleSaveNotifications = async () => {
    startTransition(async () => {
      const result = await updateUserPreferences({
        email_notifications: emailNotifications,
        morning_planner_notification: morningPlannerNotification,
        daily_review_notification: dailyReviewNotification,
        task_reminders: taskReminders,
      });
      if (result.success) {
        showMessage(t('saved'));
      } else {
        showMessage(result.error || t('error'), true);
      }
    });
  };
  
  const handleSavePreferences = async () => {
    startTransition(async () => {
      // Apply theme immediately
      setGlobalTheme(theme as "light" | "dark" | "system");
      
      // Apply language immediately
      const langMap: Record<string, 'zh' | 'en'> = { 
        'zh-CN': 'zh', 
        'zh': 'zh',
        'en-US': 'en',
        'en': 'en'
      };
      setLocale(langMap[language] || 'zh');
      
      const result = await updateUserPreferences({
        theme,
        language,
        start_of_week: startOfWeek,
        date_format: dateFormat,
        time_format: timeFormat,
      });
      if (result.success) {
        showMessage(t('saved'));
      } else {
        showMessage(result.error || t('error'), true);
      }
    });
  };
  
  const handleSaveTimeSettings = async () => {
    startTransition(async () => {
      const result = await updateUserPreferences({
        morning_planner_time: morningPlannerTime,
        daily_review_time: dailyReviewTime,
        working_hours_start: workingHoursStart,
        working_hours_end: workingHoursEnd,
      });
      if (result.success) {
        showMessage(t('saved'));
      } else {
        showMessage(result.error || t('error'), true);
      }
    });
  };
  
  const handleChangePassword = async () => {
    if (newPassword.length < 6) {
      showMessage(t('passwordMinLength'), true);
      return;
    }
    if (newPassword !== confirmPassword) {
      showMessage(t('passwordMismatch'), true);
      return;
    }
    
    startTransition(async () => {
      const result = await updatePassword(newPassword);
      if (result.success) {
        showMessage(t('passwordUpdated'));
        setNewPassword('');
        setConfirmPassword('');
      } else {
        showMessage(result.error || t('passwordUpdateFailed'), true);
      }
    });
  };
  
  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    startTransition(async () => {
      const formData = new FormData();
      formData.append('avatar', file);
      
      const result = await uploadAvatar(formData);
      if (result.success && result.data) {
        setAvatarUrl(result.data.url);
        showMessage(t('avatarUpdated'));
        router.refresh();
      } else {
        showMessage(result.error || t('avatarUploadFailed'), true);
      }
    });
  };
  
  const handleDeleteAccount = async () => {
    if (!confirm(t('deleteConfirm1'))) return;
    if (!confirm(t('deleteConfirm2'))) return;
    
    startTransition(async () => {
      const result = await deleteAccount();
      if (result.success) {
        alert(result.message || t('accountDeleted'));
        router.push('/login');
      } else {
        showMessage(result.error || t('deleteFailed'), true);
      }
    });
  };
  
  const getInitials = (name: string) => {
    if (!name) return user.email?.[0]?.toUpperCase() || 'U';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };
  
  return (
    <div className="container max-w-5xl mx-auto py-4 sm:py-6 lg:py-8 px-3 sm:px-4">
      {/* 页面标题 */}
      <div className="mb-6 sm:mb-8 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold mb-2">{t('title')}</h1>
          <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400">{t('description')}</p>
        </div>
        <LanguageSwitcher />
      </div>
      
      {/* 消息提示 */}
      {message && (
        <div className={`mb-6 p-4 rounded-lg ${
          message.includes('失败') ? 'bg-red-50 text-red-800 border border-red-200' : 'bg-green-50 text-green-800 border border-green-200'
        }`}>
          {message}
        </div>
      )}
      
      {/* 用户资料卡片 */}
      <Card className="mb-4 sm:mb-6 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950 dark:to-indigo-950 border-blue-200 dark:border-blue-800">
        <CardContent className="pt-4 sm:pt-6">
          <div className="flex items-center gap-3 sm:gap-4 lg:gap-6">
            <div className="relative">
              <Avatar className="h-16 w-16 sm:h-20 sm:w-20 lg:h-24 lg:w-24 border-2 sm:border-4 border-white dark:border-gray-800 shadow-lg">
                <AvatarImage src={avatarUrl} />
                <AvatarFallback className="bg-gradient-to-br from-blue-500 to-indigo-600 text-white text-2xl font-bold">
                  {getInitials(displayName)}
                </AvatarFallback>
              </Avatar>
            </div>
            <div className="flex-1">
              <h2 className="text-lg sm:text-xl lg:text-2xl font-bold mb-1">{displayName || t('displayName')}</h2>
              <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 flex items-center gap-1.5 sm:gap-2">
                <Mail size={14} className="sm:w-4 sm:h-4" />
                {email}
              </p>
              <div className="flex gap-2 mt-2 sm:mt-3">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleAvatarUpload}
                />
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="bg-white dark:bg-gray-800"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isPending}
                >
                  <Upload size={14} className="mr-1.5" />
                  {t('uploadAvatar')}
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
      
      {/* 设置选项卡 */}
      <Tabs defaultValue="profile" className="space-y-6">
        <div className="w-full overflow-x-auto -mx-3 sm:mx-0">
          <TabsList className="inline-flex w-auto min-w-full px-3 sm:px-0 sm:w-full sm:grid sm:grid-cols-6 bg-gray-100 dark:bg-gray-800 gap-1 p-1">
            <TabsTrigger value="profile" className="flex items-center gap-2 whitespace-nowrap px-3 sm:px-4">
              <UserIcon size={16} />
              <span className="text-sm">{t('personalInfo')}</span>
            </TabsTrigger>
            <TabsTrigger value="notifications" className="flex items-center gap-2 whitespace-nowrap px-3 sm:px-4">
              <Bell size={16} />
              <span className="text-sm">{t('notifications')}</span>
            </TabsTrigger>
            <TabsTrigger value="preferences" className="flex items-center gap-2 whitespace-nowrap px-3 sm:px-4">
              <Palette size={16} />
              <span className="text-sm">{t('preferences')}</span>
            </TabsTrigger>
            <TabsTrigger value="time" className="flex items-center gap-2 whitespace-nowrap px-3 sm:px-4">
              <Clock size={16} />
              <span className="text-sm">{t('timeSettings')}</span>
            </TabsTrigger>
            <TabsTrigger value="security" className="flex items-center gap-2 whitespace-nowrap px-3 sm:px-4">
              <Shield size={16} />
              <span className="text-sm">{t('security')}</span>
            </TabsTrigger>
            <TabsTrigger value="data" className="flex items-center gap-2 whitespace-nowrap px-3 sm:px-4">
              <Download size={16} />
              <span className="text-sm">{t('exportData')}</span>
            </TabsTrigger>
          </TabsList>
        </div>
        
        {/* 个人信息标签页 */}
        <TabsContent value="profile" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>{t('personalInfo')}</CardTitle>
              <CardDescription>{t('updateProfile')}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="displayName">{t('displayName')}</Label>
                <Input
                  id="displayName"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder={t('displayNamePlaceholder')}
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="email">{t('email')}</Label>
                <Input
                  id="email"
                  value={email}
                  disabled
                  className="bg-gray-50 dark:bg-gray-900"
                />
                <p className="text-sm text-gray-500">{t('emailReadOnly')}</p>
              </div>
              
              <Button onClick={handleSaveProfile} disabled={isPending} className="w-full sm:w-auto">
                <Save size={16} className="mr-2" />
                {isPending ? t('saving') : t('saveChanges')}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
        
        {/* 通知设置标签页 */}
        <TabsContent value="notifications" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>{t('notifications')}</CardTitle>
              <CardDescription>{t('notificationsDesc')}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="email-notifications">{t('emailNotifications')}</Label>
                  <p className="text-sm text-gray-500">{t('emailNotificationsDesc')}</p>
                </div>
                <Switch
                  id="email-notifications"
                  checked={emailNotifications}
                  onCheckedChange={setEmailNotifications}
                />
              </div>
              
              <Separator />
              
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="morning-planner">{t('morningPlanner')}</Label>
                  <p className="text-sm text-gray-500">{t('morningPlannerDesc')}</p>
                </div>
                <Switch
                  id="morning-planner"
                  checked={morningPlannerNotification}
                  onCheckedChange={setMorningPlannerNotification}
                />
              </div>
              
              <Separator />
              
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="daily-review">{t('dailyReview')}</Label>
                  <p className="text-sm text-gray-500">{t('dailyReviewDesc')}</p>
                </div>
                <Switch
                  id="daily-review"
                  checked={dailyReviewNotification}
                  onCheckedChange={setDailyReviewNotification}
                />
              </div>
              
              <Separator />
              
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="task-reminders">{t('taskReminders')}</Label>
                  <p className="text-sm text-gray-500">{t('taskRemindersDesc')}</p>
                </div>
                <Switch
                  id="task-reminders"
                  checked={taskReminders}
                  onCheckedChange={setTaskReminders}
                />
              </div>
              
              <Button onClick={handleSaveNotifications} disabled={isPending} className="w-full sm:w-auto mt-4">
                <Save size={16} className="mr-2" />
                {isPending ? t('saving') : t('saveSettings')}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
        
        {/* 偏好设置标签页 */}
        <TabsContent value="preferences" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>{t('displayPreferences')}</CardTitle>
              <CardDescription>{t('customizeApp')}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="theme">{t('theme')}</Label>
                <Select value={theme} onValueChange={setTheme}>
                  <SelectTrigger id="theme">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="light">{t('light')}</SelectItem>
                    <SelectItem value="dark">{t('dark')}</SelectItem>
                    <SelectItem value="system">{t('system')}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="language">{t('language')}</Label>
                <Select value={language} onValueChange={setLanguage}>
                  <SelectTrigger id="language">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="zh-CN">简体中文</SelectItem>
                    <SelectItem value="en-US">English</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="start-of-week">{t('startOfWeek')}</Label>
                <Select value={startOfWeek} onValueChange={setStartOfWeek}>
                  <SelectTrigger id="start-of-week">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="sunday">{t('sunday')}</SelectItem>
                    <SelectItem value="monday">{t('monday')}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="date-format">{t('dateFormat')}</Label>
                <Select value={dateFormat} onValueChange={setDateFormat}>
                  <SelectTrigger id="date-format">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="YYYY-MM-DD">2025-11-30</SelectItem>
                    <SelectItem value="MM/DD/YYYY">11/30/2025</SelectItem>
                    <SelectItem value="DD/MM/YYYY">30/11/2025</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="time-format">{t('timeFormat')}</Label>
                <Select value={timeFormat} onValueChange={setTimeFormat}>
                  <SelectTrigger id="time-format">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="12h">{t('12hour')}</SelectItem>
                    <SelectItem value="24h">{t('24hour')}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <Button onClick={handleSavePreferences} disabled={isPending} className="w-full sm:w-auto mt-4">
                <Save size={16} className="mr-2" />
                {isPending ? t('saving') : t('saveSettings')}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
        
        {/* 时间设置标签页 */}
        <TabsContent value="time" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>{t('timeSettings')}</CardTitle>
              <CardDescription>{t('timeSettingsDesc')}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-6 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="morning-time">{t('morningPlannerTime')}</Label>
                  <Input
                    id="morning-time"
                    type="time"
                    value={morningPlannerTime}
                    onChange={(e) => setMorningPlannerTime(e.target.value)}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="review-time">{t('dailyReviewTime')}</Label>
                  <Input
                    id="review-time"
                    type="time"
                    value={dailyReviewTime}
                    onChange={(e) => setDailyReviewTime(e.target.value)}
                  />
                </div>
              </div>
              
              <Separator />
              
              <div>
                <h4 className="font-semibold mb-4">{t('workingHours')}</h4>
                <div className="grid gap-6 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="work-start">{t('workStart')}</Label>
                    <Input
                      id="work-start"
                      type="time"
                      value={workingHoursStart}
                      onChange={(e) => setWorkingHoursStart(e.target.value)}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="work-end">{t('workEnd')}</Label>
                    <Input
                      id="work-end"
                      type="time"
                      value={workingHoursEnd}
                      onChange={(e) => setWorkingHoursEnd(e.target.value)}
                    />
                  </div>
                </div>
                <p className="text-sm text-gray-500 mt-2">
                  {t('workingHoursNote')}
                </p>
              </div>
              
              <Button onClick={handleSaveTimeSettings} disabled={isPending} className="w-full sm:w-auto mt-4">
                <Save size={16} className="mr-2" />
                {isPending ? t('saving') : t('saveSettings')}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
        
        {/* 安全设置标签页 */}
        <TabsContent value="security" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>{t('security')}</CardTitle>
              <CardDescription>{t('securityDesc')}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <h4 className="font-semibold">{t('changePassword')}</h4>
                <p className="text-sm text-gray-500">
                  {t('changePasswordDesc')}
                </p>
                <div className="space-y-3 max-w-md">
                  <div className="space-y-2">
                    <Label htmlFor="new-password">{t('newPassword')}</Label>
                    <Input
                      id="new-password"
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder={t('newPasswordPlaceholder')}
                      minLength={6}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="confirm-password">{t('confirmPassword')}</Label>
                    <Input
                      id="confirm-password"
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder={t('confirmPasswordPlaceholder')}
                      minLength={6}
                    />
                  </div>
                  <Button 
                    variant="outline"
                    onClick={handleChangePassword}
                    disabled={isPending || !newPassword || !confirmPassword}
                  >
                    {isPending ? t('updating') : t('updatePassword')}
                  </Button>
                </div>
              </div>
              
              <Separator />
              
              <SessionsManager />
              
              <Separator />
              
              <EmailTester />
              
              <Separator />
              
              <div className="space-y-4">
                <h4 className="font-semibold text-red-600">{t('dangerZone')}</h4>
                <p className="text-sm text-gray-500">
                  {t('dangerZoneDesc')}
                </p>
                <Button 
                  variant="destructive" 
                  onClick={handleDeleteAccount}
                  disabled={isPending}
                >
                  <Trash2 size={16} className="mr-2" />
                  {isPending ? t('deleting') : t('deleteAccount')}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* 数据管理标签页 */}
        <TabsContent value="data" className="space-y-6">
          <DataExporter />
        </TabsContent>
      </Tabs>
    </div>
  );
}
