import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  DEMO_SESSION_STORAGE_KEY,
  FAMILY_TRANSFER_JOURNAL_KEY,
  FAMILY_WRITE_LOCK_NAME,
  getFamilyWorkspaceKey,
} from './familyWorkspace';
import { recoverFamilyWriteJournal, withFamilyWriteTransaction } from './familyWriteCoordinator';

describe('familyWriteCoordinator', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('acquires the single shared lock once without nesting and runs recovery before action', async () => {
    const lockCalls: string[] = [];
    const originalLocks = navigator.locks;
    Object.defineProperty(navigator, 'locks', {
      configurable: true,
      value: {
        request: <T>(name: string, action: () => T) => {
          lockCalls.push(name);
          if (lockCalls.length > 1) {
            throw new Error('Nested lock detected');
          }
          try {
            return Promise.resolve(action());
          } finally {
            lockCalls.pop();
          }
        },
      },
    });

    try {
      const result = await withFamilyWriteTransaction(() => {
        localStorage.setItem('test-coord-write', 'ok');
        return 'done';
      });
      expect(result).toBe('done');
      expect(localStorage.getItem('test-coord-write')).toBe('ok');
    } finally {
      Object.defineProperty(navigator, 'locks', {
        configurable: true,
        value: originalLocks,
      });
    }
    expect(FAMILY_WRITE_LOCK_NAME).toBe('app-cau-vong-family-write-v5');
  });

  it('rolls back prepared journal to exact before values and removes journal', async () => {
    const guestKey = getFamilyWorkspaceKey({ kind: 'guest' });
    const targetKey = getFamilyWorkspaceKey({ kind: 'demo-account', accountId: 'demo-parent-a' });

    localStorage.setItem(guestKey, 'partial-guest');
    localStorage.setItem(targetKey, 'partial-target');
    localStorage.setItem(DEMO_SESSION_STORAGE_KEY, 'partial-session');
    localStorage.setItem(
      FAMILY_TRANSFER_JOURNAL_KEY,
      JSON.stringify({
        transactionId: 'tx-1',
        phase: 'prepared',
        sourceKey: guestKey,
        targetKey,
        sessionKey: DEMO_SESSION_STORAGE_KEY,
        before: {
          source: 'orig-guest',
          target: null,
          session: null,
        },
        after: {
          source: 'empty-guest',
          target: 'orig-guest',
          session: '{"accountId":"demo-parent-a"}',
        },
      })
    );

    const rec = await recoverFamilyWriteJournal();
    expect(rec.ok).toBe(true);
    expect(localStorage.getItem(guestKey)).toBe('orig-guest');
    expect(localStorage.getItem(targetKey)).toBeNull();
    expect(localStorage.getItem(DEMO_SESSION_STORAGE_KEY)).toBeNull();
    expect(localStorage.getItem(FAMILY_TRANSFER_JOURNAL_KEY)).toBeNull();
  });

  it('redoes committed journal idempotently and does not fail if journal cleanup throws', async () => {
    const guestKey = getFamilyWorkspaceKey({ kind: 'guest' });
    const targetKey = getFamilyWorkspaceKey({ kind: 'demo-account', accountId: 'demo-parent-b' });

    localStorage.setItem(
      FAMILY_TRANSFER_JOURNAL_KEY,
      JSON.stringify({
        transactionId: 'tx-2',
        phase: 'committed',
        sourceKey: guestKey,
        targetKey,
        sessionKey: DEMO_SESSION_STORAGE_KEY,
        before: { source: 'old-g', target: 'old-b', session: null },
        after: {
          source: '{"schemaVersion":5,"stars":0}',
          target: '{"schemaVersion":5,"stars":9}',
          session: '{"accountId":"demo-parent-b"}',
        },
      })
    );

    const originalRemove = Storage.prototype.removeItem;
    vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(function (
      this: Storage,
      key: string
    ) {
      if (key === FAMILY_TRANSFER_JOURNAL_KEY) {
        throw new Error('Cleanup failed');
      }
      return originalRemove.call(this, key);
    });

    const rec = await recoverFamilyWriteJournal();
    expect(rec.ok).toBe(true);
    expect(localStorage.getItem(targetKey)).toBe('{"schemaVersion":5,"stars":9}');
    expect(localStorage.getItem(DEMO_SESSION_STORAGE_KEY)).toBe('{"accountId":"demo-parent-b"}');
    expect(localStorage.getItem(guestKey)).toBe('{"schemaVersion":5,"stars":0}');
  });

  it('surfaces recovery error without overwriting journal when restoring fails', async () => {
    const guestKey = getFamilyWorkspaceKey({ kind: 'guest' });
    const targetKey = getFamilyWorkspaceKey({ kind: 'demo-account', accountId: 'demo-parent-a' });
    localStorage.setItem(
      FAMILY_TRANSFER_JOURNAL_KEY,
      JSON.stringify({
        transactionId: 'tx-3',
        phase: 'prepared',
        sourceKey: guestKey,
        targetKey,
        sessionKey: DEMO_SESSION_STORAGE_KEY,
        before: { source: 'orig', target: null, session: null },
        after: { source: 'empty', target: 'orig', session: 's' },
      })
    );

    const originalSet = Storage.prototype.setItem;
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function (
      this: Storage,
      key: string,
      val: string
    ) {
      if (key === guestKey) {
        throw new DOMException('QuotaExceededError');
      }
      return originalSet.call(this, key, val);
    });

    const rec = await recoverFamilyWriteJournal();
    expect(rec.ok).toBe(false);
    expect(localStorage.getItem(FAMILY_TRANSFER_JOURNAL_KEY)).not.toBeNull();
  });
});
