import { calculateMeasurement, type ActivitySessionLog } from '@/features/activities';
import type { DailyCheckIn } from '@/features/family-records';
import type { TimetableTask } from '@/features/roadmap';

export type SkillMasteryDomainId =
  'communication' | 'sensory' | 'independence' | 'social' | 'routine';

export type SkillMasteryStage = 'not-started' | 'building' | 'practicing' | 'steady' | 'declining';

export type SkillMasteryTone = 'lavender' | 'sky' | 'mint' | 'peach' | 'butter';

export interface SkillMasteryDomain {
  id: SkillMasteryDomainId;
  label: string;
  shortLabel: string;
  percent: number;
  baselinePercent: number | null;
  deltaPercent: number | null;
  stage: SkillMasteryStage;
  stageLabel: string;
  evidenceLabel: string;
  nextStepHint: string;
  tone: SkillMasteryTone;
  accentColor: string;
  trackColor: string;
}

export interface ReassessmentMilestone {
  cycleDays: number;
  daysElapsed: number;
  daysRemaining: number;
  currentWeek: 1 | 2 | 3 | 4;
  progressPercent: number;
  isDue: boolean;
}

export interface SkillMasterySummary {
  domains: SkillMasteryDomain[];
  overallPercent: number;
  activeDomainsCount: number;
  hasAnyBaseline: boolean;
  reassessment: ReassessmentMilestone;
}

export interface SkillMasteryInput {
  activityLogs: ActivitySessionLog[];
  tasks: TimetableTask[];
  dailyCheckIns: DailyCheckIn[];
  completedSocialStoryIds: string[];
  roadmapStartDate?: string;
  now?: Date;
}

interface EvidencePoint {
  ts: number;
  score: number;
}

const CYCLE_DAYS = 28;
const DAY_MS = 24 * 60 * 60 * 1000;
const WEEK_MS = 7 * DAY_MS;

function clampPercent(val: number): number {
  return Math.max(0, Math.min(100, Math.round(val)));
}

function matchKeywords(text: string, keywords: string[]): boolean {
  const lower = text.toLowerCase();
  return keywords.some((kw) => lower.includes(kw));
}

function classifyLogToDomain(log: ActivitySessionLog): SkillMasteryDomainId {
  const combined = `${log.groupId} ${log.groupTitle} ${log.activityId} ${log.activityTitle}`;
  if (
    matchKeywords(combined, [
      'comm',
      'giao tiếp',
      'ngôn ngữ',
      'nói',
      'pecs',
      'chỉ tay',
      'xin',
      'speech',
      'language',
    ])
  ) {
    return 'communication';
  }
  if (
    matchKeywords(combined, [
      'sens',
      'giác quan',
      'bình tĩnh',
      'cảm xúc',
      'thở',
      'ồn',
      'emotion',
      'calm',
      'meltdown',
    ])
  ) {
    return 'sensory';
  }
  if (
    matchKeywords(combined, [
      'self',
      'tự lập',
      'vệ sinh',
      'ăn',
      'rửa tay',
      'giày',
      'cất',
      'mặc',
      'daily',
      'toilet',
      'feeding',
    ])
  ) {
    return 'independence';
  }
  if (
    matchKeywords(combined, [
      'social',
      'tương tác',
      'luân phiên',
      'chơi cùng',
      'bắt chước',
      'turn',
      'play',
      'greet',
      'chào',
    ])
  ) {
    return 'social';
  }
  return 'routine';
}

function scoreActivityLog(log: ActivitySessionLog): number {
  if (log.measurement) {
    try {
      const calc = calculateMeasurement(log.measurement);
      if (calc.hasEnoughData && calc.independentRate !== null) {
        return clampPercent(calc.independentRate);
      }
    } catch {
      // Fall back to caregiver support level below
    }
  }
  if (log.supportLevel === 'independent') {
    return 100;
  }
  if (log.supportLevel === 'prompted') {
    return 65;
  }
  return 30;
}

function scoreCheckInObservationFallback(text: string): number {
  const lower = text.toLowerCase();
  if (
    matchKeywords(lower, ['chủ động', 'hết', 'ngon', 'bình tĩnh', 'vui', 'câu ngắn', 'tự ', 'tốt'])
  ) {
    return 82;
  }
  if (
    matchKeywords(lower, [
      'từ chối',
      'không',
      'chưa',
      'quấy',
      'khóc',
      'quá tải',
      'khó',
      'đau',
      'cứng',
      'lỏng',
    ])
  ) {
    return 35;
  }
  return 65;
}

