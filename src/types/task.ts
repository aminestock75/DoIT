export type Priority = 'high' | 'medium' | 'low';

export type TaskStatus = 'todo' | 'in_progress' | 'completed';

export type Recurrence = 'none' | 'daily' | 'weekly' | 'monthly';

export type SmartView = 'today' | 'upcoming' | 'inbox' | 'priority' | 'completed';

export type ViewMode = 'list' | 'board';

export type SortOption = 'priority' | 'dueDate' | 'newest' | 'manual';

export interface Subtask {
  id: string;
  title: string;
  completed: boolean;
}

export interface CategoryList {
  id: string;
  name: string;
  color: string; // Hex accent for subtle indicator
}

export interface Task {
  id: string;
  title: string;
  notes: string;
  dueDate: string | null; // YYYY-MM-DD local date string
  dueTime: string | null; // HH:mm 24h format
  priority: Priority;
  status: TaskStatus;
  categoryId: string;
  subtasks: Subtask[];
  recurrence: Recurrence;
  focusMinutes: number;
  createdAt: string;
  completedAt: string | null;
  order: number;
}

export const PRIORITY_LABELS: Record<Priority, string> = {
  high: 'أولوية عالية',
  medium: 'أولوية متوسطة',
  low: 'أولوية منخفضة',
};

export const PRIORITY_SHORT_LABELS: Record<Priority, string> = {
  high: 'عالية',
  medium: 'متوسطة',
  low: 'منخفضة',
};

export const STATUS_LABELS: Record<TaskStatus, string> = {
  todo: 'للتنفيذ',
  in_progress: 'قيد التنفيذ',
  completed: 'مكتملة',
};

export const RECURRENCE_LABELS: Record<Recurrence, string> = {
  none: 'لا يتكرر',
  daily: 'يومياً',
  weekly: 'أسبوعياً',
  monthly: 'شهرياً',
};
