import type { ProblemId } from '@/features/assessment';
import type { ChildAgeGroup, SlotTimeWindow, TimeSlot } from '@/types/care';

export type RoadmapDuration = '1w' | '1m' | '2m';

export type { SlotTimeWindow, TimeSlot };

export type ChildResponse = 'challenging' | 'neutral' | 'positive';

export type TaskTimingMode = 'scheduled' | 'flexible';

export interface TimetableTask {
  id: string;
  problemId: ProblemId;
  materialId: string;
  activityId?: string;
  goalId?: string;
  goalVersion?: number;
  isPriorityGoal?: boolean;
  presetId?: string;
  timingMode?: TaskTimingMode;
  flexibleContext?: string;
  symptomTags?: string[];
  weekNumber: number;
  dayIndex: number; // 0 = Thứ 2 ... 6 = CN
  slot: TimeSlot;
  timeWindow?: SlotTimeWindow;
  title: string;
  goal: string;
  personalNote?: string;
  practiceAgeGroup?: ChildAgeGroup;
  isCustom?: boolean;
  durationMinutes: number;
  completed: boolean;
}

export interface PresetRoadmapDefinition {
  id: string;
  title: string;
  subtitle: string;
  targetProblems: ProblemId[];
  durationLabel: string;
  highlightCountText: string;
  scheduleDomains: ProblemId[];
}