function scoreCommunicationCheckIn(ci: DailyCheckIn): number {
  const payload = ci.communication;
  if (!payload) {
    return scoreCheckInObservationFallback(ci.observation);
  }
  const levelMap = {
    short_sentence: 95,
    phrase_2_3: 84,
    single_word: 72,
    preverbal: 56,
    no_attempt: 24,
  } as const;
  let score = levelMap[payload.level] ?? 60;
  if (payload.initiation === 'spontaneous') {
    score += 8;
  } else if (payload.initiation === 'prompted') {
    score -= 6;
  }
  return clampPercent(score);
}

function scoreMoodCheckIn(ci: DailyCheckIn): number {
  const payload = ci.mood;
  if (!payload) {
    return scoreCheckInObservationFallback(ci.observation);
  }
  const emotionMap = {
    happy: 95,
    calm: 90,
    sad: 56,
    anxious: 52,
    upset: 38,
    overloaded: 24,
    shutdown: 22,
    unknown: 58,
  } as const;
  let score = emotionMap[payload.emotion] ?? 58;
  if (payload.recoverySpeed === 'fast') {
    score += 8;
  } else if (payload.recoverySpeed === 'slow') {
    score -= 10;
  }
  return clampPercent(score);
}

function scoreMealCheckIn(ci: DailyCheckIn): number {
  const payload = ci.meal;
  if (!payload) {
    return scoreCheckInObservationFallback(ci.observation);
  }
  const amountMap = {
    all: 94,
    nearly_all: 88,
    about_three_quarters: 76,
    about_half: 62,
    up_to_quarter: 42,
    zero: 20,
    unknown: 55,
  } as const;
  let score = amountMap[payload.amount] ?? 55;
  if (payload.feedingSupport === 'independent') {
    score += 6;
  } else if (payload.feedingSupport === 'fed') {
    score -= 6;
  }
  if (payload.sensoryReaction === 'gag_or_refuse') {
    score -= 12;
  } else if (payload.sensoryReaction === 'avoid_smell_texture') {
    score -= 6;
  }
  return clampPercent(score);
}

function scoreUrinationCheckIn(ci: DailyCheckIn): number {
  const payload = ci.urination;
  if (!payload) {
    return scoreCheckInObservationFallback(ci.observation);
  }
  let score = payload.status === 'urinated' ? 76 : payload.status === 'not_urinated' ? 42 : 55;
  if (payload.support === 'self_initiated') {
    score += 20;
  } else if (payload.support === 'prompted') {
    score += 6;
  } else if (payload.support === 'assisted') {
    score -= 6;
  }
  if (payload.wetClothes) {
    score -= 14;
  }
  return clampPercent(score);
}

function scoreBowelCheckIn(ci: DailyCheckIn): number {
  const payload = ci.bowel;
  if (!payload) {
    return scoreCheckInObservationFallback(ci.observation);
  }
  let score = payload.status === 'passed' ? 80 : payload.status === 'not_passed' ? 42 : 55;
  if (payload.bristolGroup === 'normal_3_4') {
    score += 12;
  } else if (payload.bristolGroup === 'hard_1_2' || payload.bristolGroup === 'loose_5_7') {
    score -= 12;
  }
  if (payload.painOrStraining || payload.withholding || payload.soiling) {
    score -= 12;
  }
  return clampPercent(score);
}

function scoreSleepCheckIn(ci: DailyCheckIn): number {
  const payload = ci.sleep;
  if (!payload) {
    return scoreCheckInObservationFallback(ci.observation);
  }
  const qualityMap = {
    easy: 92,
    bedtime_resistance: 56,
    hard_to_fall_asleep: 46,
    night_waking: 40,
    unknown: 58,
  } as const;
  let score = payload.quality ? (qualityMap[payload.quality] ?? 58) : 65;
  if (payload.sleepSupport === 'independent') {
    score += 6;
  } else if (payload.sleepSupport === 'adult_support') {
    score -= 6;
  }
  if (payload.daytimeState === 'alert') {
    score += 4;
  } else if (payload.daytimeState === 'tired' || payload.daytimeState === 'daytime_sleepy') {
    score -= 8;
  }
  return clampPercent(score);
}

function scoreCheckIn(ci: DailyCheckIn): number {
  switch (ci.category) {
    case 'communication':
      return scoreCommunicationCheckIn(ci);
    case 'mood':
      return scoreMoodCheckIn(ci);
    case 'food':
      return scoreMealCheckIn(ci);
    case 'urination':
      return scoreUrinationCheckIn(ci);
    case 'bowel':
      return scoreBowelCheckIn(ci);
    case 'sleep':
      return scoreSleepCheckIn(ci);
  }
}

