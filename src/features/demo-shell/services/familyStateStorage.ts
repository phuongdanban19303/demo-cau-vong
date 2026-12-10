import type { ActivitySessionLog } from '@/features/activities';
import {
  isCapabilitiesStarted,
  PROBLEM_DOMAINS,
  type SelectedProblem,
} from '@/features/assessment';
import { normalizeDailyCheckIns } from '@/features/family-records';
import { createDefaultNowNextPlan } from '@/features/now-next';
import { createParentJourneyState } from '@/features/parent-onboarding';
import { normalizeParentMicroMissionsState } from '@/features/home';
import { DEFAULT_QUICK_NEED_PRIORITY, normalizePriorityIds } from '@/features/quick-need';
import { DEFAULT_REWARD_CONFIGS, normalizeRewardConfigs } from '@/features/rewards';
import { getRoadmapStartDate, sanitizeLegacyTimetableTasks } from '@/features/roadmap';
import {
  GUEST_WORKSPACE,
  LEGACY_FAMILY_BACKUP_KEY,
  LEGACY_FAMILY_STATE_KEY,
  getFamilyWorkspaceKey,
} from '@/services/familyWorkspace';
import {
  FamilyRecoveryError,
  safeReadStorageItem,
  safeWriteStorageItem,
  withFamilyWriteTransaction,
} from '@/services/familyWriteCoordinator';
import type {
  AssessmentSnapshot,
  AutismSupportLevel,
  BehaviorObservation,
  ChildAgeGroup,
  ChildCapabilities,
  ChildGender,
  ChildProfile,
  GoalSelection,
  OnboardingState,
  ParentAccountProfile,
} from '@/types/care';
import type {
  ExternalAssessmentInfo,
  FamilyWorkspace,
  HomeGuidanceTrackingState,
  HomeTopicId,
  MaterialFeedbackValue,
  ParentJourneyState,
  ParentStage,
  ProfileSection,
} from '@/types/parentJourney';
import type { ProblemId } from '@/types/care';
import type { FamilyState, ParentTab } from '../types/familyState.types';

export const FAMILY_STATE_STORAGE_KEY = LEGACY_FAMILY_STATE_KEY;
export const FAMILY_BACKUP_STORAGE_KEY = LEGACY_FAMILY_BACKUP_KEY;

export type FamilyStorageErrorReason =
  'corrupt-json' | 'backup-failed' | 'write-failed' | 'recovery-failed' | 'cleanup-failed';

export type LoadFamilyStateResult =
  | {
      ok: true;
      state: FamilyState;
      migrated: boolean;
    }
  | {
      ok: false;
      reason: FamilyStorageErrorReason;
    };

export type UpdateFamilyStateResult =
  | {
      ok: true;
      state: FamilyState;
    }
  | {
      ok: false;
      reason: FamilyStorageErrorReason;
    };

export type ResetFamilyWorkspaceResult =
  { ok: true } | { ok: false; reason: FamilyStorageErrorReason };

function createDefaultCapabilities(): ChildCapabilities {
  return {
    communicationLevel: 'unknown',
    visualSupport: 'unknown',
    adultSupport: 'unknown',
  };
}

function createDefaultChildProfile(): ChildProfile {
  return {
    name: '',
    companionName: 'Bố mẹ',
    preferredSlots: ['morning'],
  };
}

export function createDefaultOnboardingState(): OnboardingState {
  return {
    step: 'profile',
    completed: false,
    profileDraft: createDefaultChildProfile(),
    draftAnswers: {},
    draftCapabilities: createDefaultCapabilities(),
    draftObservedSymptoms: [],
    draftSelectedGoalIds: [],
    updatedAt: '',
  };
}

export function createDefaultHomeGuidanceState(): HomeGuidanceTrackingState {
  return {
    viewedTopicIds: [],
    companionPopupShownCount: 0,
    topicsPopupShownCount: 0,
    topicsPopupDismissed: false,
  };
}

