import { describe, expect, it } from 'vitest';
import type { DailyCheckIn } from '@/features/family-records';
import { UNIFIED_LESSONS } from '@/features/solutions';
import { buildLearningPathTree } from './learningPathBuilder';

describe('buildLearningPathTree', () => {
  it('groups unified lessons into compact focus clusters (<= 3 clusters, <= 9 lessons) and a current node', () => {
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
    expect(tree.focusClusters.length).toBeLessThanOrEqual(3);
    expect(tree.focusTotalLessons).toBeGreaterThanOrEqual(3);
    expect(tree.focusTotalLessons).toBeLessThanOrEqual(9);
    expect(tree.currentNode).not.toBeNull();
    expect(tree.currentNode?.status).toBe('current');
    expect(tree.isPersonalized).toBe(false);

    // At most 2 upcoming/current lessons on focus path carry weekly focus highlight
    const weeklyFocusNodes = tree.focusClusters
      .flatMap((c) => c.nodes)
      .filter((n) => n.isWeeklyFocus);
    expect(weeklyFocusNodes.length).toBe(2);

    // Every cluster has non-empty branch rows and short labels <= 5 words
    for (const cluster of tree.clusters) {
      expect(cluster.rows.length).toBeGreaterThan(0);
      expect(cluster.shortTitle.split(/\s+/).length).toBeLessThanOrEqual(4);
      for (const node of cluster.nodes) {
        expect(node.shortLabel.split(/\s+/).length).toBeLessThanOrEqual(5);
      }
    }
  });

  it('prioritizes clusters matching the child profile at the top of the focus path', () => {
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
    expect(tree.focusClusters[0]?.id).toBe('feeding-gi');
    expect(tree.focusClusters[0]?.isRecommendedForChild).toBe(true);
    expect(tree.currentClusterId).toBe('feeding-gi');
  });

  it('caps focus path to max 3 clusters even when many problem domains are selected', () => {
    const tree = buildLearningPathTree({
      lessons: UNIFIED_LESSONS,
      matchInput: {
        selectedProblemIds: [
          'communication',
          'sensory',
          'feeding-gi',
          'emotion-sleep',
          'repetitive',
          'loud-force',
        ],
        childAgeGroup: '4-6',
      },
      completedVideoIds: [],
      completedReadingIds: [],
      passedMaterialQuizIds: [],
    });

    expect(tree.focusClusters.length).toBe(3);
    for (const cluster of tree.focusClusters) {
      expect(cluster.nodes.length).toBeLessThanOrEqual(3);
    }
    expect(tree.focusTotalLessons).toBeLessThanOrEqual(9);
  });

  it('advances current node and marks cluster milestone completed when all lessons in focus cluster finish', () => {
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

    const topCluster = firstTree.focusClusters[0]!;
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

    expect(updatedTree.focusClusters[0]?.milestoneCompleted).toBe(true);
    expect(updatedTree.focusClusters[0]?.completedCount).toBe(topCluster.totalCount);
    expect(updatedTree.completedClusters).toBe(1);
    expect(updatedTree.currentClusterId).toBe(updatedTree.focusClusters[1]?.id);
  });

  it('creates paired parallel branches for clusters with 3 lessons', () => {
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

    const clusterWithThree = tree.focusClusters.find((c) => c.totalCount >= 3);
    expect(clusterWithThree).toBeDefined();
    expect(clusterWithThree?.rows.some((row) => row.kind === 'pair')).toBe(true);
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

  it('generates smart recommendations from recent daily check-ins without duplicating focus lessons', () => {
    const checkIns: DailyCheckIn[] = [
      {
        id: 'ci-sleep-1',
        category: 'sleep',
        observation: 'Khó vào giấc',
        note: '',
        recordedAt: new Date().toISOString(),
        sleep: {
          recordType: 'night',
          quality: 'hard_to_fall_asleep',
        },
      },
    ];

    const tree = buildLearningPathTree({
      lessons: UNIFIED_LESSONS,
      matchInput: {
        selectedProblemIds: ['communication'],
        childAgeGroup: '4-6',
      },
      dailyCheckIns: checkIns,
      completedVideoIds: [],
      completedReadingIds: [],
      passedMaterialQuizIds: [],
    });

    const focusIds = new Set(tree.focusClusters.flatMap((c) => c.nodes.map((n) => n.lesson.id)));
    expect(tree.recommendations.length).toBeGreaterThanOrEqual(2);
    expect(tree.recommendations.length).toBeLessThanOrEqual(3);

    for (const rec of tree.recommendations) {
      expect(focusIds.has(rec.node.lesson.id)).toBe(false);
    }

    const sleepRec = tree.recommendations.find(
      (r) => r.node.lesson.id === 'lesson-build-sleep-routine'
    );
    expect(sleepRec).toBeDefined();
    expect(sleepRec?.source).toBe('checkin');
    expect(sleepRec?.reasonTag).toContain('ghi nhanh');
  });

  it('keeps skipped lessons visible on the tree with status skipped and advances current node', () => {
    const baseTree = buildLearningPathTree({
      lessons: UNIFIED_LESSONS,
      matchInput: {
        selectedProblemIds: ['communication'],
        childAgeGroup: '4-6',
      },
      completedVideoIds: [],
      completedReadingIds: [],
      passedMaterialQuizIds: [],
    });

    const firstLessonId = baseTree.focusClusters[0]!.nodes[0]!.lesson.id;
    const secondLessonId = baseTree.focusClusters[0]!.nodes[1]!.lesson.id;

    const afterSkipTree = buildLearningPathTree({
      lessons: UNIFIED_LESSONS,
      matchInput: {
        selectedProblemIds: ['communication'],
        childAgeGroup: '4-6',
      },
      skippedLessonIds: [firstLessonId],
      completedVideoIds: [],
      completedReadingIds: [],
      passedMaterialQuizIds: [],
    });

    const firstNodeAfter = afterSkipTree.focusClusters[0]!.nodes.find(
      (n) => n.lesson.id === firstLessonId
    );
    expect(firstNodeAfter).toBeDefined();
    expect(firstNodeAfter?.status).toBe('skipped');
    expect(afterSkipTree.currentNode?.lesson.id).toBe(secondLessonId);
    expect(afterSkipTree.skippedCount).toBe(1);
  });

  it('never exposes unrelated sensitive/specialized clusters like self-injury in extraClusters', () => {
    const tree = buildLearningPathTree({
      lessons: UNIFIED_LESSONS,
      matchInput: {
        selectedProblemIds: ['communication'],
        observedSymptoms: ['Chậm nói / nhại lời'],
        childAgeGroup: '4-6',
      },
      completedVideoIds: [],
      completedReadingIds: [],
      passedMaterialQuizIds: [],
    });

    const visibleClusterIds = [
      ...tree.focusClusters.map((c) => c.id),
      ...tree.extraClusters.map((c) => c.id),
    ];

    expect(visibleClusterIds).not.toContain('self-injury');
    expect(visibleClusterIds).not.toContain('loud-force');
    expect(visibleClusterIds).not.toContain('feeding-gi');
  });
});
