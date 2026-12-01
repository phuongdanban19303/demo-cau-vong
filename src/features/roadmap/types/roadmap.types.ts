import type { ProblemId } from '@/features/assessment';

export type RoadmapDuration = '1w' | '1m' | '2m';

export type TimeSlot = 'morning' | 'afternoon' | 'evening';

export type ChildResponse = 'challenging' | 'neutral' | 'positive';

export interface TimetableTask {
  id: string;
  problemId: ProblemId;
  materialId: string;
  activityId?: string;
  weekNumber: number;
  dayIndex: number; // 0 = Thứ 2 ... 6 = CN
  slot: TimeSlot;
  title: string;
  goal: string;
  durationMinutes: number;
  completed: boolean;
}
