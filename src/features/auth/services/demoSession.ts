import {
  DEMO_SESSION_STORAGE_KEY,
  GUEST_WORKSPACE,
  isDemoAccountId,
  isValidAccountId,
} from '@/services/familyWorkspace';
import {
  safeReadStorageItem,
  safeWriteStorageItem,
  withFamilyWriteTransaction,
} from '@/services/familyWriteCoordinator';
import type { FamilyWorkspace } from '@/types/parentJourney';
import type { DemoSession } from '../types/auth.types';

export function readDemoSessionUnlocked(): DemoSession | null {
  const read = safeReadStorageItem(DEMO_SESSION_STORAGE_KEY);
  if (!read.ok || read.value === null) {
    return null;
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(read.value);
  } catch {
    return null;
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return null;
  }

  const obj = parsed as Partial<DemoSession>;
  if (
    !isValidAccountId(obj.accountId) ||
    typeof obj.signedInAt !== 'string' ||
    obj.signedInAt.trim().length === 0
  ) {
    return null;
  }

  return {
    accountId: obj.accountId,
    signedInAt: obj.signedInAt,
  };
}

export function writeDemoSessionUnlocked(session: DemoSession | null): boolean {
  if (session === null) {
    return safeWriteStorageItem(DEMO_SESSION_STORAGE_KEY, null);
  }
  return safeWriteStorageItem(DEMO_SESSION_STORAGE_KEY, JSON.stringify(session));
}

export function readDemoSession(): DemoSession | null {
  return readDemoSessionUnlocked();
}

export async function saveDemoSession(session: DemoSession | null): Promise<{ ok: boolean }> {
  try {
    return await withFamilyWriteTransaction(() => ({
      ok: writeDemoSessionUnlocked(session),
    }));
  } catch {
    return { ok: false };
  }
}

export function getWorkspaceFromSession(session: DemoSession | null): FamilyWorkspace {
  if (!session) {
    return GUEST_WORKSPACE;
  }
  if (isDemoAccountId(session.accountId)) {
    return { kind: 'demo-account', accountId: session.accountId };
  }
  return { kind: 'user-account', accountId: session.accountId };
}
