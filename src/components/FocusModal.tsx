import React from 'react';
import { Check, Pause, Play, RotateCcw, X } from 'lucide-react';
import { Task } from '../types/task';
import { formatTimerSeconds } from '../utils/dateUtils';

interface FocusModalProps {
  open: boolean;
  focusTask: Task | null;
  activeTasks: Task[];
  timerSeconds: number;
  durationMinutes: number;
  timerRunning: boolean;
  onClose: () => void;
  onSelectTask: (taskId: string | null) => void;
  onSelectDuration: (minutes: number) => void;
  onToggleTimer: () => void;
  onResetTimer: () => void;
  onCompleteFocusTask: (taskId: string) => void;
}

const PRESETS = [
  { minutes: 25, label: '25 دقيقة (تركيز عميق)' },
  { minutes: 15, label: '15 دقيقة (جلسة سريعة)' },
  { minutes: 5, label: '5 دقائق (استراحة)' },
];

export const FocusModal: React.FC<FocusModalProps> = ({
  open,
  focusTask,
  activeTasks,
  timerSeconds,
  durationMinutes,
  timerRunning,
  onClose,
  onSelectTask,
  onSelectDuration,
  onToggleTimer,
  onResetTimer,
  onCompleteFocusTask,
}) => {
  if (!open) return null;

  const totalSeconds = durationMinutes * 60;
  const elapsedPct = totalSeconds > 0 ? Math.min(100, Math.round(((totalSeconds - timerSeconds) / totalSeconds) * 100)) : 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="جلسة التركيز"
    >
      <div
        className="fixed inset-0 bg-slate-950/50 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative z-10 w-full max-w-md bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-800">
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
            جلسة التركيز اليومية
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق مؤقت التركيز"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Presets */}
          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-900 rounded-lg">
            {PRESETS.map((preset) => (
              <button
                key={preset.minutes}
                type="button"
                onClick={() => onSelectDuration(preset.minutes)}
                className={`flex-1 py-2 px-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  durationMinutes === preset.minutes
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {preset.minutes} د
              </button>
            ))}
          </div>

          {/* Large Tabular Timer Display */}
          <div className="text-center py-4">
            <div className="font-mono text-6xl font-bold tracking-tight tabular-nums text-slate-900 dark:text-slate-100">
              {formatTimerSeconds(timerSeconds)}
            </div>
            <div className="mt-4 w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-blue-700 dark:bg-blue-500 transition-all duration-300"
                style={{ width: `${elapsedPct}%` }}
              />
            </div>
          </div>

          {/* Linked Task Selector */}
          <div className="space-y-1.5">
            <label htmlFor="focus-task-select" className="block text-xs font-medium text-slate-500 dark:text-slate-400">
              المهمة المرتبطة بهذه الجلسة
            </label>
            <select
              id="focus-task-select"
              value={focusTask?.id || ''}
              onChange={(e) => onSelectTask(e.target.value || null)}
              className="w-full h-10 px-3 text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-600"
            >
              <option value="">جلسة تركيز عامة</option>
              {activeTasks.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.title}
                </option>
              ))}
            </select>
          </div>

          {/* Primary Controls */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onToggleTimer}
              className="flex-1 h-11 inline-flex items-center justify-center gap-2 text-sm font-medium rounded-lg bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 text-white transition-colors whitespace-nowrap"
            >
              {timerRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              <span>{timerRunning ? 'إيقاف مؤقت' : 'ابدأ الجلسة'}</span>
            </button>
            <button
              type="button"
              onClick={onResetTimer}
              aria-label="إعادة ضبط"
              title="إعادة ضبط"
              className="h-11 px-3.5 inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>

          {focusTask && focusTask.status !== 'completed' && (
            <button
              type="button"
              onClick={() => onCompleteFocusTask(focusTask.id)}
              className="w-full py-2.5 text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 rounded-lg border border-emerald-200 dark:border-emerald-900/70 inline-flex items-center justify-center gap-1.5 transition-colors"
            >
              <Check className="w-3.5 h-3.5" />
              <span>تم إنجاز المهمة الحالية</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
