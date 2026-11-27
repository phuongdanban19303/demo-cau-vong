import type { ActivitySessionLog, SkillGroupId } from '@/features/activities';
import type { ProblemId } from '@/features/assessment';
import type { StarTransaction } from '@/features/rewards';
import type { TimetableTask } from '@/features/roadmap';
import { DOMAIN_IMPACT_BASELINE, TIMEFRAME_METRICS } from '../data/progress.data';
import type {
  DomainProgressPoint,
  Timeframe,
  TimeframeMetrics,
  TrendPoint,
} from '../types/progress.types';

export interface DynamicProgressInput {
  timeframe: Timeframe;
  selectedProblemIds: ProblemId[];
  completedTasksCount: number;
  totalTasksCount: number;
  tasks?: TimetableTask[];
  activityLogs: ActivitySessionLog[];
  starTransactions: StarTransaction[];
  nowMs?: number;
}

export interface DynamicProgressSummary {
  metrics: TimeframeMetrics;
  impactItems: DomainProgressPoint[];
  hasRealData: boolean;
  kidGameWinsCount: number;
  parentLogsCount: number;
  completedInPeriod: number;
  targetInPeriod: number;
}

const TIMEFRAME_WINDOW_DAYS: Record<Timeframe, number> = {
  week: 7,
  month: 30,
  year: 365,
};

const TIMEFRAME_PROGRESS_SCALE: Record<Timeframe, number> = {
  week: 1,
  month: 0.65,
  year: 0.35,
};

const SKILL_GROUP_TO_PROBLEMS: Record<SkillGroupId, ProblemId[]> = {
  'comm-language': ['communication'],
  cognition: ['repetitive'],
  motor: ['sensory'],
  'self-care': ['feeding-gi', 'repetitive'],
  'social-play': ['communication', 'emotion-sleep'],
};

const KID_GAME_ID_TO_PROBLEM: Array<[prefix: string, problemId: ProblemId]> = [
  ['tx-kidgame-kid-word-match', 'communication'],
  ['tx-kidgame-kid-fill-letter', 'communication'],
  ['tx-kidgame-kid-find-different', 'repetitive'],
  ['tx-kidgame-kid-color-shape', 'repetitive'],
  ['tx-kidgame-kid-pick-picture', 'sensory'],
  ['tx-kidgame-kid-count-items', 'sensory'],
];

function isKidGameTransaction(tx: StarTransaction): boolean {
  return tx.id.startsWith('tx-kidgame-');
}

function getProblemForKidGameTx(tx: StarTransaction): ProblemId {
  for (const [prefix, problemId] of KID_GAME_ID_TO_PROBLEM) {
    if (tx.id.startsWith(prefix)) {
      return problemId;
    }
  }
  return 'communication';
}

function isWithinDays(isoString: string, windowDays: number, nowMs: number): boolean {
  const parsed = Date.parse(isoString);
  if (Number.isNaN(parsed)) {
    return true;
  }
  const diffMs = nowMs - parsed;
  if (diffMs < 0) {
    return true;
  }
  return diffMs <= windowDays * 24 * 60 * 60 * 1000;
}

function getBucketIndex(isoString: string, timeframe: Timeframe, nowMs: number): number {
  const parsed = Date.parse(isoString);
  const date = Number.isNaN(parsed) ? new Date(nowMs) : new Date(parsed);

  if (timeframe === 'week') {
    // JS getDay(): 0 = Sunday .. 6 = Saturday -> map to T2(0)..CN(6)
    const day = date.getDay();
    return day === 0 ? 6 : day - 1;
  }

  if (timeframe === 'month') {
    const daysAgo = Math.max(0, Math.floor((nowMs - date.getTime()) / (24 * 60 * 60 * 1000)));
    const weekFromStart = 3 - Math.min(3, Math.floor(daysAgo / 7));
    return weekFromStart;
  }

  return Math.min(3, Math.floor(date.getMonth() / 3));
}

