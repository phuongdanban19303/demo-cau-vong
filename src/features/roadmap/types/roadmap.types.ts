import type { ProblemId } from '@/features/assessment';
import type { TimeSlot } from '@/types/care';

export type RoadmapDuration = '1w' | '1m' | '2m';

export type { TimeSlot };

export type ChildResponse = 'challenging' | 'neutral' | 'positive';

export interface TimetableTask {
  id: string;
  problemId: ProblemId;
  materialId: string;
  activityId?: string;
  goalId?: string;
  goalVersion?: number;
  isPriorityGoal?: boolean;
  weekNumber: number;
  dayIndex: number; // 0 = Thứ 2 ... 6 = CN
  slot: TimeSlot;
  title: string;
  goal: string;
  personalNote?: string;
  isCustom?: boolean;
  durationMinutes: number;
  completed: boolean;
}
