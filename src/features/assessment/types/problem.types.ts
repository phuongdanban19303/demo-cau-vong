import type { ProblemId } from '@/types/care';

export type { ProblemId };

export type PriorityLevel = 'mild' | 'moderate' | 'high';

export interface ProblemDomain {
  id: ProblemId;
  title: string;
  shortTitle: string;
  parentBenefit: string;
  summary: string;
  symptoms: string[];
  recommendedMethod: string;
}

export interface SelectedProblem {
  id: ProblemId;
  priority: PriorityLevel;
}

export interface DemoPreset {
  id: string;
  label: string;
  description: string;
  problemIds: ProblemId[];
}
