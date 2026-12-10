import {
  evaluateUnifiedLessonSuitability,
  lessonMatchesAge,
  type ChildMaterialMatchInput,
  type StudyAge,
  type StudyTopicId,
  type UnifiedLesson,
} from '@/features/solutions';
import type { ChildAgeGroup } from '@/types/care';
import { getShortLessonLabel, PATH_TOPIC_VISUALS } from '../data/pathVisuals.data';
import type {
  LearningPathCluster,
  LearningPathNode,
  LearningPathTree,
  PathBranchRow,
} from '../types/learningPath.types';

export interface BuildLearningPathInput {
  lessons: readonly UnifiedLesson[];
  matchInput: ChildMaterialMatchInput;
  completedVideoIds: readonly string[];
  completedReadingIds: readonly string[];
  passedMaterialQuizIds: readonly string[];
}

function buildBranchRows(
  clusterId: StudyTopicId,
  nodes: readonly LearningPathNode[],
  clusterIndex: number
): PathBranchRow[] {
  const rows: PathBranchRow[] = [];
  let cursor = 0;
  let preferLeft = clusterIndex % 2 === 0;

  while (cursor < nodes.length) {
    const remaining = nodes.length - cursor;
    // First node of a cluster starts as a clear primary trunk branch;
    // subsequent pairs branch symmetrically left & right like a tree.
    if (cursor === 0 || remaining === 1) {
      const node = nodes[cursor]!;
      rows.push({
        kind: preferLeft ? 'single-left' : 'single-right',
        id: `${clusterId}-row-${cursor}`,
        node,
      });
      preferLeft = !preferLeft;
      cursor += 1;
      continue;
    }

    if (remaining >= 2) {
      const left = nodes[cursor]!;
      const right = nodes[cursor + 1]!;
      rows.push({
        kind: 'pair',
        id: `${clusterId}-pair-${cursor}`,
        left,
        right,
      });
      cursor += 2;
      continue;
    }
  }

  return rows;
}

export function mapChildAgeGroupToStudyAge(ageGroup?: ChildAgeGroup): StudyAge | 'all' {
  if (!ageGroup) return 'all';
  if (ageGroup === '2-4' || ageGroup === '4-6' || ageGroup === '6-8' || ageGroup === 'over-8') {
    return ageGroup;
  }
  return 'all';
}