export function createInitialFamilyState(): FamilyState {
  return {
    schemaVersion: 5,
    activeMode: null,
    parentTab: 'home',
    profileSavedAt: null,
    homeGuidance: createDefaultHomeGuidanceState(),
    parentJourney: createParentJourneyState(),
    onboardingState: createDefaultOnboardingState(),
    childProfile: createDefaultChildProfile(),
    assessmentHistory: [],
    selectedGoals: [],
    behaviorObservations: [],
    dailyCheckIns: [],
    selectedProblems: [],
    viewedMaterialIds: [],
    completedVideoIds: [],
    completedReadingIds: [],
    passedMaterialQuizIds: [],
    savedMaterialIds: [],
    skippedPathLessonIds: [],
    materialFeedback: {},
    materialLastOpenedAt: {},
    duration: '1m',
    roadmapStartDate: getRoadmapStartDate(),
    tasks: [],
    stars: 0,
    activityLogs: [],
    pendingSessions: [],
    pausedChildSession: null,
    remindersMuted: false,
    needRequests: [],
    rewardConfigs: DEFAULT_REWARD_CONFIGS,
    activeRewardGrants: {},
    rewardRedemptions: [],
    starTransactions: [],
    quickNeedPriorityIds: [...DEFAULT_QUICK_NEED_PRIORITY],
    quickNeedSoundEnabled: false,
    nowNextPlan: createDefaultNowNextPlan(),
  };
}

function isValidAnchorDate(value: unknown): value is string {
  return (
    typeof value === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    Number.isFinite(Date.parse(value))
  );
}

function normalizeStringList(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }
  return Array.from(new Set(value.filter((item): item is string => typeof item === 'string')));
}

function normalizeParentTab(value: unknown): ParentTab {
  if (
    value === 'home' ||
    value === 'today' ||
    value === 'materials' ||
    value === 'understand' ||
    value === 'account' ||
    value === 'settings' ||
    value === 'schedule' ||
    value === 'progress'
  ) {
    return value;
  }
  return 'home';
}

function normalizeHomeGuidanceState(raw: unknown): HomeGuidanceTrackingState {
  const fallback = createDefaultHomeGuidanceState();
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return fallback;
  }
  const obj = raw as Partial<HomeGuidanceTrackingState>;
  const viewedTopicIds = Array.isArray(obj.viewedTopicIds)
    ? Array.from(
        new Set(
          obj.viewedTopicIds.filter(
            (id): id is HomeTopicId =>
              id === 'behavior' || id === 'communication' || id === 'health'
          )
        )
      )
    : [];
  return {
    viewedTopicIds,
    companionPopupShownCount:
      typeof obj.companionPopupShownCount === 'number' && obj.companionPopupShownCount >= 0
        ? obj.companionPopupShownCount
        : 0,
    topicsPopupShownCount:
      typeof obj.topicsPopupShownCount === 'number' && obj.topicsPopupShownCount >= 0
        ? obj.topicsPopupShownCount
        : 0,
    topicsPopupDismissed: obj.topicsPopupDismissed === true,
  };
}

function normalizeMaterialFeedback(value: unknown): Record<string, MaterialFeedbackValue> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return {};
  }
  const result: Record<string, MaterialFeedbackValue> = {};
  for (const [id, feedback] of Object.entries(value as Record<string, unknown>)) {
    if (feedback === 'relevant' || feedback === 'not-relevant' || feedback === 'unsure') {
      result[id] = feedback;
    }
  }
  return result;
}

function normalizeMaterialTimestamps(value: unknown): Record<string, string> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return {};
  }
  const result: Record<string, string> = {};
  for (const [id, ts] of Object.entries(value as Record<string, unknown>)) {
    if (typeof ts === 'string' && ts.length > 0) {
      result[id] = ts;
    }
  }
  return result;
}

function normalizeStage(value: unknown): ParentStage | null {
  if (value === 'exploring' || value === 'assessed' || value === 'unsure') {
    return value;
  }
  return null;
}

function normalizeConfirmedSections(value: unknown): ProfileSection[] {
  if (!Array.isArray(value)) {
    return [];
  }
  const valid = value.filter(
    (s): s is ProfileSection =>
      s === 'about' || s === 'concerns' || s === 'capabilities' || s === 'goals'
  );
  return Array.from(new Set(valid));
}

function normalizeExternalAssessment(value: unknown): ExternalAssessmentInfo | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return null;
  }
  const obj = value as Partial<ExternalAssessmentInfo>;
  return {
    date: typeof obj.date === 'string' ? obj.date : undefined,
    provider: typeof obj.provider === 'string' ? obj.provider : undefined,
    summary: typeof obj.summary === 'string' ? obj.summary.slice(0, 2000) : '',
    unmappedGoalNote: typeof obj.unmappedGoalNote === 'string' ? obj.unmappedGoalNote : undefined,
  };
}

const VALID_CONCERN_IDS = new Set<string>(PROBLEM_DOMAINS.map((domain) => domain.id));

function isValidConcernId(value: unknown): value is ProblemId {
  return typeof value === 'string' && VALID_CONCERN_IDS.has(value);
}

