import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpDown,
  CheckCheck,
  ChevronDown,
  ChevronLeft,
  LayoutGrid,
  List,
  Plus,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';
import {
  CategoryList,
  Priority,
  Recurrence,
  SmartView,
  SortOption,
  Task,
  TaskStatus,
  ViewMode,
} from './types/task';
import { createInitialTasks, DEFAULT_CATEGORIES } from './data/initialData';
import {
  getLocalDateString,
  getNextRecurrenceDate,
  isOverdue,
  isToday,
  isUpcoming,
} from './utils/dateUtils';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { DailySummaryBar } from './components/DailySummaryBar';
import { QuickAddBar } from './components/QuickAddBar';
import { TaskRow } from './components/TaskRow';
import { TaskBoardView } from './components/TaskBoardView';
import { TaskDetailDrawer } from './components/TaskDetailDrawer';
import { NewTaskModal } from './components/NewTaskModal';
import { FocusModal } from './components/FocusModal';

const STORAGE_KEYS = {
  tasks: 'minjaz_tasks_v1',
  categories: 'minjaz_categories_v1',
  theme: 'minjaz_theme_v1',
  generalFocusMinutes: 'minjaz_general_focus_v1',
};

const SMART_VIEW_TITLES: Record<SmartView, string> = {
  today: 'مهام اليوم',
  upcoming: 'المهام القادمة',
  inbox: 'كل المهام النشطة',
  priority: 'ذات أولوية عالية',
  completed: 'المهام المكتملة',
};

const PRIORITY_WEIGHT: Record<Priority, number> = {
  high: 0,
  medium: 1,
  low: 2,
};

function playSoftChime() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.18); // A5
    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.15, ctx.currentTime + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.7);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.75);
  } catch {
    // Ignore audio restriction errors
  }
}

interface ToastState {
  message: string;
  undoTask?: Task;
}

