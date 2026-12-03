import { FAMILY_TRANSFER_JOURNAL_KEY, FAMILY_WRITE_LOCK_NAME } from './familyWorkspace';
import { withStorageLock } from './storageLock';

export interface FamilyTransferJournal {
  transactionId: string;
  phase: 'prepared' | 'committed';
  sourceKey: string;
  targetKey: string;
  sessionKey: string;
  before: {
    source: string | null;
    target: string | null;
    session: string | null;
  };
  after: {
    source: string | null;
    target: string | null;
    session: string | null;
  };
}

export class FamilyRecoveryError extends Error {
  constructor(message = 'Không thể khôi phục giao dịch lưu trữ gia đình.') {
    super(message);
    this.name = 'FamilyRecoveryError';
  }
}

export function safeReadStorageItem(
  key: string
): { ok: true; value: string | null } | { ok: false } {
  try {
    return { ok: true, value: localStorage.getItem(key) };
  } catch {
    return { ok: false };
  }
}

export function safeWriteStorageItem(key: string, value: string | null): boolean {
  try {
    if (value === null) {
      localStorage.removeItem(key);
    } else {
      localStorage.setItem(key, value);
    }
    return true;
  } catch {
    return false;
  }
}

function isNullableString(value: unknown): value is string | null {
  return value === null || typeof value === 'string';
}

function isValidJournal(value: unknown): value is FamilyTransferJournal {
  if (!value || typeof value !== 'object') {
    return false;
  }
  const obj = value as Partial<FamilyTransferJournal>;
  if (
    typeof obj.transactionId !== 'string' ||
    (obj.phase !== 'prepared' && obj.phase !== 'committed') ||
    typeof obj.sourceKey !== 'string' ||
    obj.sourceKey.length === 0 ||
    typeof obj.targetKey !== 'string' ||
    obj.targetKey.length === 0 ||
    typeof obj.sessionKey !== 'string' ||
    obj.sessionKey.length === 0
  ) {
    return false;
  }
  if (!obj.before || !obj.after) {
    return false;
  }
  return (
    isNullableString(obj.before.source) &&
    isNullableString(obj.before.target) &&
    isNullableString(obj.before.session) &&
    isNullableString(obj.after.source) &&
    isNullableString(obj.after.target) &&
    isNullableString(obj.after.session)
  );
}

export function hasPendingTransferJournal(): boolean {
  const read = safeReadStorageItem(FAMILY_TRANSFER_JOURNAL_KEY);
  if (!read.ok) {
    return true;
  }
  return read.value !== null;
}

export function recoverFamilyWriteJournalUnlocked(): { ok: boolean; recovered: boolean } {
  const read = safeReadStorageItem(FAMILY_TRANSFER_JOURNAL_KEY);
  if (!read.ok) {
    return { ok: false, recovered: false };
  }
  if (read.value === null) {
    return { ok: true, recovered: false };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(read.value);
  } catch {
    return { ok: false, recovered: false };
  }

  if (!isValidJournal(parsed)) {
    return { ok: false, recovered: false };
  }

  if (parsed.phase === 'prepared') {
    const restoredTarget = safeWriteStorageItem(parsed.targetKey, parsed.before.target);
    const restoredSession = safeWriteStorageItem(parsed.sessionKey, parsed.before.session);
    const restoredSource = safeWriteStorageItem(parsed.sourceKey, parsed.before.source);
    if (!restoredTarget || !restoredSession || !restoredSource) {
      return { ok: false, recovered: false };
    }
    if (!safeWriteStorageItem(FAMILY_TRANSFER_JOURNAL_KEY, null)) {
      return { ok: false, recovered: false };
    }
    return { ok: true, recovered: true };
  }

  const wroteTarget = safeWriteStorageItem(parsed.targetKey, parsed.after.target);
  const wroteSession = safeWriteStorageItem(parsed.sessionKey, parsed.after.session);
  const wroteSource = safeWriteStorageItem(parsed.sourceKey, parsed.after.source);
  if (!wroteTarget || !wroteSession || !wroteSource) {
    return { ok: false, recovered: false };
  }

  // Cleanup failure after committed must NOT fail the committed transaction.
  safeWriteStorageItem(FAMILY_TRANSFER_JOURNAL_KEY, null);
  return { ok: true, recovered: true };
}

export function withFamilyWriteTransaction<T>(action: () => T): Promise<T> {
  try {
    return withStorageLock(FAMILY_WRITE_LOCK_NAME, () => {
      const recovery = recoverFamilyWriteJournalUnlocked();
      if (!recovery.ok) {
        throw new FamilyRecoveryError();
      }
      return action();
    });
  } catch (error) {
    return Promise.reject(error);
  }
}

export async function recoverFamilyWriteJournal(): Promise<{ ok: boolean }> {
  try {
    return await withStorageLock(FAMILY_WRITE_LOCK_NAME, () => {
      const recovery = recoverFamilyWriteJournalUnlocked();
      return { ok: recovery.ok };
    });
  } catch {
    return { ok: false };
  }
}