function normalizeParentJourney(raw: unknown, legacyActivated: boolean): ParentJourneyState {
  const fallback = createParentJourneyState();
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return {
      ...fallback,
      legacyActivated,
    };
  }
  const obj = raw as Partial<ParentJourneyState>;
  const concernIds = Array.isArray(obj.concernIds)
    ? Array.from(new Set(obj.concernIds.filter(isValidConcernId)))
    : [];
  const promptObj = obj.prompt && typeof obj.prompt === 'object' ? obj.prompt : fallback.prompt;

  return {
    version: 1,
    stage: normalizeStage(obj.stage),
    concernIds,
    confirmedSections: normalizeConfirmedSections(obj.confirmedSections),
    externalAssessment: normalizeExternalAssessment(obj.externalAssessment),
    activatedAt: typeof obj.activatedAt === 'string' && obj.activatedAt ? obj.activatedAt : null,
    legacyActivated:
      typeof obj.legacyActivated === 'boolean' ? obj.legacyActivated : legacyActivated,
    prompt: {
      snoozedUntil:
        typeof promptObj.snoozedUntil === 'string' && promptObj.snoozedUntil
          ? promptObj.snoozedUntil
          : null,
      disabled: promptObj.disabled === true,
    },
  };
}

function normalizeAgeGroup(value: unknown): ChildAgeGroup | undefined {
  if (value === '2-4' || value === '4-6' || value === '6-8') {
    return value;
  }
  return undefined;
}

function normalizeChildGender(value: unknown): ChildGender | undefined {
  if (value === 'boy' || value === 'girl') {
    return value;
  }
  return undefined;
}

function normalizeAutismSupportLevel(value: unknown): AutismSupportLevel | undefined {
  if (value === 'level-1' || value === 'level-2' || value === 'level-3') {
    return value;
  }
  return undefined;
}

function normalizeParentProfile(value: unknown): ParentAccountProfile | undefined {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return undefined;
  }
  const obj = value as Partial<ParentAccountProfile>;
  if (
    typeof obj.name !== 'string' ||
    typeof obj.phone !== 'string' ||
    typeof obj.email !== 'string'
  ) {
    return undefined;
  }
  return {
    name: obj.name,
    phone: obj.phone,
    email: obj.email,
  };
}

function normalizeOnboardingState(
  raw: unknown,
  fallback: OnboardingState,
  inferCompleted: boolean
): OnboardingState {
  if (!raw || typeof raw !== 'object') {
    return inferCompleted ? { ...fallback, step: 'completed', completed: true } : fallback;
  }
  const obj = raw as Partial<OnboardingState>;
  const step =
    obj.step === 'profile' ||
    obj.step === 'assessment' ||
    obj.step === 'results' ||
    obj.step === 'materials' ||
    obj.step === 'schedule' ||
    obj.step === 'completed'
      ? obj.step
      : fallback.step;

  return {
    step,
    completed: typeof obj.completed === 'boolean' ? obj.completed : inferCompleted,
    profileDraft:
      obj.profileDraft && typeof obj.profileDraft === 'object'
        ? {
            name: typeof obj.profileDraft.name === 'string' ? obj.profileDraft.name : '',
            fullName:
              typeof obj.profileDraft.fullName === 'string' ? obj.profileDraft.fullName : undefined,
            gender: normalizeChildGender(obj.profileDraft.gender),
            birthDate:
              typeof obj.profileDraft.birthDate === 'string'
                ? obj.profileDraft.birthDate
                : undefined,
            birthMonth:
              typeof obj.profileDraft.birthMonth === 'number'
                ? obj.profileDraft.birthMonth
                : undefined,
            birthYear:
              typeof obj.profileDraft.birthYear === 'number'
                ? obj.profileDraft.birthYear
                : undefined,
            ageGroup: normalizeAgeGroup(obj.profileDraft.ageGroup),
            autismSupportLevel: normalizeAutismSupportLevel(obj.profileDraft.autismSupportLevel),
            companionName:
              typeof obj.profileDraft.companionName === 'string'
                ? obj.profileDraft.companionName
                : fallback.profileDraft.companionName,
            preferredSlots: Array.isArray(obj.profileDraft.preferredSlots)
              ? obj.profileDraft.preferredSlots
              : ['morning'],
            slotTimeWindows:
              obj.profileDraft.slotTimeWindows &&
              typeof obj.profileDraft.slotTimeWindows === 'object'
                ? obj.profileDraft.slotTimeWindows
                : undefined,
            favoriteNote:
              typeof obj.profileDraft.favoriteNote === 'string'
                ? obj.profileDraft.favoriteNote
                : undefined,
          }
        : fallback.profileDraft,
    draftAnswers: obj.draftAnswers && typeof obj.draftAnswers === 'object' ? obj.draftAnswers : {},
    draftCapabilities:
      obj.draftCapabilities && typeof obj.draftCapabilities === 'object'
        ? {
            ...fallback.draftCapabilities,
            ...obj.draftCapabilities,
            communicationLevels: Array.isArray(obj.draftCapabilities.communicationLevels)
              ? obj.draftCapabilities.communicationLevels.filter(
                  (item): item is ChildCapabilities['communicationLevel'] =>
                    typeof item === 'string' && item !== 'unknown'
                )
              : undefined,
          }
        : fallback.draftCapabilities,
    draftObservedSymptoms: Array.isArray(obj.draftObservedSymptoms)
      ? obj.draftObservedSymptoms
      : [],
    draftSelectedGoalIds: Array.isArray(obj.draftSelectedGoalIds) ? obj.draftSelectedGoalIds : [],
    updatedAt: typeof obj.updatedAt === 'string' ? obj.updatedAt : '',
  };
}

