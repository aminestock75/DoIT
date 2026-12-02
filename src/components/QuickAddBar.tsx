import React, { useState } from 'react';
import { Calendar, Clock, Flag, Folder, Plus } from 'lucide-react';
import { CategoryList, Priority, PRIORITY_SHORT_LABELS } from '../types/task';
import { addDaysToDateString, getLocalDateString } from '../utils/dateUtils';

interface QuickAddBarProps {
  categories: CategoryList[];
  defaultCategoryId: string;
  defaultDueDate: string | null;
  onAddTask: (payload: {
    title: string;
    dueDate: string | null;
    dueTime: string | null;
    priority: Priority;
    categoryId: string;
  }) => void;
}

export const QuickAddBar: React.FC<QuickAddBarProps> = ({
  categories,
  defaultCategoryId,
  defaultDueDate,
  onAddTask,
}) => {
  const [title, setTitle] = useState('');
  const [expanded, setExpanded] = useState(false);
  const [dueDate, setDueDate] = useState<string>(defaultDueDate ?? getLocalDateString());
  const [dueTime, setDueTime] = useState<string>('');
  const [priority, setPriority] = useState<Priority>('medium');
  const [categoryId, setCategoryId] = useState<string>(defaultCategoryId);

  React.useEffect(() => {
    setCategoryId(defaultCategoryId);
  }, [defaultCategoryId]);

  React.useEffect(() => {
    if (defaultDueDate !== null) {
      setDueDate(defaultDueDate);
    }
  }, [defaultDueDate]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;

    onAddTask({
      title: trimmed,
      dueDate: dueDate || null,
      dueTime: dueTime || null,
      priority,
      categoryId: categoryId || categories[0]?.id || 'work',
    });

    setTitle('');
    setDueTime('');
    setPriority('medium');
  };

  const today = getLocalDateString();
  const tomorrow = addDaysToDateString(today, 1);

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl transition-colors focus-within:border-blue-600 dark:focus-within:border-blue-500"
    >
      <div className="flex items-center gap-3 px-4 py-2.5">
        <Plus className="w-5 h-5 text-blue-700 dark:text-blue-400 shrink-0" />
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onFocus={() => setExpanded(true)}
          placeholder="أضف مهمة جديدة سريعاً واضغط Enter..."
          className="flex-1 bg-transparent py-1.5 text-sm sm:text-base text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none"
        />
        <button
          type="submit"
          disabled={!title.trim()}
          className="px-4 py-2 text-xs sm:text-sm font-medium rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0"
        >
          إضافة
        </button>
      </div>

      {expanded && (
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 border-t border-slate-100 dark:border-slate-800/80 text-xs">
          <div className="flex flex-wrap items-center gap-3">
            {/* Quick Date shortcuts + input */}
            <div className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <button
                type="button"
                onClick={() => setDueDate(today)}
                className={`px-2 py-1 rounded-md font-medium transition-colors whitespace-nowrap ${
                  dueDate === today
                    ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                اليوم
              </button>
              <button
                type="button"
                onClick={() => setDueDate(tomorrow)}
                className={`px-2 py-1 rounded-md font-medium transition-colors whitespace-nowrap ${
                  dueDate === tomorrow
                    ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                غداً
              </button>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                aria-label="تاريخ الاستحقاق"
                className="px-2 py-1 rounded-md bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 tabular-nums focus:outline-none focus:border-blue-600"
              />
            </div>

            {/* Optional time */}
            <div className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <input
                type="time"
                value={dueTime}
                onChange={(e) => setDueTime(e.target.value)}
                aria-label="الوقت"
                className="px-2 py-1 rounded-md bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 tabular-nums focus:outline-none focus:border-blue-600"
              />
            </div>

            {/* Priority */}
            <div className="flex items-center gap-1.5">
              <Flag className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as Priority)}
                aria-label="الأولوية"
                className="px-2 py-1 rounded-md bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 focus:outline-none focus:border-blue-600"
              >
                {(['high', 'medium', 'low'] as Priority[]).map((p) => (
                  <option key={p} value={p}>
                    أولوية {PRIORITY_SHORT_LABELS[p]}
                  </option>
                ))}
              </select>
            </div>

            {/* Category */}
            <div className="flex items-center gap-1.5">
              <Folder className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                aria-label="القائمة"
                className="px-2 py-1 rounded-md bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 focus:outline-none focus:border-blue-600"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setExpanded(false)}
            className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 whitespace-nowrap"
          >
            إخفاء الخيارات
          </button>
        </div>
      )}
    </form>
  );
};
