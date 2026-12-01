import { useCallback, useEffect, useRef, useState } from 'react';
import {
  FAMILY_STATE_STORAGE_KEY,
  createInitialFamilyState,
  loadAndMigrateFamilyState,
  updateFamilyStateAtomically,
} from '../services/familyStateStorage';
import type { FamilyState } from '../types/familyState.types';

export function useFamilyState() {
  const [initialResult] = useState(() => loadAndMigrateFamilyState());
  const [state, setDisplayState] = useState<FamilyState>(() =>
    initialResult.ok ? initialResult.state : createInitialFamilyState()
  );
  const [storageFailed, setStorageFailed] = useState(!initialResult.ok);
  const knownAnchor = useRef(state.roadmapStartDate);

  const refreshFromStorage = useCallback(() => {
    const result = loadAndMigrateFamilyState(knownAnchor.current);
    if (!result.ok) {
      setStorageFailed(true);
      return;
    }
    knownAnchor.current = result.state.roadmapStartDate;
    setDisplayState(result.state);
  }, []);

  useEffect(() => {
    const handleStorageSync = (event: StorageEvent) => {
      if (event.key === FAMILY_STATE_STORAGE_KEY || event.key === null) {
        refreshFromStorage();
      }
    };
    window.addEventListener('storage', handleStorageSync);
    return () => window.removeEventListener('storage', handleStorageSync);
  }, [refreshFromStorage]);

  const setState = useCallback((update: FamilyState | ((previous: FamilyState) => FamilyState)) => {
    void updateFamilyStateAtomically(
      (latest) => (typeof update === 'function' ? update(latest) : update),
      knownAnchor.current,
      (result) => {
        if (!result.ok) {
          setStorageFailed(true);
          return;
        }
        knownAnchor.current = result.state.roadmapStartDate;
        setDisplayState(result.state);
      }
    ).catch(() => setStorageFailed(true));
  }, []);

  return {
    state,
    setState,
    refreshFromStorage,
    storageFailed,
    setStorageFailed,
  };
}
