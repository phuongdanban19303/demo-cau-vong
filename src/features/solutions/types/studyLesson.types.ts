import type { ProblemId } from '@/features/assessment';
import type {
  StudyTopicId,
  VideoChapter,
  VideoQuizQuestion,
  VisualCardItem,
} from './solution.types';

export type StudyAge = '2-4' | '4-6' | '6-8' | 'over-8';

export type StudyGroup =
  'communication' | 'participation' | 'understanding' | 'expression' | 'conversation' | 'everyday';

export interface StudySource {
  volume: 1 | 2;
  pages: string;
}

export interface StudyQuestion {
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  source: StudySource;
}

export interface StudyLesson {
  id: string;
  group: StudyGroup;
  ages: StudyAge[];
  title: string;
  cardTitle?: string;
  goal: string;
  illustration: string;
  referenceCodes: string[];
  video: { src: string; poster: string };
  reading: { paragraphs: string[]; sources: StudySource[] };
  quiz: StudyQuestion[];
}

export interface LessonExample {
  id: string;
  title: string;
  levelBadge?: string;
  sourceCode?: string;
  objectsToPrepare?: string[];
  summary: string;
  steps: string[];
  cueText?: string;
  image?: string;
  imageAlt?: string;
  activityId?: string;
  activityLabel?: string;
  videoUrl?: string;
  videoTitle?: string;
  supplementary?: boolean;
}

export interface LessonSourceCitation {
  document: string;
  location: string;
  note?: string;
}

export interface UnifiedLesson {
  id: string;
  topicId: StudyTopicId;
  primaryProblemId: ProblemId;
  matchedProblemIds: ProblemId[];
  title: string;
  shortDescription: string;
  methodTag: string;
  durationLabel: string;
  ages: StudyAge[];
  illustration: string;
  simulationKey: string;
  sourceIds: string[];
  demo: {
    mode: 'video' | 'simulation';
    videoSrc?: string;
    videoPoster?: string;
    videoLabel?: string;
    title: string;
    duration: string;
    keyTakeaway: string;
    chapters: VideoChapter[];
    subtitles: string[];
    altVideo?: {
      src: string;
      title: string;
      label: string;
      duration: string;
    };
  };
  reading: {
    goal: string;
    understand: {
      summary: string;
      details: string[];
    };
    practice: {
      startNow: string;
      steps: string[];
      doList: string[];
      dontList: string[];
      safetyAlert?: string;
      visualCards: VisualCardItem[];
    };
    examples: LessonExample[];
    observations: {
      items: string[];
      redFlags?: string[];
    };
    sources: LessonSourceCitation[];
  };
  quiz: VideoQuizQuestion[];
}

export type LegacySectionTarget = 'video' | 'reading' | 'examples' | 'observations' | 'sources';

export interface LegacySourceTarget {
  sourceId: string;
  sourceKind: 'solution' | 'sheet' | 'study';
  legacyTitle: string;
  sourceCode?: string;
  lessonId: string;
  targetSection: LegacySectionTarget;
  exampleId?: string;
  activityId?: string;
}
