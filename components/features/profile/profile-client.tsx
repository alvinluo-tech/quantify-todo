'use client';

import { useState, useTransition, useRef } from 'react';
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
import { User as UserIcon, Bell, Palette, Clock, Mail, Shield, Trash2, Save, Upload } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { UserPreferences } from '@/lib/supabase/types';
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
        showMessage('个人信息已更新');
        router.refresh();
      } else {
        showMessage(result.error || '更新失败', true);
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
        showMessage('通知设置已保存');
      } else {
        showMessage(result.error || '保存失败', true);
      }
    });
  };
  
  const handleSavePreferences = async () => {
    startTransition(async () => {
      const result = await updateUserPreferences({
        theme,
        language,
        start_of_week: startOfWeek,
        date_format: dateFormat,
        time_format: timeFormat,
      });
      if (result.success) {
        showMessage('偏好设置已保存');
      } else {
        showMessage(result.error || '保存失败', true);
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
        showMessage('时间设置已保存');
      } else {
        showMessage(result.error || '保存失败', true);
      }
    });
  };
  
  const handleChangePassword = async () => {
    if (newPassword.length < 6) {
      showMessage('密码至少需要6个字符', true);
      return;
    }
    if (newPassword !== confirmPassword) {
      showMessage('两次输入的密码不一致', true);
      return;
    }
    
    startTransition(async () => {
      const result = await updatePassword(newPassword);
      if (result.success) {
        showMessage('密码已更新');
        setNewPassword('');
        setConfirmPassword('');
      } else {
        showMessage(result.error || '密码更新失败', true);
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
        showMessage('头像已更新');
        router.refresh();
      } else {
        showMessage(result.error || '上传失败', true);
      }
    });
  };
  
  const handleDeleteAccount = async () => {
    if (!confirm('⚠️ 确定要删除账户吗？\n\n这将删除你的所有任务数据，此操作不可逆！')) return;
    if (!confirm('🚨 最后确认：真的要删除账户吗？')) return;
    
    startTransition(async () => {
      const result = await deleteAccount();
      if (result.success) {
        alert(result.message || '账户数据已清除');
        router.push('/login');
      } else {
        showMessage(result.error || '删除失败', true);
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
      <div className="mb-6 sm:mb-8">
        <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold mb-2">个人中心</h1>
        <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400">管理你的账户设置和偏好</p>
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
              <h2 className="text-lg sm:text-xl lg:text-2xl font-bold mb-1">{displayName || '未设置姓名'}</h2>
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
                  更换头像
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
      
      {/* 设置选项卡 */}
      <Tabs defaultValue="profile" className="space-y-6">
        <TabsList className="grid w-full grid-cols-5 bg-gray-100 dark:bg-gray-800">
          <TabsTrigger value="profile" className="flex items-center gap-2">
            <UserIcon size={16} />
            <span className="hidden sm:inline">个人信息</span>
          </TabsTrigger>
          <TabsTrigger value="notifications" className="flex items-center gap-2">
            <Bell size={16} />
            <span className="hidden sm:inline">通知</span>
          </TabsTrigger>
          <TabsTrigger value="preferences" className="flex items-center gap-2">
            <Palette size={16} />
            <span className="hidden sm:inline">偏好</span>
          </TabsTrigger>
          <TabsTrigger value="time" className="flex items-center gap-2">
            <Clock size={16} />
            <span className="hidden sm:inline">时间</span>
          </TabsTrigger>
          <TabsTrigger value="security" className="flex items-center gap-2">
            <Shield size={16} />
            <span className="hidden sm:inline">安全</span>
          </TabsTrigger>
        </TabsList>
        
        {/* 个人信息标签页 */}
        <TabsContent value="profile" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>基本信息</CardTitle>
              <CardDescription>更新你的个人资料信息</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="displayName">显示名称</Label>
                <Input
                  id="displayName"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="输入你的名字"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="email">邮箱地址</Label>
                <Input
                  id="email"
                  value={email}
                  disabled
                  className="bg-gray-50 dark:bg-gray-900"
                />
                <p className="text-sm text-gray-500">邮箱地址不可修改</p>
              </div>
              
              <Button onClick={handleSaveProfile} disabled={isPending} className="w-full sm:w-auto">
                <Save size={16} className="mr-2" />
                {isPending ? '保存中...' : '保存更改'}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
        
        {/* 通知设置标签页 */}
        <TabsContent value="notifications" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>通知设置</CardTitle>
              <CardDescription>选择你想接收的通知类型</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="email-notifications">邮件通知</Label>
                  <p className="text-sm text-gray-500">接收系统邮件通知</p>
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
                  <Label htmlFor="morning-planner">晨间计划提醒</Label>
                  <p className="text-sm text-gray-500">每天早上自动打开晨间计划</p>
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
                  <Label htmlFor="daily-review">每日回顾提醒</Label>
                  <p className="text-sm text-gray-500">每天晚上自动打开每日回顾</p>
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
                  <Label htmlFor="task-reminders">任务截止提醒</Label>
                  <p className="text-sm text-gray-500">任务临近截止日期时提醒</p>
                </div>
                <Switch
                  id="task-reminders"
                  checked={taskReminders}
                  onCheckedChange={setTaskReminders}
                />
              </div>
              
              <Button onClick={handleSaveNotifications} disabled={isPending} className="w-full sm:w-auto mt-4">
                <Save size={16} className="mr-2" />
                {isPending ? '保存中...' : '保存设置'}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
        
        {/* 偏好设置标签页 */}
        <TabsContent value="preferences" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>显示偏好</CardTitle>
              <CardDescription>自定义应用的外观和行为</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="theme">主题</Label>
                <Select value={theme} onValueChange={setTheme}>
                  <SelectTrigger id="theme">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="light">浅色</SelectItem>
                    <SelectItem value="dark">深色</SelectItem>
                    <SelectItem value="system">跟随系统</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="language">语言</Label>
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
                <Label htmlFor="start-of-week">一周开始于</Label>
                <Select value={startOfWeek} onValueChange={setStartOfWeek}>
                  <SelectTrigger id="start-of-week">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="sunday">星期日</SelectItem>
                    <SelectItem value="monday">星期一</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="date-format">日期格式</Label>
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
                <Label htmlFor="time-format">时间格式</Label>
                <Select value={timeFormat} onValueChange={setTimeFormat}>
                  <SelectTrigger id="time-format">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="12h">12小时制</SelectItem>
                    <SelectItem value="24h">24小时制</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <Button onClick={handleSavePreferences} disabled={isPending} className="w-full sm:w-auto mt-4">
                <Save size={16} className="mr-2" />
                {isPending ? '保存中...' : '保存设置'}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
        
        {/* 时间设置标签页 */}
        <TabsContent value="time" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>时间设置</CardTitle>
              <CardDescription>配置你的工作时间和提醒时间</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-6 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="morning-time">晨间计划时间</Label>
                  <Input
                    id="morning-time"
                    type="time"
                    value={morningPlannerTime}
                    onChange={(e) => setMorningPlannerTime(e.target.value)}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="review-time">每日回顾时间</Label>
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
                <h4 className="font-semibold mb-4">工作时间</h4>
                <div className="grid gap-6 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="work-start">开始时间</Label>
                    <Input
                      id="work-start"
                      type="time"
                      value={workingHoursStart}
                      onChange={(e) => setWorkingHoursStart(e.target.value)}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="work-end">结束时间</Label>
                    <Input
                      id="work-end"
                      type="time"
                      value={workingHoursEnd}
                      onChange={(e) => setWorkingHoursEnd(e.target.value)}
                    />
                  </div>
                </div>
                <p className="text-sm text-gray-500 mt-2">
                  工作时间外的任务会被标记为非工作时间任务
                </p>
              </div>
              
              <Button onClick={handleSaveTimeSettings} disabled={isPending} className="w-full sm:w-auto mt-4">
                <Save size={16} className="mr-2" />
                {isPending ? '保存中...' : '保存设置'}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
        
        {/* 安全设置标签页 */}
        <TabsContent value="security" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>安全设置</CardTitle>
              <CardDescription>管理你的账户安全</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <h4 className="font-semibold">修改密码</h4>
                <p className="text-sm text-gray-500">
                  定期更新密码可以提高账户安全性
                </p>
                <div className="space-y-3 max-w-md">
                  <div className="space-y-2">
                    <Label htmlFor="new-password">新密码</Label>
                    <Input
                      id="new-password"
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="至少6个字符"
                      minLength={6}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="confirm-password">确认新密码</Label>
                    <Input
                      id="confirm-password"
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="再次输入新密码"
                      minLength={6}
                    />
                  </div>
                  <Button 
                    variant="outline"
                    onClick={handleChangePassword}
                    disabled={isPending || !newPassword || !confirmPassword}
                  >
                    {isPending ? '更新中...' : '更新密码'}
                  </Button>
                </div>
              </div>
              
              <Separator />
              
              <div className="space-y-4">
                <h4 className="font-semibold">活跃会话</h4>
                <p className="text-sm text-gray-500">
                  查看所有登录此账户的设备
                </p>
                <div className="p-4 border rounded-lg bg-gray-50 dark:bg-gray-900">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">当前设备</p>
                      <p className="text-sm text-gray-500">最后活跃: 刚刚</p>
                    </div>
                    <Button variant="ghost" size="sm" disabled>
                      当前
                    </Button>
                  </div>
                </div>
              </div>
              
              <Separator />
              
              <div className="space-y-4">
                <h4 className="font-semibold text-red-600">危险操作</h4>
                <p className="text-sm text-gray-500">
                  删除账户后，所有数据将永久丢失且无法恢复
                </p>
                <Button 
                  variant="destructive" 
                  onClick={handleDeleteAccount}
                  disabled={isPending}
                >
                  <Trash2 size={16} className="mr-2" />
                  {isPending ? '删除中...' : '删除账户'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
