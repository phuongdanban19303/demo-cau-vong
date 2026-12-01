import type { ActivitySessionLog } from '@/features/activities';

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
