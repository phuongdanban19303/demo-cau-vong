import type { ActivitySessionLog, SupportLevel } from '@/features/activities';

export const THREE_LEVEL_OPTIONS: Array<{
  value: SupportLevel;
  label: string;
  tone: 'neutral' | 'warning' | 'success';
}> = [
  { value: 'not-done', label: 'Còn khó / Chưa hợp tác', tone: 'neutral' },
  { value: 'prompted', label: 'Làm cùng bố mẹ', tone: 'warning' },
  { value: 'independent', label: 'Con chủ động tốt', tone: 'success' },
];

export function getThreeLevelMeta(level: SupportLevel) {
  return THREE_LEVEL_OPTIONS.find((opt) => opt.value === level) ?? THREE_LEVEL_OPTIONS[1]!;
}

export function findLatestTaskLog(
  activityLogs: ActivitySessionLog[],
  taskId: string
): ActivitySessionLog | undefined {
  const matching = activityLogs.filter((log) => log.taskId === taskId);
  if (matching.length === 0) {
    return undefined;
  }
  return [...matching].sort((a, b) => Date.parse(b.completedAt) - Date.parse(a.completedAt))[0];
}