export function normalizeToFamilyState(
  rawParsed: Record<string, unknown>,
  migrateWithAnchor?: string
): FamilyState {
  const fallback = createInitialFamilyState();
  let source = rawParsed;

  // If v3 had an active showcase session, restore the real family backup first.
  if (
    source.schemaVersion !== 4 &&
    source.schemaVersion !== 5 &&
    source.activeShowcaseScenarioId &&
    source.showcaseFamilyBackup &&
    typeof source.showcaseFamilyBackup === 'object'
  ) {
    source = {
      ...(source.showcaseFamilyBackup as Record<string, unknown>),
      activeMode: source.activeMode,
    };
  }

  const roadmapStartDate = isValidAnchorDate(source.roadmapStartDate)
    ? source.roadmapStartDate
    : (migrateWithAnchor ?? fallback.roadmapStartDate);

  const selectedProblems = Array.isArray(source.selectedProblems)
    ? (source.selectedProblems as SelectedProblem[])
    : fallback.selectedProblems;
  const duration =
    source.duration === '1w' || source.duration === '1m' || source.duration === '2m'
      ? source.duration
      : fallback.duration;
  const tasks = Array.isArray(source.tasks)
    ? sanitizeLegacyTimetableTasks(source.tasks)
    : fallback.tasks;
  const activityLogs = Array.isArray(source.activityLogs)
    ? (source.activityLogs as ActivitySessionLog[])
    : [];
  const pendingSessions = Array.isArray(source.pendingSessions) ? source.pendingSessions : [];
  const pausedChildSession =
    (source.pausedChildSession as FamilyState['pausedChildSession']) ?? null;
  const stars =
    typeof source.stars === 'number' && Number.isFinite(source.stars) ? source.stars : 0;

  const hasActiveLegacyTab =
    source.parentTab === 'today' ||
    source.parentTab === 'schedule' ||
    source.parentTab === 'progress';
  const hasActiveLegacyNowNext = Boolean(
    source.nowNextPlan &&
    typeof source.nowNextPlan === 'object' &&
    (source.nowNextPlan as { status?: unknown }).status === 'active'
  );

  const hasLegacyPlanSignals =
    tasks.length > 0 ||
    activityLogs.length > 0 ||
    pendingSessions.length > 0 ||
    pausedChildSession !== null ||
    selectedProblems.length > 0 ||
    stars > 0 ||
    source.activeMode === 'child' ||
    hasActiveLegacyTab ||
    hasActiveLegacyNowNext;

  const isLegacyRecord = source.schemaVersion !== 5;
  const legacyActivated = isLegacyRecord ? hasLegacyPlanSignals : false;

  const hasReturningSignals =
    activityLogs.length > 0 ||
    pendingSessions.length > 0 ||
    stars > 0 ||
    tasks.some((task) => task.completed);

  const childProfile: ChildProfile =
    source.childProfile && typeof source.childProfile === 'object'
      ? {
          ...fallback.childProfile,
          ...(source.childProfile as Partial<ChildProfile>),
          fullName:
            typeof (source.childProfile as Partial<ChildProfile>).fullName === 'string'
              ? (source.childProfile as Partial<ChildProfile>).fullName
              : undefined,
          gender: normalizeChildGender((source.childProfile as Partial<ChildProfile>).gender),
          birthDate:
            typeof (source.childProfile as Partial<ChildProfile>).birthDate === 'string'
              ? (source.childProfile as Partial<ChildProfile>).birthDate
              : undefined,
          ageGroup: normalizeAgeGroup((source.childProfile as Partial<ChildProfile>).ageGroup),
          autismSupportLevel: normalizeAutismSupportLevel(
            (source.childProfile as Partial<ChildProfile>).autismSupportLevel
          ),
          preferredSlots: Array.isArray(
            (source.childProfile as Partial<ChildProfile>).preferredSlots
          )
            ? ((source.childProfile as Partial<ChildProfile>).preferredSlots ?? [])
            : fallback.childProfile.preferredSlots,
        }
      : fallback.childProfile;

  const normalizedJourney = normalizeParentJourney(source.parentJourney, legacyActivated);

  // Ensure legacy migration never upgrades stage to assessed or marks default slots as confirmed
  const finalJourney: ParentJourneyState =
    isLegacyRecord && !source.parentJourney
      ? {
          ...normalizedJourney,
          stage: null,
          confirmedSections: [],
          legacyActivated,
        }
      : normalizedJourney;

  const rawParentTab = normalizeParentTab(source.parentTab);
  const resolvedParentTab: ParentTab = source.parentTab === undefined ? 'home' : rawParentTab;

  return {
    schemaVersion: 5,
    activeMode:
      source.activeMode === 'child' || source.activeMode === 'parent' ? source.activeMode : null,
    parentTab: resolvedParentTab,
    parentProfile: normalizeParentProfile(source.parentProfile),
    profileSavedAt:
      typeof source.profileSavedAt === 'string' && source.profileSavedAt
        ? source.profileSavedAt
        : null,
    homeGuidance: normalizeHomeGuidanceState(source.homeGuidance),
    parentJourney: finalJourney,
    onboardingState: normalizeOnboardingState(
      source.onboardingState,
      fallback.onboardingState,
      source.schemaVersion !== 4 && source.schemaVersion !== 5 && hasReturningSignals
    ),
    childProfile,
    practiceAgeGroup: normalizeAgeGroup(source.practiceAgeGroup),
    practiceReviewedAt:
      typeof source.practiceReviewedAt === 'string' &&
      Number.isFinite(Date.parse(source.practiceReviewedAt))
        ? source.practiceReviewedAt
        : undefined,
    assessmentHistory: Array.isArray(source.assessmentHistory)
      ? (source.assessmentHistory as AssessmentSnapshot[])
      : [],
    selectedGoals: Array.isArray(source.selectedGoals)
      ? (source.selectedGoals as GoalSelection[])
      : [],
    behaviorObservations: Array.isArray(source.behaviorObservations)
      ? (source.behaviorObservations as BehaviorObservation[])
      : [],
    dailyCheckIns: normalizeDailyCheckIns(source.dailyCheckIns),
    parentMicroMissions: normalizeParentMicroMissionsState(source.parentMicroMissions),
    selectedProblems,
    viewedMaterialIds: normalizeStringList(source.viewedMaterialIds),
    completedVideoIds: normalizeStringList(source.completedVideoIds),
    completedReadingIds: normalizeStringList(source.completedReadingIds),
    completedSocialStoryIds: normalizeStringList(source.completedSocialStoryIds),
    passedMaterialQuizIds: normalizeStringList(source.passedMaterialQuizIds),
    savedMaterialIds: normalizeStringList(source.savedMaterialIds),
    skippedPathLessonIds: normalizeStringList(source.skippedPathLessonIds),
    materialFeedback: normalizeMaterialFeedback(source.materialFeedback),
    materialLastOpenedAt: normalizeMaterialTimestamps(source.materialLastOpenedAt),
    duration,
    selectedPresetId:
      typeof source.selectedPresetId === 'string' ? source.selectedPresetId : undefined,
    roadmapStartDate,
    tasks,
    stars,
    activityLogs,
    pendingSessions,
    pausedChildSession,
    remindersMuted: source.remindersMuted === true,
    needRequests: Array.isArray(source.needRequests) ? source.needRequests : [],
    rewardConfigs: normalizeRewardConfigs(source.rewardConfigs as FamilyState['rewardConfigs']),
    activeRewardGrants: (source.activeRewardGrants as FamilyState['activeRewardGrants']) ?? {},
    freeDrawing: source.freeDrawing as FamilyState['freeDrawing'],
    rewardRedemptions: Array.isArray(source.rewardRedemptions) ? source.rewardRedemptions : [],
    starTransactions: Array.isArray(source.starTransactions) ? source.starTransactions : [],
    quickNeedPriorityIds: Array.isArray(source.quickNeedPriorityIds)
      ? normalizePriorityIds(source.quickNeedPriorityIds)
      : fallback.quickNeedPriorityIds,
    quickNeedSoundEnabled:
      typeof source.quickNeedSoundEnabled === 'boolean'
        ? source.quickNeedSoundEnabled
        : fallback.quickNeedSoundEnabled,
    nowNextPlan:
      source.nowNextPlan && typeof source.nowNextPlan === 'object'
        ? {
            ...fallback.nowNextPlan,
            ...(source.nowNextPlan as Partial<FamilyState['nowNextPlan']>),
          }
        : fallback.nowNextPlan,
  };
}

