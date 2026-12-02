import React from 'react';
import { Check, Repeat, Timer, Trash2 } from 'lucide-react';
import {
  CategoryList,
  PRIORITY_SHORT_LABELS,
  RECURRENCE_LABELS,
  STATUS_LABELS,
  Task,
} from '../types/task';
import { formatDueDateArabic, formatTimeArabic, isOverdue } from '../utils/dateUtils';

interface TaskRowProps {
  task: Task;
  category?: CategoryList;
  isSelected: boolean;
  isFocusActive: boolean;
  onToggleComplete: (id: string) => void;
  onSelect: (id: string) => void;
  onStartFocus: (id: string) => void;
  onDelete: (id: string) => void;
}

export const TaskRow: React.FC<TaskRowProps> = ({
  task,
  category,
  isSelected,
  isFocusActive,
  onToggleComplete,
  onSelect,
  onStartFocus,
  onDelete,
}) => {
  const isCompleted = task.status === 'completed';
  const overdue = isOverdue(task.dueDate, isCompleted);
  const completedSubtasks = task.subtasks.filter((s) => s.completed).length;
  const totalSubtasks = task.subtasks.length;

  const priorityColorClass =
    task.priority === 'high'
      ? 'text-red-600 dark:text-red-400 font-medium'
      : task.priority === 'medium'
        ? 'text-amber-600 dark:text-amber-400 font-medium'
        : 'text-slate-500 dark:text-slate-400';

  const dateText = formatDueDateArabic(task.dueDate);
  const timeText = formatTimeArabic(task.dueTime);

  return (
    <div
      role="listitem"
      className={`group flex items-start gap-3 px-4 py-3.5 transition-colors duration-150 cursor-pointer ${
        isSelected
          ? 'bg-blue-50/70 dark:bg-blue-950/30'
          : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
      }`}
      onClick={() => onSelect(task.id)}
    >
      {/* Accessible Checkbox with >= 40px tap area */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onToggleComplete(task.id);
        }}
        aria-label={isCompleted ? `إلغاء إكمال: ${task.title}` : `إكمال المهمة: ${task.title}`}
        aria-pressed={isCompleted}
        className="-m-2 p-2.5 flex items-center justify-center shrink-0 focus-visible:outline-2 focus-visible:outline-blue-600 rounded-lg"
      >
        <span
          className={`w-5 h-5 rounded-md border flex items-center justify-center transition-all duration-150 ${
            isCompleted
              ? 'bg-emerald-600 border-emerald-600 text-white'
              : task.priority === 'high'
                ? 'border-red-400 dark:border-red-500/80 hover:border-red-600 bg-white dark:bg-slate-900'
                : 'border-slate-300 dark:border-slate-600 hover:border-blue-600 dark:hover:border-blue-400 bg-white dark:bg-slate-900'
          }`}
        >
          {isCompleted && <Check className="w-3.5 h-3.5 stroke-[2.8]" />}
        </span>
      </button>

      {/* Main Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-3">
          <p
            className={`text-sm sm:text-[15px] leading-snug break-words ${
              isCompleted
                ? 'line-through text-slate-400 dark:text-slate-500'
                : 'font-medium text-slate-900 dark:text-slate-100'
            }`}
          >
            {task.title}
          </p>

          {/* Subtle quick actions */}
          <div
            className="flex items-center gap-1 shrink-0 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100 transition-opacity duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            {!isCompleted && (
              <button
                type="button"
                onClick={() => onStartFocus(task.id)}
                title="بدء جلسة تركيز لهذه المهمة"
                aria-label={`بدء جلسة تركيز: ${task.title}`}
                className={`p-1.5 rounded-md transition-colors ${
                  isFocusActive
                    ? 'text-blue-700 dark:text-blue-400 bg-blue-100/70 dark:bg-blue-900/50'
                    : 'text-slate-400 hover:text-blue-700 dark:hover:text-blue-400 hover:bg-slate-200/70 dark:hover:bg-slate-800'
                }`}
              >
                <Timer className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={() => onDelete(task.id)}
              title="حذف المهمة"
              aria-label={`حذف المهمة: ${task.title}`}
              className="p-1.5 rounded-md text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Clean Unboxed Metadata Line (Zero-Pill Discipline) */}
        <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
          {category && <span>{category.name}</span>}

          <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
            ·
          </span>
          <span className={priorityColorClass}>
            أولوية {PRIORITY_SHORT_LABELS[task.priority]}
          </span>

          {task.status === 'in_progress' && (
            <>
              <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                ·
              </span>
              <span className="text-blue-700 dark:text-blue-400 font-medium">
                {STATUS_LABELS.in_progress}
              </span>
            </>
          )}

          {task.dueDate && (
            <>
              <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                ·
              </span>
              <span className={overdue ? 'text-red-600 dark:text-red-400 font-medium' : ''}>
                {overdue ? `متأخرة (${dateText})` : dateText}
                {timeText ? ` ${timeText}` : ''}
              </span>
            </>
          )}

          {totalSubtasks > 0 && (
            <>
              <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                ·
              </span>
              <span>
                {completedSubtasks}/{totalSubtasks} مهام فرعية
              </span>
            </>
          )}

          {task.recurrence !== 'none' && (
            <>
              <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                ·
              </span>
              <span className="inline-flex items-center gap-1">
                <Repeat className="w-3 h-3" aria-hidden="true" />
                {RECURRENCE_LABELS[task.recurrence]}
              </span>
            </>
          )}

          {task.focusMinutes > 0 && (
            <>
              <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                ·
              </span>
              <span>تركيز {task.focusMinutes} د</span>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
