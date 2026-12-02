import { Recurrence } from '../types/task';

export function getLocalDateString(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function addDaysToDateString(dateStr: string, days: number): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  date.setDate(date.getDate() + days);
  return getLocalDateString(date);
}

export function getNextRecurrenceDate(dateStr: string | null, recurrence: Recurrence): string {
  const base = dateStr || getLocalDateString();
  const [y, m, d] = base.split('-').map(Number);
  const date = new Date(y, m - 1, d);

  if (recurrence === 'daily') {
    date.setDate(date.getDate() + 1);
  } else if (recurrence === 'weekly') {
    date.setDate(date.getDate() + 7);
  } else if (recurrence === 'monthly') {
    date.setMonth(date.getMonth() + 1);
  }

  return getLocalDateString(date);
}

export function isOverdue(dateStr: string | null, isCompleted: boolean): boolean {
  if (!dateStr || isCompleted) return false;
  return dateStr < getLocalDateString();
}

export function isToday(dateStr: string | null): boolean {
  if (!dateStr) return false;
  return dateStr === getLocalDateString();
}

export function isUpcoming(dateStr: string | null): boolean {
  if (!dateStr) return false;
  return dateStr > getLocalDateString();
}

export function formatTodayHeaderArabic(date: Date = new Date()): string {
  try {
    return new Intl.DateTimeFormat('ar-SA-u-nu-latn', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(date);
  } catch {
    return getLocalDateString(date);
  }
}

export function formatDueDateArabic(dateStr: string | null): string {
  if (!dateStr) return 'بدون موعد';
  const today = getLocalDateString();
  const tomorrow = addDaysToDateString(today, 1);
  const yesterday = addDaysToDateString(today, -1);

  if (dateStr === today) return 'اليوم';
  if (dateStr === tomorrow) return 'غداً';
  if (dateStr === yesterday) return 'أمس';

  const [y, m, d] = dateStr.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  const currentYear = new Date().getFullYear();

  try {
    return new Intl.DateTimeFormat('ar-SA-u-nu-latn', {
      day: 'numeric',
      month: 'short',
      ...(y !== currentYear ? { year: 'numeric' } : {}),
    }).format(date);
  } catch {
    return dateStr;
  }
}

export function formatTimeArabic(timeStr: string | null): string {
  if (!timeStr) return '';
  const [hoursStr, minutesStr] = timeStr.split(':');
  const hours = Number(hoursStr);
  const minutes = minutesStr || '00';
  if (Number.isNaN(hours)) return timeStr;

  const period = hours >= 12 ? 'م' : 'ص';
  const displayHour = hours % 12 === 0 ? 12 : hours % 12;
  return `${displayHour}:${minutes} ${period}`;
}

export function formatTimerSeconds(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
