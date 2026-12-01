import {
  aggregateMeasurements,
  calculateMeasurement,
  type ActivitySessionLog,
} from '@/features/activities';
import { getGoalDefinitionById } from '@/features/assessment';
import type { StarTransaction } from '@/features/rewards';
import { getRoadmapStartDate, type TimetableTask } from '@/features/roadmap';
import type {
  BehaviorObservation,
  MeasurementSource,
  MeasurementSummary,
  SessionMeasurement,
} from '@/types/care';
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
  if (timeframe === 'week') {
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

export interface GoalSessionPoint {
  logId: string;
  activityTitle: string;
  completedAt: string;
  confirmedAt?: string;
  summary: MeasurementSummary;
  source: MeasurementSource;
  isBaseline: boolean;
}

export interface GoalProgressSummary {
  groupKey: string;
  goalId: string;
  goalTitle: string;
  goalVersion: number;
  difficultyLabel: string;
  usualSupportCondition: string;
  unitLabel: string;
  sessions: GoalSessionPoint[];
  aggregated: MeasurementSummary;
  baselineRate: number | null;
  latestRate: number | null;
  deltaFromPrevious: number | null;
  deltaFromBaseline: number | null;
  hasVersionChangeWarning: boolean;
  hasBaseline: boolean;
}

export function buildGoalProgressSummaries(
  activityLogs: ActivitySessionLog[]
): GoalProgressSummary[] {
  const validLogs = activityLogs.filter((log) => {
    if (!log.measurement) return false;
    try {
      return calculateMeasurement(log.measurement).hasEnoughData;
    } catch {
      return false;
    }
  });

  const groups = new Map<string, ActivitySessionLog[]>();
  for (const log of validLogs) {
    const goalId = log.goalId ?? log.activityId;
    const goalVersion = log.goalVersion ?? 1;
    const goalDef = log.goalId ? getGoalDefinitionById(log.goalId) : undefined;
    const difficultyLabel = log.difficultyLabel ?? goalDef?.difficultyLabel ?? 'Cơ bản';
    const supportCond =
      log.usualSupportCondition ?? goalDef?.usualSupportCondition ?? 'Hỗ trợ thông thường';
    const key = `${goalId}::v${goalVersion}::${difficultyLabel}::${supportCond}`;
    const list = groups.get(key) ?? [];
    list.push(log);
    groups.set(key, list);
  }

  // Track which goalIds have multiple measurement versions/difficulties
  const goalVersionCounts = new Map<string, number>();
  for (const key of groups.keys()) {
    const goalId = key.split('::')[0]!;
    goalVersionCounts.set(goalId, (goalVersionCounts.get(goalId) ?? 0) + 1);
  }

  const results: GoalProgressSummary[] = [];
  for (const [groupKey, list] of groups.entries()) {
    const sorted = [...list].sort((a, b) => Date.parse(a.completedAt) - Date.parse(b.completedAt));
    const first = sorted[0]!;
    const goalId = first.goalId ?? first.activityId;
    const goalVersion = first.goalVersion ?? 1;
    const goalDef = first.goalId ? getGoalDefinitionById(first.goalId) : undefined;
    const difficultyLabel = first.difficultyLabel ?? goalDef?.difficultyLabel ?? 'Cơ bản';
    const usualSupportCondition =
      first.usualSupportCondition ?? goalDef?.usualSupportCondition ?? 'Hỗ trợ thông thường';
    const measurements: SessionMeasurement[] = sorted.map((l) => l.measurement!);
    const aggregated = aggregateMeasurements(measurements);

    const sessions: GoalSessionPoint[] = sorted.map((log, idx) => ({
      logId: log.id,
      activityTitle: log.activityTitle,
      completedAt: log.completedAt,
      confirmedAt: log.confirmedAt,
      summary: calculateMeasurement(log.measurement!),
      source: log.measurement!.source,
      isBaseline: idx === 0,
    }));

    const baselineRate = sessions[0]?.summary.independentRate ?? null;
    const latestRate = sessions[sessions.length - 1]?.summary.independentRate ?? null;
    const prevRate =
      sessions.length >= 2
        ? (sessions[sessions.length - 2]?.summary.independentRate ?? null)
        : null;

    results.push({
      groupKey,
      goalId,
      goalTitle: goalDef?.title ?? first.activityTitle,
      goalVersion,
      difficultyLabel,
      usualSupportCondition,
      unitLabel: first.measurement!.unitLabel,
      sessions,
      aggregated,
      baselineRate,
      latestRate,
      deltaFromPrevious:
        latestRate !== null && prevRate !== null
          ? Math.round((latestRate - prevRate) * 10) / 10
          : null,
      deltaFromBaseline:
        latestRate !== null && baselineRate !== null && sessions.length >= 2
          ? Math.round((latestRate - baselineRate) * 10) / 10
          : null,
      hasVersionChangeWarning: (goalVersionCounts.get(goalId) ?? 1) > 1,
      hasBaseline: sessions.length >= 1,
    });
  }

  return results;
}

export interface BehaviorObservationSummary {
  totalRecordedDays: number;
  observedDays: number;
  observedAbsentDays: number;
  notObservedRecords: number;
  records: BehaviorObservation[];
}

export function summarizeBehaviorObservations(
  observations: BehaviorObservation[]
): BehaviorObservationSummary {
  const allDays = new Set<string>();
  const observedDayKeys = new Set<string>();
  const absentDayKeys = new Set<string>();
  let notObservedRecords = 0;

  for (const obs of observations) {
    allDays.add(obs.dateKey);
    if (obs.status === 'observed') {
      observedDayKeys.add(obs.dateKey);
    } else if (obs.status === 'observed-absent') {
      absentDayKeys.add(obs.dateKey);
    } else {
      notObservedRecords += 1;
    }
  }

  return {
    totalRecordedDays: allDays.size,
    observedDays: observedDayKeys.size,
    observedAbsentDays: absentDayKeys.size,
    notObservedRecords,
    records: [...observations].sort((a, b) => Date.parse(b.observedAt) - Date.parse(a.observedAt)),
  };
}