function isNonDefaultProfile(profile: ChildProfile): boolean {
  if (
    profile.name.trim() !== '' ||
    profile.birthDate !== undefined ||
    profile.ageGroup !== undefined ||
    profile.birthYear !== undefined ||
    profile.birthMonth !== undefined ||
    (profile.companionName.trim() !== '' && profile.companionName.trim() !== 'Bố mẹ') ||
    (profile.favoriteNote?.trim() ?? '') !== ''
  ) {
    return true;
  }
  if (profile.slotTimeWindows && Object.keys(profile.slotTimeWindows).length > 0) {
    return true;
  }
  const slots = profile.preferredSlots;
  if (slots.length !== 1 || slots[0] !== 'morning') {
    return true;
  }
  return false;
}

export function hasMeaningfulFamilyData(state: FamilyState): boolean {
  const { parentJourney, onboardingState } = state;
  if (
    parentJourney.stage !== null ||
    parentJourney.concernIds.length > 0 ||
    parentJourney.confirmedSections.length > 0 ||
    parentJourney.activatedAt !== null ||
    parentJourney.legacyActivated ||
    parentJourney.prompt.disabled ||
    parentJourney.prompt.snoozedUntil !== null
  ) {
    return true;
  }
  if (
    parentJourney.externalAssessment &&
    Boolean(
      parentJourney.externalAssessment.summary.trim() ||
      parentJourney.externalAssessment.provider?.trim() ||
      parentJourney.externalAssessment.date?.trim() ||
      parentJourney.externalAssessment.unmappedGoalNote?.trim()
    )
  ) {
    return true;
  }

  if (
    Boolean(state.parentProfile) ||
    isNonDefaultProfile(state.childProfile) ||
    isNonDefaultProfile(onboardingState.profileDraft) ||
    Object.keys(onboardingState.draftAnswers).length > 0 ||
    isCapabilitiesStarted(onboardingState.draftCapabilities) ||
    onboardingState.draftObservedSymptoms.length > 0 ||
    onboardingState.draftSelectedGoalIds.length > 0
  ) {
    return true;
  }

  if (
    state.assessmentHistory.length > 0 ||
    state.selectedGoals.length > 0 ||
    state.behaviorObservations.length > 0 ||
    state.dailyCheckIns.length > 0 ||
    state.selectedProblems.length > 0 ||
    state.viewedMaterialIds.length > 0 ||
    state.completedVideoIds.length > 0 ||
    (state.completedReadingIds?.length ?? 0) > 0 ||
    state.passedMaterialQuizIds.length > 0 ||
    state.savedMaterialIds.length > 0 ||
    Object.keys(state.materialFeedback).length > 0 ||
    Object.keys(state.materialLastOpenedAt).length > 0
  ) {
    return true;
  }

  if (
    state.tasks.length > 0 ||
    state.stars > 0 ||
    state.activityLogs.length > 0 ||
    state.pendingSessions.length > 0 ||
    state.pausedChildSession !== null ||
    state.needRequests.length > 0 ||
    state.rewardRedemptions.length > 0 ||
    state.starTransactions.length > 0 ||
    Object.keys(state.activeRewardGrants).length > 0
  ) {
    return true;
  }

  if (
    state.freeDrawing &&
    (Boolean(state.freeDrawing.dataUrl) || state.freeDrawing.strokes.length > 0)
  ) {
    return true;
  }

  if (state.remindersMuted || state.quickNeedSoundEnabled) {
    return true;
  }

  if (
    state.quickNeedPriorityIds.length !== DEFAULT_QUICK_NEED_PRIORITY.length ||
    state.quickNeedPriorityIds.some((id, idx) => id !== DEFAULT_QUICK_NEED_PRIORITY[idx])
  ) {
    return true;
  }

  for (const appId of ['cartoon', 'music', 'drawing'] as const) {
    const cur = state.rewardConfigs[appId];
    const def = DEFAULT_REWARD_CONFIGS[appId];
    if (
      cur.locked !== def.locked ||
      cur.starCost !== def.starCost ||
      cur.durationMinutes !== def.durationMinutes ||
      cur.warningMode !== def.warningMode ||
      cur.nextActivity !== def.nextActivity
    ) {
      return true;
    }
  }

  if (
    state.nowNextPlan.status !== 'idle' ||
    state.nowNextPlan.nowLabel.trim() !== '' ||
    state.nowNextPlan.nextLabel.trim() !== ''
  ) {
    return true;
  }

  return false;
}

