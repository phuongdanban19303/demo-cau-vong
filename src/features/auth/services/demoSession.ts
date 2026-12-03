import { DEMO_SESSION_STORAGE_KEY, GUEST_WORKSPACE } from '@/services/familyWorkspace';
import {
  safeReadStorageItem,
  safeWriteStorageItem,
  withFamilyWriteTransaction,
} from '@/services/familyWriteCoordinator';
import type { DemoAccountId, FamilyWorkspace } from '@/types/parentJourney';
import type { DemoSession } from '../types/auth.types';

function isValidDemoAccountId(value: unknown): value is DemoAccountId {
  return value === 'demo-parent-a' || value === 'demo-parent-b';
}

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
    !isValidDemoAccountId(obj.accountId) ||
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
  return { kind: 'demo-account', accountId: session.accountId };
}
