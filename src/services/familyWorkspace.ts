import type { AccountId, DemoAccountId, FamilyWorkspace } from '@/types/parentJourney';

export const GUEST_WORKSPACE: FamilyWorkspace = { kind: 'guest' };

export const DEMO_PARENT_ACCOUNTS: readonly DemoAccountId[] = ['demo-parent-a', 'demo-parent-b'];

export const FAMILY_WORKSPACE_PREFIX = 'app-cau-vong-family-v5:';
export const FAMILY_BACKUP_PREFIX = 'app-cau-vong-family-backup-v5:';

export const LEGACY_FAMILY_STATE_KEY = 'app-cau-vong-demo-state-v3';
export const LEGACY_FAMILY_BACKUP_KEY = 'app-cau-vong-pre-mobile-backup-v1';

export const DEMO_SESSION_STORAGE_KEY = 'app-cau-vong-demo-session-v1';
export const ACCOUNT_REGISTRY_STORAGE_KEY = 'app-cau-vong-accounts-v1';
export const FAMILY_WRITE_LOCK_NAME = 'app-cau-vong-family-write-v5';
export const FAMILY_TRANSFER_JOURNAL_KEY = 'app-cau-vong-transfer-journal-v1';

export function isDemoAccountId(value: unknown): value is DemoAccountId {
  return value === 'demo-parent-a' || value === 'demo-parent-b';
}

export function isValidAccountId(value: unknown): value is AccountId {
  return (
    isDemoAccountId(value) ||
    (typeof value === 'string' && value.startsWith('user-') && value.length > 5)
  );
}

export function getFamilyWorkspaceKey(workspace: FamilyWorkspace): string {
  if (workspace.kind === 'guest') {
    return `${FAMILY_WORKSPACE_PREFIX}guest`;
  }
  return `${FAMILY_WORKSPACE_PREFIX}${workspace.accountId}`;
}

export function getFamilyWorkspaceBackupKey(workspace: FamilyWorkspace): string {
  if (workspace.kind === 'guest') {
    return `${FAMILY_BACKUP_PREFIX}guest`;
  }
  return `${FAMILY_BACKUP_PREFIX}${workspace.accountId}`;
}

export function isSameFamilyWorkspace(a: FamilyWorkspace, b: FamilyWorkspace): boolean {
  if (a.kind !== b.kind) {
    return false;
  }
  if (a.kind === 'guest' && b.kind === 'guest') {
    return true;
  }
  if (a.kind !== 'guest' && b.kind !== 'guest') {
    return a.accountId === b.accountId;
  }
  return false;
}

export function isFamilyWorkspaceStorageKey(key: string | null): boolean {
  if (key === null) {
    return true;
  }
  return (
    key.startsWith(FAMILY_WORKSPACE_PREFIX) ||
    key === DEMO_SESSION_STORAGE_KEY ||
    key === ACCOUNT_REGISTRY_STORAGE_KEY ||
    key === FAMILY_TRANSFER_JOURNAL_KEY ||
    key === LEGACY_FAMILY_STATE_KEY
  );
}
