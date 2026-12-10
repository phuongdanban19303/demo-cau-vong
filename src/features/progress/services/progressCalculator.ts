import {
  aggregateMeasurements,
  calculateMeasurement,
  type ActivitySessionLog,
} from '@/features/activities';
import { getGoalDefinitionById, PROBLEM_DOMAINS, type ProblemId } from '@/features/assessment';
import type { StarTransaction } from '@/features/rewards';
import {
  getRoadmapStartDate,
  getRoadmapStageForWeek,
  getRoadmapWeek,
  type TimetableTask,
} from '@/features/roadmap';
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

export interface WeeklyStageSummary {
  weekNumber: number;
  stageNumber: 1 | 2 | 3;
  stageLabel: string;
  scheduledCount: number;
  completedCount: number;
  sessionsCount: number;
  independentRate: number | null;
  achievedWithSupportRate: number | null;
  deltaFromWeek1: number | null;
  observedBehaviorCount: number;
  absentBehaviorCount: number;
}

export function buildWeeklyStageProgression(input: {
  tasks?: TimetableTask[];
  activityLogs: ActivitySessionLog[];
  behaviorObservations?: BehaviorObservation[];
  roadmapStartDate?: string;
}): WeeklyStageSummary[] {
  const { tasks = [], activityLogs, behaviorObservations = [], roadmapStartDate } = input;
  const anchor = roadmapStartDate || getRoadmapStartDate();

  const weekMap = new Map<
    number,
    {
      scheduledCount: number;
      completedCount: number;
      logs: ActivitySessionLog[];
      observedBehaviorCount: number;
      absentBehaviorCount: number;
    }
  >();

  const ensureWeek = (weekNum: number) => {
    const safe = Math.max(1, weekNum);
    let entry = weekMap.get(safe);
    if (!entry) {
      entry = {
        scheduledCount: 0,
        completedCount: 0,
        logs: [],
        observedBehaviorCount: 0,
        absentBehaviorCount: 0,
      };
      weekMap.set(safe, entry);
    }
    return entry;
  };

  for (const task of tasks) {
    const bucket = ensureWeek(task.weekNumber || 1);
    bucket.scheduledCount += 1;
    if (task.completed) {
      bucket.completedCount += 1;
    }
  }

  for (const log of activityLogs) {
    const parsed = Date.parse(log.completedAt);
    if (Number.isNaN(parsed)) continue;
    const weekNum = getRoadmapWeek(anchor, new Date(parsed));
    const bucket = ensureWeek(weekNum);
    bucket.logs.push(log);
  }

  for (const obs of behaviorObservations) {
    const parsed = Date.parse(obs.observedAt);
    if (Number.isNaN(parsed)) continue;
    const weekNum = getRoadmapWeek(anchor, new Date(parsed));
    const bucket = ensureWeek(weekNum);
    if (obs.status === 'observed') {
      bucket.observedBehaviorCount += 1;
    } else if (obs.status === 'observed-absent') {
      bucket.absentBehaviorCount += 1;
    }
  }

  const sortedWeeks = Array.from(weekMap.keys()).sort((a, b) => a - b);
  let week1Rate: number | null = null;

  return sortedWeeks.map((weekNum) => {
    const bucket = weekMap.get(weekNum)!;
    const stage = getRoadmapStageForWeek(weekNum);

    let indTotal = 0;
    let supTotal = 0;
    let validTotal = 0;

    for (const log of bucket.logs) {
      if (log.measurement) {
        try {
          const summary = calculateMeasurement(log.measurement);
          if (summary.hasEnoughData) {
            indTotal += summary.independentCount;
            supTotal += summary.supportedCount;
            validTotal += summary.validCount;
            continue;
          }
        } catch {
          // Fall back to supportLevel below
        }
      }
      validTotal += 1;
      if (log.supportLevel === 'independent') {
        indTotal += 1;
      } else if (log.supportLevel === 'prompted') {
        supTotal += 1;
      }
    }

    const independentRate = validTotal > 0 ? Math.round((indTotal / validTotal) * 100) : null;
    const achievedWithSupportRate =
      validTotal > 0 ? Math.round(((indTotal + supTotal) / validTotal) * 100) : null;

    if (weekNum === 1) {
      week1Rate = independentRate;
    }

    const deltaFromWeek1 =
      weekNum > 1 && independentRate !== null && week1Rate !== null
        ? independentRate - week1Rate
        : null;

    return {
      weekNumber: weekNum,
      stageNumber: stage.stageNumber,
      stageLabel: stage.shortLabel,
      scheduledCount: bucket.scheduledCount,
      completedCount: bucket.completedCount,
      sessionsCount: bucket.logs.length,
      independentRate,
      achievedWithSupportRate,
      deltaFromWeek1,
      observedBehaviorCount: bucket.observedBehaviorCount,
      absentBehaviorCount: bucket.absentBehaviorCount,
    };
  });
}

