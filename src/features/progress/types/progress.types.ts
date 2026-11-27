import type { ProblemId } from '@/features/assessment';

export type Timeframe = 'week' | 'month' | 'year';

export interface TrendPoint {
  label: string;
  interactionScore: number;
  meltdownLevel: number;
}

export interface DomainProgressPoint {
  problemId: ProblemId;
  label: string;
  beforeScore: number;
  afterScore: number;
  highlight: string;
}

export interface TimeframeMetrics {
  timeframe: Timeframe;
  label: string;
  completionRate: number;
  sessionsCount: number;
  meltdownReductionPercent: number;
  interactionGainPercent: number;
  series: TrendPoint[];
}
