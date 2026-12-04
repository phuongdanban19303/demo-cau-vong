import type { AgeBand, ChildAgeGroup, MeasurementMode, SessionMeasurement } from '@/types/care';

export type AppMode = 'child' | 'parent';

export type SkillGroupId = 'comm-language' | 'cognition' | 'motor' | 'self-care' | 'social-play';

export type ActivityKind =
  'choice' | 'match-pair' | 'real-world-guide' | 'turn-taking' | 'need-choice' | 'visual-sequence';

export type TurnActor = 'child' | 'parent';

export type PlayMode = 'screen' | 'real-objects';

export type SupportLevel = 'independent' | 'prompted' | 'not-done';

export type CommunicationModality = 'touch-card' | 'point-real' | 'spoken' | 'gesture';

export type BallRollOutcome = 'rolled-towards' | 'reached-basket';

export type ActivitySource = 'skills' | 'solutions' | 'roadmap' | 'child-home';

export interface ActivityCardOption {
  id: string;
  label: string;
  parentLabel: string;
  nounPhrase: string;
  image: string;
  alt: string;
}

export interface GuideStepItem {
  id: string;
  title: string;
  caption: string;
  image: string;
  alt: string;
}

export interface ActivitySubStep {
  id: string;
  label: string;
}

export interface StepSupportSummary {
  id: string;
  label: string;
  supportLevel: SupportLevel;
}

export interface ActivityDefinition {
  id: string;
  groupId: SkillGroupId;
  kind: ActivityKind;
  badgeLabel?: string;
  supportsRealObjects?: boolean;
  supportsBallOutcome?: boolean;
  ballAction?: 'ném' | 'lăn';
  turnInstructions?: {
    object: string;
    image: string;
    cue: string;
    action: string;
    observations: string[];
  };
  defaultStepSupport?: SupportLevel;
  prevLabel?: string;
  nextLabel?: string;
  title: string;
  childTitle: string;
  childImage: string;
  childPrepPrompt: string;
  subtitle: string;
  goal: string;
  prepMaterials: string[];
  parentInstruction: string;
  childPrompt: string;
  parentActionReminder: string;
  linkedMaterialIds: string[];
  options: ActivityCardOption[];
  guideSteps?: GuideStepItem[];
  guideCompletion?: GuideStepItem;
  sequenceSteps?: GuideStepItem[];
  needResponses?: Record<string, string>;
  subSteps?: ActivitySubStep[];
  measurementMode?: MeasurementMode;
  measurementUnit?: string;
  recommendedMinutes?: number;
  ageBands?: AgeBand[];
  goalId?: string;
  goalVersion?: number;
}

export interface SkillGroupDefinition {
  id: SkillGroupId;
  title: string;
  childTitle: string;
  childImage: string;
  description: string;
  status: 'ready' | 'coming-soon';
  previewActivityTitle: string;
  primaryActivityId?: string;
  activityIds?: string[];
  toneClass: string;
}

export interface ActivitySessionLog {
  id: string;
  activityId: string;
  activityTitle: string;
  activityBadge?: string;
  groupId: SkillGroupId;
  groupTitle: string;
  source: ActivitySource;
  taskId?: string;
  completedAt: string;
  confirmedAt?: string;
  supportLevel: SupportLevel;
  summaryText: string;
  selectedOptionId?: string;
  modality?: CommunicationModality;
  playMode?: PlayMode;
  retryCount?: number;
  stepSupportLevels?: Record<string, SupportLevel>;
  stepSummaries?: StepSupportSummary[];
  ballOutcome?: BallRollOutcome;
  parentGaveToy?: boolean;
  note?: string;
  goalId?: string;
  goalVersion?: number;
  practiceAgeGroup?: ChildAgeGroup;
  difficultyLabel?: string;
  usualSupportCondition?: string;
  arrangedStepIds?: string[];
  screenSequenceCompleted?: boolean;
  measurement?: SessionMeasurement;
}

export interface PendingActivitySession {
  id: string;
  activityId: string;
  activityTitle: string;
  activityBadge?: string;
  groupId: SkillGroupId;
  groupTitle: string;
  taskId?: string;
  goalId?: string;
  goalVersion?: number;
  practiceAgeGroup?: ChildAgeGroup;
  finishedAt: string;
  source?: ActivitySource;
  supportLevel?: SupportLevel;
  outcomeStatus: 'finished' | 'stopped-early';
  stoppedStepLabel?: string;
  selectedOptionId?: string;
  modality?: CommunicationModality;
  playMode?: PlayMode;
  retryCount?: number;
  stepSupportLevels?: Record<string, SupportLevel>;
  ballOutcome?: BallRollOutcome;
  note?: string;
  arrangedStepIds?: string[];
  screenSequenceCompleted?: boolean;
  measurement?: SessionMeasurement;
}

export interface InProgressSessionSnapshot {
  sessionId: string;
  activityId: string;
  source: ActivitySource;
  mode: AppMode;
  taskId?: string;
  practiceAgeGroup?: ChildAgeGroup;
  phase: 'prep' | 'child' | 'resting' | 'child-done' | 'parent-log';
  finishedAt?: string;
  selectedOptionId?: string;
  modality: CommunicationModality;
  playMode: PlayMode;
  supportLevel: SupportLevel;
  stepSupportLevels: Record<string, SupportLevel>;
  guideStepIndex: number;
  currentTurn: TurnActor;
  targetOptionId: string;
  isSwapped: boolean;
  isMatched: boolean;
  retryCount: number;
  ballOutcome: BallRollOutcome;
  arrangedStepIds?: string[];
  screenSequenceCompleted?: boolean;
  note: string;
}
