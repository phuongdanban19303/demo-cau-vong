import type { StudyTopicId, UnifiedLesson } from '@/features/solutions';

export type PathNodeStatus = 'completed' | 'current' | 'upcoming';

export type PathClusterTone = 'sky' | 'mint' | 'butter' | 'lavender' | 'peach';

export type PathMascotKey = 'connect' | 'language' | 'calm' | 'explore';

export type PathNodeGlyph =
  | 'eye-heart'
  | 'ear-wave'
  | 'speech-star'
  | 'puzzle-pair'
  | 'flex-leaf'
  | 'sensory-cloud'
  | 'bowl-smile'
  | 'moon-calm'
  | 'sound-feather'
  | 'shield-hug';

export interface LearningPathNode {
  lesson: UnifiedLesson;
  shortLabel: string;
  status: PathNodeStatus;
  score: number;
  isSuitable: boolean;
  fitReason: string;
  ageMatched: boolean;
  videoDone: boolean;
  readingDone: boolean;
  quizDone: boolean;
  glyph: PathNodeGlyph;
  orderIndex: number;
}

export type PathBranchRow =
  | {
      kind: 'single-left';
      id: string;
      node: LearningPathNode;
    }
  | {
      kind: 'single-right';
      id: string;
      node: LearningPathNode;
    }
  | {
      kind: 'pair';
      id: string;
      left: LearningPathNode;
      right: LearningPathNode;
    };

export interface LearningPathCluster {
  id: StudyTopicId;
  shortTitle: string;
  tone: PathClusterTone;
  mascotKey: PathMascotKey;
  glyph: PathNodeGlyph;
  priorityScore: number;
  isRecommendedForChild: boolean;
  completedCount: number;
  totalCount: number;
  milestoneCompleted: boolean;
  rows: PathBranchRow[];
  nodes: LearningPathNode[];
}

export interface LearningPathTree {
  clusters: LearningPathCluster[];
  currentNode: LearningPathNode | null;
  currentClusterId: StudyTopicId | null;
  completedLessons: number;
  totalLessons: number;
  completedClusters: number;
  isPersonalized: boolean;
}
