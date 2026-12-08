import { describe, expect, it } from 'vitest';
import { LEARNING_MATERIALS } from '../data/solutions.data';
import { UNIFIED_LESSONS } from '../data/unifiedLessons.data';
import {
  evaluateMaterialSuitability,
  evaluateUnifiedLessonSuitability,
} from './materialSuitability';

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

  it('evaluates unified lessons across merged source IDs, domain, age, and legacy feedback', () => {
    const wantsLesson = UNIFIED_LESSONS.find((l) => l.id === 'lesson-express-wants')!;
    const sibLesson = UNIFIED_LESSONS.find((l) => l.id === 'lesson-keep-immediate-safety')!;

    const matchWants = evaluateUnifiedLessonSuitability(wantsLesson, {
      childName: 'Bé Bí',
      selectedProblemIds: ['communication'],
      observedSymptoms: ['Chậm nói / nhại lời'],
      selectedGoalIds: ['goal-comm-choice-aac'],
      studyAge: '2-4',
    });

    expect(matchWants.isSuitable).toBe(true);
    expect(matchWants.matchedSymptoms).toContain('Chậm nói / nhại lời');
    expect(matchWants.fitSummaryText).toMatch(/Chậm nói \/ nhại lời/i);

    const matchSib = evaluateUnifiedLessonSuitability(sibLesson, {
      selectedProblemIds: ['communication'],
      observedSymptoms: ['Chậm nói / nhại lời'],
      studyAge: '2-4',
    });
    expect(matchSib.isSuitable).toBe(false);

    const suppressedByLegacyFeedback = evaluateUnifiedLessonSuitability(wantsLesson, {
      selectedProblemIds: ['communication'],
      materialFeedback: { 'sol-comm-2': 'not-relevant' },
    });
    expect(suppressedByLegacyFeedback.isSuitable).toBe(false);

    // Tight symptom & age matching: Bé Bông (2-4, 5 specific symptoms) only matches those exact lessons, NOT all 21
    const sleepLesson = UNIFIED_LESSONS.find((l) => l.id === 'lesson-build-sleep-routine')!;
    const turnsLesson = UNIFIED_LESSONS.find((l) => l.id === 'lesson-conversation-turns')!;
    const beBongInput = {
      selectedProblemIds: ['communication', 'repetitive', 'sensory'] as const,
      observedSymptoms: [
        'Ít phản hồi tên gọi',
        'Né giao tiếp mắt',
        'Vẫy tay / nhón chân',
        'Xếp hàng / xoay bánh',
        'Bịt tai vì tiếng ồn',
      ],
      studyAge: '2-4' as const,
      capabilities: {
        communicationLevel: 'gestures-cards' as const,
        communicationLevels: ['pre-verbal' as const, 'gestures-cards' as const],
        visualSupport: 'two-cards' as const,
        adultSupport: 'light-cue' as const,
      },
    };
    expect(
      evaluateUnifiedLessonSuitability(sleepLesson, {
        ...beBongInput,
        selectedProblemIds: [...beBongInput.selectedProblemIds],
      }).isSuitable
    ).toBe(false);
    expect(
      evaluateUnifiedLessonSuitability(wantsLesson, {
        ...beBongInput,
        selectedProblemIds: [...beBongInput.selectedProblemIds],
      }).isSuitable
    ).toBe(false);
    expect(
      evaluateUnifiedLessonSuitability(turnsLesson, {
        ...beBongInput,
        selectedProblemIds: [...beBongInput.selectedProblemIds],
      }).isSuitable
    ).toBe(false);
    const matchingCount = UNIFIED_LESSONS.filter(
      (l) =>
        evaluateUnifiedLessonSuitability(l, {
          ...beBongInput,
          selectedProblemIds: [...beBongInput.selectedProblemIds],
        }).isSuitable
    ).length;
    expect(matchingCount).toBeGreaterThanOrEqual(12);
    expect(matchingCount).toBeLessThanOrEqual(18);
  });
});
