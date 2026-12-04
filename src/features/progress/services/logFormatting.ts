import type { SupportLevel } from '@/features/activities';

export type LogFilterValue = 'all' | SupportLevel;

export const SUPPORT_BADGE_TONE: Record<SupportLevel, 'success' | 'warning' | 'neutral'> = {
  independent: 'success',
  prompted: 'warning',
  'not-done': 'neutral',
};

export function formatLogTimestamp(isoString: string): string {
  try {
    return new Date(isoString).toLocaleString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return isoString;
  }
}

export function formatCompactLogTimestamp(isoString: string): string {
  const date = new Date(isoString);
  if (!Number.isFinite(date.getTime())) {
    return isoString;
  }
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${pad(date.getHours())}:${pad(date.getMinutes())} · ${pad(date.getDate())}/${pad(
    date.getMonth() + 1
  )}`;
}
