import { useCallback, useEffect, useRef, useState } from 'react';
import {
  GUEST_WORKSPACE,
  getFamilyWorkspaceKey,
  isFamilyWorkspaceStorageKey,
} from '@/services/familyWorkspace';
import {
  FamilyRecoveryError,
  hasPendingTransferJournal,
  withFamilyWriteTransaction,
} from '@/services/familyWriteCoordinator';
import type { FamilyWorkspace } from '@/types/parentJourney';
import {
  createInitialFamilyState,
  loadAndMigrateFamilyStateUnlocked,
  peekFamilyStateReadOnly,
  updateFamilyStateAtomically,
  type UpdateFamilyStateResult,
} from '../services/familyStateStorage';
import type { FamilyState } from '../types/familyState.types';

export type FamilySaveStatus = 'saved' | 'saving' | 'error';

export interface UseFamilyStateOptions {
  mode?: 'persistent' | 'sandbox';
}

export function useFamilyState(
  workspace: FamilyWorkspace = GUEST_WORKSPACE,
  options?: UseFamilyStateOptions
) {
  const mode = options?.mode ?? 'persistent';
  const workspaceKey = getFamilyWorkspaceKey(workspace);

  const [state, setDisplayState] = useState<FamilyState>(() => {
    if (mode === 'sandbox' || hasPendingTransferJournal()) {
      return createInitialFamilyState();
    }
    const peek = peekFamilyStateReadOnly(workspace);
    return peek.ok ? peek.state : createInitialFamilyState();
  });

  const [storageFailed, setStorageFailed] = useState(() => {
    if (mode === 'sandbox' || hasPendingTransferJournal()) {
      return false;
    }
    return !peekFamilyStateReadOnly(workspace).ok;
  });

  const [recoveryBlocked, setRecoveryBlocked] = useState(false);
  const [saveStatus, setSaveStatus] = useState<FamilySaveStatus>('saved');

  const knownAnchor = useRef(state.roadmapStartDate);
  const mutationSeqRef = useRef(0);
  const scopeRef = useRef({
    workspace,
    workspaceKey,
    mode,
    scopeVersion: 0,
  });

  const hydrateFromCoordinator = useCallback(
    (
      targetWorkspace: FamilyWorkspace,
      expectedScopeVersion: number,
      skipIdenticalState = false
    ) => {
      const seqAtStart = mutationSeqRef.current;
      return withFamilyWriteTransaction(() =>
        loadAndMigrateFamilyStateUnlocked(targetWorkspace, knownAnchor.current)
      )
        .then((result) => {
          if (scopeRef.current.scopeVersion !== expectedScopeVersion) {
            return;
          }
          if (!result.ok) {
            setStorageFailed(true);
            setSaveStatus('error');
            if (result.reason === 'recovery-failed') {
              setRecoveryBlocked(true);
            }
            return;
          }
          setRecoveryBlocked(false);
          setStorageFailed(false);
          setSaveStatus('saved');
          knownAnchor.current = result.state.roadmapStartDate;
          if (mutationSeqRef.current === seqAtStart) {
            setDisplayState((prev) => {
              if (
                skipIdenticalState &&
                !result.migrated &&
                JSON.stringify(prev) === JSON.stringify(result.state)
              ) {
                return prev;
              }
              return result.state;
            });
          }
        })
        .catch((error: unknown) => {
          if (scopeRef.current.scopeVersion !== expectedScopeVersion) {
            return;
          }
          setStorageFailed(true);
          setSaveStatus('error');
          if (error instanceof FamilyRecoveryError) {
            setRecoveryBlocked(true);
          }
        });
    },
    []
  );

  // Detect synchronous workspace/mode switches during render & reset UI immediately
  if (scopeRef.current.workspaceKey !== workspaceKey || scopeRef.current.mode !== mode) {
    const nextScopeVersion = scopeRef.current.scopeVersion + 1;
    scopeRef.current = {
      workspace,
      workspaceKey,
      mode,
      scopeVersion: nextScopeVersion,
    };
    mutationSeqRef.current += 1;

    if (mode === 'sandbox') {
      const initial = createInitialFamilyState();
      knownAnchor.current = initial.roadmapStartDate;
      setDisplayState(initial);
      setStorageFailed(false);
      setRecoveryBlocked(false);
      setSaveStatus('saved');
    } else if (hasPendingTransferJournal()) {
      const initial = createInitialFamilyState();
      knownAnchor.current = initial.roadmapStartDate;
      setDisplayState(initial);
      setStorageFailed(false);
    } else {
      const peek = peekFamilyStateReadOnly(workspace);
      if (peek.ok) {
        knownAnchor.current = peek.state.roadmapStartDate;
        setDisplayState(peek.state);
        setStorageFailed(false);
        setRecoveryBlocked(false);
        setSaveStatus('saved');
      } else {
        setDisplayState(createInitialFamilyState());
        setStorageFailed(true);
        setSaveStatus('error');
      }
    }
  }

  const refreshFromStorage = useCallback(() => {
    if (scopeRef.current.mode === 'sandbox') {
      return;
    }
    void hydrateFromCoordinator(scopeRef.current.workspace, scopeRef.current.scopeVersion);
  }, [hydrateFromCoordinator]);

  useEffect(() => {
    if (mode === 'sandbox') {
      return;
    }
    const activeScopeVersion = scopeRef.current.scopeVersion;
    void hydrateFromCoordinator(workspace, activeScopeVersion, true);

    const handleStorageSync = (event: StorageEvent) => {
      if (isFamilyWorkspaceStorageKey(event.key)) {
        void hydrateFromCoordinator(workspace, activeScopeVersion);
      }
    };
    window.addEventListener('storage', handleStorageSync);
    return () => window.removeEventListener('storage', handleStorageSync);
  }, [workspace, workspaceKey, mode, hydrateFromCoordinator]);

  const setState = useCallback((update: FamilyState | ((previous: FamilyState) => FamilyState)) => {
    const expectedScopeVersion = scopeRef.current.scopeVersion;
    const targetWorkspace = scopeRef.current.workspace;
    const currentMode = scopeRef.current.mode;
    const seq = ++mutationSeqRef.current;

    // Update React state synchronously so controlled inputs never revert mid-IME composition.
    setDisplayState((prev) => (typeof update === 'function' ? update(prev) : update));

    if (currentMode === 'sandbox') {
      setSaveStatus('saved');
      return;
    }

    setSaveStatus('saving');
    void updateFamilyStateAtomically(
      targetWorkspace,
      (latest) => (typeof update === 'function' ? update(latest) : update),
      knownAnchor.current,
      (result) => {
        if (scopeRef.current.scopeVersion !== expectedScopeVersion) {
          return;
        }
        if (!result.ok) {
          setSaveStatus('error');
          setStorageFailed(true);
          if (result.reason === 'recovery-failed') {
            setRecoveryBlocked(true);
          }
          return;
        }
        setRecoveryBlocked(false);
        setStorageFailed(false);
        setSaveStatus('saved');
        knownAnchor.current = result.state.roadmapStartDate;
        if (seq === mutationSeqRef.current) {
          setDisplayState(result.state);
        }
      }
    ).catch(() => {
      if (scopeRef.current.scopeVersion === expectedScopeVersion) {
        setSaveStatus('error');
        setStorageFailed(true);
      }
    });
  }, []);

  const commitState = useCallback(
    (
      updater: (previous: FamilyState) => FamilyState,
      onCommitted?: (result: UpdateFamilyStateResult) => void,
      options?: { keepOpenOnWriteFailure?: boolean }
    ): Promise<UpdateFamilyStateResult> => {
      const expectedScopeVersion = scopeRef.current.scopeVersion;
      const targetWorkspace = scopeRef.current.workspace;
      const currentMode = scopeRef.current.mode;
      const seq = ++mutationSeqRef.current;

      if (currentMode === 'sandbox') {
        let nextState!: FamilyState;
        setDisplayState((prev) => {
          nextState = updater(prev);
          return nextState;
        });
        const okResult: UpdateFamilyStateResult = { ok: true, state: nextState! };
        onCommitted?.(okResult);
        return Promise.resolve(okResult);
      }

      setSaveStatus('saving');
      return updateFamilyStateAtomically(
        targetWorkspace,
        updater,
        knownAnchor.current,
        (result) => {
          if (scopeRef.current.scopeVersion !== expectedScopeVersion) {
            return;
          }
          if (!result.ok) {
            setSaveStatus('error');
            if (result.reason !== 'write-failed' || !options?.keepOpenOnWriteFailure) {
              setStorageFailed(true);
            }
            if (result.reason === 'recovery-failed') {
              setRecoveryBlocked(true);
            }
            onCommitted?.(result);
            return;
          }
          setRecoveryBlocked(false);
          setStorageFailed(false);
          setSaveStatus('saved');
          knownAnchor.current = result.state.roadmapStartDate;
          if (seq === mutationSeqRef.current) {
            setDisplayState(result.state);
          }
          onCommitted?.(result);
        }
      ).catch(() => {
        const failure: UpdateFamilyStateResult = { ok: false, reason: 'write-failed' };
        if (scopeRef.current.scopeVersion === expectedScopeVersion) {
          setSaveStatus('error');
          if (!options?.keepOpenOnWriteFailure) {
            setStorageFailed(true);
          }
        }
        onCommitted?.(failure);
        return failure;
      });
    },
    []
  );

  return {
    state,
    setState,
    commitState,
    refreshFromStorage,
    saveStatus,
    storageFailed,
    recoveryBlocked,
    setStorageFailed,
  };
}
