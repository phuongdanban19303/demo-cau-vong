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
