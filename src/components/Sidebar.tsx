import React, { useState } from 'react';
import {
  Calendar,
  CalendarDays,
  CheckCircle2,
  Download,
  Flag,
  FolderPlus,
  Inbox,
  Moon,
  Pause,
  Play,
  RotateCcw,
  Sun,
  Timer,
  Trash2,
  X,
} from 'lucide-react';
import { CategoryList, SmartView, Task } from '../types/task';
import { formatTimerSeconds } from '../utils/dateUtils';

interface SidebarProps {
  activeNav: { type: 'smart'; id: SmartView } | { type: 'category'; id: string };
  onSelectNav: (nav: { type: 'smart'; id: SmartView } | { type: 'category'; id: string }) => void;
  categories: CategoryList[];
  onAddCategory: (name: string, color: string) => void;
  onDeleteCategory: (id: string) => void;
  counts: {
    today: number;
    upcoming: number;
    inbox: number;
    priority: number;
    completed: number;
    byCategory: Record<string, number>;
  };
  isDark: boolean;
  onToggleTheme: () => void;
  onExportJson: () => void;
  // Focus timer mini widget
  focusTask: Task | null;
  timerSeconds: number;
  timerRunning: boolean;
  onToggleTimer: () => void;
  onResetTimer: () => void;
  onOpenFocusModal: () => void;
  // Mobile drawer control
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const CATEGORY_COLORS = ['#1D4ED8', '#0F766E', '#7C3AED', '#16A34A', '#D97706', '#DC2626', '#475569'];

export const Sidebar: React.FC<SidebarProps> = ({
  activeNav,
  onSelectNav,
  categories,
  onAddCategory,
  onDeleteCategory,
  counts,
  isDark,
  onToggleTheme,
  onExportJson,
  focusTask,
  timerSeconds,
  timerRunning,
  onToggleTimer,
  onResetTimer,
  onOpenFocusModal,
  mobileOpen,
  onCloseMobile,
}) => {
  const [addingCategory, setAddingCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newCategoryColor, setNewCategoryColor] = useState(CATEGORY_COLORS[0]);

  const smartItems: { id: SmartView; label: string; icon: React.ReactNode; count: number }[] = [
    { id: 'today', label: 'مهام اليوم', icon: <Calendar className="w-4 h-4 shrink-0" />, count: counts.today },
    { id: 'upcoming', label: 'القادمة', icon: <CalendarDays className="w-4 h-4 shrink-0" />, count: counts.upcoming },
    { id: 'inbox', label: 'كل المهام النشطة', icon: <Inbox className="w-4 h-4 shrink-0" />, count: counts.inbox },
    { id: 'priority', label: 'أولوية عالية', icon: <Flag className="w-4 h-4 shrink-0" />, count: counts.priority },
    { id: 'completed', label: 'المكتملة', icon: <CheckCircle2 className="w-4 h-4 shrink-0" />, count: counts.completed },
  ];

  const handleCreateCategory = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newCategoryName.trim();
    if (!trimmed) return;
    onAddCategory(trimmed, newCategoryColor);
    setNewCategoryName('');
    setAddingCategory(false);
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#F4F6F8] dark:bg-[#0F141F] border-l border-slate-200 dark:border-slate-800 select-none">
      {/* Brand mark */}
      <div className="flex items-center justify-between px-5 h-16 border-b border-slate-200 dark:border-slate-800 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-blue-700 dark:bg-blue-600 text-white flex items-center justify-center shrink-0">
            <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <span className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap">
            مِنجَز
          </span>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="إغلاق القائمة"
          className="lg:hidden p-2 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation scroll area */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        {/* Smart Views */}
        <nav aria-label="عرض المهام">
          <ul className="space-y-1">
            {smartItems.map((item) => {
              const isActive = activeNav.type === 'smart' && activeNav.id === item.id;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectNav({ type: 'smart', id: item.id });
                      onCloseMobile();
                    }}
                    className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                      isActive
                        ? 'bg-white dark:bg-slate-800 text-blue-700 dark:text-blue-400 shadow-xs'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-slate-100'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 truncate">
                      <span className={isActive ? 'text-blue-700 dark:text-blue-400' : 'text-slate-400 dark:text-slate-500'}>
                        {item.icon}
                      </span>
                      <span className="truncate">{item.label}</span>
                    </span>
                    <span
                      className={`text-xs tabular-nums shrink-0 ${
                        isActive ? 'text-blue-700 dark:text-blue-400 font-semibold' : 'text-slate-400 dark:text-slate-500'
                      }`}
                    >
                      {item.count}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Categories / Lists */}
        <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between px-3 mb-2">
            <h2 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              القوائم والتصنيفات
            </h2>
            <button
              type="button"
              onClick={() => setAddingCategory((v) => !v)}
              aria-label="إضافة قائمة جديدة"
              title="إضافة قائمة جديدة"
              className="p-1.5 rounded-md text-slate-500 hover:text-blue-700 dark:text-slate-400 dark:hover:text-blue-400 hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors"
            >
              <FolderPlus className="w-4 h-4" />
            </button>
          </div>

          {addingCategory && (
            <form onSubmit={handleCreateCategory} className="px-2 pb-3 space-y-2.5">
              <input
                type="text"
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                placeholder="اسم القائمة الجديدة..."
                autoFocus
                className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-blue-600 dark:focus:border-blue-400"
              />
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  {CATEGORY_COLORS.map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setNewCategoryColor(color)}
                      aria-label={`اختيار اللون ${color}`}
                      className={`w-4 h-4 rounded-full transition-transform ${
                        newCategoryColor === color ? 'scale-125 ring-2 ring-offset-1 ring-slate-400 dark:ring-offset-slate-900' : ''
                      }`}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      setAddingCategory(false);
                      setNewCategoryName('');
                    }}
                    className="px-2 py-1 text-xs text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
                  >
                    إلغاء
                  </button>
                  <button
                    type="submit"
                    className="px-2.5 py-1 text-xs font-medium bg-blue-700 hover:bg-blue-800 text-white rounded-md transition-colors"
                  >
                    حفظ
                  </button>
                </div>
              </div>
            </form>
          )}

          <ul className="space-y-1">
            {categories.map((cat) => {
              const isActive = activeNav.type === 'category' && activeNav.id === cat.id;
              const catCount = counts.byCategory[cat.id] || 0;
              return (
                <li key={cat.id} className="group flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      onSelectNav({ type: 'category', id: cat.id });
                      onCloseMobile();
                    }}
                    className={`flex-1 flex items-center justify-between gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                      isActive
                        ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800/60'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 truncate">
                      <span
                        className="w-2.5 h-2.5 rounded-sm shrink-0"
                        style={{ backgroundColor: cat.color }}
                        aria-hidden="true"
                      />
                      <span className="truncate">{cat.name}</span>
                    </span>
                    <span className="text-xs tabular-nums text-slate-400 dark:text-slate-500 shrink-0">
                      {catCount}
                    </span>
                  </button>
                  {categories.length > 1 && (
                    <button
                      type="button"
                      onClick={() => onDeleteCategory(cat.id)}
                      aria-label={`حذف قائمة ${cat.name}`}
                      title="حذف القائمة"
                      className="opacity-0 group-hover:opacity-100 focus:opacity-100 p-1.5 rounded-md text-slate-400 hover:text-red-600 dark:hover:text-red-400 transition-opacity"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      {/* Focus Timer Utility Strip */}
      <div className="px-4 py-3.5 border-t border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-900/50">
        <div className="flex items-center justify-between gap-2 mb-2">
          <button
            type="button"
            onClick={onOpenFocusModal}
            className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:text-blue-700 dark:hover:text-blue-400 transition-colors"
          >
            <Timer className="w-3.5 h-3.5" />
            <span>مؤقت التركيز</span>
          </button>
          <span className="font-mono text-sm font-semibold tabular-nums text-slate-900 dark:text-slate-100">
            {formatTimerSeconds(timerSeconds)}
          </span>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400 truncate mb-2.5">
          {focusTask ? focusTask.title : 'جلسة تركيز عامة (25 دقيقة)'}
        </p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleTimer}
            className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-medium rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-white transition-colors whitespace-nowrap"
          >
            {timerRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{timerRunning ? 'إيقاف مؤقت' : 'ابدأ التركيز'}</span>
          </button>
          <button
            type="button"
            onClick={onResetTimer}
            aria-label="إعادة ضبط المؤقت"
            title="إعادة ضبط"
            className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Bottom utilities */}
      <div className="px-4 py-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onToggleTheme}
          className="flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
        >
          {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          <span>{isDark ? 'الوضع النهاري' : 'الوضع الليلي'}</span>
        </button>
        <button
          type="button"
          onClick={onExportJson}
          title="تصدير نسخة احتياطية من المهام"
          className="flex items-center gap-1.5 px-2.5 py-2 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
        >
          <Download className="w-3.5 h-3.5" />
          <span>تصدير</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-[264px] shrink-0 h-screen sticky top-0">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/40 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative w-[280px] max-w-[85vw] h-full z-10 shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
};
