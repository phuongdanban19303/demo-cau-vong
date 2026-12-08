import {
  calculateChildAgeFromBirthDate,
  getWorkspaceFromSession,
  readDemoSessionUnlocked,
  writeDemoSessionUnlocked,
  type DemoAccountId,
  type DemoSession,
  type GuestDraftResolutionMode,
  type RegisteredAccountRecord,
  type WorkspaceTransferSummary,
} from '@/features/auth';
import { generateTimetable } from '@/features/roadmap';
import {
  DEMO_SESSION_STORAGE_KEY,
  FAMILY_TRANSFER_JOURNAL_KEY,
  GUEST_WORKSPACE,
  getFamilyWorkspaceBackupKey,
  getFamilyWorkspaceKey,
} from '@/services/familyWorkspace';
import {
  FamilyRecoveryError,
  recoverFamilyWriteJournalUnlocked,
  safeReadStorageItem,
  safeWriteStorageItem,
  withFamilyWriteTransaction,
  type FamilyTransferJournal,
} from '@/services/familyWriteCoordinator';
import type { FamilyWorkspace } from '@/types/parentJourney';
import {
  createInitialFamilyState,
  hasMeaningfulFamilyData,
  loadAndMigrateFamilyStateUnlocked,
  type FamilyStorageErrorReason,
} from './familyStateStorage';
import type { FamilyState } from '../types/familyState.types';

export type WorkspaceSummaryResult =
  | { ok: true; hasData: boolean; summary: WorkspaceTransferSummary }
  | { ok: false; reason: FamilyStorageErrorReason };

export type TransferGuestResult =
  | { ok: true; session: DemoSession }
  | { ok: false; reason: 'storage' | 'conflict' | 'invalid-target' | 'recovery-failed' };

export type AccountSwitchResult =
  { ok: true; session: DemoSession | null } | { ok: false; reason: 'storage' | 'recovery-failed' };

export function buildWorkspaceSummary(state: FamilyState): WorkspaceTransferSummary {
  const hasData = hasMeaningfulFamilyData(state);
  const childName =
    state.onboardingState.profileDraft.name.trim() || state.childProfile.name.trim() || undefined;
  const materialIds = new Set([
    ...state.viewedMaterialIds,
    ...state.completedVideoIds,
    ...(state.completedReadingIds ?? []),
    ...state.passedMaterialQuizIds,
    ...state.savedMaterialIds,
    ...Object.keys(state.materialLastOpenedAt),
  ]);
  return {
    hasData,
    childName,
    stage: state.parentJourney.stage,
    concernCount: state.parentJourney.concernIds.length,
    materialCount: materialIds.size,
    taskCount: state.tasks.length,
    stars: state.stars,
    isActivated: Boolean(state.parentJourney.activatedAt) || state.parentJourney.legacyActivated,
  };
}

export function summarizeFamilyWorkspace(workspace: FamilyWorkspace): WorkspaceSummaryResult {
  const loaded = loadAndMigrateFamilyStateUnlocked(workspace);
  if (!loaded.ok) {
    return { ok: false, reason: loaded.reason };
  }
  const summary = buildWorkspaceSummary(loaded.state);
  return {
    ok: true,
    hasData: summary.hasData,
    summary,
  };
}

function rollbackJournalOrFail(journal: FamilyTransferJournal): void {
  safeWriteStorageItem(journal.targetKey, journal.before.target);
  safeWriteStorageItem(journal.sessionKey, journal.before.session);
  safeWriteStorageItem(journal.sourceKey, journal.before.source);
  recoverFamilyWriteJournalUnlocked();
}