export default function App() {
  // Theme state
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.theme);
      if (saved === 'dark') return true;
      if (saved === 'light') return false;
      return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(STORAGE_KEYS.theme, isDark ? 'dark' : 'light');
    } catch {
      // Ignore storage errors
    }
  }, [isDark]);

  // Categories state
  const [categories, setCategories] = useState<CategoryList[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.categories);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Fall back to defaults
    }
    return DEFAULT_CATEGORIES;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.categories, JSON.stringify(categories));
    } catch {
      // Ignore storage errors
    }
  }, [categories]);

  // Tasks state
  const [tasks, setTasks] = useState<Task[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.tasks);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Fall back to initial tasks
    }
    return createInitialTasks();
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.tasks, JSON.stringify(tasks));
    } catch {
      // Ignore storage errors
    }
  }, [tasks]);

  // General focus minutes (for sessions not attached to a specific task)
  const [generalFocusMinutes, setGeneralFocusMinutes] = useState<number>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.generalFocusMinutes);
      return saved ? Number(saved) || 0 : 0;
    } catch {
      return 0;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.generalFocusMinutes, String(generalFocusMinutes));
    } catch {
      // Ignore storage errors
    }
  }, [generalFocusMinutes]);

  // Navigation & UI state
  const [activeNav, setActiveNav] = useState<
    { type: 'smart'; id: SmartView } | { type: 'category'; id: string }
  >({ type: 'smart', id: 'today' });
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'completed'>('all');
  const [priorityFilter, setPriorityFilter] = useState<'all' | Priority>('all');
  const [sortBy, setSortBy] = useState<SortOption>('priority');
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [showCompletedInToday, setShowCompletedInToday] = useState(true);

  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [newTaskModalOpen, setNewTaskModalOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  // Focus timer state
  const [focusModalOpen, setFocusModalOpen] = useState(false);
  const [focusTaskId, setFocusTaskId] = useState<string | null>(null);
  const [focusDurationMinutes, setFocusDurationMinutes] = useState<number>(25);
  const [timerSeconds, setTimerSeconds] = useState<number>(25 * 60);
  const [timerRunning, setTimerRunning] = useState<boolean>(false);

  const showToast = (message: string, undoTask?: Task) => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ message, undoTask });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 5000);
  };

  // Focus timer ticking
  useEffect(() => {
    if (!timerRunning) return;
    const interval = window.setInterval(() => {
      setTimerSeconds((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          playSoftChime();
          if (focusTaskId) {
            setTasks((current) =>
              current.map((t) =>
                t.id === focusTaskId
                  ? { ...t, focusMinutes: t.focusMinutes + focusDurationMinutes }
                  : t
              )
            );
          } else {
            setGeneralFocusMinutes((m) => m + focusDurationMinutes);
          }
          showToast(`أحسنت! أتممت جلسة تركيز لمدة ${focusDurationMinutes} دقيقة.`);
          return focusDurationMinutes * 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [timerRunning, focusTaskId, focusDurationMinutes]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isInput =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if (e.key === 'Escape') {
        setSelectedTaskId(null);
        setNewTaskModalOpen(false);
        setFocusModalOpen(false);
        setMobileMenuOpen(false);
      } else if (e.key === '/' && !isInput) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const categoriesById = useMemo(() => {
    const map: Record<string, CategoryList> = {};
    for (const c of categories) {
      map[c.id] = c;
    }
    return map;
  }, [categories]);

  // Counts for sidebar & summary
  const counts = useMemo(() => {
    const todayStr = getLocalDateString();
    let today = 0;
    let upcoming = 0;
    let inbox = 0;
    let priority = 0;
    let completed = 0;
    let todayTotal = 0;
    let todayCompleted = 0;
    let overdueCount = 0;
    let taskFocusMinutes = 0;
    const byCategory: Record<string, number> = {};

    for (const task of tasks) {
      taskFocusMinutes += task.focusMinutes || 0;
      const isDone = task.status === 'completed';

      if (isDone) {
        completed++;
        if (task.dueDate === todayStr) {
          todayTotal++;
          todayCompleted++;
        }
      } else {
        inbox++;
        byCategory[task.categoryId] = (byCategory[task.categoryId] || 0) + 1;

        if (task.priority === 'high') {
          priority++;
        }
        if (isOverdue(task.dueDate, false)) {
          overdueCount++;
          today++;
        } else if (task.dueDate === todayStr) {
          today++;
          todayTotal++;
        } else if (isUpcoming(task.dueDate)) {
          upcoming++;
        }
      }
    }

    return {
      today,
      upcoming,
      inbox,
      priority,
      completed,
      byCategory,
      todayTotal,
      todayCompleted,
      overdueCount,
      totalFocusMinutes: taskFocusMinutes + generalFocusMinutes,
    };
  }, [tasks, generalFocusMinutes]);

  // Filtered and sorted tasks
  const filteredTasks = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const list = tasks.filter((task) => {
      const isDone = task.status === 'completed';

      // Navigation scope
      if (activeNav.type === 'smart') {
        if (activeNav.id === 'today') {
          const isRelevantToday =
            isToday(task.dueDate) || isOverdue(task.dueDate, isDone);
          if (!isRelevantToday) return false;
        } else if (activeNav.id === 'upcoming') {
          if (isDone || !isUpcoming(task.dueDate)) return false;
        } else if (activeNav.id === 'inbox') {
          if (isDone && statusFilter === 'active') return false;
        } else if (activeNav.id === 'priority') {
          if (isDone || task.priority !== 'high') return false;
        } else if (activeNav.id === 'completed') {
          if (!isDone) return false;
        }
      } else {
        if (task.categoryId !== activeNav.id) return false;
      }

      // Secondary status filter (when not strictly in Completed smart view)
      if (activeNav.type !== 'smart' || activeNav.id !== 'completed') {
        if (statusFilter === 'active' && isDone) return false;
        if (statusFilter === 'completed' && !isDone) return false;
      }

      // Priority filter
      if (priorityFilter !== 'all' && task.priority !== priorityFilter) {
        return false;
      }

      // Search query
      if (query) {
        const matchTitle = task.title.toLowerCase().includes(query);
        const matchNotes = task.notes.toLowerCase().includes(query);
        const matchSub = task.subtasks.some((s) => s.title.toLowerCase().includes(query));
        if (!matchTitle && !matchNotes && !matchSub) return false;
      }

      return true;
    });

    return [...list].sort((a, b) => {
      // Completed tasks sink to bottom in list views unless viewing Completed
      if (a.status === 'completed' && b.status !== 'completed') return 1;
      if (a.status !== 'completed' && b.status === 'completed') return -1;

      if (sortBy === 'priority') {
        const diff = PRIORITY_WEIGHT[a.priority] - PRIORITY_WEIGHT[b.priority];
        if (diff !== 0) return diff;
        return (a.dueDate || '9999-99-99').localeCompare(b.dueDate || '9999-99-99');
      }
      if (sortBy === 'dueDate') {
        const dateDiff = (a.dueDate || '9999-99-99').localeCompare(b.dueDate || '9999-99-99');
        if (dateDiff !== 0) return dateDiff;
        return (a.dueTime || '99:99').localeCompare(b.dueTime || '99:99');
      }
      if (sortBy === 'newest') {
        return b.createdAt.localeCompare(a.createdAt);
      }
      return a.order - b.order;
    });
  }, [tasks, activeNav, statusFilter, priorityFilter, searchQuery, sortBy]);

  // Task CRUD Handlers
  const handleAddTask = (payload: {
    title: string;
    notes?: string;
    dueDate: string | null;
    dueTime: string | null;
    priority: Priority;
    categoryId: string;
    recurrence?: Recurrence;
  }) => {
    const newTask: Task = {
      id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: payload.title,
      notes: payload.notes || '',
      dueDate: payload.dueDate,
      dueTime: payload.dueTime,
      priority: payload.priority,
      status: 'todo',
      categoryId: payload.categoryId,
      subtasks: [],
      recurrence: payload.recurrence || 'none',
      focusMinutes: 0,
      createdAt: new Date().toISOString(),
      completedAt: null,
      order: tasks.length + 1,
    };
    setTasks((prev) => [newTask, ...prev]);
    showToast('تمت إضافة المهمة بنجاح');
  };

  const handleUpdateTask = (id: string, updates: Partial<Task>) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, ...updates } : t)));
  };

  const handleToggleComplete = (id: string) => {
    const target = tasks.find((t) => t.id === id);
    if (!target) return;

    const nowCompleted = target.status !== 'completed';
    const nextStatus: TaskStatus = nowCompleted ? 'completed' : 'todo';

    setTasks((prev) => {
      const updated = prev.map((t) =>
        t.id === id
          ? {
              ...t,
              status: nextStatus,
              completedAt: nowCompleted ? new Date().toISOString() : null,
            }
          : t
      );

      // If completing a recurring task, automatically generate next occurrence
      if (nowCompleted && target.recurrence !== 'none') {
        const nextDue = getNextRecurrenceDate(target.dueDate, target.recurrence);
        const nextTask: Task = {
          ...target,
          id: `task-${Date.now()}-rec`,
          dueDate: nextDue,
          status: 'todo',
          completedAt: null,
          focusMinutes: 0,
          subtasks: target.subtasks.map((s) => ({ ...s, completed: false })),
          createdAt: new Date().toISOString(),
        };
        return [nextTask, ...updated];
      }

      return updated;
    });

    if (nowCompleted && target.recurrence !== 'none') {
      showToast('تم إكمال المهمة وجدولة التكرار القادم تلقائياً');
    }
  };

  const handleChangeStatus = (id: string, status: TaskStatus) => {
    const target = tasks.find((t) => t.id === id);
    if (!target || target.status === status) return;
    if (status === 'completed') {
      handleToggleComplete(id);
    } else {
      handleUpdateTask(id, { status, completedAt: null });
    }
  };

  const handleDeleteTask = (id: string) => {
    const target = tasks.find((t) => t.id === id);
    if (!target) return;
    setTasks((prev) => prev.filter((t) => t.id !== id));
    if (selectedTaskId === id) setSelectedTaskId(null);
    if (focusTaskId === id) setFocusTaskId(null);
    showToast('تم حذف المهمة', target);
  };

  const handleUndoDelete = () => {
    if (!toast?.undoTask) return;
    setTasks((prev) => [toast.undoTask!, ...prev]);
    setToast(null);
  };

  const handleClearCompleted = () => {
    const completedCount = tasks.filter((t) => t.status === 'completed').length;
    if (completedCount === 0) return;
    setTasks((prev) => prev.filter((t) => t.status !== 'completed'));
    showToast(`تم مسح ${completedCount} مهام مكتملة`);
  };

  // Category CRUD
  const handleAddCategory = (name: string, color: string) => {
    const newCat: CategoryList = {
      id: `cat-${Date.now()}`,
      name,
      color,
    };
    setCategories((prev) => [...prev, newCat]);
    setActiveNav({ type: 'category', id: newCat.id });
    showToast(`تم إنشاء قائمة "${name}"`);
  };

  const handleDeleteCategory = (id: string) => {
    if (categories.length <= 1) return;
    const fallbackId = categories.find((c) => c.id !== id)?.id || 'work';
    setTasks((prev) =>
      prev.map((t) => (t.categoryId === id ? { ...t, categoryId: fallbackId } : t))
    );
    setCategories((prev) => prev.filter((c) => c.id !== id));
    if (activeNav.type === 'category' && activeNav.id === id) {
      setActiveNav({ type: 'smart', id: 'today' });
    }
    showToast('تم حذف القائمة ونقل مهامها للقائمة الافتراضية');
  };

  // Focus handlers
  const handleStartFocusForTask = (taskId: string) => {
    setFocusTaskId(taskId);
    setTimerSeconds(focusDurationMinutes * 60);
    setTimerRunning(true);
    setFocusModalOpen(true);
  };

  const handleSelectFocusDuration = (minutes: number) => {
    setTimerRunning(false);
    setFocusDurationMinutes(minutes);
    setTimerSeconds(minutes * 60);
  };

  const handleResetTimer = () => {
    setTimerRunning(false);
    setTimerSeconds(focusDurationMinutes * 60);
  };

  // Export JSON backup
  const handleExportJson = () => {
    const data = {
      exportedAt: new Date().toISOString(),
      categories,
      tasks,
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `minjaz-tasks-${getLocalDateString()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('تم تصدير نسخة احتياطية من مهامك');
  };

  // Derived view titles & defaults
  const currentViewTitle =
    activeNav.type === 'smart'
      ? SMART_VIEW_TITLES[activeNav.id]
      : categoriesById[activeNav.id]?.name || 'القائمة';

  const defaultCategoryId =
    activeNav.type === 'category' ? activeNav.id : categories[0]?.id || 'work';

  const defaultDueDate =
    activeNav.type === 'smart' && activeNav.id === 'upcoming'
      ? getNextRecurrenceDate(getLocalDateString(), 'daily')
      : getLocalDateString();

  const selectedTask = tasks.find((t) => t.id === selectedTaskId) || null;
  const focusTask = tasks.find((t) => t.id === focusTaskId) || null;
  const activeTasksForFocus = tasks.filter((t) => t.status !== 'completed');

  // Split grouped sections when in Today list view
  const overdueInList = filteredTasks.filter(
    (t) => t.status !== 'completed' && isOverdue(t.dueDate, false)
  );
  const activeNonOverdueInList = filteredTasks.filter(
    (t) => t.status !== 'completed' && !isOverdue(t.dueDate, false)
  );
  const completedInList = filteredTasks.filter((t) => t.status === 'completed');

  const isCompletedView = activeNav.type === 'smart' && activeNav.id === 'completed';

  return (
    <div className="min-h-screen flex bg-[#FAFAFA] dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100">
      {/* Sidebar */}
      <Sidebar
        activeNav={activeNav}
        onSelectNav={(nav) => {
          setActiveNav(nav);
          setStatusFilter('all');
        }}
        categories={categories}
        onAddCategory={handleAddCategory}
        onDeleteCategory={handleDeleteCategory}
        counts={counts}
        isDark={isDark}
        onToggleTheme={() => setIsDark((d) => !d)}
        onExportJson={handleExportJson}
        focusTask={focusTask}
        timerSeconds={timerSeconds}
        timerRunning={timerRunning}
        onToggleTimer={() => setTimerRunning((r) => !r)}
        onResetTimer={handleResetTimer}
        onOpenFocusModal={() => setFocusModalOpen(true)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        <TopBar
          viewTitle={currentViewTitle}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onOpenNewTask={() => setNewTaskModalOpen(true)}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          searchInputRef={searchInputRef}
        />

        <main className="flex-1 w-full max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
          {/* Mobile-only Search Bar */}
          <div className="sm:hidden relative flex items-center">
            <Search className="w-4 h-4 text-slate-400 absolute right-3 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحث في المهام..."
              aria-label="ابحث في المهام"
              className="w-full h-10 pr-9 pl-9 text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-blue-600"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="مسح البحث"
                className="absolute left-2.5 p-1 text-slate-400"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Daily Summary Strip */}
          <DailySummaryBar
            todayTotal={counts.todayTotal}
            todayCompleted={counts.todayCompleted}
            overdueCount={counts.overdueCount}
            highPriorityCount={counts.priority}
            totalFocusMinutes={counts.totalFocusMinutes}
          />

          {/* Instant Quick-Add Bar (hidden in Completed view) */}
          {!isCompletedView && (
            <QuickAddBar
              categories={categories}
              defaultCategoryId={defaultCategoryId}
              defaultDueDate={defaultDueDate}
              onAddTask={(payload) => handleAddTask(payload)}
            />
          )}

          {/* Toolbar: Filters, Sort, View Mode */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* Status Segmented Control */}
            <div className="flex flex-wrap items-center gap-2.5">
              {!isCompletedView && (
                <div
                  className="inline-flex items-center p-1 bg-slate-200/70 dark:bg-slate-900 rounded-lg border border-slate-200/80 dark:border-slate-800"
                  role="group"
                  aria-label="تصفية حسب الحالة"
                >
                  {(
                    [
                      { id: 'all', label: 'الكل' },
                      { id: 'active', label: 'النشطة' },
                      { id: 'completed', label: 'المكتملة' },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setStatusFilter(tab.id)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                        statusFilter === tab.id
                          ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              )}

              {/* Priority Filter */}
              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value as 'all' | Priority)}
                aria-label="تصفية حسب الأولوية"
                className="h-9 px-3 text-xs font-medium bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-700 dark:text-slate-200 focus:outline-none focus:border-blue-600"
              >
                <option value="all">جميع الأولويات</option>
                <option value="high">أولوية عالية</option>
                <option value="medium">أولوية متوسطة</option>
                <option value="low">أولوية منخفضة</option>
              </select>

              {isCompletedView && counts.completed > 0 && (
                <button
                  type="button"
                  onClick={handleClearCompleted}
                  className="inline-flex items-center gap-1.5 h-9 px-3 text-xs font-medium text-red-600 dark:text-red-400 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg transition-colors whitespace-nowrap"
                >
                  <CheckCheck className="w-3.5 h-3.5" />
                  <span>مسح المكتملة</span>
                </button>
              )}
            </div>

            {/* Sort + List/Board Switch */}
            <div className="flex items-center gap-2.5">
              <div className="flex items-center gap-1.5">
                <ArrowUpDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  aria-label="ترتيب المهام"
                  className="h-9 px-2.5 text-xs font-medium bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-700 dark:text-slate-200 focus:outline-none focus:border-blue-600"
                >
                  <option value="priority">ترتيب: حسب الأولوية</option>
                  <option value="dueDate">ترتيب: حسب الموعد</option>
                  <option value="newest">ترتيب: الأحدث أولاً</option>
                  <option value="manual">ترتيب: افتراضي</option>
                </select>
              </div>

              {!isCompletedView && (
                <div
                  className="inline-flex items-center p-1 bg-slate-200/70 dark:bg-slate-900 rounded-lg border border-slate-200/80 dark:border-slate-800"
                  role="group"
                  aria-label="طريقة العرض"
                >
                  <button
                    type="button"
                    onClick={() => setViewMode('list')}
                    aria-label="عرض القائمة"
                    title="عرض القائمة"
                    className={`p-1.5 rounded-md transition-colors ${
                      viewMode === 'list'
                        ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                        : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                    }`}
                  >
                    <List className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('board')}
                    aria-label="عرض اللوحة"
                    title="عرض اللوحة"
                    className={`p-1.5 rounded-md transition-colors ${
                      viewMode === 'board'
                        ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                        : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                    }`}
                  >
                    <LayoutGrid className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Main Content Area: Empty State / Board View / List View */}
          {filteredTasks.length === 0 ? (
            <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl px-6 py-16 text-center">
              <p className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                {searchQuery
                  ? 'لم يتم العثور على مهام مطابقة للبحث'
                  : isCompletedView
                    ? 'لا توجد مهام مكتملة بعد'
                    : 'كل شيء منظم! لا توجد مهام في هذا القسم حالياً'}
              </p>
              <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                {searchQuery
                  ? 'جرّب تعديل كلمات البحث أو إلغاء عوامل التصفية لعرض جميع مهامك.'
                  : 'أضف مهمتك القادمة وحدد أولويتها وموعدها لتبقى على المسار طوال اليوم.'}
              </p>
              <div className="mt-5 flex items-center justify-center gap-3">
                {searchQuery || priorityFilter !== 'all' || statusFilter !== 'all' ? (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setPriorityFilter('all');
                      setStatusFilter('all');
                    }}
                    className="h-10 px-4 text-sm font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors whitespace-nowrap"
                  >
                    إعادة ضبط التصفية
                  </button>
                ) : (
                  !isCompletedView && (
                    <button
                      type="button"
                      onClick={() => setNewTaskModalOpen(true)}
                      className="inline-flex items-center gap-2 h-10 px-4 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-lg transition-colors whitespace-nowrap"
                    >
                      <Plus className="w-4 h-4" />
                      <span>إضافة أول مهمة</span>
                    </button>
                  )
                )}
              </div>
            </div>
          ) : viewMode === 'board' && !isCompletedView ? (
            <TaskBoardView
              tasks={filteredTasks}
              categoriesById={categoriesById}
              selectedTaskId={selectedTaskId}
              onSelectTask={(id) => setSelectedTaskId(id)}
              onChangeStatus={handleChangeStatus}
              onStartFocus={handleStartFocusForTask}
            />
          ) : (
            <div className="space-y-6">
              {/* Overdue Section */}
              {overdueInList.length > 0 && (
                <section aria-label="المهام المتأخرة">
                  <div className="flex items-center justify-between mb-2 px-1">
                    <h2 className="text-xs font-semibold text-red-600 dark:text-red-400">
                      مهام متأخرة
                    </h2>
                    <span className="text-xs tabular-nums text-red-600/80 dark:text-red-400/80">
                      {overdueInList.length}
                    </span>
                  </div>
                  <div
                    role="list"
                    className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl divide-y divide-slate-100 dark:divide-slate-800/80 overflow-hidden"
                  >
                    {overdueInList.map((task) => (
                      <TaskRow
                        key={task.id}
                        task={task}
                        category={categoriesById[task.categoryId]}
                        isSelected={selectedTaskId === task.id}
                        isFocusActive={focusTaskId === task.id && timerRunning}
                        onToggleComplete={handleToggleComplete}
                        onSelect={setSelectedTaskId}
                        onStartFocus={handleStartFocusForTask}
                        onDelete={handleDeleteTask}
                      />
                    ))}
                  </div>
                </section>
              )}

              {/* Active Tasks Section */}
              {activeNonOverdueInList.length > 0 && (
                <section aria-label="المهام النشطة">
                  {overdueInList.length > 0 && (
                    <div className="flex items-center justify-between mb-2 px-1">
                      <h2 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                        {activeNav.type === 'smart' && activeNav.id === 'today'
                          ? 'مهام اليوم'
                          : 'المهام الحالية'}
                      </h2>
                      <span className="text-xs tabular-nums text-slate-400">
                        {activeNonOverdueInList.length}
                      </span>
                    </div>
                  )}
                  <div
                    role="list"
                    className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl divide-y divide-slate-100 dark:divide-slate-800/80 overflow-hidden"
                  >
                    {activeNonOverdueInList.map((task) => (
                      <TaskRow
                        key={task.id}
                        task={task}
                        category={categoriesById[task.categoryId]}
                        isSelected={selectedTaskId === task.id}
                        isFocusActive={focusTaskId === task.id && timerRunning}
                        onToggleComplete={handleToggleComplete}
                        onSelect={setSelectedTaskId}
                        onStartFocus={handleStartFocusForTask}
                        onDelete={handleDeleteTask}
                      />
                    ))}
                  </div>
                </section>
              )}

              {/* Completed Tasks Section */}
              {completedInList.length > 0 && (
                <section aria-label="المهام المكتملة">
                  {!isCompletedView && (
                    <button
                      type="button"
                      onClick={() => setShowCompletedInToday((v) => !v)}
                      className="flex items-center gap-1.5 mb-2 px-1 text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 transition-colors"
                    >
                      {showCompletedInToday ? (
                        <ChevronDown className="w-3.5 h-3.5" />
                      ) : (
                        <ChevronLeft className="w-3.5 h-3.5" />
                      )}
                      <span>المكتملة</span>
                      <span className="tabular-nums text-slate-400">({completedInList.length})</span>
                    </button>
                  )}
                  {(isCompletedView || showCompletedInToday) && (
                    <div
                      role="list"
                      className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl divide-y divide-slate-100 dark:divide-slate-800/80 overflow-hidden"
                    >
                      {completedInList.map((task) => (
                        <TaskRow
                          key={task.id}
                          task={task}
                          category={categoriesById[task.categoryId]}
                          isSelected={selectedTaskId === task.id}
                          isFocusActive={false}
                          onToggleComplete={handleToggleComplete}
                          onSelect={setSelectedTaskId}
                          onStartFocus={handleStartFocusForTask}
                          onDelete={handleDeleteTask}
                        />
                      ))}
                    </div>
                  )}
                </section>
              )}
            </div>
          )}
        </main>
      </div>

      {/* Slide-over Task Detail Drawer */}
      <TaskDetailDrawer
        task={selectedTask}
        categories={categories}
        onClose={() => setSelectedTaskId(null)}
        onUpdate={handleUpdateTask}
        onToggleComplete={handleToggleComplete}
        onDelete={handleDeleteTask}
        onStartFocus={handleStartFocusForTask}
      />

      {/* New Task Modal */}
      <NewTaskModal
        open={newTaskModalOpen}
        categories={categories}
        defaultCategoryId={defaultCategoryId}
        onClose={() => setNewTaskModalOpen(false)}
        onCreate={(payload) => handleAddTask(payload)}
      />

      {/* Focus Pomodoro Modal */}
      <FocusModal
        open={focusModalOpen}
        focusTask={focusTask}
        activeTasks={activeTasksForFocus}
        timerSeconds={timerSeconds}
        durationMinutes={focusDurationMinutes}
        timerRunning={timerRunning}
        onClose={() => setFocusModalOpen(false)}
        onSelectTask={(taskId) => setFocusTaskId(taskId)}
        onSelectDuration={handleSelectFocusDuration}
        onToggleTimer={() => setTimerRunning((r) => !r)}
        onResetTimer={handleResetTimer}
        onCompleteFocusTask={(taskId) => {
          handleToggleComplete(taskId);
          setTimerRunning(false);
          setFocusModalOpen(false);
        }}
      />

      {/* Subtle Undo Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-5 z-50 flex items-center gap-3 px-4 py-3 bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-sm rounded-lg shadow-lg"
        >
          <span>{toast.message}</span>
          {toast.undoTask && (
            <button
              type="button"
              onClick={handleUndoDelete}
              className="inline-flex items-center gap-1 font-semibold text-blue-300 dark:text-blue-700 hover:underline whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>تراجع</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="إغلاق الإشعار"
            className="text-slate-400 hover:text-white dark:hover:text-slate-900 p-0.5"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
