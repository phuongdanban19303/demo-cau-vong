import { beforeEach, describe, expect, it } from 'vitest';
import {
  disablePrompt,
  markPromptShownInSession,
  readPromptShownInSession,
  resetPromptSessionCounter,
  shouldShowPersonalizationPrompt,
  snoozePrompt72h,
} from './promptPolicy';

const CLEAN_BLOCKERS = {
  onColdStart: false,
  timerActive: false,
  isMediaOrQuizActive: false,
  isFormOrLoginOpen: false,
  isChildMode: false,
  isOtherModalOpen: false,
  isSosOpen: false,
};

describe('promptPolicy', () => {
  beforeEach(() => {
    sessionStorage.clear();
    resetPromptSessionCounter();
  });

  it('never fires on cold start or when any blocker is active', () => {
    const basePrompt = { snoozedUntil: null, disabled: false };
    expect(
      shouldShowPersonalizationPrompt({
        trigger: 'complete-material',
        promptState: basePrompt,
        isActivated: false,
        blockers: { ...CLEAN_BLOCKERS, onColdStart: true },
        sessionAlreadyShown: false,
        now: new Date('2026-12-03T10:00:00Z'),
      })
    ).toBe(false);

    const blockerKeys = [
      'timerActive',
      'isMediaOrQuizActive',
      'isFormOrLoginOpen',
      'isChildMode',
      'isOtherModalOpen',
      'isSosOpen',
    ] as const;

    for (const key of blockerKeys) {
      expect(
        shouldShowPersonalizationPrompt({
          trigger: 'browse-two-materials',
          promptState: basePrompt,
          isActivated: false,
          blockers: { ...CLEAN_BLOCKERS, [key]: true },
          sessionAlreadyShown: false,
          now: new Date('2026-12-03T10:00:00Z'),
        })
      ).toBe(false);
    }
  });

  it('allows prompt on valid discovery triggers when unblocked and tracks 1-per-tab session cap across sessionStorage', () => {
    const basePrompt = { snoozedUntil: null, disabled: false };
    expect(readPromptShownInSession()).toBe(false);

    expect(
      shouldShowPersonalizationPrompt({
        trigger: 'exit-sandbox',
        promptState: basePrompt,
        isActivated: false,
        blockers: CLEAN_BLOCKERS,
        sessionAlreadyShown: readPromptShownInSession(),
        now: new Date('2026-12-03T10:00:00Z'),
      })
    ).toBe(true);

    markPromptShownInSession();
    expect(readPromptShownInSession()).toBe(true);

    expect(
      shouldShowPersonalizationPrompt({
        trigger: 'complete-material',
        promptState: basePrompt,
        isActivated: false,
        blockers: CLEAN_BLOCKERS,
        sessionAlreadyShown: readPromptShownInSession(),
        now: new Date('2026-12-03T10:05:00Z'),
      })
    ).toBe(false);
  });

  it('respects 72-hour snooze per workspace, permanent disable, and already-activated state', () => {
    const now = new Date('2026-12-03T10:00:00Z');
    const snoozed = snoozePrompt72h({ snoozedUntil: null, disabled: false }, now);

    // 71 hours later -> still snoozed
    expect(
      shouldShowPersonalizationPrompt({
        trigger: 'complete-material',
        promptState: snoozed,
        isActivated: false,
        blockers: CLEAN_BLOCKERS,
        sessionAlreadyShown: false,
        now: new Date('2026-12-06T09:00:00Z'),
      })
    ).toBe(false);

    // 72 hours + 1 minute later -> eligible again
    expect(
      shouldShowPersonalizationPrompt({
        trigger: 'complete-material',
        promptState: snoozed,
        isActivated: false,
        blockers: CLEAN_BLOCKERS,
        sessionAlreadyShown: false,
        now: new Date('2026-12-06T10:01:00Z'),
      })
    ).toBe(true);

    // Permanent disable
    const disabled = disablePrompt({ snoozedUntil: null, disabled: false });
    expect(
      shouldShowPersonalizationPrompt({
        trigger: 'browse-two-materials',
        promptState: disabled,
        isActivated: false,
        blockers: CLEAN_BLOCKERS,
        sessionAlreadyShown: false,
        now,
      })
    ).toBe(false);

    // Already activated workspace never shows discovery prompt
    expect(
      shouldShowPersonalizationPrompt({
        trigger: 'complete-material',
        promptState: { snoozedUntil: null, disabled: false },
        isActivated: true,
        blockers: CLEAN_BLOCKERS,
        sessionAlreadyShown: false,
        now,
      })
    ).toBe(false);
  });
});