export async function transferGuestWorkspace(
  target: FamilyWorkspace,
  mode: GuestDraftResolutionMode,
  now: Date = new Date()
): Promise<TransferGuestResult> {
  if (target.kind !== 'demo-account') {
    return { ok: false, reason: 'invalid-target' };
  }

  try {
    return await withFamilyWriteTransaction<TransferGuestResult>(() => {
      const guestKey = getFamilyWorkspaceKey(GUEST_WORKSPACE);
      const targetKey = getFamilyWorkspaceKey(target);

      const guestRead = safeReadStorageItem(guestKey);
      const targetRead = safeReadStorageItem(targetKey);
      const sessionRead = safeReadStorageItem(DEMO_SESSION_STORAGE_KEY);
      if (!guestRead.ok || !targetRead.ok || !sessionRead.ok) {
        return { ok: false, reason: 'storage' };
      }

      const loadedGuest = loadAndMigrateFamilyStateUnlocked(GUEST_WORKSPACE);
      const loadedTarget = loadAndMigrateFamilyStateUnlocked(target);
      if (!loadedGuest.ok || !loadedTarget.ok) {
        return { ok: false, reason: 'storage' };
      }

      const targetHasData = hasMeaningfulFamilyData(loadedTarget.state);
      if (mode === 'start-empty' && targetHasData) {
        return { ok: false, reason: 'conflict' };
      }

      const nextSession: DemoSession = {
        accountId: target.accountId,
        signedInAt: now.toISOString(),
      };

      if (mode === 'use-account' || mode === 'start-empty') {
        if (!writeDemoSessionUnlocked(nextSession)) {
          return { ok: false, reason: 'storage' };
        }
        return { ok: true, session: nextSession };
      }

      // mode === 'use-guest': backup non-empty target before modifying anything
      if (targetRead.value !== null) {
        const backupKey = getFamilyWorkspaceBackupKey(target);
        if (!safeWriteStorageItem(backupKey, targetRead.value)) {
          return { ok: false, reason: 'storage' };
        }
      }

      const emptyGuest = createInitialFamilyState();
      const afterTargetRaw = JSON.stringify(loadedGuest.state);
      const afterGuestRaw = JSON.stringify(emptyGuest);
      const afterSessionRaw = JSON.stringify(nextSession);

      const journal: FamilyTransferJournal = {
        transactionId: `tx-${now.getTime()}-${Math.random().toString(36).slice(2, 7)}`,
        phase: 'prepared',
        sourceKey: guestKey,
        targetKey,
        sessionKey: DEMO_SESSION_STORAGE_KEY,
        before: {
          source: guestRead.value,
          target: targetRead.value,
          session: sessionRead.value,
        },
        after: {
          source: afterGuestRaw,
          target: afterTargetRaw,
          session: afterSessionRaw,
        },
      };

      if (!safeWriteStorageItem(FAMILY_TRANSFER_JOURNAL_KEY, JSON.stringify(journal))) {
        return { ok: false, reason: 'storage' };
      }

      if (!safeWriteStorageItem(targetKey, afterTargetRaw)) {
        rollbackJournalOrFail(journal);
        return { ok: false, reason: 'storage' };
      }

      if (!safeWriteStorageItem(DEMO_SESSION_STORAGE_KEY, afterSessionRaw)) {
        rollbackJournalOrFail(journal);
        return { ok: false, reason: 'storage' };
      }

      if (!safeWriteStorageItem(guestKey, afterGuestRaw)) {
        rollbackJournalOrFail(journal);
        return { ok: false, reason: 'storage' };
      }

      const committedJournal: FamilyTransferJournal = {
        ...journal,
        phase: 'committed',
      };
      if (!safeWriteStorageItem(FAMILY_TRANSFER_JOURNAL_KEY, JSON.stringify(committedJournal))) {
        rollbackJournalOrFail(journal);
        return { ok: false, reason: 'storage' };
      }

      // Cleanup failure after committed does not fail the committed transfer
      safeWriteStorageItem(FAMILY_TRANSFER_JOURNAL_KEY, null);
      return { ok: true, session: nextSession };
    });
  } catch (error: unknown) {
    return {
      ok: false,
      reason: error instanceof FamilyRecoveryError ? 'recovery-failed' : 'storage',
    };
  }
}

export async function switchDemoAccount(
  accountId: DemoAccountId,
  now: Date = new Date()
): Promise<AccountSwitchResult> {
  const nextSession: DemoSession = {
    accountId,
    signedInAt: now.toISOString(),
  };
  try {
    return await withFamilyWriteTransaction<AccountSwitchResult>(() => {
      if (!writeDemoSessionUnlocked(nextSession)) {
        return { ok: false, reason: 'storage' };
      }
      return { ok: true, session: nextSession };
    });
  } catch (error: unknown) {
    return {
      ok: false,
      reason: error instanceof FamilyRecoveryError ? 'recovery-failed' : 'storage',
    };
  }
}

export async function signOutDemoAccount(): Promise<AccountSwitchResult> {
  try {
    return await withFamilyWriteTransaction<AccountSwitchResult>(() => {
      if (!writeDemoSessionUnlocked(null)) {
        return { ok: false, reason: 'storage' };
      }
      return { ok: true, session: null };
    });
  } catch (error: unknown) {
    return {
      ok: false,
      reason: error instanceof FamilyRecoveryError ? 'recovery-failed' : 'storage',
    };
  }
}

