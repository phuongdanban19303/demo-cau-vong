export type FeedingSymptomId =
  'beige-diet' | 'refuse-veggies' | 'no-touching-brand' | 'gag-aversion' | 'constipation-gi';

export type FeedingMethodTag =
  'sos-6-steps' | 'food-chaining' | 'tray-80-20-posture' | 'bristol-hydration';

export type FeedingMealSlot = 'morning' | 'noon' | 'evening';

export type FeedingPlanDuration = '1w' | '1m' | '2m';

export type FeedingOutcomeRating = 'not-eaten' | 'eaten' | 'liked';

export type FeedingTimeframe = 'day' | 'week' | 'month' | 'year';

export type FeedingDemoStep = 1 | 2 | 3 | 4 | 5;

export interface FeedingSymptomOption {
  id: FeedingSymptomId;
  title: string;
  description: string;
}

export interface FeedingVideoChapter {
  id: string;
  timestampLabel: string;
  seconds: number;
  title: string;
  caption: string;
}

export interface FeedingVisualCard {
  id: string;
  title: string;
  cue: string;
  emoji: string;
}

export interface FeedingLessonMaterial {
  id: string;
  methodTag: FeedingMethodTag;
  badge: string;
  title: string;
  summary: string;
  durationLabel: string;
  videoDurationSeconds: number;
  chapters: FeedingVideoChapter[];
  steps: string[];
  dos: string[];
  donts: string[];
  visualCards: FeedingVisualCard[];
}

export interface FeedingQuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  linkedLessonId: string;
}

export interface FeedingPlanTask {
  id: string;
  title: string;
  methodTag: FeedingMethodTag;
  dayIndex: number; // 0 = Thứ 2 ... 6 = CN
  mealSlot: FeedingMealSlot;
  durationMinutes: number;
  isCustom?: boolean;
}

export interface DailyFeedingOutcomeRecord {
  id: string;
  taskId: string;
  activityTitle: string;
  methodTag: FeedingMethodTag;
  date: string; // YYYY-MM-DD
  mealSlot: FeedingMealSlot;
  rating: FeedingOutcomeRating;
  note?: string;
  createdAt: string;
}

export interface FeedingDemoState {
  schemaVersion: 1;
  activeStep: FeedingDemoStep;
  selectedSymptoms: FeedingSymptomId[];
  viewedLessonIds: string[];
  quizAnswers: Record<string, number>;
  quizSubmitted: boolean;
  quizScore: number;
  passedQuiz: boolean;
  usedQuickDemoUnlock: boolean;
  planDuration: FeedingPlanDuration;
  tasks: FeedingPlanTask[];
  records: DailyFeedingOutcomeRecord[];
}

export type FeedingVerdictCode = 'strong-improvement' | 'early-progress' | 'needs-adjustment';

export interface FeedingChartBucket {
  label: string;
  notEatenCount: number;
  eatenCount: number;
  likedCount: number;
  total: number;
}

export interface FeedingMethodStat {
  methodTag: FeedingMethodTag;
  label: string;
  totalCount: number;
  cooperativeCount: number;
  likedCount: number;
  cooperativeRate: number;
}

export interface FeedingAnalyticsSummary {
  timeframe: FeedingTimeframe;
  periodLabel: string;
  scheduledTargetCount: number;
  completedSessionCount: number;
  adherenceRate: number;
  notEatenCount: number;
  eatenCount: number;
  likedCount: number;
  cooperativeCount: number;
  cooperativeRate: number;
  likedRate: number;
  cooperativeDelta: number | null;
  totalPositiveExposures: number;
  buckets: FeedingChartBucket[];
  methodStats: FeedingMethodStat[];
  dayRecords: DailyFeedingOutcomeRecord[];
  verdict: FeedingVerdictCode;
  verdictTitle: string;
  positiveHighlight: string;
  methodRecommendation: string;
  medicalSafetyNote: string;
}