function parseJsonRecord(raw: string): Record<string, unknown> | null {
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return null;
    }
    return parsed as Record<string, unknown>;
  } catch {
    return null;
  }
}

export function peekFamilyStateReadOnly(
  workspace: FamilyWorkspace = GUEST_WORKSPACE,
  migrateWithAnchor?: string
): LoadFamilyStateResult {
  const workspaceKey = getFamilyWorkspaceKey(workspace);
  const currentRead = safeReadStorageItem(workspaceKey);
  if (!currentRead.ok) {
    return { ok: false, reason: 'write-failed' };
  }

  if (currentRead.value !== null) {
    const parsed = parseJsonRecord(currentRead.value);
    if (!parsed) {
      return { ok: false, reason: 'corrupt-json' };
    }
    return {
      ok: true,
      state: normalizeToFamilyState(parsed, migrateWithAnchor),
      migrated: parsed.schemaVersion !== 5,
    };
  }

  if (workspace.kind === 'guest') {
    const legacyRead = safeReadStorageItem(LEGACY_FAMILY_STATE_KEY);
    if (!legacyRead.ok) {
      return { ok: false, reason: 'write-failed' };
    }
    if (legacyRead.value !== null) {
      const legacyParsed = parseJsonRecord(legacyRead.value);
      if (!legacyParsed) {
        return { ok: false, reason: 'corrupt-json' };
      }
      return {
        ok: true,
        state: normalizeToFamilyState(legacyParsed, migrateWithAnchor),
        migrated: true,
      };
    }
  }

  return {
    ok: true,
    state: createInitialFamilyState(),
    migrated: false,
  };
}