function buildDynamicTrendSeries(
  timeframe: Timeframe,
  logs: ActivitySessionLog[],
  kidGameTxs: StarTransaction[],
  completedTasksCount: number,
  nowMs: number
): TrendPoint[] {
  const templateSeries = TIMEFRAME_METRICS[timeframe].series;
  const labels = templateSeries.map((pt) => pt.label);
  const bucketInteractionBoost = new Array<number>(labels.length).fill(0);
  const bucketMeltdownDelta = new Array<number>(labels.length).fill(0);
  const bucketLogsCount = new Array<number>(labels.length).fill(0);
  const bucketGameWinsCount = new Array<number>(labels.length).fill(0);
  const bucketTasksCount = new Array<number>(labels.length).fill(0);

  for (const log of logs) {
    const idx = getBucketIndex(log.completedAt, timeframe, nowMs);
    bucketLogsCount[idx]! += 1;
    if (log.supportLevel === 'independent') {
      bucketInteractionBoost[idx]! += 6;
      bucketMeltdownDelta[idx]! -= 5;
    } else if (log.supportLevel === 'prompted') {
      bucketInteractionBoost[idx]! += 4;
      bucketMeltdownDelta[idx]! -= 3;
    } else {
      bucketMeltdownDelta[idx]! += 2;
    }
  }

  for (const tx of kidGameTxs) {
    const idx = getBucketIndex(tx.createdAt, timeframe, nowMs);
    bucketGameWinsCount[idx]! += 1;
    bucketInteractionBoost[idx]! += 2;
    bucketMeltdownDelta[idx]! -= 1;
  }

  if (completedTasksCount > 0 && logs.length === 0 && kidGameTxs.length === 0) {
    const todayIdx = getBucketIndex(new Date(nowMs).toISOString(), timeframe, nowMs);
    bucketTasksCount[todayIdx]! = completedTasksCount;
    bucketInteractionBoost[todayIdx]! += Math.min(24, completedTasksCount * 4);
    bucketMeltdownDelta[todayIdx]! -= Math.min(18, completedTasksCount * 3);
  }

  const scale = TIMEFRAME_PROGRESS_SCALE[timeframe];
  let runningInteraction = 32;
  let runningMeltdown = 68;

  return labels.map((label, idx) => {
    runningInteraction = Math.min(96, runningInteraction + bucketInteractionBoost[idx]! * scale);
    runningMeltdown = Math.max(
      14,
      Math.min(88, runningMeltdown + bucketMeltdownDelta[idx]! * scale)
    );
    return {
      label,
      interactionScore: Math.round(runningInteraction),
      meltdownLevel: Math.round(runningMeltdown),
      logsCount: bucketLogsCount[idx]!,
      gameWinsCount: bucketGameWinsCount[idx]!,
      tasksCount: bucketTasksCount[idx]!,
    };
  });
}

function buildDynamicDomainImpacts(
  selectedProblemIds: ProblemId[],
  logs: ActivitySessionLog[],
  kidGameTxs: StarTransaction[],
  completedTasksCount: number,
  timeframe: Timeframe
): DomainProgressPoint[] {
  const sortedLogs = [...logs].sort((a, b) => b.completedAt.localeCompare(a.completedAt));
  const scale = TIMEFRAME_PROGRESS_SCALE[timeframe];

  return selectedProblemIds.map((problemId) => {
    const base = DOMAIN_IMPACT_BASELINE[problemId];
    const matchingLogs = sortedLogs.filter((log) =>
      SKILL_GROUP_TO_PROBLEMS[log.groupId].includes(problemId)
    );
    const matchingGameWins = kidGameTxs.filter(
      (tx) => getProblemForKidGameTx(tx) === problemId
    ).length;

    let rawBoost = matchingGameWins * 2;
    for (const log of matchingLogs) {
      if (log.supportLevel === 'independent') {
        rawBoost += 6;
      } else if (log.supportLevel === 'prompted') {
        rawBoost += 3;
      }
    }

    if (completedTasksCount > 0 && logs.length === 0 && matchingGameWins === 0) {
      rawBoost += Math.min(12, completedTasksCount * 2);
    }

    const boost = rawBoost > 0 ? Math.max(1, Math.round(rawBoost * scale)) : 0;
    const afterScore = Math.min(98, base.beforeScore + boost);
    const latestLog = matchingLogs[0];

    let highlight = base.highlight;
    if (latestLog) {
      const feedback = latestLog.note?.trim()
        ? `${latestLog.summaryText} — “${latestLog.note.trim()}”`
        : latestLog.summaryText;
      const gameSuffix =
        matchingGameWins > 0 ? ` • Thêm ${matchingGameWins} lượt trò chơi đúng` : '';
      highlight = `Ghi nhận gần nhất (${latestLog.activityTitle}): ${feedback}${gameSuffix}`;
    } else if (matchingGameWins > 0) {
      highlight = `Bé vừa hoàn thành đúng ${matchingGameWins} lượt trò chơi thuộc nhóm này.`;
    } else if (boost === 0) {
      highlight = `Chưa có nhật ký nhóm này. Mục tiêu: ${base.highlight}`;
    }

    return {
      problemId,
      label: base.label,
      beforeScore: base.beforeScore,
      afterScore,
      highlight,
      logsCount: matchingLogs.length,
      gameWinsCount: matchingGameWins,
    };
  });
}

/**
 * Computes live ProgressView KPIs, trend chart series, and Before/After domain impacts
 * directly from roadmap completion, parent feedback logs, and child star-game activity.
 */
