import React, { useState } from 'react';
import { X } from 'lucide-react';
import {
  CategoryList,
  Priority,
  PRIORITY_LABELS,
  Recurrence,
  RECURRENCE_LABELS,
} from '../types/task';
import { getLocalDateString } from '../utils/dateUtils';

interface NewTaskModalProps {
  open: boolean;
  categories: CategoryList[];
  defaultCategoryId: string;
  onClose: () => void;
  onCreate: (payload: {
    title: string;
    notes: string;
    dueDate: string | null;
    dueTime: string | null;
    priority: Priority;
    categoryId: string;
    recurrence: Recurrence;
  }) => void;
}

export const NewTaskModal: React.FC<NewTaskModalProps> = ({
  open,
  categories,
  defaultCategoryId,
  onClose,
  onCreate,
}) => {
  const [title, setTitle] = useState('');
  const [notes, setNotes] = useState('');
  const [dueDate, setDueDate] = useState(getLocalDateString());
  const [dueTime, setDueTime] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');
  const [categoryId, setCategoryId] = useState(defaultCategoryId);
  const [recurrence, setRecurrence] = useState<Recurrence>('none');

  React.useEffect(() => {
    if (open) {
      setCategoryId(defaultCategoryId);
      setDueDate(getLocalDateString());
    }
  }, [open, defaultCategoryId]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;
    onCreate({
      title: trimmed,
      notes: notes.trim(),
      dueDate: dueDate || null,
      dueTime: dueTime || null,
      priority,
      categoryId: categoryId || categories[0]?.id || 'work',
      recurrence,
    });
    setTitle('');
    setNotes('');
    setDueTime('');
    setPriority('medium');
    setRecurrence('none');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="إنشاء مهمة جديدة"
    >
      <div
        className="fixed inset-0 bg-slate-950/40 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative z-10 w-full max-w-lg bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-800">
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
            إضافة مهمة جديدة
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="new-task-title" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              عنوان المهمة
            </label>
            <input
              id="new-task-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="مثال: إنهاء التقرير الشهري ومراجعة الأرقام"
              autoFocus
              required
              className="w-full h-10 px-3 text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-blue-600"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="new-task-notes" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              ملاحظات (اختياري)
            </label>
            <textarea
              id="new-task-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="تفاصيل إضافية أو روابط مرجعية..."
              className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-blue-600 resize-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="new-task-date" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                تاريخ الاستحقاق
              </label>
              <input
                id="new-task-date"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full h-10 px-3 text-sm tabular-nums bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-600"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="new-task-time" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                الوقت (اختياري)
              </label>
              <input
                id="new-task-time"
                type="time"
                value={dueTime}
                onChange={(e) => setDueTime(e.target.value)}
                className="w-full h-10 px-3 text-sm tabular-nums bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-600"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="new-task-priority" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                الأولوية
              </label>
              <select
                id="new-task-priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value as Priority)}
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
              <label htmlFor="new-task-cat" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                القائمة
              </label>
              <select
                id="new-task-cat"
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full h-10 px-3 text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-600"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="new-task-rec" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              التكرار التلقائي
            </label>
            <select
              id="new-task-rec"
              value={recurrence}
              onChange={(e) => setRecurrence(e.target.value as Recurrence)}
              className="w-full h-10 px-3 text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-600"
            >
              {(['none', 'daily', 'weekly', 'monthly'] as Recurrence[]).map((r) => (
                <option key={r} value={r}>
                  {RECURRENCE_LABELS[r]}
                </option>
              ))}
            </select>
          </div>

          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="h-10 px-4 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap"
            >
              إلغاء
            </button>
            <button
              type="submit"
              disabled={!title.trim()}
              className="h-10 px-5 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-lg disabled:opacity-40 transition-colors whitespace-nowrap"
            >
              حفظ المهمة
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
