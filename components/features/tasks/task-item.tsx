'use client';

import { useState } from 'react';
import { Task } from '@/types/task';
import { calculateProgress } from '@/lib/utils/task-tree';
import { getDeadlineStatus, getDeadlineColor } from '@/lib/utils/task-scoring';
import { CircularProgress } from '@/components/ui/circular-progress';
import { ProgressSlider } from '@/components/ui/progress-slider';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ChevronDown, ChevronRight, Plus, Trash2, Clock, AlertCircle, Zap } from 'lucide-react';
import { useUIStore } from '@/lib/store/ui-store';

interface TaskItemProps {
  task: Task;
  allTasks: Task[];
  depth?: number;
  onUpdateTask?: (taskId: string, data: Partial<Task>) => void;
  onUpdateProgress?: (taskId: string, progress: number) => void;
  onDeleteTask?: (taskId: string) => void;
}

const PRIORITY_LABELS = ['Low', 'Medium', 'High', 'Urgent'];
const PRIORITY_COLORS = [
  'bg-gray-50 text-gray-700 border-gray-200 dark:bg-gray-800/50 dark:text-gray-300 dark:border-gray-700',
  'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-800',
  'bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-900/30 dark:text-orange-300 dark:border-orange-800',
  'bg-red-50 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-300 dark:border-red-800',
];

const STATUS_COLORS: Record<string, string> = {
  'todo': 'bg-gray-50 text-gray-700 border-gray-200 dark:bg-gray-800/50 dark:text-gray-300 dark:border-gray-700',
  'in-progress': 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-800',
  'done': 'bg-green-50 text-green-700 border-green-200 dark:bg-green-900/30 dark:text-green-300 dark:border-green-800',
};

export function TaskItem({ 
  task, 
  allTasks, 
  depth = 0,
  onUpdateTask,
  onUpdateProgress,
  onDeleteTask,
}: TaskItemProps) {
  const [isExpanded, setIsExpanded] = useState(true);
  const { openEditTask, openAddSubtask } = useUIStore();
  
  const children = task.children || [];
  const hasChildren = children.length > 0;
  const progress = calculateProgress(task, allTasks);
  const deadlineStatus = getDeadlineStatus(task.deadline);
  const deadlineColor = getDeadlineColor(deadlineStatus);
  
  const handleStatusChange = (status: Task['status']) => {
    onUpdateTask?.(task.id, { status });
  };
  
  const handleProgressChange = (newProgress: number) => {
    onUpdateProgress?.(task.id, newProgress);
  };
  
  const handleDelete = () => {
    if (confirm(`Delete "${task.title}"${hasChildren ? ' and all its subtasks' : ''}?`)) {
      onDeleteTask?.(task.id);
    }
  };
  
  const formatDeadline = (deadline: string | null) => {
    if (!deadline) return null;
    const date = new Date(deadline);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  };
  
  return (
    <div className="space-y-1.5">
      <div 
        className="group relative rounded-md border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 p-3.5 shadow-sm hover:shadow-md transition-all"
        style={{ marginLeft: `${depth * 20}px` }}
      >
        <div className="flex items-start gap-3">
          {/* Expand/Collapse button */}
          {hasChildren && (
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="mt-1 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
            >
              {isExpanded ? <ChevronDown size={20} /> : <ChevronRight size={20} />}
            </button>
          )}
          
          {/* Progress indicator */}
          {hasChildren ? (
            <CircularProgress progress={progress} size={36} />
          ) : (
            <button
              onClick={() => handleStatusChange(task.status === 'done' ? 'todo' : 'done')}
              className={`mt-0.5 h-5 w-5 rounded-full border-2 flex items-center justify-center transition-all ${
                task.status === 'done'
                  ? 'bg-blue-600 border-blue-600 dark:bg-blue-500 dark:border-blue-500'
                  : 'border-gray-300 dark:border-gray-600 hover:border-blue-400 dark:hover:border-blue-500'
              }`}
            >
              {task.status === 'done' && (
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none" className="text-white">
                  <path d="M2 6L5 9L10 3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
            </button>
          )}
          
          {/* Task content */}
          <div className="flex-1 space-y-2">
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1">
                <h3 
                  className={`text-base font-semibold cursor-pointer leading-snug ${task.status === 'done' ? 'line-through text-gray-400' : 'text-gray-900 dark:text-gray-50'}`}
                  onClick={() => openEditTask(task)}
                >
                  {task.title}
                </h3>
                {task.description && (
                  <p className="mt-1 text-sm text-gray-500 dark:text-gray-400 leading-relaxed">
                    {task.description}
                  </p>
                )}
              </div>
              
              {/* Action buttons */}
              <div className="flex gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => openAddSubtask(task.id)}
                >
                  <Plus size={16} />
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={handleDelete}
                  className="text-red-600 hover:text-red-700"
                >
                  <Trash2 size={16} />
                </Button>
              </div>
            </div>
            
            {/* Badges */}
            <div className="flex flex-wrap gap-1.5">
              <Badge className={`${STATUS_COLORS[task.status]} border text-xs px-2 py-0.5`}>
                {task.status.replace('-', ' ')}
              </Badge>
              <Badge className={`${PRIORITY_COLORS[task.priority]} border text-xs px-2 py-0.5`}>
                P{task.priority}
              </Badge>
              {task.energy_level && (
                <Badge className="bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-900/30 dark:text-purple-300 dark:border-purple-800 border text-xs px-2 py-0.5">
                  <Zap size={10} className="mr-1" />
                  {task.energy_level.replace('_', ' ')}
                </Badge>
              )}
              {task.estimated_time && (
                <Badge className="bg-gray-50 text-gray-700 border-gray-200 dark:bg-gray-800/50 dark:text-gray-300 dark:border-gray-700 border text-xs px-2 py-0.5 flex items-center gap-1">
                  <Clock size={10} />
                  {task.estimated_time}min
                </Badge>
              )}
              {task.deadline && (
                <Badge className={`border text-xs px-2 py-0.5 flex items-center gap-1 ${deadlineColor}`}>
                  <AlertCircle size={10} />
                  {formatDeadline(task.deadline)}
                </Badge>
              )}
            </div>
            
            {/* Progress slider for in-progress leaf tasks */}
            {!hasChildren && task.status === 'in-progress' && (
              <ProgressSlider
                value={task.manual_progress}
                onChange={handleProgressChange}
              />
            )}
          </div>
        </div>
      </div>
      
      {/* Child tasks */}
      {isExpanded && hasChildren && (
        <div className="space-y-2">
          {children.map((child) => (
            <TaskItem 
              key={child.id} 
              task={child} 
              allTasks={allTasks} 
              depth={depth + 1}
              onUpdateTask={onUpdateTask}
              onUpdateProgress={onUpdateProgress}
              onDeleteTask={onDeleteTask}
            />
          ))}
        </div>
      )}
    </div>
  );
}
