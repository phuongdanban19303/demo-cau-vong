import { describe, expect, it } from 'vitest';
import { ACTIVITIES } from '@/features/activities';
import { LEARNING_MATERIALS } from '@/features/solutions';
import {
  GOAL_DEFINITIONS,
  RECOMMENDATION_RULES,
  getGoalDefinitionById,
  getRecommendationsForAssessment,
  isReferenceOnlyMaterial,
} from './data/recommendations.data';

describe('Assessment recommendation registry', () => {
  it('references only existing goals, materials, and executable activities', () => {
    const goalIds = new Set(GOAL_DEFINITIONS.map((g) => g.id));
    const materialIds = new Set(LEARNING_MATERIALS.map((m) => m.id));
    const activityIds = new Set(ACTIVITIES.map((a) => a.id));

    for (const goal of GOAL_DEFINITIONS) {
      expect(goal.materialIds.length).toBeGreaterThan(0);
      for (const materialId of goal.materialIds) {
        expect(materialIds.has(materialId)).toBe(true);
      }
      for (const activityId of goal.activityIds) {
        expect(activityIds.has(activityId)).toBe(true);
      }
    }

    for (const rule of RECOMMENDATION_RULES) {
      expect(rule.goalIds.length).toBeGreaterThan(0);
      for (const goalId of rule.goalIds) {
        expect(goalIds.has(goalId)).toBe(true);
        expect(getGoalDefinitionById(goalId)).toBeDefined();
      }
      for (const materialId of rule.materialIds) {
        expect(materialIds.has(materialId)).toBe(true);
      }
      for (const refMaterialId of rule.referenceOnlyMaterialIds) {
        expect(materialIds.has(refMaterialId)).toBe(true);
        expect(rule.activityIds).not.toContain(refMaterialId);
      }
      for (const activityId of rule.activityIds) {
        expect(activityIds.has(activityId)).toBe(true);
        expect(materialIds.has(activityId)).toBe(false);
      }
    }
  });

  it('keeps reference-only materials separate from executable activities', () => {
    expect(isReferenceOnlyMaterial('sol-gi-1')).toBe(true);
    expect(isReferenceOnlyMaterial('sol-emo-1')).toBe(true);
    expect(isReferenceOnlyMaterial('sol-comm-2')).toBe(false);

    const giMatches = getRecommendationsForAssessment({
      selectedProblemIds: ['feeding-gi'],
    });
    expect(giMatches.length).toBeGreaterThan(0);
    for (const match of giMatches) {
      for (const activityId of match.activityIds) {
        expect(ACTIVITIES.some((a) => a.id === activityId)).toBe(true);
      }
    }
  });

  it('returns explained goal and material recommendations for selected symptoms', () => {
    const matches = getRecommendationsForAssessment({
      selectedProblemIds: ['communication', 'repetitive'],
      observedSymptoms: ['Chậm nói / nhại lời', 'Căng thẳng khi đổi việc'],
    });

    expect(matches.length).toBeGreaterThanOrEqual(2);
    expect(matches.every((item) => item.rationale.trim().length > 0)).toBe(true);
    expect(matches.some((item) => item.activityIds.includes('comm-what-to-play'))).toBe(true);
    expect(matches.some((item) => item.activityIds.includes('cog-match-socks'))).toBe(true);
  });
});
