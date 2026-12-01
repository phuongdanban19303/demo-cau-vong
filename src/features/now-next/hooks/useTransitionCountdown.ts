import { useEffect, useState } from 'react';
import { hasScheduledTransition } from '../data/nowNext.data';
import type { NowNextPlan } from '../types/nowNext.types';

export function useTransitionCountdown(plan: NowNextPlan): number | null {
  const deadline = hasScheduledTransition(plan) ? plan.expiresAt : undefined;
  const [, setLastTick] = useState(Date.now);
  useEffect(() => {
    if (deadline === undefined || deadline <= Date.now()) return;
    const timer = window.setInterval(() => {
      const now = Date.now();
      setLastTick(now);
      if (now >= deadline) window.clearInterval(timer);
    }, 250);
    return () => window.clearInterval(timer);
  }, [deadline]);
  return deadline === undefined ? null : Math.max(0, deadline - Date.now());
}