export function buildLearningPathTree(input: BuildLearningPathInput): LearningPathTree {
  const videoSet = new Set(input.completedVideoIds);
  const readingSet = new Set(input.completedReadingIds);
  const quizSet = new Set(input.passedMaterialQuizIds);

  const studyAge: StudyAge | 'all' =
    input.matchInput.studyAge ?? mapChildAgeGroupToStudyAge(input.matchInput.childAgeGroup);

  const resolvedMatchInput: ChildMaterialMatchInput = {
    ...input.matchInput,
    studyAge,
  };

  const hasProfileSignals =
    input.matchInput.selectedProblemIds.length > 0 ||
    (input.matchInput.observedSymptoms?.length ?? 0) > 0 ||
    (input.matchInput.selectedGoalIds?.length ?? 0) > 0 ||
    Boolean(input.matchInput.childAgeGroup);

  const grouped = new Map<
    StudyTopicId,
    Array<{
      lesson: UnifiedLesson;
      score: number;
      isSuitable: boolean;
      fitReason: string;
      ageMatched: boolean;
      originalIndex: number;
    }>
  >();

  input.lessons.forEach((lesson, index) => {
    const suitability = evaluateUnifiedLessonSuitability(lesson, resolvedMatchInput);
    const ageMatched = lessonMatchesAge(lesson, studyAge);
    const list = grouped.get(lesson.topicId) ?? [];
    list.push({
      lesson,
      score: suitability.score,
      isSuitable: suitability.isSuitable,
      fitReason: suitability.fitSummaryText,
      ageMatched,
      originalIndex: index,
    });
    grouped.set(lesson.topicId, list);
  });

  const rankedClusterEntries = Array.from(grouped.entries()).map(([topicId, items]) => {
    const visual = PATH_TOPIC_VISUALS[topicId];
    const sortedItems = [...items].sort((a, b) => {
      if (a.isSuitable !== b.isSuitable) return a.isSuitable ? -1 : 1;
      if (a.ageMatched !== b.ageMatched) return a.ageMatched ? -1 : 1;
      if (b.score !== a.score) return b.score - a.score;
      return a.originalIndex - b.originalIndex;
    });

    const suitableCount = sortedItems.filter((item) => item.isSuitable).length;
    const maxScore = sortedItems.reduce((acc, item) => Math.max(acc, item.score), 0);
    const avgScore =
      sortedItems.reduce((acc, item) => acc + Math.max(0, item.score), 0) /
      Math.max(1, sortedItems.length);
    const ageFitRatio =
      sortedItems.filter((item) => item.ageMatched).length / Math.max(1, sortedItems.length);

    const matchesSelectedDomain = sortedItems.some((item) =>
      item.lesson.matchedProblemIds.some((pid) => input.matchInput.selectedProblemIds.includes(pid))
    );
    const priorityScore =
      (suitableCount > 0 ? 40 : 0) +
      (matchesSelectedDomain ? 18 : 0) +
      suitableCount * 6 +
      maxScore * 5 +
      avgScore * 3 +
      ageFitRatio * 4 -
      visual.defaultOrder * 0.25;

    return {
      topicId,
      visual,
      sortedItems,
      priorityScore,
      isRecommendedForChild: suitableCount > 0 || matchesSelectedDomain,
    };
  });

  rankedClusterEntries.sort((a, b) => {
    if (b.priorityScore !== a.priorityScore) {
      return b.priorityScore - a.priorityScore;
    }
    return a.visual.defaultOrder - b.visual.defaultOrder;
  });

  let orderCounter = 0;
  let assignedCurrent = false;
  let currentNode: LearningPathNode | null = null;
  let currentClusterId: StudyTopicId | null = null;
  let completedLessons = 0;
  let completedClusters = 0;

  const clusters: LearningPathCluster[] = rankedClusterEntries.map((entry, clusterIndex) => {
    let clusterCompletedCount = 0;

    const nodes: LearningPathNode[] = entry.sortedItems.map((item) => {
      const id = item.lesson.id;
      const videoDone = videoSet.has(id);
      const readingDone = readingSet.has(id);
      const quizDone = quizSet.has(id);
      const isDone = videoDone || readingDone || quizDone;

      let status: LearningPathNode['status'] = 'upcoming';
      if (isDone) {
        status = 'completed';
        clusterCompletedCount += 1;
        completedLessons += 1;
      } else if (!assignedCurrent) {
        status = 'current';
        assignedCurrent = true;
      }

      const node: LearningPathNode = {
        lesson: item.lesson,
        shortLabel: getShortLessonLabel(id, item.lesson.title),
        status,
        score: item.score,
        isSuitable: item.isSuitable,
        fitReason: item.fitReason,
        ageMatched: item.ageMatched,
        videoDone,
        readingDone,
        quizDone,
        glyph: entry.visual.glyph,
        orderIndex: orderCounter++,
      };

      if (status === 'current') {
        currentNode = node;
        currentClusterId = entry.topicId;
      }

      return node;
    });

    const milestoneCompleted = nodes.length > 0 && clusterCompletedCount === nodes.length;
    if (milestoneCompleted) {
      completedClusters += 1;
    }

    return {
      id: entry.topicId,
      shortTitle: entry.visual.shortTitle,
      tone: entry.visual.tone,
      mascotKey: entry.visual.mascotKey,
      glyph: entry.visual.glyph,
      priorityScore: entry.priorityScore,
      isRecommendedForChild: entry.isRecommendedForChild,
      completedCount: clusterCompletedCount,
      totalCount: nodes.length,
      milestoneCompleted,
      rows: buildBranchRows(entry.topicId, nodes, clusterIndex),
      nodes,
    };
  });

  return {
    clusters,
    currentNode,
    currentClusterId,
    completedLessons,
    totalLessons: input.lessons.length,
    completedClusters,
    isPersonalized: hasProfileSignals,
  };
}