function averageScore(points: EvidencePoint[]): number {
  const sum = points.reduce((acc, p) => acc + p.score, 0);
  return Math.round(sum / points.length);
}

function resolvePeriodComparison(
  points: EvidencePoint[],
  staticScores: number[],
  anchorMs: number | null
): {
  percent: number;
  baselinePercent: number | null;
  deltaPercent: number | null;
  hasEvidence: boolean;
} {
  if (points.length === 0 && staticScores.length === 0) {
    return { percent: 0, baselinePercent: null, deltaPercent: null, hasEvidence: false };
  }

  if (points.length === 0) {
    const avg = Math.round(staticScores.reduce((a, b) => a + b, 0) / staticScores.length);
    return {
      percent: clampPercent(avg),
      baselinePercent: null,
      deltaPercent: null,
      hasEvidence: true,
    };
  }

  const sorted = [...points].sort((a, b) => a.ts - b.ts);

  // Only 1 timestamped observation -> honest current score, no comparison yet
  if (sorted.length === 1) {
    const combinedScores = [...sorted.map((p) => p.score), ...staticScores];
    const avg = Math.round(combinedScores.reduce((a, b) => a + b, 0) / combinedScores.length);
    return {
      percent: clampPercent(avg),
      baselinePercent: null,
      deltaPercent: null,
      hasEvidence: true,
    };
  }

  const firstTs = sorted[0]!.ts;
  const lastTs = sorted[sorted.length - 1]!.ts;
  const effectiveAnchor = anchorMs !== null && anchorMs <= firstTs ? anchorMs : firstTs;
  const weekOneEnd = effectiveAnchor + WEEK_MS;

  const weekOnePoints = sorted.filter((p) => p.ts < weekOneEnd);
  const laterPoints = sorted.filter((p) => p.ts >= weekOneEnd);

  let baselinePoints: EvidencePoint[];
  let currentPoints: EvidencePoint[];

  if (weekOnePoints.length > 0 && laterPoints.length > 0 && lastTs >= weekOneEnd) {
    // Multi-week real comparison: Week 1 vs Recent (after Week 1)
    baselinePoints = weekOnePoints;
    currentPoints = laterPoints;
  } else {
    // Same-week or multi-observation chronological split: earlier half vs recent half
    const mid = Math.floor(sorted.length / 2);
    baselinePoints = sorted.slice(0, mid);
    currentPoints = sorted.slice(mid);
  }

  const baselinePercent = clampPercent(averageScore(baselinePoints));
  const recentRawScores = [...currentPoints.map((p) => p.score), ...staticScores];
  const percent = clampPercent(
    Math.round(recentRawScores.reduce((a, b) => a + b, 0) / recentRawScores.length)
  );
  const deltaPercent = percent - baselinePercent;

  return {
    percent,
    baselinePercent,
    deltaPercent,
    hasEvidence: true,
  };
}

function resolveStage(
  percent: number,
  deltaPercent: number | null,
  hasEvidence: boolean
): {
  stage: SkillMasteryStage;
  stageLabel: string;
} {
  if (!hasEvidence) {
    return { stage: 'not-started', stageLabel: 'Chưa có dữ liệu' };
  }
  if (deltaPercent !== null && deltaPercent <= -15) {
    return { stage: 'declining', stageLabel: 'Cần hỗ trợ thêm' };
  }
  if (deltaPercent !== null && deltaPercent < 0) {
    return { stage: 'building', stageLabel: 'Nhịp giảm nhẹ' };
  }
  if (percent < 45) {
    return { stage: 'building', stageLabel: 'Mới làm quen' };
  }
  if (percent < 75) {
    return { stage: 'practicing', stageLabel: 'Đang luyện đều' };
  }
  if (deltaPercent !== null && deltaPercent > 0) {
    return { stage: 'steady', stageLabel: 'Vững hơn rõ' };
  }
  return { stage: 'steady', stageLabel: 'Ổn định tốt' };
}

function computeReassessmentMilestone(
  roadmapStartDate: string | undefined,
  now: Date
): ReassessmentMilestone {
  const parsed = roadmapStartDate ? Date.parse(roadmapStartDate) : Number.NaN;
  const rawDays = Number.isFinite(parsed) ? Math.floor((now.getTime() - parsed) / DAY_MS) + 1 : 1;
  const daysElapsed = Math.max(1, rawDays);
  const daysRemaining = Math.max(0, CYCLE_DAYS - daysElapsed);
  const currentWeek = Math.min(4, Math.max(1, Math.ceil(daysElapsed / 7))) as 1 | 2 | 3 | 4;
  const progressPercent = Math.min(100, Math.round((daysElapsed / CYCLE_DAYS) * 100));
  return {
    cycleDays: CYCLE_DAYS,
    daysElapsed,
    daysRemaining,
    currentWeek,
    progressPercent,
    isDue: daysElapsed >= CYCLE_DAYS,
  };
}

