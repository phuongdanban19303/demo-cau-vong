import { describe, expect, it } from 'vitest';
import { createDefaultOnboardingState } from '@/features/demo-shell';
import type { JourneyReadinessInput } from '@/types/parentJourney';
import {
  changeJourneyStage,
  invalidateJourneySections,
  updateCapabilitiesDraft,
  updateConcernsDraft,
  updateGoalsDraft,
  updateProfileAboutDraft,
} from './journeyDraft';
import { createParentJourneyState } from './journeyReadiness';

function createSeededDraft(): JourneyReadinessInput {
  return {
    journey: {
      ...createParentJourneyState(),
      stage: 'exploring',
      concernIds: ['communication', 'sensory'],
      confirmedSections: ['about', 'concerns', 'capabilities', 'goals'],
    },
    onboarding: {
      ...createDefaultOnboardingState(),
      profileDraft: {
        name: 'Bé Bông',
        birthYear: 2022,
        companionName: 'Mẹ',
        preferredSlots: ['evening'],
        slotTimeWindows: { evening: { start: '19:30', end: '20:15' } },
      },
      draftCapabilities: {
        communicationLevel: 'gestures-cards',
        visualSupport: 'two-cards',
        adultSupport: 'full-together',
      },
      draftSelectedGoalIds: ['goal-comm-choice-aac', 'goal-sen-calm-notice'],
    },
  };
}

describe('journeyDraft', () => {
  it('invalidates specified confirmed sections cleanly', () => {
    const base = createSeededDraft();
    const next = invalidateJourneySections(base.journey, ['concerns', 'goals']);
    expect(next.confirmedSections).toEqual(['about', 'capabilities']);
  });

  it('preserves entered fields when changing stage and invalidates only about', () => {
    const base = createSeededDraft();
    const next = changeJourneyStage(base, 'assessed');
    expect(next.journey.stage).toBe('assessed');
    expect(next.onboarding.profileDraft.name).toBe('Bé Bông');
    expect(next.onboarding.draftSelectedGoalIds).toEqual([
      'goal-comm-choice-aac',
      'goal-sen-calm-notice',
    ]);
    expect(next.journey.confirmedSections).not.toContain('about');
    expect(next.journey.confirmedSections).toContain('concerns');
  });

  it('invalidates concerns and goals when concerns change, keeping old goal draft without replacing it', () => {
    const base = createSeededDraft();
    const next = updateConcernsDraft(base, ['sensory']);
    expect(next.journey.concernIds).toEqual(['sensory']);
    expect(next.onboarding.draftSelectedGoalIds).toEqual([
      'goal-comm-choice-aac',
      'goal-sen-calm-notice',
    ]);
    expect(next.journey.confirmedSections).not.toContain('concerns');
    expect(next.journey.confirmedSections).not.toContain('goals');
    expect(next.journey.confirmedSections).toContain('about');
  });

  it('invalidates capabilities and goals when capabilities change', () => {
    const base = createSeededDraft();
    const next = updateCapabilitiesDraft(base, {
      ...base.onboarding.draftCapabilities,
      visualSupport: 'multi-cards',
    });
    expect(next.journey.confirmedSections).not.toContain('capabilities');
    expect(next.journey.confirmedSections).not.toContain('goals');
    expect(next.journey.confirmedSections).toContain('about');
  });

  it('invalidates about on profile edit and goals on goal edit', () => {
    const base = createSeededDraft();
    const afterProfile = updateProfileAboutDraft(base, {
      ...base.onboarding.profileDraft,
      name: 'Bé Na',
    });
    expect(afterProfile.journey.confirmedSections).not.toContain('about');

    const afterGoals = updateGoalsDraft(base, ['goal-comm-choice-aac']);
    expect(afterGoals.journey.confirmedSections).not.toContain('goals');
  });
});
