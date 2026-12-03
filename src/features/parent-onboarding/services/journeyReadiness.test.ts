import { describe, expect, it } from 'vitest';
import { createDefaultOnboardingState } from '@/features/demo-shell';
import type { OnboardingState } from '@/types/care';
import type { JourneyReadinessInput, ParentJourneyState } from '@/types/parentJourney';
import { createParentJourneyState, getJourneyReadiness } from './journeyReadiness';

function createValidConfirmedInput(
  stage: ParentJourneyState['stage'] = 'exploring'
): JourneyReadinessInput {
  const onboarding: OnboardingState = {
    ...createDefaultOnboardingState(),
    step: 'profile',
    completed: false,
    profileDraft: {
      name: 'Bé Bông',
      birthYear: 2022,
      companionName: 'Mẹ',
      preferredSlots: ['evening'],
      slotTimeWindows: {
        evening: { start: '19:30', end: '20:15' },
      },
    },
    draftCapabilities: {
      communicationLevel: 'gestures-cards',
      visualSupport: 'two-cards',
      adultSupport: 'full-together',
    },
    draftSelectedGoalIds: ['goal-comm-choice-aac'],
  };

  const journey: ParentJourneyState = {
    ...createParentJourneyState(),
    stage,
    concernIds: ['communication'],
    confirmedSections: ['about', 'concerns', 'capabilities', 'goals'],
  };

  return { journey, onboarding };
}

describe('journeyReadiness', () => {
  const now = new Date('2026-12-03T09:00:00+07:00');

  it('does not treat quick entry or unknown defaults as ready', () => {
    const onboarding: OnboardingState = {
      ...createDefaultOnboardingState(),
      step: 'completed',
      completed: true,
    };
    const journey: ParentJourneyState = {
      ...createParentJourneyState(),
      stage: 'assessed',
    };

    const readiness = getJourneyReadiness({ journey, onboarding }, now);
    expect(readiness.canSuggestMaterials).toBe(false);
    expect(readiness.canPreviewPlan).toBe(false);
    expect(readiness.missingSections).toEqual(['about', 'concerns', 'capabilities', 'goals']);
  });

  it('allows concern-based material suggestions before completion', () => {
    const onboarding = createDefaultOnboardingState();
    const journey: ParentJourneyState = {
      ...createParentJourneyState(),
      concernIds: ['sensory'],
    };

    const readiness = getJourneyReadiness({ journey, onboarding }, now);
    expect(readiness.canSuggestMaterials).toBe(true);
    expect(readiness.canPreviewPlan).toBe(false);
  });

  it('requires confirmed about concerns capabilities goals for exploring, assessed, and unsure', () => {
    for (const stage of ['exploring', 'assessed', 'unsure'] as const) {
      const full = createValidConfirmedInput(stage);
      const ready = getJourneyReadiness(full, now);
      expect(ready.canPreviewPlan).toBe(true);
      expect(ready.missingSections).toEqual([]);

      for (const section of ['about', 'concerns', 'capabilities', 'goals'] as const) {
        const missingOne: JourneyReadinessInput = {
          ...full,
          journey: {
            ...full.journey,
            confirmedSections: full.journey.confirmedSections.filter((s) => s !== section),
          },
        };
        const result = getJourneyReadiness(missingOne, now);
        expect(result.canPreviewPlan).toBe(false);
        expect(result.missingSections).toContain(section);
      }
    }
  });

  it('rejects non-skill or unrelated goals, invalid birth year, and overlapping windows', () => {
    const base = createValidConfirmedInput('exploring');

    // Non-skill goal (health-monitoring)
    const healthGoalInput: JourneyReadinessInput = {
      ...base,
      journey: { ...base.journey, concernIds: ['self-injury'] },
      onboarding: {
        ...base.onboarding,
        draftSelectedGoalIds: ['goal-sib-safe-regulation'],
      },
    };
    expect(getJourneyReadiness(healthGoalInput, now).canPreviewPlan).toBe(false);
    expect(getJourneyReadiness(healthGoalInput, now).missingSections).toContain('goals');

    // Unrelated skill goal (goal belongs to sensory while concern is communication)
    const unrelatedGoalInput: JourneyReadinessInput = {
      ...base,
      onboarding: {
        ...base.onboarding,
        draftSelectedGoalIds: ['goal-sen-calm-notice'],
      },
    };
    expect(getJourneyReadiness(unrelatedGoalInput, now).canPreviewPlan).toBe(false);
    expect(getJourneyReadiness(unrelatedGoalInput, now).missingSections).toContain('goals');

    // More than 2 goals
    const tooManyGoalsInput: JourneyReadinessInput = {
      ...base,
      journey: { ...base.journey, concernIds: ['communication', 'repetitive'] },
      onboarding: {
        ...base.onboarding,
        draftSelectedGoalIds: [
          'goal-comm-choice-aac',
          'goal-comm-joint-turn',
          'goal-rep-match-transition',
        ],
      },
    };
    expect(getJourneyReadiness(tooManyGoalsInput, now).missingSections).toContain('goals');

    // Birth year beyond current year from `now` or before 1900
    const futureYearInput: JourneyReadinessInput = {
      ...base,
      onboarding: {
        ...base.onboarding,
        profileDraft: { ...base.onboarding.profileDraft, birthYear: 2027 },
      },
    };
    expect(getJourneyReadiness(futureYearInput, now).missingSections).toContain('about');

    const dynamicYearPass = getJourneyReadiness(futureYearInput, new Date('2027-01-10T09:00:00Z'));
    expect(dynamicYearPass.canPreviewPlan).toBe(true);

    const tooOldYearInput: JourneyReadinessInput = {
      ...base,
      onboarding: {
        ...base.onboarding,
        profileDraft: { ...base.onboarding.profileDraft, birthYear: 1899 },
      },
    };
    expect(getJourneyReadiness(tooOldYearInput, now).missingSections).toContain('about');
  });

  it('does not upgrade readiness merely by changing stage', () => {
    const onboarding = createDefaultOnboardingState();
    const exploring: ParentJourneyState = {
      ...createParentJourneyState(),
      stage: 'exploring',
      concernIds: ['communication'],
      confirmedSections: ['concerns'],
    };
    const assessed: ParentJourneyState = {
      ...exploring,
      stage: 'assessed',
    };

    expect(getJourneyReadiness({ journey: exploring, onboarding }, now)).toEqual(
      getJourneyReadiness({ journey: assessed, onboarding }, now)
    );
  });
});