export function buildMultiWeekSampleData(roadmapStartDate?: string): {
  sampleLogs: ActivitySessionLog[];
  sampleObservations: BehaviorObservation[];
} {
  const startDate = roadmapStartDate || new Date().toISOString().slice(0, 10);
  const parsedBase = Date.parse(startDate);
  const baseMs = Number.isFinite(parsedBase) ? parsedBase : Date.now();

  const weekConfigs = [
    {
      week: 1,
      title: 'Khay 80/20 & Bát không cảm ơn (5–8p/ngày)',
      ind: 1,
      sup: 2,
      notYet: 1,
      note: 'Tuần 1 (Kén ăn · Giai đoạn 1): Con chịu nhìn/chạm nhẹ, tự làm 1/4 lượt.',
    },
    {
      week: 2,
      title: 'Food Chaining món giòn quen (5–8p/ngày)',
      ind: 2,
      sup: 2,
      notYet: 0,
      note: 'Tuần 2 (Kén ăn · Giai đoạn 2): Con giảm căng thẳng, tự làm 2/4 lượt.',
    },
    {
      week: 3,
      title: 'Food Chaining cà rốt/bí đỏ que (5–8p/ngày)',
      ind: 3,
      sup: 1,
      notYet: 0,
      note: 'Tuần 3 (Kén ăn · Giai đoạn 2): Chủ động nếm thử, tự làm 3/4 lượt.',
    },
    {
      week: 4,
      title: 'Khay đa dạng & tư thế 90–90–90 (5–8p/ngày)',
      ind: 4,
      sup: 0,
      notYet: 0,
      note: 'Tuần 4 (Kén ăn · Giai đoạn 3): Duy trì ổn định, tự làm 4/4 lượt.',
    },
  ];

  const sampleLogs: ActivitySessionLog[] = weekConfigs.map((cfg) => {
    const atIso = new Date(baseMs + (cfg.week - 1) * 7 * 86_400_000 + 86_400_000).toISOString();
    return {
      id: `preview-stage-w${cfg.week}`,
      activityId: 'feeding-meal-needs',
      activityTitle: cfg.title,
      groupId: 'self-care',
      groupTitle: 'Ăn uống & sinh hoạt hằng ngày',
      source: 'roadmap',
      goalId: 'goal-feeding-meal-comms',
      goalVersion: 1,
      completedAt: atIso,
      confirmedAt: atIso,
      supportLevel: cfg.ind >= 3 ? 'independent' : 'prompted',
      summaryText: cfg.note,
      note: cfg.note,
      measurement: {
        mode: 'counts',
        unitLabel: 'cơ hội',
        independent: cfg.ind,
        supported: cfg.sup,
        notYet: cfg.notYet,
        source: 'parent-confirmed',
      },
    };
  });

  const sampleObservations: BehaviorObservation[] = [
    {
      id: 'preview-obs-w1',
      problemId: 'feeding-gi',
      status: 'observed',
      observedAt: new Date(baseMs + 2 * 86_400_000).toISOString(),
      dateKey: startDate,
      observationScope: 'Bữa tối ở nhà (Tuần 1)',
      contextNote: 'Nhăn mặt khi thấy rau mới, đặt vào Bát không cảm ơn.',
    },
    {
      id: 'preview-obs-w4',
      problemId: 'feeding-gi',
      status: 'observed-absent',
      observedAt: new Date(baseMs + 23 * 86_400_000).toISOString(),
      dateKey: startDate,
      observationScope: 'Bữa tối ở nhà (Tuần 4)',
      contextNote: 'Bình tĩnh nhìn khay 80/20 khi có rau củ, không còn né tránh.',
    },
  ];

  return { sampleLogs, sampleObservations };
}

