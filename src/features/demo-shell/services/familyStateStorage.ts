import type { ActivitySessionLog } from '@/features/activities';
import type { SelectedProblem } from '@/features/assessment';
import { createDefaultNowNextPlan } from '@/features/now-next';
import { DEFAULT_QUICK_NEED_PRIORITY, normalizePriorityIds } from '@/features/quick-need';
import { DEFAULT_REWARD_CONFIGS, normalizeRewardConfigs } from '@/features/rewards';
import { getRoadmapStartDate, sanitizeLegacyTimetableTasks } from '@/features/roadmap';
import { withStorageLock } from '@/services/storageLock';
import type {
  AssessmentSnapshot,
  BehaviorObservation,
  ChildCapabilities,
  ChildProfile,
  GoalSelection,
  OnboardingState,
} from '@/types/care';
import type { FamilyState, ParentTab } from '../types/familyState.types';

export const FAMILY_STATE_STORAGE_KEY = 'app-cau-vong-demo-state-v3';
export const FAMILY_BACKUP_STORAGE_KEY = 'app-cau-vong-pre-mobile-backup-v1';

export type FamilyStorageErrorReason = 'corrupt-json' | 'backup-failed' | 'write-failed';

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

export function createInitialFamilyState(): FamilyState {
  return {
    schemaVersion: 4,
    activeMode: null,
    parentTab: 'today',
    onboardingState: createDefaultOnboardingState(),
    childProfile: createDefaultChildProfile(),
    assessmentHistory: [],
    selectedGoals: [],
    behaviorObservations: [],
    selectedProblems: [],
    viewedMaterialIds: [],
    completedVideoIds: [],
    passedMaterialQuizIds: [],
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
    value === 'schedule' ||
    value === 'progress'
  ) {
    return value;
  }
  return 'today';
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
            birthMonth:
              typeof obj.profileDraft.birthMonth === 'number'
                ? obj.profileDraft.birthMonth
                : undefined,
            birthYear:
              typeof obj.profileDraft.birthYear === 'number'
                ? obj.profileDraft.birthYear
                : undefined,
            companionName:
              typeof obj.profileDraft.companionName === 'string'
                ? obj.profileDraft.companionName
                : fallback.profileDraft.companionName,
            preferredSlots: Array.isArray(obj.profileDraft.preferredSlots)
              ? obj.profileDraft.preferredSlots
              : [],
          }
        : fallback.profileDraft,
    draftAnswers: obj.draftAnswers && typeof obj.draftAnswers === 'object' ? obj.draftAnswers : {},
    draftCapabilities:
      obj.draftCapabilities && typeof obj.draftCapabilities === 'object'
        ? { ...fallback.draftCapabilities, ...obj.draftCapabilities }
        : fallback.draftCapabilities,
    draftObservedSymptoms: Array.isArray(obj.draftObservedSymptoms)
      ? obj.draftObservedSymptoms
      : [],
    draftSelectedGoalIds: Array.isArray(obj.draftSelectedGoalIds) ? obj.draftSelectedGoalIds : [],
    updatedAt: typeof obj.updatedAt === 'string' ? obj.updatedAt : '',
  };
}

