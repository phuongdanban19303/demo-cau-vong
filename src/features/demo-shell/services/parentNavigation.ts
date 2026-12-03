import type { ParentJourneyState } from '@/types/parentJourney';
import type { ParentNavTab, ParentTab } from '../types/familyState.types';

export type ParentNavigationMode = 'discovery' | 'active';

export function getParentNavigationMode(journey: ParentJourneyState): ParentNavigationMode {
  if (journey.activatedAt || journey.legacyActivated) {
    return 'active';
  }
  return 'discovery';
}

export function normalizeParentTabForMode(
  tab: ParentTab,
  _mode: ParentNavigationMode
): ParentNavTab {
  void _mode;
  if (tab === 'materials') {
    return 'materials';
  }
  if (tab === 'schedule' || tab === 'today' || tab === 'progress') {
    return 'schedule';
  }
  if (tab === 'settings' || tab === 'understand' || tab === 'account') {
    return 'settings';
  }
  return 'home';
}