export function loadAndMigrateFamilyStateUnlocked(
  workspace: FamilyWorkspace = GUEST_WORKSPACE,
  migrateWithAnchor?: string
): LoadFamilyStateResult {
  const workspaceKey = getFamilyWorkspaceKey(workspace);
  const currentRead = safeReadStorageItem(workspaceKey);
  if (!currentRead.ok) {
    return { ok: false, reason: 'write-failed' };
  }

  // Case 1: Workspace v5 key already exists
  if (currentRead.value !== null) {
    const parsedRecord = parseJsonRecord(currentRead.value);
    if (!parsedRecord) {
      return { ok: false, reason: 'corrupt-json' };
    }
    const isAlreadyV5 = parsedRecord.schemaVersion === 5;
    const normalized = normalizeToFamilyState(parsedRecord, migrateWithAnchor);
    if (
      !isAlreadyV5 ||
      (!isValidAnchorDate(parsedRecord.roadmapStartDate) && Boolean(migrateWithAnchor))
    ) {
      if (!safeWriteStorageItem(workspaceKey, JSON.stringify(normalized))) {
        return { ok: false, reason: 'write-failed' };
      }
    }
    return {
      ok: true,
      state: normalized,
      migrated: !isAlreadyV5,
    };
  }

  // Case 2: Guest workspace empty — check legacy v3/v4 once and migrate with backup
  if (workspace.kind === 'guest') {
    const legacyRead = safeReadStorageItem(LEGACY_FAMILY_STATE_KEY);
    if (!legacyRead.ok) {
      return { ok: false, reason: 'write-failed' };
    }
    if (legacyRead.value !== null) {
      const legacyRecord = parseJsonRecord(legacyRead.value);
      if (!legacyRecord) {
        return { ok: false, reason: 'corrupt-json' };
      }

      const existingBackup = safeReadStorageItem(LEGACY_FAMILY_BACKUP_KEY);
      if (!existingBackup.ok) {
        return { ok: false, reason: 'backup-failed' };
      }
      if (existingBackup.value === null) {
        if (!safeWriteStorageItem(LEGACY_FAMILY_BACKUP_KEY, legacyRead.value)) {
          return { ok: false, reason: 'backup-failed' };
        }
      }

      const normalized = normalizeToFamilyState(legacyRecord, migrateWithAnchor);
      if (!safeWriteStorageItem(workspaceKey, JSON.stringify(normalized))) {
        return { ok: false, reason: 'write-failed' };
      }
      return {
        ok: true,
        state: normalized,
        migrated: true,
      };
    }
  }

  return {
    ok: true,
    state: createInitialFamilyState(),
    migrated: false,
  };
}

export function loadAndMigrateFamilyState(
  workspace: FamilyWorkspace = GUEST_WORKSPACE,
  migrateWithAnchor?: string
): LoadFamilyStateResult {
  return loadAndMigrateFamilyStateUnlocked(workspace, migrateWithAnchor);
}

