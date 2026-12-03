import { describe, expect, it } from 'vitest';
import { LEARNING_MATERIALS } from '../data/solutions.data';
import { evaluateMaterialSuitability } from './materialSuitability';

describe('evaluateMaterialSuitability', () => {
  it('marks materials matching child symptoms, goals, and problem domains as suitable with clear explanation text', () => {
    const aacMaterial = LEARNING_MATERIALS.find((m) => m.id === 'sol-comm-2')!;
    const unrelatedMaterial = LEARNING_MATERIALS.find((m) => m.id === 'sol-sib-1')!;

    const matchAac = evaluateMaterialSuitability(aacMaterial, {
      childName: 'Bé Bí',
      selectedProblemIds: ['communication'],
      observedSymptoms: ['Chậm nói / nhại lời'],
      selectedGoalIds: ['goal-comm-choice-aac'],
      capabilities: {
        communicationLevel: 'gestures-cards',
        visualSupport: 'two-cards',
        adultSupport: 'light-cue',
      },
      autismSupportLevel: 'level-2',
      childAgeGroup: '2-4',
    });

    expect(matchAac.isSuitable).toBe(true);
    expect(matchAac.matchedSymptoms).toContain('Chậm nói / nhại lời');
    expect(matchAac.fitSummaryText).toMatch(/Chậm nói \/ nhại lời/i);

    const matchUnrelated = evaluateMaterialSuitability(unrelatedMaterial, {
      childName: 'Bé Bí',
      selectedProblemIds: ['communication'],
      observedSymptoms: ['Chậm nói / nhại lời'],
      selectedGoalIds: ['goal-comm-choice-aac'],
    });
    expect(matchUnrelated.isSuitable).toBe(false);
    expect(matchAac.score).toBeGreaterThan(matchUnrelated.score);
  });

  it('builds tailored explanation from profile capabilities and domain even when observedSymptoms is empty, and excludes not-relevant items', () => {
    const commMaterial = LEARNING_MATERIALS.find((m) => m.id === 'sol-comm-2')!;

    const fromProfileOnly = evaluateMaterialSuitability(commMaterial, {
      childName: 'Bé Bí',
      selectedProblemIds: ['communication'],
      observedSymptoms: [],
      capabilities: {
        communicationLevel: 'gestures-cards',
        visualSupport: 'two-cards',
        adultSupport: 'light-cue',
      },
      childAgeGroup: '2-4',
    });

    expect(fromProfileOnly.isSuitable).toBe(true);
    expect(fromProfileOnly.fitSummaryText).toMatch(/Giao tiếp & Xã hội/i);
    expect(fromProfileOnly.fitSummaryText).toMatch(/cử chỉ|thẻ hình|2 đến dưới 4 tuổi/i);

    const markedNotRelevant = evaluateMaterialSuitability(commMaterial, {
      selectedProblemIds: ['communication'],
      materialFeedback: { 'sol-comm-2': 'not-relevant' },
    });
    expect(markedNotRelevant.isSuitable).toBe(false);
  });
});
