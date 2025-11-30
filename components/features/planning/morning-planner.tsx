'use client';

import { useState, useMemo, useTransition } from 'react';
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors,
  useDroppable,
} from '@dnd-kit/core';
import { Task } from '@/types/task';
import { updateTask } from '@/lib/actions/task-actions';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { DraggableTaskCard } from '../tasks/draggable-task-card';
import { useUIStore } from '@/lib/store/ui-store';

interface MorningPlannerProps {
  open: boolean;
  onClose: () => void;
  tasks: Task[];
}

export function MorningPlanner({ open, onClose, tasks }: MorningPlannerProps) {
  const { closeModal } = useUIStore();
  const [activeId, setActiveId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8, // 增加激活距离，避免误触发拖拽
      },
    })
  );
  
  // 统一关闭处理
  const handleClose = () => {
    onClose();
    closeModal('morningPlanner');
  };
  
  // Separate tasks into backlog and today's plan
  const { backlog, todaysPlan } = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    const backlog = tasks.filter(task => {
      if (task.status === 'done') return false;
      if (task.start_date) {
        const startDate = new Date(task.start_date);
        if (startDate >= today && startDate < tomorrow) return false;
      }
      return true;
    });
    
    const todaysPlan = tasks.filter(task => {
      if (task.status === 'done') return false;
      if (task.start_date) {
        const startDate = new Date(task.start_date);
        return startDate >= today && startDate < tomorrow;
      }
      return false;
    });
    
    return { backlog, todaysPlan };
  }, [tasks]);
  
  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);
  };
  
  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    
    if (!over) {
      setActiveId(null);
      return;
    }
    
    const taskId = active.id as string;
    const targetContainer = over.id as string;
    
    // Set start_date based on target container
    startTransition(async () => {
      if (targetContainer === 'today') {
        const today = new Date();
        today.setHours(9, 0, 0, 0); // Default to 9 AM
        await updateTask(taskId, { start_date: today.toISOString() });
      } else if (targetContainer === 'backlog') {
        await updateTask(taskId, { start_date: null });
      }
    });
    
    setActiveId(null);
  };
  
  const activeTask = tasks.find(t => t.id === activeId);
  
  // Droppable container component
  function DroppableContainer({ id, children }: { id: string; children: React.ReactNode }) {
    const { setNodeRef } = useDroppable({ id });
    return <div ref={setNodeRef} className="min-h-[200px]">{children}</div>;
  }
  
  return (
    <Dialog open={open} onOpenChange={(isOpen) => { if (!isOpen) handleClose(); }}>
      <DialogContent className="max-w-[95vw] sm:max-w-4xl lg:max-w-6xl h-[90vh] sm:h-[85vh] flex flex-col backdrop-blur-sm">
        <DialogHeader className="flex-shrink-0">
          <DialogTitle className="text-lg sm:text-xl lg:text-2xl font-bold">Morning Planner</DialogTitle>
          <DialogDescription className="text-sm sm:text-base">
            Drag tasks from your backlog to plan your day. Focus on what truly matters.
          </DialogDescription>
        </DialogHeader>
        
        <DndContext
          sensors={sensors}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
        >
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-4 lg:gap-6 flex-1 min-h-0">
            {/* Backlog */}
            <Card className="flex flex-col overflow-hidden border-gray-200 dark:border-gray-800">
              <CardHeader className="flex-shrink-0 border-b border-gray-100 dark:border-gray-800">
                <CardTitle className="text-base sm:text-lg font-semibold">Backlog ({backlog.length})</CardTitle>
              </CardHeader>
              <CardContent className="flex-1 overflow-y-auto p-4">
                <DroppableContainer id="backlog">
                  <div className="space-y-2 pb-4">
                    {backlog.map(task => (
                      <DraggableTaskCard key={task.id} task={task} />
                    ))}
                    {backlog.length === 0 && (
                      <div className="rounded-lg border-2 border-dashed border-gray-200 dark:border-gray-700 p-8 text-center">
                        <div className="text-3xl mb-2">✅</div>
                        <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">All tasks planned!</p>
                      </div>
                    )}
                  </div>
                </DroppableContainer>
              </CardContent>
            </Card>
            
            {/* Today's Plan */}
            <Card className="flex flex-col overflow-hidden bg-blue-50/30 dark:bg-blue-950/30 border-blue-200 dark:border-blue-800">
              <CardHeader className="flex-shrink-0 border-b border-blue-100 dark:border-blue-900">
                <CardTitle className="text-base sm:text-lg font-semibold text-blue-700 dark:text-blue-300">
                  Today's Plan ({todaysPlan.length})
                </CardTitle>
              </CardHeader>
              <CardContent className="flex-1 overflow-y-auto p-4">
                <DroppableContainer id="today">
                  <div className="space-y-2 pb-4">
                    {todaysPlan.map(task => (
                      <DraggableTaskCard key={task.id} task={task} />
                    ))}
                    {todaysPlan.length === 0 && (
                      <div className="rounded-lg border-2 border-dashed border-blue-300 dark:border-blue-700 p-12 text-center">
                        <div className="flex flex-col items-center gap-3">
                          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" className="text-blue-400 dark:text-blue-500">
                            <path d="M9 3H15M9 21H15M3 9V15M21 9V15M7 3L3 7M17 3L21 7M7 21L3 17M17 21L21 17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                          </svg>
                          <p className="text-sm font-semibold text-blue-600 dark:text-blue-400">Drag tasks here</p>
                          <p className="text-xs text-blue-500 dark:text-blue-500">Plan your focused work for today</p>
                        </div>
                      </div>
                    )}
                  </div>
                </DroppableContainer>
              </CardContent>
            </Card>
          </div>
          
          <DragOverlay>
            {activeTask ? <DraggableTaskCard task={activeTask} isDragging /> : null}
          </DragOverlay>
        </DndContext>
        
        <div className="flex justify-end flex-shrink-0 pt-4 border-t">
          <Button onClick={handleClose} disabled={isPending}>Done Planning</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
