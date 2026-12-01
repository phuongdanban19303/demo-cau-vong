import { useCallback, useState } from 'react';
import {
  createDefaultFeedingDemoState,
  loadFeedingDemoState,
  saveFeedingDemoState,
} from '../services/feedingStorage';
import type { FeedingDemoState } from '../types/feedingDemo.types';

export function useFeedingDemoState() {
  const [state, setStateInternal] = useState<FeedingDemoState>(() => loadFeedingDemoState());

  const setState = useCallback(
    (updater: FeedingDemoState | ((prev: FeedingDemoState) => FeedingDemoState)) => {
      setStateInternal((prev) => {
        const next = typeof updater === 'function' ? updater(prev) : updater;
        saveFeedingDemoState(next);
        return next;
      });
    },
    []
  );

  const resetFeedingDemo = useCallback(() => {
    const fresh = createDefaultFeedingDemoState();
    saveFeedingDemoState(fresh);
    setStateInternal(fresh);
  }, []);

  return { state, setState, resetFeedingDemo };
}
