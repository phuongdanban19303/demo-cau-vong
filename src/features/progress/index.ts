export {
  ActivityJournalView,
  type ActivityJournalViewProps,
} from './components/ActivityJournalView';
export { ProgressView, type ProgressViewProps } from './components/ProgressView';
export { ProgressTrendChart, type ProgressTrendChartProps } from './components/ProgressTrendChart';
export { analyzeFeedingOutcomes } from './services/feedingOutcomeAnalyzer';
export type {
  FeedingConclusionStatus,
  FeedingImpactSummary,
  FeedingMethodStat,
  FeedingPeriodPoint,
  Timeframe,
  TrendPoint,
} from './types/progress.types';