function normalizeToFamilyState(
  rawParsed: Record<string, unknown>,
  migrateWithAnchor?: string
): FamilyState {
  const fallback = createInitialFamilyState();
  let source = rawParsed;

  // If v3 had an active showcase session, restore the real family backup first.
  if (
    source.schemaVersion !== 4 &&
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
  const stars =
    typeof source.stars === 'number' && Number.isFinite(source.stars) ? source.stars : 0;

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
          preferredSlots: Array.isArray(
            (source.childProfile as Partial<ChildProfile>).preferredSlots
          )
            ? ((source.childProfile as Partial<ChildProfile>).preferredSlots ?? [])
            : fallback.childProfile.preferredSlots,
        }
      : fallback.childProfile;

  return {
    schemaVersion: 4,
    activeMode:
      source.activeMode === 'child' || source.activeMode === 'parent' ? source.activeMode : null,
    parentTab: normalizeParentTab(source.parentTab),
    onboardingState: normalizeOnboardingState(
      source.onboardingState,
      fallback.onboardingState,
      source.schemaVersion !== 4 && hasReturningSignals
    ),
    childProfile,
    assessmentHistory: Array.isArray(source.assessmentHistory)
      ? (source.assessmentHistory as AssessmentSnapshot[])
      : [],
    selectedGoals: Array.isArray(source.selectedGoals)
      ? (source.selectedGoals as GoalSelection[])
      : [],
    behaviorObservations: Array.isArray(source.behaviorObservations)
      ? (source.behaviorObservations as BehaviorObservation[])
      : [],
    selectedProblems,
    viewedMaterialIds: normalizeStringList(source.viewedMaterialIds),
    completedVideoIds: normalizeStringList(source.completedVideoIds),
    passedMaterialQuizIds: normalizeStringList(source.passedMaterialQuizIds),
    duration,
    selectedPresetId:
      typeof source.selectedPresetId === 'string' ? source.selectedPresetId : undefined,
    roadmapStartDate,
    tasks,
    stars,
    activityLogs,
    pendingSessions,
    pausedChildSession: (source.pausedChildSession as FamilyState['pausedChildSession']) ?? null,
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

export function loadAndMigrateFamilyState(migrateWithAnchor?: string): LoadFamilyStateResult {
  const raw = localStorage.getItem(FAMILY_STATE_STORAGE_KEY);
  if (raw === null) {
    return {
      ok: true,
      state: createInitialFamilyState(),
      migrated: false,
    };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { ok: false, reason: 'corrupt-json' };
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return { ok: false, reason: 'corrupt-json' };
  }

  const parsedRecord = parsed as Record<string, unknown>;
  const isAlreadyV4 = parsedRecord.schemaVersion === 4;

  if (!isAlreadyV4) {
    // Save one-time snapshot before modifying v3 document.
    try {
      const existingBackup = localStorage.getItem(FAMILY_BACKUP_STORAGE_KEY);
      if (existingBackup === null) {
        localStorage.setItem(FAMILY_BACKUP_STORAGE_KEY, raw);
      }
    } catch {
      return { ok: false, reason: 'backup-failed' };
    }
  }

  const normalized = normalizeToFamilyState(parsedRecord, migrateWithAnchor);

  if (!isAlreadyV4 || (!isValidAnchorDate(parsedRecord.roadmapStartDate) && migrateWithAnchor)) {
    try {
      localStorage.setItem(FAMILY_STATE_STORAGE_KEY, JSON.stringify(normalized));
    } catch {
      return { ok: false, reason: 'write-failed' };
    }
  }

  return {
    ok: true,
    state: normalized,
    migrated: !isAlreadyV4,
  };
}

export function updateFamilyStateAtomically(
  updater: (previous: FamilyState) => FamilyState,
  migrateWithAnchor?: string,
  onCommitted?: (result: UpdateFamilyStateResult) => void
): Promise<UpdateFamilyStateResult> {
  return withStorageLock(FAMILY_STATE_STORAGE_KEY, () => {
    const loaded = loadAndMigrateFamilyState(migrateWithAnchor);
    if (!loaded.ok) {
      onCommitted?.(loaded);
      return loaded;
    }

    const next = updater(loaded.state);
    if (next !== loaded.state) {
      try {
        localStorage.setItem(FAMILY_STATE_STORAGE_KEY, JSON.stringify(next));
      } catch {
        const failure: UpdateFamilyStateResult = { ok: false, reason: 'write-failed' };
        onCommitted?.(failure);
        return failure;
      }
    }
    const success: UpdateFamilyStateResult = { ok: true, state: next };
    onCommitted?.(success);
    return success;
  });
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