export interface ThreeLevelBreakdown {
  total: number;
  independentCount: number;
  promptedCount: number;
  notDoneCount: number;
  independentRate: number | null;
}

export function buildThreeLevelBreakdown(logs: ActivitySessionLog[]): ThreeLevelBreakdown {
  const independentCount = logs.filter((l) => l.supportLevel === 'independent').length;
  const promptedCount = logs.filter((l) => l.supportLevel === 'prompted').length;
  const notDoneCount = logs.filter((l) => l.supportLevel === 'not-done').length;
  const total = independentCount + promptedCount + notDoneCount;
  return {
    total,
    independentCount,
    promptedCount,
    notDoneCount,
    independentRate: total > 0 ? Math.round((independentCount / total) * 100) : null,
  };
}

export interface SymptomProgressSummary {
  key: string;
  label: string;
  problemId: ProblemId;
  domainTitle: string;
  totalSessions: number;
  independentCount: number;
  promptedCount: number;
  notDoneCount: number;
  conclusion: string;
}

export type ProgressTimeRangeFilter = 'all' | 'week' | 'month';

export function filterLogsByTimeRange(
  logs: ActivitySessionLog[],
  range: ProgressTimeRangeFilter,
  nowMs: number = Date.now()
): ActivitySessionLog[] {
  if (range === 'all') {
    return logs;
  }
  const days = range === 'week' ? 7 : 30;
  const cutoffMs = nowMs - days * 86_400_000;
  return logs.filter((log) => {
    const ts = Date.parse(log.confirmedAt ?? log.completedAt);
    return Number.isFinite(ts) && ts >= cutoffMs;
  });
}

export function filterTasksByTimeRange(
  tasks: TimetableTask[],
  range: ProgressTimeRangeFilter,
  roadmapStartDate?: string,
  nowMs: number = Date.now()
): TimetableTask[] {
  if (range === 'all' || !roadmapStartDate) {
    return tasks;
  }
  const anchorMs = Date.parse(roadmapStartDate);
  if (!Number.isFinite(anchorMs)) {
    return tasks;
  }
  const days = range === 'week' ? 7 : 30;
  const cutoffMs = nowMs - days * 86_400_000;
  const dayMs = 86_400_000;

  if (range === 'week') {
    const currentWeek = Math.max(
      1,
      Math.ceil(Math.max(1, Math.floor((nowMs - anchorMs) / dayMs) + 1) / 7)
    );
    return tasks.filter((task) => {
      if (task.weekNumber === currentWeek) {
        return true;
      }
      const taskMs = anchorMs + ((task.weekNumber - 1) * 7 + task.dayIndex) * dayMs;
      return taskMs >= cutoffMs && taskMs <= nowMs + dayMs;
    });
  }

  return tasks.filter((task) => {
    const taskMs = anchorMs + ((task.weekNumber - 1) * 7 + task.dayIndex) * dayMs;
    return taskMs >= cutoffMs && taskMs <= nowMs + 7 * dayMs;
  });
}