export async function initializeAccountWorkspace(
  account: RegisteredAccountRecord,
  options: { isNewRegistration: boolean; isDemo: boolean },
  now: Date = new Date()
): Promise<{ ok: boolean }> {
  const workspace = getWorkspaceFromSession({
    accountId: account.id,
    signedInAt: now.toISOString(),
  });
  const targetKey = getFamilyWorkspaceKey(workspace);

  try {
    return await withFamilyWriteTransaction(() => {
      const loaded = loadAndMigrateFamilyStateUnlocked(workspace);
      if (!loaded.ok) {
        return { ok: false };
      }

      if (!options.isNewRegistration && hasMeaningfulFamilyData(loaded.state)) {
        const needsParentBackfill = !loaded.state.parentProfile;
        const needsGenderBackfill =
          !loaded.state.childProfile.gender && Boolean(account.child.gender);
        if (needsParentBackfill || needsGenderBackfill) {
          const updated: FamilyState = {
            ...loaded.state,
            parentProfile: loaded.state.parentProfile ?? account.parent,
            childProfile: needsGenderBackfill
              ? { ...loaded.state.childProfile, gender: account.child.gender }
              : loaded.state.childProfile,
            onboardingState: needsGenderBackfill
              ? {
                  ...loaded.state.onboardingState,
                  profileDraft: {
                    ...loaded.state.onboardingState.profileDraft,
                    gender:
                      loaded.state.onboardingState.profileDraft.gender ?? account.child.gender,
                  },
                }
              : loaded.state.onboardingState,
          };
          safeWriteStorageItem(targetKey, JSON.stringify(updated));
        }
        return { ok: true };
      }

      const base = createInitialFamilyState();
      const ageInfo = calculateChildAgeFromBirthDate(account.child.birthDate, now);
      const prefilledChild = {
        ...base.childProfile,
        name: account.child.name,
        fullName: account.child.fullName,
        gender: account.child.gender,
        birthDate: account.child.birthDate,
        birthYear: ageInfo.birthYear,
        birthMonth: ageInfo.birthMonth,
        ageGroup: account.child.ageGroup,
        companionName: account.parent.name,
      };

      const isSeededActiveDemo = options.isDemo && account.id === 'demo-parent-a';
      const seededTasks = isSeededActiveDemo ? generateTimetable(['communication'], '1m') : [];

      const nextState: FamilyState = isSeededActiveDemo
        ? {
            ...base,
            activeMode: 'parent',
            parentTab: 'home',
            parentProfile: account.parent,
            profileSavedAt: now.toISOString(),
            childProfile: prefilledChild,
            stars: 3,
            selectedProblems: [{ id: 'communication', priority: 'moderate' }],
            tasks: seededTasks,
            onboardingState: {
              ...base.onboardingState,
              step: 'completed',
              completed: true,
              profileDraft: prefilledChild,
              draftCapabilities: {
                communicationLevel: 'gestures-cards',
                visualSupport: 'two-cards',
                adultSupport: 'light-cue',
              },
              draftSelectedGoalIds: ['goal-comm-choice-aac'],
              updatedAt: now.toISOString(),
            },
            parentJourney: {
              ...base.parentJourney,
              stage: 'exploring',
              concernIds: ['communication'],
              confirmedSections: ['about', 'concerns', 'capabilities', 'goals'],
              activatedAt: now.toISOString(),
            },
          }
        : {
            ...base,
            activeMode: 'parent',
            parentTab: 'home',
            parentProfile: account.parent,
            profileSavedAt: null,
            childProfile: prefilledChild,
            onboardingState: {
              ...base.onboardingState,
              profileDraft: prefilledChild,
              updatedAt: now.toISOString(),
            },
          };

      return { ok: safeWriteStorageItem(targetKey, JSON.stringify(nextState)) };
    });
  } catch {
    return { ok: false };
  }
}

export async function readConsistentSessionAndWorkspace(): Promise<{
  ok: boolean;
  session: DemoSession | null;
  workspace: FamilyWorkspace;
}> {
  try {
    return await withFamilyWriteTransaction(() => {
      const session = readDemoSessionUnlocked();
      return {
        ok: true,
        session,
        workspace: getWorkspaceFromSession(session),
      };
    });
  } catch {
    return {
      ok: false,
      session: null,
      workspace: GUEST_WORKSPACE,
    };
  }
}
