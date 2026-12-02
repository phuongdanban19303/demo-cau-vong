export { FeedingDemoFlow, type FeedingDemoFlowProps } from './components/FeedingDemoFlow';
export {
  buildFeedingPresetTasks,
  FEEDING_LESSONS,
  FEEDING_MEAL_SLOTS,
  FEEDING_METHOD_LABELS,
  FEEDING_QUIZ_QUESTIONS,
  FEEDING_SYMPTOM_OPTIONS,
  FEEDING_WEEKDAYS,
  formatLocalDateKey,
  generateFourteenDaySampleRecords,
  SAMPLE_PRESET_SYMPTOMS,
} from './data/feedingDemo.data';
export { useFeedingDemoState } from './hooks/useFeedingDemoState';
export {
  evaluateFeedingAnalytics,
  type EvaluateFeedingAnalyticsInput,
} from './services/feedingAnalytics';
export {
  createDefaultFeedingDemoState,
  FEEDING_DEMO_STORAGE_KEY,
  loadFeedingDemoState,
  saveFeedingDemoState,
} from './services/feedingStorage';
export type {
  DailyFeedingOutcomeRecord,
  FeedingAnalyticsSummary,
  FeedingChartBucket,
  FeedingDemoState,
  FeedingDemoStep,
  FeedingLessonMaterial,
  FeedingMealSlot,
  FeedingMethodStat,
  FeedingMethodTag,
  FeedingOutcomeRating,
  FeedingPlanDuration,
  FeedingPlanTask,
  FeedingQuizQuestion,
  FeedingSymptomId,
  FeedingSymptomOption,
  FeedingTimeframe,
  FeedingVerdictCode,
  FeedingVideoChapter,
  FeedingVisualCard,
} from './types/feedingDemo.types';
