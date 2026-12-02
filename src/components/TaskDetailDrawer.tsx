import React, { useState } from 'react';
import { Check, Plus, Timer, Trash2, X } from 'lucide-react';
import {
  CategoryList,
  Priority,
  PRIORITY_LABELS,
  Recurrence,
  RECURRENCE_LABELS,
  STATUS_LABELS,
  Task,
  TaskStatus,
} from '../types/task';

interface TaskDetailDrawerProps {
  task: Task | null;
  categories: CategoryList[];
  onClose: () => void;
  onUpdate: (id: string, updates: Partial<Task>) => void;
  onToggleComplete: (id: string) => void;
  onDelete: (id: string) => void;
  onStartFocus: (id: string) => void;
}

export const TaskDetailDrawer: React.FC<TaskDetailDrawerProps> = ({
  task,
  categories,
  onClose,
  onUpdate,
  onToggleComplete,
  onDelete,
  onStartFocus,
}) => {
  const [newSubtask, setNewSubtask] = useState('');

  if (!task) return null;

  const isCompleted = task.status === 'completed';

  const handleAddSubtask = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newSubtask.trim();
    if (!trimmed) return;
    const updated = [
      ...task.subtasks,
      { id: `sub-${Date.now()}`, title: trimmed, completed: false },
    ];
    onUpdate(task.id, { subtasks: updated });
    setNewSubtask('');
  };

  const handleToggleSubtask = (subId: string) => {
    const updated = task.subtasks.map((s) =>
      s.id === subId ? { ...s, completed: !s.completed } : s
    );
    onUpdate(task.id, { subtasks: updated });
  };

  const handleDeleteSubtask = (subId: string) => {
    const updated = task.subtasks.filter((s) => s.id !== subId);
    onUpdate(task.id, { subtasks: updated });
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="تفاصيل المهمة">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-950/30 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Slide-over panel (left edge in RTL via justify-end) */}
      <aside className="relative z-10 w-full max-w-md bg-white dark:bg-[#111827] border-r border-slate-200 dark:border-slate-800 h-full flex flex-col shadow-xl">
        {/* Drawer Header */}
        <div className="flex items-center justify-between px-5 h-16 border-b border-slate-200 dark:border-slate-800 shrink-0">
          <button
            type="button"
            onClick={() => onToggleComplete(task.id)}
            className={`inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
              isCompleted
                ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-blue-600'
            }`}
          >
            <Check className="w-3.5 h-3.5" />
            <span>{isCompleted ? 'مكتملة' : 'تحديد كمكتملة'}</span>
          </button>

          <div className="flex items-center gap-1">
            {!isCompleted && (
              <button
                type="button"
                onClick={() => onStartFocus(task.id)}
                title="بدء جلسة تركيز"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-blue-700 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40 rounded-lg transition-colors whitespace-nowrap"
              >
                <Timer className="w-3.5 h-3.5" />
                <span>تركيز</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="إغلاق التفاصيل"
              className="p-2 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-6">
          {/* Title & Notes */}
          <div className="space-y-3">
            <label className="block text-xs font-medium text-slate-500 dark:text-slate-400">
              عنوان المهمة
            </label>
            <input
              type="text"
              value={task.title}
              onChange={(e) => onUpdate(task.id, { title: e.target.value })}
              className="w-full px-3 py-2.5 text-base font-semibold bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-600 dark:focus:border-blue-400"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-medium text-slate-500 dark:text-slate-400">
              ملاحظات وتفاصيل
            </label>
            <textarea
              rows={3}
              value={task.notes}
              onChange={(e) => onUpdate(task.id, { notes: e.target.value })}
              placeholder="أضف تفاصيل أو خطوات تنفيذية..."
              className="w-full px-3 py-2.5 text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-800 dark:text-slate-200 placeholder:text-slate-400 focus:outline-none focus:border-blue-600 dark:focus:border-blue-400 resize-none"
            />
          </div>

          {/* Properties Grid */}
          <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-100 dark:border-slate-800">
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-500 dark:text-slate-400">
                الحالة
              </label>
              <select
                value={task.status}
                onChange={(e) =>
                  onUpdate(task.id, {
                    status: e.target.value as TaskStatus,
                    completedAt: e.target.value === 'completed' ? new Date().toISOString() : null,
                  })
                }
                className="w-full h-10 px-3 text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-600"
              >
                {(['todo', 'in_progress', 'completed'] as TaskStatus[]).map((st) => (
                  <option key={st} value={st}>
                    {STATUS_LABELS[st]}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-500 dark:text-slate-400">
                الأولوية
              </label>
              <select
                value={task.priority}
                onChange={(e) => onUpdate(task.id, { priority: e.target.value as Priority })}
                className="w-full h-10 px-3 text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-600"
              >
                {(['high', 'medium', 'low'] as Priority[]).map((p) => (
                  <option key={p} value={p}>
                    {PRIORITY_LABELS[p]}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-500 dark:text-slate-400">
                تاريخ الاستحقاق
              </label>
              <input
                type="date"
                value={task.dueDate || ''}
                onChange={(e) => onUpdate(task.id, { dueDate: e.target.value || null })}
                className="w-full h-10 px-3 text-sm tabular-nums bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-600"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-500 dark:text-slate-400">
                الوقت المحدد
              </label>
              <input
                type="time"
                value={task.dueTime || ''}
                onChange={(e) => onUpdate(task.id, { dueTime: e.target.value || null })}
                className="w-full h-10 px-3 text-sm tabular-nums bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-600"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-500 dark:text-slate-400">
                القائمة
              </label>
              <select
                value={task.categoryId}
                onChange={(e) => onUpdate(task.id, { categoryId: e.target.value })}
                className="w-full h-10 px-3 text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-600"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-500 dark:text-slate-400">
                التكرار
              </label>
              <select
                value={task.recurrence}
                onChange={(e) => onUpdate(task.id, { recurrence: e.target.value as Recurrence })}
                className="w-full h-10 px-3 text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-600"
              >
                {(['none', 'daily', 'weekly', 'monthly'] as Recurrence[]).map((r) => (
                  <option key={r} value={r}>
                    {RECURRENCE_LABELS[r]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Subtasks Section */}
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                المهام الفرعية
              </h3>
              <span className="text-xs tabular-nums text-slate-400">
                {task.subtasks.filter((s) => s.completed).length} / {task.subtasks.length}
              </span>
            </div>

            {task.subtasks.length > 0 && (
              <ul className="divide-y divide-slate-100 dark:divide-slate-800/80 border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden">
                {task.subtasks.map((sub) => (
                  <li
                    key={sub.id}
                    className="flex items-center justify-between gap-2 px-3 py-2.5 bg-slate-50/50 dark:bg-slate-900/40"
                  >
                    <button
                      type="button"
                      onClick={() => handleToggleSubtask(sub.id)}
                      className="flex items-center gap-2.5 text-right flex-1 min-w-0"
                    >
                      <span
                        className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-colors ${
                          sub.completed
                            ? 'bg-emerald-600 border-emerald-600 text-white'
                            : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900'
                        }`}
                      >
                        {sub.completed && <Check className="w-3 h-3 stroke-[2.8]" />}
                      </span>
                      <span
                        className={`text-sm truncate ${
                          sub.completed
                            ? 'line-through text-slate-400 dark:text-slate-500'
                            : 'text-slate-800 dark:text-slate-200'
                        }`}
                      >
                        {sub.title}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteSubtask(sub.id)}
                      aria-label={`حذف المهمة الفرعية ${sub.title}`}
                      className="p-1 text-slate-400 hover:text-red-600 dark:hover:text-red-400 transition-colors"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}

            <form onSubmit={handleAddSubtask} className="flex items-center gap-2">
              <input
                type="text"
                value={newSubtask}
                onChange={(e) => setNewSubtask(e.target.value)}
                placeholder="أضف خطوة فرعية..."
                className="flex-1 h-9 px-3 text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-blue-600"
              />
              <button
                type="submit"
                disabled={!newSubtask.trim()}
                className="h-9 px-3 inline-flex items-center gap-1 text-xs font-medium bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 rounded-lg hover:bg-slate-800 dark:hover:bg-white disabled:opacity-40 transition-colors whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>إضافة</span>
              </button>
            </form>
          </div>
        </div>

        {/* Drawer Footer */}
        <div className="px-5 py-3.5 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span className="tabular-nums">
            وقت التركيز المسجل: {task.focusMinutes} دقيقة
          </span>
          <button
            type="button"
            onClick={() => {
              onDelete(task.id);
              onClose();
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 rounded-lg transition-colors whitespace-nowrap"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>حذف المهمة</span>
          </button>
        </div>
      </aside>
    </div>
  );
};
