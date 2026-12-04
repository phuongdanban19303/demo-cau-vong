import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  DEMO_SESSION_STORAGE_KEY,
  FAMILY_TRANSFER_JOURNAL_KEY,
  GUEST_WORKSPACE,
  getFamilyWorkspaceKey,
} from '@/services/familyWorkspace';
import {
  withFamilyWriteTransaction,
  type FamilyTransferJournal,
} from '@/services/familyWriteCoordinator';
import type { FamilyWorkspace } from '@/types/parentJourney';
import { useFamilyState } from './useFamilyState';
import { createInitialFamilyState } from '../services/familyStateStorage';

const ACCOUNT_A: FamilyWorkspace = { kind: 'demo-account', accountId: 'demo-parent-a' };
const ACCOUNT_B: FamilyWorkspace = { kind: 'demo-account', accountId: 'demo-parent-b' };

describe('useFamilyState', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('lets an explicit form retry a failed write without triggering recovery', async () => {
    const { result } = renderHook(() => useFamilyState(GUEST_WORKSPACE));
    await act(async () => {
      await withFamilyWriteTransaction(() => undefined);
    });
    const write = vi.spyOn(Storage.prototype, 'setItem').mockImplementationOnce(() => {
      throw new Error('Storage is full');
    });
    const change = (previous: ReturnType<typeof createInitialFamilyState>) => ({
      ...previous,
      stars: 5,
    });

    await act(async () => {
      const saved = await result.current.commitState(change, undefined, {
        keepOpenOnWriteFailure: true,
      });
      expect(saved).toEqual({ ok: false, reason: 'write-failed' });
    });

    expect(write).toHaveBeenCalledTimes(1);
    expect(result.current.storageFailed).toBe(false);
    expect(result.current.state.stars).toBe(0);

    await act(async () => {
      const saved = await result.current.commitState(change, undefined, {
        keepOpenOnWriteFailure: true,
      });
      expect(saved.ok).toBe(true);
    });

    expect(result.current.state.stars).toBe(5);
    expect(result.current.saveStatus).toBe('saved');
  });

  it('keeps optimistic IME/controlled updates without reverting while persisting asynchronously', async () => {
    const { result } = renderHook(() => useFamilyState(GUEST_WORKSPACE));

    act(() => {
      result.current.setState((prev) => ({
        ...prev,
        onboardingState: {
          ...prev.onboardingState,
          profileDraft: { ...prev.onboardingState.profileDraft, name: 'Bé Na' },
        },
      }));
    });

    expect(result.current.state.onboardingState.profileDraft.name).toBe('Bé Na');
    await waitFor(() => {
      const saved = JSON.parse(
        localStorage.getItem(getFamilyWorkspaceKey(GUEST_WORKSPACE)) ?? '{}'
      );
      expect(saved.onboardingState?.profileDraft?.name).toBe('Bé Na');
    });
  });

  it('prevents an in-flight guest mutation from writing to the new workspace after switching accounts', async () => {
    let releaseLock!: () => void;
    const originalRequest = navigator.locks.request.bind(navigator.locks);
    let holdNextWrite = false;
    vi.spyOn(navigator.locks, 'request').mockImplementation(((name: string, cb: () => unknown) => {
      if (holdNextWrite) {
        holdNextWrite = false;
        return new Promise((resolve) => {
          releaseLock = () => resolve(cb());
        });
      }
      return originalRequest(name, cb as LockGrantedCallback);
    }) as typeof navigator.locks.request);

    const { result, rerender } = renderHook(({ workspace }) => useFamilyState(workspace), {
      initialProps: { workspace: GUEST_WORKSPACE as FamilyWorkspace },
    });

    holdNextWrite = true;
    act(() => {
      result.current.setState((prev) => ({ ...prev, stars: 99 }));
    });

    // Switch workspace to Account A before lock releases
    rerender({ workspace: ACCOUNT_A });
    expect(result.current.state.stars).toBe(0);

    // Release delayed guest write: must go ONLY to guest key, and UI for Account A must remain 0
    await act(async () => {
      releaseLock();
    });

    expect(result.current.state.stars).toBe(0);
    expect(localStorage.getItem(getFamilyWorkspaceKey(ACCOUNT_A))).toBeNull();
    const guestRaw = localStorage.getItem(getFamilyWorkspaceKey(GUEST_WORKSPACE));
    expect(JSON.parse(guestRaw ?? '{}').stars).toBe(99);
  });

  it('does not render uncommitted prepared journal data on storage events and recovers cleanly', async () => {
    const guestKey = getFamilyWorkspaceKey(GUEST_WORKSPACE);
    const keyB = getFamilyWorkspaceKey(ACCOUNT_B);
    localStorage.setItem(guestKey, JSON.stringify({ ...createInitialFamilyState(), stars: 5 }));

    const { result } = renderHook(() => useFamilyState(GUEST_WORKSPACE));
    expect(result.current.state.stars).toBe(5);

    const preparedJournal: FamilyTransferJournal = {
      transactionId: 'tx-prep',
      phase: 'prepared',
      sourceKey: guestKey,
      targetKey: keyB,
      sessionKey: DEMO_SESSION_STORAGE_KEY,
      before: {
        source: JSON.stringify({ ...createInitialFamilyState(), stars: 5 }),
        target: null,
        session: null,
      },
      after: {
        source: JSON.stringify(createInitialFamilyState()),
        target: JSON.stringify({ ...createInitialFamilyState(), stars: 5 }),
        session: JSON.stringify({
          accountId: 'demo-parent-b',
          signedInAt: '2026-12-03T09:00:00Z',
        }),
      },
    };
    localStorage.setItem(keyB, preparedJournal.after.target!);
    localStorage.setItem(guestKey, preparedJournal.after.source!);
    localStorage.setItem(FAMILY_TRANSFER_JOURNAL_KEY, JSON.stringify(preparedJournal));

    await act(async () => {
      window.dispatchEvent(new StorageEvent('storage', { key: guestKey }));
    });

    // Coordinator rolls back prepared transaction before reader exposes state
    await waitFor(() => {
      expect(result.current.state.stars).toBe(5);
      expect(localStorage.getItem(keyB)).toBeNull();
    });
  });

  it('blocks private content with recoveryBlocked when transfer journal is corrupt', async () => {
    localStorage.setItem(FAMILY_TRANSFER_JOURNAL_KEY, '{corrupt-journal');
    const { result } = renderHook(() => useFamilyState(GUEST_WORKSPACE));

    await waitFor(() => {
      expect(result.current.recoveryBlocked).toBe(true);
    });
  });

  it('keeps sandbox mode strictly in memory without touching localStorage', async () => {
    const getSpy = vi.spyOn(Storage.prototype, 'getItem');
    const setSpy = vi.spyOn(Storage.prototype, 'setItem');

    const { result, rerender } = renderHook(
      ({ mode }) => useFamilyState(GUEST_WORKSPACE, { mode }),
      { initialProps: { mode: 'sandbox' as 'persistent' | 'sandbox' } }
    );

    act(() => {
      result.current.setState((prev) => ({
        ...prev,
        stars: 12,
        needRequests: [
          { id: 'n1', cardId: 'rest', createdAt: '2026-12-03T09:00:00Z', context: 'Mẫu' },
        ],
      }));
    });

    expect(result.current.state.stars).toBe(12);
    expect(result.current.state.needRequests).toHaveLength(1);
    expect(setSpy).not.toHaveBeenCalled();

    // Switching back to persistent drops sandbox memory and loads empty persistent state
    await act(async () => {
      rerender({ mode: 'persistent' });
    });
    expect(result.current.state.stars).toBe(0);
    expect(result.current.state.needRequests).toEqual([]);
    expect(getSpy).toHaveBeenCalled();
  });
});
