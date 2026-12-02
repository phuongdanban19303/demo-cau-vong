import type { ProblemId } from '@/features/assessment';

export type RoadmapDuration = '1w' | '1m' | '2m';

export type TimeSlot = 'morning' | 'afternoon' | 'evening';

export type ChildResponse = 'challenging' | 'neutral' | 'positive';

export type FeedingMethodId = 'sos-6-steps' | 'food-chaining' | 'meal-structure' | 'gi-fiber';

export type DailyOutcomeRating = 'not-eaten' | 'eaten' | 'liked';

export type FeedingPlanPresetId = 'veggie-color-intro' | 'crunchy-food-chaining' | 'balanced-80-20';

export interface TimetableTask {
  id: string;
  problemId: ProblemId;
  materialId: string;
  activityId?: string;
  methodId?: FeedingMethodId;
  methodTag?: string;
  targetFood?: string;
  weekNumber: number;
  dayIndex: number; // 0 = Thứ 2 ... 6 = CN
  slot: TimeSlot;
  title: string;
  goal: string;
  durationMinutes: number;
  completed: boolean;
}

export interface DailyOutcomeRecord {
  id: string;
  taskId: string;
  date: string; // YYYY-MM-DD
  activityTitle: string;
  targetFood?: string;
  methodId: FeedingMethodId;
  methodLabel: string;
  rating: DailyOutcomeRating;
  note?: string;
  recordedAt: string;
}
