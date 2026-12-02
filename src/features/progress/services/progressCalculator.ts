import type { ActivitySessionLog } from '@/features/activities';
import type { StarTransaction } from '@/features/rewards';
import { getRoadmapStartDate, type TimetableTask } from '@/features/roadmap';
import type { Timeframe, TrendPoint } from '../types/progress.types';

interface ProgressInput {
  timeframe: Timeframe;
  completedTasksCount: number;
  totalTasksCount: number;
  roadmapStartDate?: string;
  tasks?: TimetableTask[];
  activityLogs: ActivitySessionLog[];
  starTransactions: StarTransaction[];
  now?: Date;
}

function periodBounds(timeframe: Timeframe, now: Date) {
  const year = now.getFullYear();
  const month = now.getMonth();
  const date = now.getDate();
  if (timeframe === 'day') {
    return [new Date(year, month, date), new Date(year, month, date + 1)] as const;
  }
  if (timeframe === 'year') {
    return [new Date(year, 0, 1), new Date(year + 1, 0, 1)] as const;
  }
  if (timeframe === 'month') {
    return [new Date(year, month, 1), new Date(year, month + 1, 1)] as const;
  }
  const start = new Date(`${getRoadmapStartDate(now)}T00:00:00`);
  const end = new Date(start);
  end.setDate(start.getDate() + 7);
  return [start, end] as const;
}

function buildSeries(timeframe: Timeframe, start: Date, end: Date): TrendPoint[] {
  let labels: string[];
  if (timeframe === 'day') {
    labels = ['Sáng', 'Chiều', 'Tối'];
  } else if (timeframe === 'week') {
    labels = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
  } else if (timeframe === 'year') {
    labels = ['Q1', 'Q2', 'Q3', 'Q4'];
  } else {
    const days = new Date(end.getFullYear(), end.getMonth(), 0).getDate();
    labels = Array.from(
      { length: Math.ceil(days / 7) },
      (_, i) => `${i * 7 + start.getDate()}–${Math.min(i * 7 + 7, days)}`
    );
  }
  return labels.map((label) => ({ label, logsCount: 0, gameWinsCount: 0 }));
}

function bucket(date: Date, timeframe: Timeframe): number {
  if (timeframe === 'day') {
    const hour = date.getHours();
    return hour < 12 ? 0 : hour < 18 ? 1 : 2;
  }
  if (timeframe === 'week') return (date.getDay() + 6) % 7;
  if (timeframe === 'month') return Math.floor((date.getDate() - 1) / 7);
  return Math.floor(date.getMonth() / 3);
}

export function buildDynamicProgressSummary({
  timeframe,
  completedTasksCount,
  totalTasksCount,
  tasks,
  roadmapStartDate,
  activityLogs,
  starTransactions,
  now = new Date(),
}: ProgressInput) {
  const [start, end] = periodBounds(timeframe, now);
  const isRecordedInPeriod = (iso: string) => {
    const time = Date.parse(iso);
    return time >= start.getTime() && time < end.getTime() && time <= now.getTime();
  };

  const logs = activityLogs
    .filter((log) => isRecordedInPeriod(log.completedAt))
    .sort((a, b) => Date.parse(b.completedAt) - Date.parse(a.completedAt));
  const wins = starTransactions.filter(
    (tx) =>
      tx.kind === 'activity' &&
      tx.delta > 0 &&
      tx.id.startsWith('tx-kidgame-') &&
      isRecordedInPeriod(tx.createdAt)
  );

  const series = buildSeries(timeframe, start, end);
  for (const log of logs) series[bucket(new Date(log.completedAt), timeframe)]!.logsCount += 1;
  for (const tx of wins) series[bucket(new Date(tx.createdAt), timeframe)]!.gameWinsCount += 1;

  let scheduled = totalTasksCount;
  let completed = completedTasksCount;
  if (tasks) {
    const anchor = new Date(`${roadmapStartDate ?? getRoadmapStartDate(now)}T00:00:00`);
    const inPeriod = tasks.filter((task) => {
      const date = new Date(anchor);
      date.setDate(date.getDate() + (task.weekNumber - 1) * 7 + task.dayIndex);
      return date >= start && date < end;
    });
    const byId = new Map(inPeriod.map((task) => [task.id, task]));
    scheduled = byId.size;
    completed = Array.from(byId.values()).filter((task) => task.completed).length;
  }
  return {
    logs,
    winsCount: wins.length,
    series,
    scheduled,
    completed,
    completionRate: scheduled > 0 ? Math.round((completed / scheduled) * 100) : null,
  };
}
