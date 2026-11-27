import type { ProblemId } from '@/features/assessment';

export type Timeframe = 'week' | 'month' | 'year';

export interface TrendPoint {
  label: string;
  interactionScore: number;
  meltdownLevel: number;
  logsCount?: number;
  gameWinsCount?: number;
  tasksCount?: number;
}

export interface DomainProgressPoint {
  problemId: ProblemId;
  label: string;
  beforeScore: number;
  afterScore: number;
  highlight: string;
  logsCount?: number;
  gameWinsCount?: number;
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