export function buildDynamicProgressSummary(input: DynamicProgressInput): DynamicProgressSummary {
  const {
    timeframe,
    selectedProblemIds,
    completedTasksCount,
    totalTasksCount,
    tasks,
    activityLogs,
    starTransactions,
    nowMs = Date.now(),
  } = input;

  const windowDays = TIMEFRAME_WINDOW_DAYS[timeframe];
  const scale = TIMEFRAME_PROGRESS_SCALE[timeframe];
  const logsInPeriod = activityLogs.filter((log) =>
    isWithinDays(log.completedAt, windowDays, nowMs)
  );
  const kidGamesInPeriod = starTransactions.filter(
    (tx) => isKidGameTransaction(tx) && isWithinDays(tx.createdAt, windowDays, nowMs)
  );

  const independentCount = logsInPeriod.filter((l) => l.supportLevel === 'independent').length;
  const promptedCount = logsInPeriod.filter((l) => l.supportLevel === 'prompted').length;
  const notDoneCount = logsInPeriod.filter((l) => l.supportLevel === 'not-done').length;
  const kidGameWinsCount = kidGamesInPeriod.length;

  let periodCompletedTasks = completedTasksCount;
  let periodTargetTasks = Math.max(totalTasksCount, 1);

  if (tasks && tasks.length > 0) {
    const week1Tasks = tasks.filter((t) => t.weekNumber === 1);
    const weekTarget = Math.max(week1Tasks.length, 1);
    if (timeframe === 'week') {
      periodCompletedTasks = week1Tasks.filter((t) => t.completed).length;
      periodTargetTasks = weekTarget;
    } else if (timeframe === 'month') {
      const monthTasks = tasks.filter((t) => t.weekNumber <= 4);
      periodCompletedTasks = monthTasks.filter((t) => t.completed).length;
      periodTargetTasks = Math.max(monthTasks.length, weekTarget * 4);
    } else {
      periodCompletedTasks = tasks.filter((t) => t.completed).length;
      periodTargetTasks = Math.max(tasks.length, weekTarget * 12);
    }
  } else if (timeframe === 'month') {
    periodTargetTasks = Math.max(totalTasksCount * 4, totalTasksCount, 1);
  } else if (timeframe === 'year') {
    periodTargetTasks = Math.max(totalTasksCount * 12, totalTasksCount, 1);
  }

  const hasRealData =
    periodCompletedTasks > 0 ||
    completedTasksCount > 0 ||
    logsInPeriod.length > 0 ||
    kidGameWinsCount > 0;

  const extraLogs = Math.max(0, logsInPeriod.length - periodCompletedTasks);
  const sessionsCount = hasRealData
    ? Math.max(periodCompletedTasks, logsInPeriod.length) + kidGameWinsCount
    : 0;

  const effectiveNumerator = periodCompletedTasks + extraLogs + Math.min(kidGameWinsCount, 6) * 0.5;
  const effectiveDenominator = Math.max(periodTargetTasks, periodCompletedTasks + extraLogs, 1);

  const completionRate = hasRealData
    ? Math.min(100, Math.round((effectiveNumerator / effectiveDenominator) * 100))
    : 0;

  const rawInteractionGain =
    independentCount * 5 + promptedCount * 3 + periodCompletedTasks * 2 + kidGameWinsCount * 2;
  const interactionGainPercent = hasRealData
    ? Math.min(95, Math.max(rawInteractionGain > 0 ? 1 : 0, Math.round(rawInteractionGain * scale)))
    : 0;

  const rawMeltdownReduction =
    independentCount * 3 +
    promptedCount * 2 +
    periodCompletedTasks * 2 +
    kidGameWinsCount -
    notDoneCount * 2;
  const meltdownReductionPercent = hasRealData
    ? Math.min(
        85,
        Math.max(rawMeltdownReduction > 0 ? 1 : 0, Math.round(rawMeltdownReduction * scale))
      )
    : 0;

  const series = buildDynamicTrendSeries(
    timeframe,
    logsInPeriod,
    kidGamesInPeriod,
    periodCompletedTasks,
    nowMs
  );

  const impactItems = buildDynamicDomainImpacts(
    selectedProblemIds,
    logsInPeriod,
    kidGamesInPeriod,
    periodCompletedTasks,
    timeframe
  );

  return {
    metrics: {
      timeframe,
      label: TIMEFRAME_METRICS[timeframe].label,
      completionRate,
      sessionsCount,
      interactionGainPercent,
      meltdownReductionPercent,
      series,
    },
    impactItems,
    hasRealData,
    kidGameWinsCount,
    parentLogsCount: logsInPeriod.length,
    completedInPeriod: periodCompletedTasks,
    targetInPeriod: periodTargetTasks,
  };
}