function parseTimestamp(iso: string | undefined, fallbackMs: number): number {
  if (!iso) {
    return fallbackMs;
  }
  const ts = Date.parse(iso);
  return Number.isFinite(ts) ? ts : fallbackMs;
}

export function buildSkillMasterySummary({
  activityLogs,
  tasks,
  dailyCheckIns,
  completedSocialStoryIds,
  roadmapStartDate,
  now = new Date(),
}: SkillMasteryInput): SkillMasterySummary {
  const nowMs = now.getTime();
  const parsedAnchor = roadmapStartDate ? Date.parse(roadmapStartDate) : Number.NaN;
  const anchorMs = Number.isFinite(parsedAnchor) ? parsedAnchor : null;

  const logsByDomain: Record<SkillMasteryDomainId, ActivitySessionLog[]> = {
    communication: [],
    sensory: [],
    independence: [],
    social: [],
    routine: [],
  };

  for (const log of activityLogs) {
    const domainId = classifyLogToDomain(log);
    logsByDomain[domainId].push(log);
  }

  const commCheckIns = dailyCheckIns.filter((ci) => ci.category === 'communication');
  const moodCheckIns = dailyCheckIns.filter((ci) => ci.category === 'mood');
  const selfCareCheckIns = dailyCheckIns.filter(
    (ci) => ci.category === 'food' || ci.category === 'urination' || ci.category === 'bowel'
  );
  const sleepCheckIns = dailyCheckIns.filter((ci) => ci.category === 'sleep');

  // Include completed tasks + due tasks up to today (do not penalize future scheduled days)
  const taskPoints: EvidencePoint[] = [];
  let completedTaskCount = 0;
  let dueTaskCount = 0;
  const taskAnchor = anchorMs ?? nowMs;
  for (const task of tasks) {
    const taskTs = taskAnchor + ((task.weekNumber - 1) * 7 + task.dayIndex) * DAY_MS;
    const isDueOrDone = task.completed || taskTs <= nowMs;
    if (!isDueOrDone) {
      continue;
    }
    dueTaskCount += 1;
    if (task.completed) {
      completedTaskCount += 1;
    }
    taskPoints.push({
      ts: taskTs,
      score: task.completed ? 100 : 30,
    });
  }

  const buildDomain = (config: {
    id: SkillMasteryDomainId;
    label: string;
    shortLabel: string;
    points: EvidencePoint[];
    staticScores?: number[];
    evidenceParts: string[];
    nextStepHint: string;
    tone: SkillMasteryTone;
    accentColor: string;
    trackColor: string;
  }): SkillMasteryDomain => {
    const { percent, baselinePercent, deltaPercent, hasEvidence } = resolvePeriodComparison(
      config.points,
      config.staticScores ?? [],
      anchorMs
    );
    const { stage, stageLabel } = resolveStage(percent, deltaPercent, hasEvidence);
    return {
      id: config.id,
      label: config.label,
      shortLabel: config.shortLabel,
      percent,
      baselinePercent,
      deltaPercent,
      stage,
      stageLabel,
      evidenceLabel:
        config.evidenceParts.length > 0
          ? config.evidenceParts.join(' • ')
          : 'Ghi nhận buổi đầu để bắt đầu theo dõi',
      nextStepHint: config.nextStepHint,
      tone: config.tone,
      accentColor: config.accentColor,
      trackColor: config.trackColor,
    };
  };

  const toLogPoint = (log: ActivitySessionLog): EvidencePoint => ({
    ts: parseTimestamp(log.confirmedAt ?? log.completedAt, nowMs),
    score: scoreActivityLog(log),
  });

  const toCheckInPoint = (ci: DailyCheckIn): EvidencePoint => ({
    ts: parseTimestamp(ci.recordedAt, nowMs),
    score: scoreCheckIn(ci),
  });

  const commPoints = [
    ...logsByDomain.communication.map(toLogPoint),
    ...commCheckIns.map(toCheckInPoint),
  ];
  const commParts: string[] = [];
  if (logsByDomain.communication.length > 0) {
    commParts.push(`${logsByDomain.communication.length} buổi tập`);
  }
  if (commCheckIns.length > 0) {
    commParts.push(`${commCheckIns.length} ghi nhanh`);
  }

  const sensoryPoints = [
    ...logsByDomain.sensory.map(toLogPoint),
    ...moodCheckIns.map(toCheckInPoint),
  ];
  const sensoryParts: string[] = [];
  if (logsByDomain.sensory.length > 0) {
    sensoryParts.push(`${logsByDomain.sensory.length} buổi tập`);
  }
  if (moodCheckIns.length > 0) {
    sensoryParts.push(`${moodCheckIns.length} ghi nhanh`);
  }

  const independencePoints = [
    ...logsByDomain.independence.map(toLogPoint),
    ...selfCareCheckIns.map(toCheckInPoint),
  ];
  const independenceParts: string[] = [];
  if (logsByDomain.independence.length > 0) {
    independenceParts.push(`${logsByDomain.independence.length} buổi tập`);
  }
  if (selfCareCheckIns.length > 0) {
    independenceParts.push(`${selfCareCheckIns.length} ghi nhanh`);
  }

  const socialPoints = [...logsByDomain.social.map(toLogPoint)];
  const socialStatic = completedSocialStoryIds.map(() => 85);
  const socialParts: string[] = [];
  if (logsByDomain.social.length > 0) {
    socialParts.push(`${logsByDomain.social.length} buổi tập`);
  }
  if (completedSocialStoryIds.length > 0) {
    socialParts.push(`${completedSocialStoryIds.length} truyện xã hội`);
  }

  const routinePoints = [
    ...logsByDomain.routine.map(toLogPoint),
    ...sleepCheckIns.map(toCheckInPoint),
    ...taskPoints,
  ];
  const routineParts: string[] = [];
  if (logsByDomain.routine.length > 0) {
    routineParts.push(`${logsByDomain.routine.length} buổi tập`);
  }
  if (dueTaskCount > 0) {
    routineParts.push(`${completedTaskCount}/${dueTaskCount} việc lịch`);
  }
  if (sleepCheckIns.length > 0) {
    routineParts.push(`${sleepCheckIns.length} giấc ngủ`);
  }

  const domains: SkillMasteryDomain[] = [
    buildDomain({
      id: 'communication',
      label: 'Giao tiếp & Nhu cầu',
      shortLabel: 'Giao tiếp',
      points: commPoints,
      evidenceParts: commParts,
      nextStepHint: 'Chờ 5 giây cho con chỉ tay hoặc phát âm.',
      tone: 'lavender',
      accentColor: '#7c5ce6',
      trackColor: '#ebe4fc',
    }),
    buildDomain({
      id: 'sensory',
      label: 'Giác quan & Điều hòa',
      shortLabel: 'Giác quan',
      points: sensoryPoints,
      evidenceParts: sensoryParts,
      nextStepHint: 'Tập hít thở êm ở góc yên tĩnh mỗi tối.',
      tone: 'sky',
      accentColor: '#0284c7',
      trackColor: '#dff1fc',
    }),
    buildDomain({
      id: 'independence',
      label: 'Tự lập & Sinh hoạt',
      shortLabel: 'Tự lập',
      points: independencePoints,
      evidenceParts: independenceParts,
      nextStepHint: 'Chia việc nhỏ 2 bước và khen ngay khi con thử.',
      tone: 'mint',
      accentColor: '#059669',
      trackColor: '#daf5ea',
    }),
    buildDomain({
      id: 'social',
      label: 'Tương tác & Luân phiên',
      shortLabel: 'Tương tác',
      points: socialPoints,
      staticScores: socialStatic,
      evidenceParts: socialParts,
      nextStepHint: 'Đọc 1 Truyện Xã Hội ngắn hoặc chơi chuyền bóng.',
      tone: 'peach',
      accentColor: '#ea580c',
      trackColor: '#fde8d8',
    }),
    buildDomain({
      id: 'routine',
      label: 'Nề nếp & Giấc ngủ',
      shortLabel: 'Nề nếp',
      points: routinePoints,
      evidenceParts: routineParts,
      nextStepHint: 'Giữ giờ đi ngủ cố định và báo trước 5 phút.',
      tone: 'butter',
      accentColor: '#ca8a04',
      trackColor: '#fbf2cf',
    }),
  ];

  const activeDomains = domains.filter((d) => d.stage !== 'not-started');
  const overallPercent =
    activeDomains.length > 0
      ? Math.round(activeDomains.reduce((sum, d) => sum + d.percent, 0) / activeDomains.length)
      : 0;
  const hasAnyBaseline = domains.some((d) => d.baselinePercent !== null);

  return {
    domains,
    overallPercent,
    activeDomainsCount: activeDomains.length,
    hasAnyBaseline,
    reassessment: computeReassessmentMilestone(roadmapStartDate, now),
  };
}
