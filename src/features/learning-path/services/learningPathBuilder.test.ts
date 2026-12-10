import { describe, expect, it } from 'vitest';
import { UNIFIED_LESSONS } from '@/features/solutions';
import { buildLearningPathTree } from './learningPathBuilder';

describe('buildLearningPathTree', () => {
  it('groups all 24 unified lessons into clusters with tree branch rows and a current node', () => {
    const tree = buildLearningPathTree({
      lessons: UNIFIED_LESSONS,
      matchInput: {
        selectedProblemIds: [],
      },
      completedVideoIds: [],
      completedReadingIds: [],
      passedMaterialQuizIds: [],
    });

    expect(tree.totalLessons).toBe(UNIFIED_LESSONS.length);
    expect(tree.completedLessons).toBe(0);
    expect(tree.clusters.length).toBeGreaterThanOrEqual(6);
    expect(tree.currentNode).not.toBeNull();
    expect(tree.currentNode?.status).toBe('current');
    expect(tree.isPersonalized).toBe(false);

    // Every cluster has non-empty branch rows and short labels <= 5 words
    for (const cluster of tree.clusters) {
      expect(cluster.rows.length).toBeGreaterThan(0);
      expect(cluster.shortTitle.split(/\s+/).length).toBeLessThanOrEqual(4);
      for (const node of cluster.nodes) {
        expect(node.shortLabel.split(/\s+/).length).toBeLessThanOrEqual(5);
      }
    }
  });

  it('prioritizes clusters matching the child profile at the top of the tree', () => {
    const tree = buildLearningPathTree({
      lessons: UNIFIED_LESSONS,
      matchInput: {
        selectedProblemIds: ['feeding-gi'],
        observedSymptoms: ['Kén ăn nặng'],
        childAgeGroup: '2-4',
      },
      completedVideoIds: [],
      completedReadingIds: [],
      passedMaterialQuizIds: [],
    });

    expect(tree.isPersonalized).toBe(true);
    expect(tree.clusters[0]?.id).toBe('feeding-gi');
    expect(tree.clusters[0]?.isRecommendedForChild).toBe(true);
    expect(tree.currentClusterId).toBe('feeding-gi');
  });

  it('advances current node and marks cluster milestone completed when all lessons in cluster finish', () => {
    const firstTree = buildLearningPathTree({
      lessons: UNIFIED_LESSONS,
      matchInput: {
        selectedProblemIds: ['sensory'],
        childAgeGroup: '2-4',
      },
      completedVideoIds: [],
      completedReadingIds: [],
      passedMaterialQuizIds: [],
    });

    const topCluster = firstTree.clusters[0]!;
    const completedIds = topCluster.nodes.map((n) => n.lesson.id);

    const updatedTree = buildLearningPathTree({
      lessons: UNIFIED_LESSONS,
      matchInput: {
        selectedProblemIds: ['sensory'],
        childAgeGroup: '2-4',
      },
      completedVideoIds: completedIds,
      completedReadingIds: [],
      passedMaterialQuizIds: [],
    });

    expect(updatedTree.clusters[0]?.milestoneCompleted).toBe(true);
    expect(updatedTree.clusters[0]?.completedCount).toBe(topCluster.totalCount);
    expect(updatedTree.completedClusters).toBe(1);
    expect(updatedTree.currentClusterId).toBe(updatedTree.clusters[1]?.id);
  });

  it('creates paired parallel branches for clusters with 3 or more lessons', () => {
    const tree = buildLearningPathTree({
      lessons: UNIFIED_LESSONS,
      matchInput: {
        selectedProblemIds: ['communication'],
        childAgeGroup: '2-4',
      },
      completedVideoIds: [],
      completedReadingIds: [],
      passedMaterialQuizIds: [],
    });

    const clusterWithThreeOrMore = tree.clusters.find((c) => c.totalCount >= 3);
    expect(clusterWithThreeOrMore).toBeDefined();
    expect(clusterWithThreeOrMore?.rows.some((row) => row.kind === 'pair')).toBe(true);
  });

  it('filters lessons and adjusts stage order cleanly when childAgeGroup changes', () => {
    const toddlerTree = buildLearningPathTree({
      lessons: UNIFIED_LESSONS,
      matchInput: {
        selectedProblemIds: [],
        childAgeGroup: '2-4',
      },
      completedVideoIds: [],
      completedReadingIds: [],
      passedMaterialQuizIds: [],
    });

    const olderTree = buildLearningPathTree({
      lessons: UNIFIED_LESSONS,
      matchInput: {
        selectedProblemIds: [],
        childAgeGroup: '6-8',
      },
      completedVideoIds: [],
      completedReadingIds: [],
      passedMaterialQuizIds: [],
    });

    const toddlerIds = toddlerTree.clusters.flatMap((c) => c.nodes.map((n) => n.lesson.id));
    const olderIds = olderTree.clusters.flatMap((c) => c.nodes.map((n) => n.lesson.id));

    expect(toddlerIds).toContain('lesson-imitate-sounds-play');
    expect(toddlerIds).not.toContain('lesson-retell-recent-event');

    expect(olderIds).toContain('lesson-retell-recent-event');
    expect(olderIds).not.toContain('lesson-imitate-sounds-play');
    expect(toddlerTree.clusters[0]?.id).not.toBe(olderTree.clusters[0]?.id);
  });
});
