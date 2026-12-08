export type ProblemId =
  | 'communication'
  | 'repetitive'
  | 'sensory'
  | 'feeding-gi'
  | 'emotion-sleep'
  | 'loud-force'
  | 'self-injury';

export type TimeSlot = 'morning' | 'noon' | 'afternoon' | 'evening';

export interface SlotTimeWindow {
  start: string;
  end: string;
}

export type AgeBand = 'toddler' | 'preschool' | 'school-age';

export type ChildAgeGroup = '2-4' | '4-6' | '6-8';

export type ChildGender = 'boy' | 'girl';

export type AutismSupportLevel = 'level-1' | 'level-2' | 'level-3';

export type CommunicationLevel =
  'pre-verbal' | 'gestures-cards' | 'short-phrases' | 'sentences' | 'unknown';

export type VisualSupportLevel =
  'needs-real-objects' | 'two-cards' | 'multi-cards' | 'short-text' | 'unknown';

export type AdultSupportPreference =
  'full-together' | 'light-cue' | 'mostly-independent' | 'unknown';

export interface ChildCapabilities {
  communicationLevel: CommunicationLevel;
  communicationLevels?: CommunicationLevel[];
  visualSupport: VisualSupportLevel;
  adultSupport: AdultSupportPreference;
}

export interface ChildProfile {
  name: string;
  fullName?: string;
  gender?: ChildGender;
  birthDate?: string;
  birthMonth?: number;
  birthYear?: number;
  ageGroup?: ChildAgeGroup;
  autismSupportLevel?: AutismSupportLevel;
  companionName: string;
  preferredSlots: TimeSlot[];
  slotTimeWindows?: Partial<Record<TimeSlot, SlotTimeWindow>>;
  favoriteNote?: string;
}

export interface ParentAccountProfile {
  name: string;
  phone: string;
  email: string;
}

export type AssessmentAnswerValue = 'often' | 'sometimes' | 'not-observed' | 'unknown' | 'no-issue';

export interface AssessmentSnapshot {
  id: string;
  questionSetVersion: number;
  createdAt: string;
  childProfile: ChildProfile;
  answers: Record<string, AssessmentAnswerValue>;
  capabilities: ChildCapabilities;
  selectedProblemIds: ProblemId[];
  observedSymptoms: string[];
}

export type GoalCategory = 'skill' | 'health-monitoring';

export type MeasurementMode = 'counts' | 'steps';

export interface GoalDefinition {
  id: string;
  version: number;
  problemId: ProblemId;
  category: GoalCategory;
  title: string;
  observableBehavior: string;
  passCriteria: string;
  measurementMode: MeasurementMode;
  measurementUnit: string;
  usualSupportCondition: string;
  difficultyLabel: string;
  sourceSymptoms: string[];
  materialIds: string[];
  activityIds: string[];
}

export interface GoalSelection {
  goalId: string;
  version: number;
  problemId: ProblemId;
  selectedAt: string;
  sourceSnapshotId: string;
  sourceSymptoms: string[];
  usualSupportCondition: string;
  difficultyLabel: string;
  isPriority: boolean;
}

export interface RecommendationRule {
  id: string;
  problemId: ProblemId;
  symptomTags: string[];
  goalIds: string[];
  materialIds: string[];
  activityIds: string[];
  referenceOnlyMaterialIds: string[];
  rationale: string;
}

export interface RecommendationMatch {
  ruleId: string;
  problemId: ProblemId;
  goal: GoalDefinition;
  rationale: string;
  materialIds: string[];
  activityIds: string[];
  referenceOnlyMaterialIds: string[];
  matchedSymptoms: string[];
}

export type MeasurementSource = 'parent-confirmed' | 'app-assisted';

export type StepMeasurementStatus = 'independent' | 'supported' | 'not-yet' | 'unobserved';

export interface CountsSessionMeasurement {
  mode: 'counts';
  unitLabel: string;
  independent: number;
  supported: number;
  notYet: number;
  unobservedCount?: number;
  stoppedEarly?: boolean;
  source: MeasurementSource;
}

export interface StepMeasurementEntry {
  id: string;
  label: string;
  status: StepMeasurementStatus;
}

export interface StepsSessionMeasurement {
  mode: 'steps';
  unitLabel: string;
  steps: StepMeasurementEntry[];
  stoppedEarly?: boolean;
  source: MeasurementSource;
}

export type SessionMeasurement = CountsSessionMeasurement | StepsSessionMeasurement;

export interface MeasurementSummary {
  validCount: number;
  independentCount: number;
  supportedCount: number;
  notYetCount: number;
  unobservedCount: number;
  independentRate: number | null;
  achievedWithSupportRate: number | null;
  isPartial: boolean;
  hasEnoughData: boolean;
}

export type BehaviorObservationStatus = 'observed' | 'observed-absent' | 'not-observed';

export interface BehaviorObservation {
  id: string;
  problemId: ProblemId;
  status: BehaviorObservationStatus;
  observedAt: string;
  dateKey: string;
  observationScope: string;
  contextNote: string;
  count?: number;
  durationMinutes?: number;
  dailyImpactNote?: string;
}

export type OnboardingStep =
  'profile' | 'assessment' | 'results' | 'materials' | 'schedule' | 'completed';

export interface OnboardingState {
  step: OnboardingStep;
  completed: boolean;
  profileDraft: ChildProfile;
  draftAnswers: Record<string, AssessmentAnswerValue>;
  draftCapabilities: ChildCapabilities;
  draftObservedSymptoms: string[];
  draftSelectedGoalIds: string[];
  updatedAt: string;
}
