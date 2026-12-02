import React, { useRef } from 'react';
import { Menu, Plus, Search, X } from 'lucide-react';
import { formatTodayHeaderArabic } from '../utils/dateUtils';

interface TopBarProps {
  viewTitle: string;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onOpenNewTask: () => void;
  onOpenMobileMenu: () => void;
  searchInputRef?: React.RefObject<HTMLInputElement | null>;
}

export const TopBar: React.FC<TopBarProps> = ({
  viewTitle,
  searchQuery,
  onSearchChange,
  onOpenNewTask,
  onOpenMobileMenu,
  searchInputRef,
}) => {
  const internalRef = useRef<HTMLInputElement>(null);
  const inputRef = searchInputRef || internalRef;
  const todayFormatted = formatTodayHeaderArabic();

  return (
    <header className="sticky top-0 z-30 h-16 bg-[#FAFAFA]/95 dark:bg-[#0B0F17]/95 backdrop-blur-sm border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 sm:gap-8">
      {/* Zone 1: Contextual breadcrumb / view title */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="فتح القائمة الجانبية"
          className="lg:hidden p-2 -mr-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="flex items-baseline gap-2.5 min-w-0">
          <h1 className="font-display text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100 truncate">
            {viewTitle}
          </h1>
          <span className="hidden md:inline text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap shrink-0 tabular-nums">
            · {todayFormatted}
          </span>
        </div>
      </div>

      {/* Zone 2: Live search input */}
      <div className="flex-1 max-w-md hidden sm:block">
        <div className="relative flex items-center">
          <Search className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute right-3 pointer-events-none" />
          <input
            ref={inputRef}
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="ابحث في المهام أو الملاحظات..."
            aria-label="ابحث في المهام"
            className="w-full h-10 pr-9 pl-9 text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-blue-600 dark:focus:border-blue-400 transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="مسح البحث"
              className="absolute left-2.5 p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Zone 3: Single Primary Action */}
      <div className="shrink-0">
        <button
          type="button"
          onClick={onOpenNewTask}
          className="inline-flex items-center gap-2 h-10 px-4 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
        >
          <Plus className="w-4 h-4 shrink-0" />
          <span>مهمة جديدة</span>
        </button>
      </div>
    </header>
  );
};
