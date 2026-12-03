import type { ParentJourneyState } from '@/types/parentJourney';
import type { ParentTab } from '../types/familyState.types';

export type ParentNavigationMode = 'discovery' | 'active';

export function getParentNavigationMode(journey: ParentJourneyState): ParentNavigationMode {
  if (journey.activatedAt || journey.legacyActivated) {
    return 'active';
  }
  return 'discovery';
}

export function normalizeParentTabForMode(tab: ParentTab, mode: ParentNavigationMode): ParentTab {
  if (mode === 'discovery') {
    if (tab === 'home' || tab === 'materials' || tab === 'understand' || tab === 'account') {
      return tab;
    }
    return 'home';
  }

  if (tab === 'today' || tab === 'materials' || tab === 'schedule' || tab === 'progress') {
    return tab;
  }
  return 'today';
}
