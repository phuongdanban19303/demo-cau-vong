import type { ParentJourneyPromptState } from '@/types/parentJourney';

export const PROMPT_SESSION_STORAGE_KEY = 'app-cau-vong-prompt-session-v1';
export const PROMPT_SNOOZE_HOURS = 72;

export type PersonalizationPromptTrigger =
  'complete-material' | 'browse-two-materials' | 'exit-sandbox';

export interface PromptBlockers {
  onColdStart: boolean;
  timerActive: boolean;
  isMediaOrQuizActive: boolean;
  isFormOrLoginOpen: boolean;
  isChildMode: boolean;
  isOtherModalOpen: boolean;
  isSosOpen: boolean;
}

export interface EvaluatePromptParams {
  trigger: PersonalizationPromptTrigger;
  promptState: ParentJourneyPromptState;
  isActivated: boolean;
  blockers: PromptBlockers;
  sessionAlreadyShown: boolean;
  now?: Date;
}

export function readPromptShownInSession(): boolean {
  try {
    return window.sessionStorage.getItem(PROMPT_SESSION_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

export function markPromptShownInSession(): void {
  try {
    window.sessionStorage.setItem(PROMPT_SESSION_STORAGE_KEY, '1');
  } catch {
    // Ignore storage errors in restricted contexts
  }
}

export function resetPromptSessionCounter(): void {
  try {
    window.sessionStorage.removeItem(PROMPT_SESSION_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function isPromptSnoozed(
  promptState: ParentJourneyPromptState,
  now: Date = new Date()
): boolean {
  if (!promptState.snoozedUntil) {
    return false;
  }
  const parsed = Date.parse(promptState.snoozedUntil);
  if (!Number.isFinite(parsed)) {
    return false;
  }
  return parsed > now.getTime();
}

export function shouldShowPersonalizationPrompt({
  trigger: _trigger,
  promptState,
  isActivated,
  blockers,
  sessionAlreadyShown,
  now = new Date(),
}: EvaluatePromptParams): boolean {
  void _trigger;
  if (isActivated || promptState.disabled || sessionAlreadyShown) {
    return false;
  }
  if (isPromptSnoozed(promptState, now)) {
    return false;
  }
  const hasBlocker =
    blockers.onColdStart ||
    blockers.timerActive ||
    blockers.isMediaOrQuizActive ||
    blockers.isFormOrLoginOpen ||
    blockers.isChildMode ||
    blockers.isOtherModalOpen ||
    blockers.isSosOpen;

  return !hasBlocker;
}

export function snoozePrompt72h(
  promptState: ParentJourneyPromptState,
  now: Date = new Date()
): ParentJourneyPromptState {
  const nextTime = now.getTime() + PROMPT_SNOOZE_HOURS * 60 * 60 * 1000;
  return {
    ...promptState,
    snoozedUntil: new Date(nextTime).toISOString(),
  };
}

export function disablePrompt(promptState: ParentJourneyPromptState): ParentJourneyPromptState {
  return {
    ...promptState,
    disabled: true,
  };
}
