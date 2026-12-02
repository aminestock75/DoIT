import React from 'react';

interface DailySummaryBarProps {
  todayTotal: number;
  todayCompleted: number;
  overdueCount: number;
  highPriorityCount: number;
  totalFocusMinutes: number;
}

export const DailySummaryBar: React.FC<DailySummaryBarProps> = ({
  todayTotal,
  todayCompleted,
  overdueCount,
  highPriorityCount,
  totalFocusMinutes,
}) => {
  const completionPct = todayTotal > 0 ? Math.round((todayCompleted / todayTotal) * 100) : 0;

  return (
    <section
      aria-label="ملخص إنجاز اليوم"
      className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl px-5 py-4"
    >
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-0 lg:divide-x lg:divide-x-reverse lg:divide-slate-200 dark:lg:divide-slate-800">
        {/* Daily Progress */}
        <div className="col-span-2 lg:col-span-1 lg:pl-6 flex flex-col justify-between gap-2">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              إنجاز اليوم
            </span>
            <span className="text-sm font-semibold tabular-nums text-slate-900 dark:text-slate-100">
              {todayCompleted} / {todayTotal}{' '}
              <span className="text-xs font-normal text-slate-500 dark:text-slate-400">
                ({completionPct}%)
              </span>
            </span>
          </div>
          <div
            className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden"
            role="progressbar"
            aria-valuenow={completionPct}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="نسبة إنجاز مهام اليوم"
          >
            <div
              className="h-full bg-blue-700 dark:bg-blue-500 rounded-full transition-all duration-300"
              style={{ width: `${completionPct}%` }}
            />
          </div>
        </div>

        {/* Overdue */}
        <div className="lg:px-6 flex flex-col justify-center">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
            مهام متأخرة
          </span>
          <div className="flex items-baseline gap-2">
            <span
              className={`font-display text-xl font-bold tabular-nums ${
                overdueCount > 0
                  ? 'text-red-600 dark:text-red-400'
                  : 'text-slate-900 dark:text-slate-100'
              }`}
            >
              {overdueCount}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {overdueCount > 0 ? 'تحتاج متابعة' : 'لا يوجد تأخير'}
            </span>
          </div>
        </div>

        {/* High Priority */}
        <div className="lg:px-6 flex flex-col justify-center">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
            أولوية عالية نشطة
          </span>
          <div className="flex items-baseline gap-2">
            <span
              className={`font-display text-xl font-bold tabular-nums ${
                highPriorityCount > 0
                  ? 'text-amber-600 dark:text-amber-400'
                  : 'text-slate-900 dark:text-slate-100'
              }`}
            >
              {highPriorityCount}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">مهمة عاجلة</span>
          </div>
        </div>

        {/* Focus Time */}
        <div className="lg:pr-6 flex flex-col justify-center">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
            وقت التركيز المسجل
          </span>
          <div className="flex items-baseline gap-2">
            <span className="font-display text-xl font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
              {totalFocusMinutes}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">دقيقة</span>
          </div>
        </div>
      </div>
    </section>
  );
};
