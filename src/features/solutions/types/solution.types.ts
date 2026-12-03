import type { ProblemId } from '@/features/assessment';
import type { MaterialFeedbackValue } from '@/types/parentJourney';

export type SolutionsContext = 'discovery' | 'personalized';

export type MaterialRelevanceFeedback = MaterialFeedbackValue;

export interface VideoChapter {
  time: string;
  label: string;
}

export interface VisualCardItem {
  title: string;
  cue: string;
}

export interface VideoQuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface LearningMaterial {
  id: string;
  problemId: ProblemId;
  title: string;
  displayTitle?: string;
  shortDescription?: string;
  methodTag: string;
  durationLabel: string;
  summary: string;
  video: {
    title: string;
    duration: string;
    keyTakeaway: string;
    chapters: VideoChapter[];
  };
  steps: string[];
  doList: string[];
  dontList: string[];
  visualCards: VisualCardItem[];
}
