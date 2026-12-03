import { describe, expect, it } from 'vitest';
import type { HomeGuidanceTrackingState } from '@/types/parentJourney';
import {
  HOME_COMPANION_POPUP_MAX,
  HOME_TOPICS_POPUP_MAX,
  getMissingHomeTopicIds,
  markHomeTopicViewed,
  shouldShowCompanionScrollPopup,
  shouldShowMissingTopicsPopup,
} from './homePromptPolicy';

describe('homePromptPolicy', () => {
  it('allows Đồng Hành Cùng Con scroll popup at most 3 times and blocks while modal is open', () => {
    const base: HomeGuidanceTrackingState = {
      viewedTopicIds: [],
      companionPopupShownCount: 0,
      topicsPopupShownCount: 0,
      topicsPopupDismissed: false,
    };

    expect(
      shouldShowCompanionScrollPopup(base, { hasOpenModal: true, shownThisVisit: false })
    ).toBe(false);
    expect(
      shouldShowCompanionScrollPopup(base, { hasOpenModal: false, shownThisVisit: true })
    ).toBe(false);
    expect(
      shouldShowCompanionScrollPopup(base, { hasOpenModal: false, shownThisVisit: false })
    ).toBe(true);
    expect(
      shouldShowCompanionScrollPopup(
        { ...base, companionPopupShownCount: HOME_COMPANION_POPUP_MAX },
        { hasOpenModal: false, shownThisVisit: false }
      )
    ).toBe(false);
  });

  it('tracks viewed topics and shows missing topics popup at most 2 times unless dismissed or all 3 viewed', () => {
    let state: HomeGuidanceTrackingState = {
      viewedTopicIds: [],
      companionPopupShownCount: 1,
      topicsPopupShownCount: 0,
      topicsPopupDismissed: false,
    };

    expect(getMissingHomeTopicIds(state.viewedTopicIds)).toEqual([
      'behavior',
      'communication',
      'health',
    ]);
    expect(shouldShowMissingTopicsPopup(state, { hasOpenModal: false })).toBe(true);

    // Dismissed -> never shows again
    expect(
      shouldShowMissingTopicsPopup(
        { ...state, topicsPopupDismissed: true },
        { hasOpenModal: false }
      )
    ).toBe(false);

    // Reached max 2 times -> stops showing
    expect(
      shouldShowMissingTopicsPopup(
        { ...state, topicsPopupShownCount: HOME_TOPICS_POPUP_MAX },
        { hasOpenModal: false }
      )
    ).toBe(false);

    // All 3 topics viewed -> stops showing
    state = { ...state, viewedTopicIds: markHomeTopicViewed(state.viewedTopicIds, 'behavior') };
    state = {
      ...state,
      viewedTopicIds: markHomeTopicViewed(state.viewedTopicIds, 'communication'),
    };
    state = { ...state, viewedTopicIds: markHomeTopicViewed(state.viewedTopicIds, 'health') };
    expect(getMissingHomeTopicIds(state.viewedTopicIds)).toEqual([]);
    expect(shouldShowMissingTopicsPopup(state, { hasOpenModal: false })).toBe(false);
  });
});
