import React, { useState } from 'react';
import { ArrowLeft, Check, Timer } from 'lucide-react';
import {
  CategoryList,
  PRIORITY_SHORT_LABELS,
  STATUS_LABELS,
  Task,
  TaskStatus,
} from '../types/task';
import { formatDueDateArabic, isOverdue } from '../utils/dateUtils';

interface TaskBoardViewProps {
  tasks: Task[];
  categoriesById: Record<string, CategoryList>;
  selectedTaskId: string | null;
  onSelectTask: (id: string) => void;
  onChangeStatus: (id: string, status: TaskStatus) => void;
  onStartFocus: (id: string) => void;
}

const COLUMNS: { status: TaskStatus; title: string; nextStatus?: TaskStatus; nextLabel?: string }[] = [
  { status: 'todo', title: STATUS_LABELS.todo, nextStatus: 'in_progress', nextLabel: 'ابدأ التنفيذ' },
  { status: 'in_progress', title: STATUS_LABELS.in_progress, nextStatus: 'completed', nextLabel: 'إكمال' },
  { status: 'completed', title: STATUS_LABELS.completed },
];

export const TaskBoardView: React.FC<TaskBoardViewProps> = ({
  tasks,
  categoriesById,
  selectedTaskId,
  onSelectTask,
  onChangeStatus,
  onStartFocus,
}) => {
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [dragOverCol, setDragOverCol] = useState<TaskStatus | null>(null);

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-start">
      {COLUMNS.map((col) => {
        const colTasks = tasks.filter((t) => t.status === col.status);
        const isOver = dragOverCol === col.status;

        return (
          <section
            key={col.status}
            aria-label={col.title}
            onDragOver={(e) => {
              e.preventDefault();
              setDragOverCol(col.status);
            }}
            onDragLeave={() => setDragOverCol(null)}
            onDrop={(e) => {
              e.preventDefault();
              const taskId = e.dataTransfer.getData('text/plain') || draggedId;
              if (taskId) {
                onChangeStatus(taskId, col.status);
              }
              setDraggedId(null);
              setDragOverCol(null);
            }}
            className={`bg-white dark:bg-[#111827] border rounded-xl overflow-hidden transition-colors ${
              isOver
                ? 'border-blue-600 dark:border-blue-400 bg-blue-50/30 dark:bg-blue-950/20'
                : 'border-slate-200 dark:border-slate-800'
            }`}
          >
            {/* Column Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {col.title}
              </h2>
              <span className="text-xs font-medium tabular-nums text-slate-500 dark:text-slate-400">
                {colTasks.length}
              </span>
            </div>

            {/* Column Rows (hairline divided, no nested cards) */}
            {colTasks.length === 0 ? (
              <div className="px-4 py-10 text-center text-xs text-slate-400 dark:text-slate-500">
                لا توجد مهام في هذا العمود
              </div>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {colTasks.map((task) => {
                  const category = categoriesById[task.categoryId];
                  const isCompleted = task.status === 'completed';
                  const overdue = isOverdue(task.dueDate, isCompleted);
                  const priorityColor =
                    task.priority === 'high'
                      ? 'text-red-600 dark:text-red-400 font-medium'
                      : task.priority === 'medium'
                        ? 'text-amber-600 dark:text-amber-400 font-medium'
                        : 'text-slate-500 dark:text-slate-400';

                  return (
                    <div
                      key={task.id}
                      draggable
                      onDragStart={(e) => {
                        setDraggedId(task.id);
                        e.dataTransfer.setData('text/plain', task.id);
                      }}
                      onDragEnd={() => {
                        setDraggedId(null);
                        setDragOverCol(null);
                      }}
                      onClick={() => onSelectTask(task.id)}
                      className={`px-4 py-3.5 cursor-pointer transition-colors ${
                        selectedTaskId === task.id
                          ? 'bg-blue-50/70 dark:bg-blue-950/30'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                      }`}
                    >
                      <p
                        className={`text-sm leading-snug mb-1.5 ${
                          isCompleted
                            ? 'line-through text-slate-400 dark:text-slate-500'
                            : 'font-medium text-slate-900 dark:text-slate-100'
                        }`}
                      >
                        {task.title}
                      </p>

                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                        {category && <span>{category.name}</span>}
                        <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                          ·
                        </span>
                        <span className={priorityColor}>
                          {PRIORITY_SHORT_LABELS[task.priority]}
                        </span>
                        {task.dueDate && (
                          <>
                            <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                              ·
                            </span>
                            <span className={overdue ? 'text-red-600 dark:text-red-400 font-medium' : ''}>
                              {formatDueDateArabic(task.dueDate)}
                            </span>
                          </>
                        )}
                      </div>

                      <div
                        className="mt-3 flex items-center justify-between gap-2"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {col.nextStatus ? (
                          <button
                            type="button"
                            onClick={() => onChangeStatus(task.id, col.nextStatus!)}
                            className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline whitespace-nowrap"
                          >
                            {col.nextStatus === 'completed' ? (
                              <Check className="w-3.5 h-3.5" />
                            ) : (
                              <ArrowLeft className="w-3.5 h-3.5" />
                            )}
                            <span>{col.nextLabel}</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => onChangeStatus(task.id, 'todo')}
                            className="text-xs text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:underline whitespace-nowrap"
                          >
                            إعادة للنشطة
                          </button>
                        )}

                        {!isCompleted && (
                          <button
                            type="button"
                            onClick={() => onStartFocus(task.id)}
                            aria-label={`تركيز على ${task.title}`}
                            title="بدء التركيز"
                            className="p-1 text-slate-400 hover:text-blue-700 dark:hover:text-blue-400 transition-colors"
                          >
                            <Timer className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
};
