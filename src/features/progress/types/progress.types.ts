import type { FeedingMethodId } from '@/features/roadmap';

export type Timeframe = 'day' | 'week' | 'month' | 'year';

export interface TrendPoint {
  label: string;
  logsCount: number;
  gameWinsCount: number;
}

export type FeedingConclusionStatus = 'improved' | 'progressing' | 'not-yet';

export interface FeedingPeriodPoint {
  label: string;
  notEaten: number;
  eaten: number;
  liked: number;
}

export interface FeedingMethodStat {
  methodId: FeedingMethodId;
  methodLabel: string;
  total: number;
  acceptedCount: number;
  acceptanceRate: number;
}

export interface FeedingImpactSummary {
  totalEvaluations: number;
  notEatenCount: number;
  eatenCount: number;
  likedCount: number;
  acceptanceRate: number | null;
  likedRate: number | null;
  acceptanceDelta: number;
  scheduleMaintenanceRate: number | null;
  scheduledFeedingTasks: number;
  completedFeedingTasks: number;
  exposureBenchmarkTarget: number;
  series: FeedingPeriodPoint[];
  methodBreakdown: FeedingMethodStat[];
  conclusionStatus: FeedingConclusionStatus;
  conclusionTitle: string;
  conclusionSummary: string;
  whatWorkedWell: string;
  nextAdjustmentTip: string;
  medicalRedFlagAdvice: string;
}
