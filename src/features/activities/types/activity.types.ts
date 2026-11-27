export type AppMode = 'child' | 'parent';

export type SkillGroupId = 'comm-language' | 'cognition' | 'motor' | 'self-care' | 'social-play';

export type ActivityKind = 'choice' | 'match-pair' | 'real-world-guide' | 'turn-taking';

export type TurnActor = 'child' | 'parent';

export type PlayMode = 'screen' | 'real-objects';

export type SupportLevel = 'independent' | 'prompted' | 'not-done';

export type CommunicationModality = 'touch-card' | 'point-real' | 'spoken';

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
  subSteps?: ActivitySubStep[];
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
}

export interface PendingActivitySession {
  id: string;
  activityId: string;
  activityTitle: string;
  activityBadge?: string;
  groupId: SkillGroupId;
  groupTitle: string;
  taskId?: string;
  finishedAt: string;
  outcomeStatus: 'finished' | 'stopped-early';
  stoppedStepLabel?: string;
  selectedOptionId?: string;
  modality?: CommunicationModality;
  playMode?: PlayMode;
  retryCount?: number;
  stepSupportLevels?: Record<string, SupportLevel>;
  ballOutcome?: BallRollOutcome;
  note?: string;
}

export interface InProgressSessionSnapshot {
  sessionId: string;
  activityId: string;
  source: ActivitySource;
  mode: AppMode;
  taskId?: string;
  phase: 'prep' | 'child' | 'resting' | 'child-done' | 'parent-log';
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
  note: string;
}
