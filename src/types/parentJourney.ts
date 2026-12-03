import type { OnboardingState, ProblemId } from './care';

export type ParentStage = 'exploring' | 'assessed' | 'unsure';

export type ProfileSection = 'about' | 'concerns' | 'capabilities' | 'goals';

export type DemoAccountId = 'demo-parent-a' | 'demo-parent-b';

export type RegisteredAccountId = `user-${string}`;

export type AccountId = DemoAccountId | RegisteredAccountId;

export type FamilyWorkspace =
  | { kind: 'guest' }
  | { kind: 'demo-account'; accountId: DemoAccountId }
  | { kind: 'user-account'; accountId: RegisteredAccountId };

export type MaterialFeedbackValue = 'relevant' | 'not-relevant' | 'unsure';

export type HomeTopicId = 'behavior' | 'communication' | 'health';

export interface HomeGuidanceTrackingState {
  viewedTopicIds: HomeTopicId[];
  companionPopupShownCount: number;
  topicsPopupShownCount: number;
  topicsPopupDismissed: boolean;
}

export interface ExternalAssessmentInfo {
  date?: string;
  provider?: string;
  summary: string;
  unmappedGoalNote?: string;
}

export interface ParentJourneyPromptState {
  snoozedUntil: string | null;
  disabled: boolean;
}

export interface ParentJourneyState {
  version: 1;
  stage: ParentStage | null;
  concernIds: ProblemId[];
  confirmedSections: ProfileSection[];
  externalAssessment: ExternalAssessmentInfo | null;
  activatedAt: string | null;
  legacyActivated: boolean;
  prompt: ParentJourneyPromptState;
}

export interface JourneyReadinessInput {
  journey: ParentJourneyState;
  onboarding: OnboardingState;
}

export interface JourneyReadiness {
  canSuggestMaterials: boolean;
  canPreviewPlan: boolean;
  missingSections: ProfileSection[];
}
