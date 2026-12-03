import type { HomeGuidanceTrackingState, HomeTopicId } from '@/types/parentJourney';

export const ALL_HOME_TOPIC_IDS: readonly HomeTopicId[] = ['behavior', 'communication', 'health'];

export const HOME_COMPANION_POPUP_MAX = 3;
export const HOME_TOPICS_POPUP_MAX = 2;

export type HomeBottomPopupKind = 'companion' | 'topics';

export function markHomeTopicViewed(
  viewedTopicIds: HomeTopicId[],
  topicId: HomeTopicId
): HomeTopicId[] {
  if (viewedTopicIds.includes(topicId)) {
    return viewedTopicIds;
  }
  return [...viewedTopicIds, topicId];
}

export function getMissingHomeTopicIds(viewedTopicIds: HomeTopicId[]): HomeTopicId[] {
  const seen = new Set(viewedTopicIds);
  return ALL_HOME_TOPIC_IDS.filter((id) => !seen.has(id));
}

export function shouldShowCompanionScrollPopup(
  tracking: HomeGuidanceTrackingState,
  context: { hasOpenModal: boolean; shownThisVisit: boolean }
): boolean {
  if (context.hasOpenModal || context.shownThisVisit) {
    return false;
  }
  return tracking.companionPopupShownCount < HOME_COMPANION_POPUP_MAX;
}

export function shouldShowMissingTopicsPopup(
  tracking: HomeGuidanceTrackingState,
  context: { hasOpenModal: boolean }
): boolean {
  if (context.hasOpenModal || tracking.topicsPopupDismissed) {
    return false;
  }
  if (tracking.topicsPopupShownCount >= HOME_TOPICS_POPUP_MAX) {
    return false;
  }
  return getMissingHomeTopicIds(tracking.viewedTopicIds).length > 0;
}

export function selectNextHomeBottomPopup(
  tracking: HomeGuidanceTrackingState,
  context: { hasOpenModal: boolean; shownBottomPopupThisVisit: boolean }
): HomeBottomPopupKind | null {
  if (context.hasOpenModal || context.shownBottomPopupThisVisit) {
    return null;
  }
  const canCompanion = tracking.companionPopupShownCount < HOME_COMPANION_POPUP_MAX;
  const canTopics = shouldShowMissingTopicsPopup(tracking, { hasOpenModal: false });

  if (canCompanion && canTopics) {
    return tracking.companionPopupShownCount <= tracking.topicsPopupShownCount
      ? 'companion'
      : 'topics';
  }
  if (canCompanion) {
    return 'companion';
  }
  if (canTopics) {
    return 'topics';
  }
  return null;
}