export function updateFamilyStateAtomically(
  workspace: FamilyWorkspace,
  updater: (previous: FamilyState) => FamilyState,
  migrateWithAnchor?: string,
  onCommitted?: (result: UpdateFamilyStateResult) => void
): Promise<UpdateFamilyStateResult> {
  return withFamilyWriteTransaction(() => {
    const loaded = loadAndMigrateFamilyStateUnlocked(workspace, migrateWithAnchor);
    if (!loaded.ok) {
      const failure: UpdateFamilyStateResult = { ok: false, reason: loaded.reason };
      onCommitted?.(failure);
      return failure;
    }

    const next = updater(loaded.state);
    if (next !== loaded.state) {
      const workspaceKey = getFamilyWorkspaceKey(workspace);
      if (!safeWriteStorageItem(workspaceKey, JSON.stringify(next))) {
        const failure: UpdateFamilyStateResult = { ok: false, reason: 'write-failed' };
        onCommitted?.(failure);
        return failure;
      }
    }

    const success: UpdateFamilyStateResult = { ok: true, state: next };
    onCommitted?.(success);
    return success;
  }).catch((error: unknown) => {
    const reason: FamilyStorageErrorReason =
      error instanceof FamilyRecoveryError ? 'recovery-failed' : 'write-failed';
    const failure: UpdateFamilyStateResult = { ok: false, reason };
    onCommitted?.(failure);
    return failure;
  });
}

export function resetFamilyWorkspaceUnlocked(
  workspace: FamilyWorkspace,
  options?: { clearGuestLegacy?: boolean }
): ResetFamilyWorkspaceResult {
  const workspaceKey = getFamilyWorkspaceKey(workspace);
  const emptyRecord = JSON.stringify(createInitialFamilyState());
  if (!safeWriteStorageItem(workspaceKey, emptyRecord)) {
    return { ok: false, reason: 'write-failed' };
  }

  if (workspace.kind === 'guest' && options?.clearGuestLegacy) {
    const removedState = safeWriteStorageItem(LEGACY_FAMILY_STATE_KEY, null);
    const removedBackup = safeWriteStorageItem(LEGACY_FAMILY_BACKUP_KEY, null);
    if (!removedState || !removedBackup) {
      return { ok: false, reason: 'cleanup-failed' };
    }
  }

  return { ok: true };
}

export function resetFamilyWorkspaceAtomically(
  workspace: FamilyWorkspace,
  options?: { clearGuestLegacy?: boolean }
): Promise<ResetFamilyWorkspaceResult> {
  return withFamilyWriteTransaction(() => resetFamilyWorkspaceUnlocked(workspace, options)).catch(
    (error: unknown) => ({
      ok: false,
      reason: error instanceof FamilyRecoveryError ? 'recovery-failed' : 'write-failed',
    })
  );
}

export function confirmActivityLogInState(prev: FamilyState, log: ActivitySessionLog): FamilyState {
  const existingIndex = prev.activityLogs.findIndex((item) => item.id === log.id);
  const exists = existingIndex >= 0;
  const nextLogs = exists
    ? prev.activityLogs.map((item) => (item.id === log.id ? log : item))
    : [...prev.activityLogs, log];

  const linkedTask = log.taskId ? prev.tasks.find((task) => task.id === log.taskId) : undefined;
  let earnedStar = !exists && log.supportLevel !== 'not-done' && !linkedTask?.completed ? 1 : 0;
  let nextTasks = prev.tasks;

  if (log.taskId && log.supportLevel !== 'not-done') {
    nextTasks = prev.tasks.map((task) => {
      if (task.id === log.taskId && !task.completed) {
        if (!exists) {
          earnedStar = 1;
        }
        return { ...task, completed: true };
      }
      return task;
    });
  }

  const nextTransactions =
    earnedStar > 0
      ? [
          {
            id: `tx-act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            kind: 'activity' as const,
            delta: earnedStar,
            label: `Ghi nhận tương tác cùng bố mẹ: ${log.activityTitle}`,
            createdAt: new Date().toISOString(),
          },
          ...prev.starTransactions,
        ]
      : prev.starTransactions;

  return {
    ...prev,
    activityLogs: nextLogs,
    pendingSessions: prev.pendingSessions.filter((item) => item.id !== log.id),
    pausedChildSession:
      prev.pausedChildSession?.sessionId === log.id ? null : prev.pausedChildSession,
    tasks: nextTasks,
    stars: prev.stars + earnedStar,
    starTransactions: nextTransactions,
  };
}
