import {
  getActivityForTask,
  getActivityPracticeInstruction,
  getPracticeLevelInstruction,
} from '@/features/activities';
import type { ChildAgeGroup } from '@/types/care';
import type { TimetableTask } from '../types/roadmap.types';

const OFFLINE_PRACTICE_MATERIAL_IDS: Partial<
  Record<TimetableTask['problemId'], ReadonlySet<string>>
> = {
  communication: new Set(['sol-comm-1', 'sol-comm-2', 'sol-comm-3']),
  repetitive: new Set(['sol-rep-1', 'sol-rep-2', 'sol-rep-3']),
};

export function getTaskPracticeInstruction(
  task: TimetableTask,
  level: ChildAgeGroup
): string | undefined {
  if (task.isCustom) {
    return undefined;
  }

  const activity = getActivityForTask(task);
  const instruction = getActivityPracticeInstruction(activity?.id, level);
  if (instruction) {
    return instruction;
  }

  if (OFFLINE_PRACTICE_MATERIAL_IDS[task.problemId]?.has(task.materialId)) {
    return getPracticeLevelInstruction(level);
  }
  return undefined;
}