function inferProblemIdFromLog(
  log: ActivitySessionLog,
  tasks: TimetableTask[] | undefined
): ProblemId {
  const matchedTask = log.taskId ? tasks?.find((t) => t.id === log.taskId) : undefined;
  if (matchedTask) {
    return matchedTask.problemId;
  }
  const combined = `${log.activityId} ${log.activityTitle} ${log.groupTitle}`.toLowerCase();
  if (/feeding|kén ăn|bristol|khay 80\/20|ăn uống|bụng|oral-motor/.test(combined)) {
    return 'feeding-gi';
  }
  if (/ồn|mức 2|bàn tay dịu dàng|heavy work|đẩy tường|lực tay/.test(combined)) {
    return 'loud-force';
  }
  if (/tự làm đau|chặn lực|rumbling|gối mềm/.test(combined)) {
    return 'self-injury';
  }
  if (/sensory|yên tĩnh|giác quan|tai nghe/.test(combined)) {
    return 'sensory';
  }
  if (/meltdown|ngủ|màn hình|cảm xúc|nghỉ|bedtime/.test(combined)) {
    return 'emotion-sleep';
  }
  if (/teacch|đồng hồ|tất|xếp hàng|lặp lại|bây giờ/.test(combined)) {
    return 'repetitive';
  }
  return 'communication';
}

function summarizeSymptomConclusion(
  independent: number,
  prompted: number,
  notDone: number
): string {
  const total = independent + prompted + notDone;
  if (total === 0) {
    return 'Chưa có buổi tập nào được đánh giá cho biểu hiện này.';
  }
  if (independent > 0 && independent >= prompted + notDone) {
    return 'Tiến bộ rõ — con chủ động tốt trong nhiều lần thực hành.';
  }
  if (independent + prompted > notDone) {
    return 'Đang quen dần khi có bố mẹ đồng hành hỗ trợ.';
  }
  return 'Cần kiên trì thêm hoặc thử đổi khung giờ con thoải mái hơn.';
}

export function buildSymptomProgressSummaries(input: {
  symptoms: string[];
  selectedProblemIds: ProblemId[];
  logs: ActivitySessionLog[];
  tasks?: TimetableTask[];
}): SymptomProgressSummary[] {
  const { symptoms, selectedProblemIds, logs, tasks = [] } = input;

  const taskById = new Map(tasks.map((t) => [t.id, t]));
  const items: Array<{ key: string; label: string; problemId: ProblemId; domainTitle: string }> =
    [];

  if (symptoms.length > 0) {
    for (const symptom of symptoms) {
      const domain = PROBLEM_DOMAINS.find((d) => d.symptoms.includes(symptom));
      items.push({
        key: `sym-${symptom}`,
        label: symptom,
        problemId: domain?.id ?? 'communication',
        domainTitle: domain?.shortTitle ?? 'Tổng hợp',
      });
    }
  } else {
    const domainIds =
      selectedProblemIds.length > 0
        ? selectedProblemIds
        : Array.from(new Set(logs.map((l) => inferProblemIdFromLog(l, tasks))));
    for (const pId of domainIds) {
      const domain = PROBLEM_DOMAINS.find((d) => d.id === pId);
      items.push({
        key: `dom-${pId}`,
        label: domain?.shortTitle ?? pId,
        problemId: pId,
        domainTitle: domain?.shortTitle ?? pId,
      });
    }
  }

  return items.map((item) => {
    const matchedLogs = logs.filter((log) => {
      const task = log.taskId ? taskById.get(log.taskId) : undefined;
      if (symptoms.length > 0 && task?.symptomTags && task.symptomTags.length > 0) {
        return task.symptomTags.includes(item.label);
      }
      return inferProblemIdFromLog(log, tasks) === item.problemId;
    });

    const independentCount = matchedLogs.filter((l) => l.supportLevel === 'independent').length;
    const promptedCount = matchedLogs.filter((l) => l.supportLevel === 'prompted').length;
    const notDoneCount = matchedLogs.filter((l) => l.supportLevel === 'not-done').length;

    return {
      ...item,
      totalSessions: matchedLogs.length,
      independentCount,
      promptedCount,
      notDoneCount,
      conclusion: summarizeSymptomConclusion(independentCount, promptedCount, notDoneCount),
    };
  });
}
