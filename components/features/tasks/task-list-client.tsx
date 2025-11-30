'use client';

import { useTransition, useOptimistic, useEffect } from 'react';
import { Task } from '@/lib/supabase/types';
import { TaskItem } from './task-item';
import { TaskFormDialog } from './task-form-dialog';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Plus } from 'lucide-react';
import { buildTaskTree } from '@/lib/utils/task-tree';
import { useUIStore } from '@/lib/store/ui-store';
import { updateTask, updateTaskProgress, deleteTask } from '@/lib/actions/task-actions';
import { useRealtimeTasks } from '@/lib/hooks/use-realtime-tasks';
import { useTranslations } from '@/lib/contexts/i18n-context';

interface TaskListClientProps {
  initialTasks: Task[];
}

export function TaskListClient({ initialTasks }: TaskListClientProps) {
  const [isPending, startTransition] = useTransition();
  const t = useTranslations('taskList');
  
  // 实时同步任务数据
  const realtimeTasks = useRealtimeTasks(initialTasks);
  
  // 乐观更新状态管理
  const [optimisticTasks, updateOptimisticTasks] = useOptimistic(
    realtimeTasks,
    (state, { action, taskId, data }: { action: 'update' | 'delete'; taskId: string; data?: Partial<Task> }) => {
      if (action === 'delete') {
        return state.filter(t => t.id !== taskId && t.parent_id !== taskId);
      }
      if (action === 'update' && data) {
        return state.map(t => t.id === taskId ? { ...t, ...data } : t);
      }
      return state;
    }
  );
  
  // UI 状态从 Zustand 获取（全局状态，跨组件共享）
  const { 
    modals, 
    openModal, 
    closeModal, 
    editingTask, 
    editingParentId, 
    clearEditContext 
  } = useUIStore();
  
  // 乐观更新处理函数
  const handleUpdateTask = async (taskId: string, data: Partial<Task>) => {
    startTransition(async () => {
      // 如果状态改为 done，自动设置 manual_progress 为 100
      const optimisticData = { ...data };
      if (optimisticData.status === 'done' && optimisticData.manual_progress === undefined) {
        optimisticData.manual_progress = 100;
      }
      // 如果状态从 done 改回来，且没有指定 progress，重置为 0
      if (optimisticData.status && optimisticData.status !== 'done' && optimisticData.manual_progress === undefined) {
        optimisticData.manual_progress = 0;
      }
      
      updateOptimisticTasks({ action: 'update', taskId, data: optimisticData });
      const result = await updateTask(taskId, data);
      if (!result.success) {
        // 如果失败，revalidation 会恢复真实数据
        console.error('Task update failed:', result.error);
      }
    });
  };
  
  const handleUpdateProgress = async (taskId: string, progress: number) => {
    startTransition(async () => {
      updateOptimisticTasks({ action: 'update', taskId, data: { manual_progress: progress } });
      const result = await updateTaskProgress(taskId, progress);
      if (!result.success) {
        console.error('Progress update failed:', result.error);
      }
    });
  };
  
  const handleDeleteTask = async (taskId: string) => {
    startTransition(async () => {
      updateOptimisticTasks({ action: 'delete', taskId });
      const result = await deleteTask(taskId);
      if (!result.success) {
        console.error('Task deletion failed:', result.error);
      }
    });
  };
  
  const taskTree = buildTaskTree(optimisticTasks);
  
  return (
    <>
      <div className="space-y-4 sm:space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4">
          <div>
            <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold tracking-tight text-gray-900 dark:text-gray-50">{t('allTasks')}</h2>
            <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-1">{t('manageAndOrganize')}</p>
          </div>
          <Button onClick={() => openModal('taskForm')} disabled={isPending} size="default" className="sm:size-lg w-full sm:w-auto">
            <Plus size={18} className="sm:w-5 sm:h-5" />
            <span className="hidden xs:inline">{t('newTask')}</span>
            <span className="xs:hidden">{t('new')}</span>
          </Button>
        </div>
        
        <div className="space-y-2">
          {taskTree.length === 0 ? (
            <Card className="p-8 sm:p-12 lg:p-16 text-center border border-gray-200 dark:border-gray-800">
              <div className="mx-auto max-w-md space-y-3 sm:space-y-4 lg:space-y-5">
                <div className="text-5xl sm:text-6xl lg:text-7xl">📝</div>
                <h3 className="text-lg sm:text-xl lg:text-2xl font-bold text-gray-900 dark:text-gray-50">{t('noTasksYet')}</h3>
                <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 leading-relaxed">
                  {t('createFirstTask')}
                </p>
                <Button onClick={() => openModal('taskForm')} size="default" className="sm:size-lg mt-4">
                  <Plus size={18} className="sm:w-5 sm:h-5" />
                  {t('createYourFirstTask')}
                </Button>
              </div>
            </Card>
          ) : (
            taskTree.map((task) => (
              <TaskItem 
                key={task.id} 
                task={task} 
                allTasks={optimisticTasks}
                onUpdateTask={handleUpdateTask}
                onUpdateProgress={handleUpdateProgress}
                onDeleteTask={handleDeleteTask}
              />
            ))
          )}
        </div>
      </div>
      
      {/* Global dialogs - single instance */}
      <TaskFormDialog 
        open={modals.taskForm} 
        onClose={() => closeModal('taskForm')} 
      />
      <TaskFormDialog 
        open={modals.editTask} 
        task={editingTask || undefined}
        onClose={() => { closeModal('editTask'); clearEditContext(); }} 
      />
      <TaskFormDialog 
        open={modals.addSubtask} 
        parentId={editingParentId || undefined}
        onClose={() => { closeModal('addSubtask'); clearEditContext(); }} 
      />
    </>
  );
}
