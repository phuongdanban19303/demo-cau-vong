import {
  readDemoSessionUnlocked,
  writeDemoSessionUnlocked,
  type DemoAccountId,
  type DemoSession,
  type GuestDraftResolutionMode,
  type WorkspaceTransferSummary,
} from '@/features/auth';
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
        workspace: session
          ? { kind: 'demo-account', accountId: session.accountId }
          : GUEST_WORKSPACE,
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
