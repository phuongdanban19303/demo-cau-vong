import type { ProblemId } from '@/features/assessment';
import type { MaterialFeedbackValue } from '@/types/parentJourney';

export type SolutionsContext = 'discovery' | 'personalized';

export type StudyTopicId =
  ProblemId | 'receptive-language' | 'expressive-speech' | 'visual-cognition';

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
  topicId?: StudyTopicId;
  sourceCode?: string;
  levelLabel?: string;
  targetSkillLabel?: string;
  sourceRef?: string;
  title: string;
  displayTitle?: string;
  shortDescription?: string;
  methodTag: string;
  durationLabel: string;
  summary: string;
  video: {
    src?: string;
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
