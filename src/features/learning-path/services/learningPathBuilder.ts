import { getSelectedCommunicationLevels } from '@/features/assessment';
import type { DailyCheckIn } from '@/features/family-records';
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
  LearningPathRecommendation,
  LearningPathTree,
  PathBranchRow,
} from '../types/learningPath.types';

const MAX_FOCUS_CLUSTERS = 3;
const MAX_FOCUS_LESSONS_PER_CLUSTER = 3;
const MAX_WEEKLY_FOCUS_NODES = 2;
const MAX_RECOMMENDATIONS = 3;

const FOUNDATION_LESSON_IDS = new Set<string>([
  'lesson-attention-sharing',
  'lesson-respond-when-called',
  'lesson-express-wants',
  'lesson-imitate-sounds-play',
  'lesson-notice-sensory-overload',
  'lesson-introduce-new-foods',
  'lesson-transition-prep',
  'lesson-signal-needs-break',
  'lesson-spot-early-signs',
  'lesson-recognize-match-pairs',
]);

// Specialized/sensitive topics only appear on the tree if matched by the child's
// profile signs/problems or recent daily check-ins — never shown unsolicited.
const SPECIALIZED_CHILD_ONLY_TOPICS = new Set<StudyTopicId>([
  'self-injury',
  'loud-force',
  'feeding-gi',
  'sensory',
]);

const AGE_BONUS_LESSON_IDS: Record<StudyAge | 'all', string[]> = {
  '2-4': ['lesson-expand-play', 'lesson-introduce-new-foods', 'lesson-calm-mealtime-routine'],
  '4-6': [
    'lesson-transition-prep',
    'lesson-prepare-unfamiliar-places',
    'lesson-visual-daily-sequence',
  ],
  '6-8': [
    'lesson-retell-recent-event',
    'lesson-conversation-turns',
    'lesson-prepare-unfamiliar-places',
  ],
  'over-8': [
    'lesson-support-during-overload',
    'lesson-flexible-daily-changes',
    'lesson-retell-recent-event',
  ],
  all: ['lesson-transition-prep', 'lesson-expand-play', 'lesson-build-sleep-routine'],
};

const AGE_SHORT_TAG: Record<StudyAge | 'all', string> = {
  '2-4': 'Hợp 2–4 tuổi',
  '4-6': 'Hợp 4–6 tuổi',
  '6-8': 'Hợp 6–8 tuổi',
  'over-8': 'Hợp trên 8 tuổi',
  all: 'Bổ trợ hay',
};

export interface BuildLearningPathInput {
  lessons: readonly UnifiedLesson[];
  matchInput: ChildMaterialMatchInput;
  dailyCheckIns?: readonly DailyCheckIn[];
  skippedLessonIds?: readonly string[];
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

const AGE_STAGE_TOPIC_BOOST: Record<StudyAge, Partial<Record<StudyTopicId, number>>> = {
  '2-4': {
    communication: 6,
    'receptive-language': 5,
    'expressive-speech': 4,
    sensory: 3,
    'feeding-gi': 3,
  },
  '4-6': {
    'receptive-language': 6,
    'expressive-speech': 5,
    'visual-cognition': 5,
    repetitive: 4,
    communication: 3,
  },
  '6-8': {
    'expressive-speech': 6,
    'visual-cognition': 5,
    'emotion-sleep': 5,
    'loud-force': 4,
    communication: 3,
  },
  'over-8': {
    'emotion-sleep': 7,
    'self-injury': 5,
    'loud-force': 5,
    repetitive: 4,
    'expressive-speech': 3,
  },
};

export function mapChildAgeGroupToStudyAge(ageGroup?: ChildAgeGroup): StudyAge | 'all' {
  if (!ageGroup) return 'all';
  if (ageGroup === '2-4' || ageGroup === '4-6' || ageGroup === '6-8' || ageGroup === 'over-8') {
    return ageGroup;
  }
  return 'all';
}

interface CheckInRecommendationHint {
  lessonId: string;
  reasonTag: string;
}

function deriveCheckInHints(
  checkIns: readonly DailyCheckIn[] | undefined
): CheckInRecommendationHint[] {
  if (!checkIns || checkIns.length === 0) return [];

  const nowMs = Date.now();
  const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;
  const recent = [...checkIns]
    .filter((entry) => {
      const parsed = Date.parse(entry.recordedAt);
      return Number.isNaN(parsed) || nowMs - parsed <= sevenDaysMs;
    })
    .sort((a, b) => Date.parse(b.recordedAt) - Date.parse(a.recordedAt));

  const hints: CheckInRecommendationHint[] = [];
  const seen = new Set<string>();
  const pushHint = (lessonId: string, reasonTag: string) => {
    if (seen.has(lessonId)) return;
    seen.add(lessonId);
    hints.push({ lessonId, reasonTag });
  };

  for (const entry of recent) {
    if (
      entry.category === 'sleep' &&
      entry.sleep?.quality &&
      entry.sleep.quality !== 'easy' &&
      entry.sleep.quality !== 'unknown'
    ) {
      pushHint('lesson-build-sleep-routine', 'Từ ghi nhanh ngủ');
    }

    if (entry.category === 'food' && entry.meal) {
      const lowAmount = entry.meal.amount === 'zero' || entry.meal.amount === 'up_to_quarter';
      const sensoryIssue = entry.meal.sensoryReaction && entry.meal.sensoryReaction !== 'calm';
      if (lowAmount || sensoryIssue) {
        pushHint('lesson-introduce-new-foods', 'Từ ghi nhanh ăn');
        pushHint('lesson-food-chaining-steps', 'Từ ghi nhanh ăn');
      }
    }

    if (entry.category === 'bowel' && entry.bowel) {
      if (
        entry.bowel.bristolGroup === 'hard_1_2' ||
        entry.bowel.painOrStraining ||
        entry.bowel.withholding
      ) {
        pushHint('lesson-track-eating-digestion', 'Từ ghi nhanh tiêu hóa');
      }
    }

    if (entry.category === 'mood' && entry.mood) {
      const triggers = entry.mood.triggerTags ?? [];
      if (triggers.includes('noise_light')) {
        pushHint('lesson-notice-sensory-overload', 'Từ ghi nhanh cảm xúc');
      }
      if (triggers.includes('routine_change')) {
        pushHint('lesson-transition-prep', 'Từ ghi nhanh cảm xúc');
      }
      if (
        entry.mood.emotion === 'overloaded' ||
        entry.mood.emotion === 'upset' ||
        entry.mood.emotion === 'shutdown' ||
        entry.mood.emotion === 'anxious'
      ) {
        pushHint('lesson-support-during-overload', 'Từ ghi nhanh cảm xúc');
      }
    }

    if (entry.category === 'communication' && entry.communication) {
      if (entry.communication.level === 'no_attempt' || entry.communication.level === 'preverbal') {
        pushHint('lesson-express-wants', 'Từ ghi nhanh giao tiếp');
      }
    }
  }

  return hints;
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

  const selectedCommLevels = input.matchInput.capabilities
    ? getSelectedCommunicationLevels(input.matchInput.capabilities)
    : [];
  const needsFoundationFirst =
    input.matchInput.autismSupportLevel === 'level-2' ||
    input.matchInput.autismSupportLevel === 'level-3' ||
    selectedCommLevels.includes('pre-verbal');

  const skippedLessonIds = new Set<string>(input.skippedLessonIds ?? []);

  const ageMatchedLessons =
    studyAge === 'all'
      ? input.lessons
      : input.lessons.filter((lesson) => lessonMatchesAge(lesson, studyAge));
  const lessonsPool = ageMatchedLessons.length > 0 ? ageMatchedLessons : input.lessons;

  const grouped = new Map<
    StudyTopicId,
    Array<{
      lesson: UnifiedLesson;
      score: number;
      isSuitable: boolean;
      fitReason: string;
      ageMatched: boolean;
      foundationBoost: number;
      originalIndex: number;
    }>
  >();

  lessonsPool.forEach((lesson, index) => {
    const suitability = evaluateUnifiedLessonSuitability(lesson, resolvedMatchInput);
    const ageMatched = lessonMatchesAge(lesson, studyAge);
    const foundationBoost = needsFoundationFirst && FOUNDATION_LESSON_IDS.has(lesson.id) ? 3.5 : 0;

    const list = grouped.get(lesson.topicId) ?? [];
    list.push({
      lesson,
      score: suitability.score + foundationBoost,
      isSuitable: suitability.isSuitable,
      fitReason: suitability.fitSummaryText,
      ageMatched,
      foundationBoost,
      originalIndex: index,
    });
    grouped.set(lesson.topicId, list);
  });

  const rankedClusterEntries = Array.from(grouped.entries()).map(([topicId, items]) => {
    const visual = PATH_TOPIC_VISUALS[topicId];
    const sortedItems = [...items].sort((a, b) => {
      if (a.isSuitable !== b.isSuitable) return a.isSuitable ? -1 : 1;
      if (a.foundationBoost !== b.foundationBoost) return b.foundationBoost - a.foundationBoost;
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
    const ageStageBoost = studyAge === 'all' ? 0 : (AGE_STAGE_TOPIC_BOOST[studyAge][topicId] ?? 0);

    const matchesSelectedDomain = sortedItems.some((item) =>
      input.matchInput.selectedProblemIds.includes(item.lesson.primaryProblemId)
    );
    const hasDirectlySuitableLesson = sortedItems.some(
      (item) =>
        item.isSuitable &&
        (!SPECIALIZED_CHILD_ONLY_TOPICS.has(topicId) ||
          input.matchInput.selectedProblemIds.includes(item.lesson.primaryProblemId) ||
          item.score >= 5)
    );
    const priorityScore =
      (hasDirectlySuitableLesson ? 40 : 0) +
      (matchesSelectedDomain ? 18 : 0) +
      suitableCount * 6 +
      maxScore * 5 +
      avgScore * 3 +
      ageFitRatio * 4 +
      ageStageBoost -
      visual.defaultOrder * 0.25;

    return {
      topicId,
      visual,
      sortedItems,
      priorityScore,
      isRecommendedForChild: hasDirectlySuitableLesson || matchesSelectedDomain,
    };
  });

  rankedClusterEntries.sort((a, b) => {
    if (b.priorityScore !== a.priorityScore) {
      return b.priorityScore - a.priorityScore;
    }
    return a.visual.defaultOrder - b.visual.defaultOrder;
  });

  const checkInHints = deriveCheckInHints(input.dailyCheckIns);
  const checkInTopicIds = new Set<StudyTopicId>();
  for (const hint of checkInHints) {
    const lesson = input.lessons.find((item) => item.id === hint.lessonId);
    if (lesson) {
      checkInTopicIds.add(lesson.topicId);
    }
  }

  // Filter out specialized/sensitive clusters that have zero relation to the child's signs/check-ins
  const childRelevantEntries = rankedClusterEntries.filter((entry) => {
    const matchedByChild = entry.isRecommendedForChild || checkInTopicIds.has(entry.topicId);
    if (matchedByChild) return true;
    if (hasProfileSignals && SPECIALIZED_CHILD_ONLY_TOPICS.has(entry.topicId)) {
      return false;
    }
    return true;
  });

  // Determine which cluster IDs belong to the compact Focus Path (max 3 clusters)
  // Focus path strictly follows the child's profile signs/problems; check-ins feed
  // the Smart Recommend strip and child-relevant extra clusters.
  const profileRecommendedEntries = childRelevantEntries.filter(
    (entry) => entry.isRecommendedForChild
  );
  const focusSourceEntries =
    profileRecommendedEntries.length > 0
      ? profileRecommendedEntries.slice(0, MAX_FOCUS_CLUSTERS)
      : childRelevantEntries.slice(0, MAX_FOCUS_CLUSTERS);
  const focusClusterIdSet = new Set(focusSourceEntries.map((entry) => entry.topicId));

  // Extra clusters when expanding MUST also be relevant to the child:
  // remaining profile-matched clusters + check-in triggered clusters + up to 2 complementary age-fit clusters
  const extraMatchedEntries = childRelevantEntries.filter(
    (entry) =>
      !focusClusterIdSet.has(entry.topicId) &&
      (entry.isRecommendedForChild || checkInTopicIds.has(entry.topicId))
  );
  const extraAgeSupportEntries = childRelevantEntries
    .filter(
      (entry) =>
        !focusClusterIdSet.has(entry.topicId) &&
        !entry.isRecommendedForChild &&
        !checkInTopicIds.has(entry.topicId) &&
        !SPECIALIZED_CHILD_ONLY_TOPICS.has(entry.topicId)
    )
    .slice(0, hasProfileSignals ? 2 : 4);
  const extraClusterIdSet = new Set([
    ...extraMatchedEntries.map((entry) => entry.topicId),
    ...extraAgeSupportEntries.map((entry) => entry.topicId),
  ]);

  let orderCounter = 0;
  let assignedCurrent = false;
  let weeklyFocusAssigned = 0;
  let currentNode: LearningPathNode | null = null;
  let currentClusterId: StudyTopicId | null = null;
  let completedLessons = 0;
  let completedClusters = 0;

  const allNodeById = new Map<
    string,
    {
      node: LearningPathNode;
      clusterTitle: string;
      tone: LearningPathCluster['tone'];
      topicId: StudyTopicId;
    }
  >();

  const makeNode = (
    item: (typeof rankedClusterEntries)[number]['sortedItems'][number],
    topicId: StudyTopicId,
    visual: (typeof rankedClusterEntries)[number]['visual'],
    isOnFocusPath: boolean
  ): LearningPathNode => {
    const id = item.lesson.id;
    const videoDone = videoSet.has(id);
    const readingDone = readingSet.has(id);
    const quizDone = quizSet.has(id);
    const isDone = videoDone || readingDone || quizDone;
    const isSkipped = !isDone && skippedLessonIds.has(id);

    let status: LearningPathNode['status'] = 'upcoming';
    let isWeeklyFocus = false;

    if (isDone) {
      status = 'completed';
    } else if (isSkipped) {
      status = 'skipped';
    } else if (isOnFocusPath && !assignedCurrent) {
      status = 'current';
      assignedCurrent = true;
      if (weeklyFocusAssigned < MAX_WEEKLY_FOCUS_NODES) {
        isWeeklyFocus = true;
        weeklyFocusAssigned += 1;
      }
    } else if (isOnFocusPath && weeklyFocusAssigned < MAX_WEEKLY_FOCUS_NODES) {
      isWeeklyFocus = true;
      weeklyFocusAssigned += 1;
    }

    const node: LearningPathNode = {
      lesson: item.lesson,
      shortLabel: getShortLessonLabel(id, item.lesson.title),
      status,
      isWeeklyFocus,
      score: item.score,
      isSuitable: item.isSuitable,
      fitReason: item.fitReason,
      ageMatched: item.ageMatched,
      videoDone,
      readingDone,
      quizDone,
      glyph: visual.glyph,
      orderIndex: orderCounter++,
    };

    if (status === 'current') {
      currentNode = node;
      currentClusterId = topicId;
    }

    allNodeById.set(id, {
      node,
      clusterTitle: visual.shortTitle,
      tone: visual.tone,
      topicId,
    });

    return node;
  };

  const focusClusters: LearningPathCluster[] = [];
  const extraClusters: LearningPathCluster[] = [];
  const allClusters: LearningPathCluster[] = [];
  const overflowNextStepIds: string[] = [];

  rankedClusterEntries.forEach((entry, clusterIndex) => {
    const isFocusCluster = focusClusterIdSet.has(entry.topicId);
    const fullNodes = entry.sortedItems.map((item, idx) => {
      const isOnFocus = isFocusCluster && idx < MAX_FOCUS_LESSONS_PER_CLUSTER;
      const node = makeNode(item, entry.topicId, entry.visual, isOnFocus);
      if (node.status === 'completed') {
        completedLessons += 1;
      }
      if (isFocusCluster && idx >= MAX_FOCUS_LESSONS_PER_CLUSTER && node.status !== 'completed') {
        overflowNextStepIds.push(node.lesson.id);
      }
      return node;
    });

    const fullCompletedCount = fullNodes.filter(
      (n) => n.status === 'completed' || n.status === 'skipped'
    ).length;
    const fullMilestoneDone = fullNodes.length > 0 && fullCompletedCount === fullNodes.length;

    const fullCluster: LearningPathCluster = {
      id: entry.topicId,
      shortTitle: entry.visual.shortTitle,
      tone: entry.visual.tone,
      mascotKey: entry.visual.mascotKey,
      glyph: entry.visual.glyph,
      priorityScore: entry.priorityScore,
      isRecommendedForChild: entry.isRecommendedForChild,
      completedCount: fullCompletedCount,
      totalCount: fullNodes.length,
      milestoneCompleted: fullMilestoneDone,
      rows: buildBranchRows(entry.topicId, fullNodes, clusterIndex),
      nodes: fullNodes,
    };
    allClusters.push(fullCluster);

    if (isFocusCluster) {
      const compactNodes = fullNodes.slice(0, MAX_FOCUS_LESSONS_PER_CLUSTER);
      const compactCompleted = compactNodes.filter(
        (n) => n.status === 'completed' || n.status === 'skipped'
      ).length;
      const compactMilestoneDone =
        compactNodes.length > 0 && compactCompleted === compactNodes.length;
      if (compactMilestoneDone) {
        completedClusters += 1;
      }

      focusClusters.push({
        ...fullCluster,
        completedCount: compactCompleted,
        totalCount: compactNodes.length,
        milestoneCompleted: compactMilestoneDone,
        rows: buildBranchRows(entry.topicId, compactNodes, focusClusters.length),
        nodes: compactNodes,
      });
    } else if (extraClusterIdSet.has(entry.topicId)) {
      extraClusters.push(fullCluster);
    }
  });

  // Build smart outside-focus Recommendations (max 3):
  // 1. Recent Daily Check-in signals -> 2. Next-step extensions -> 3. Age-fit bonus
  const focusLessonIdSet = new Set(
    focusClusters.flatMap((cluster) => cluster.nodes.map((node) => node.lesson.id))
  );
  const recommendations: LearningPathRecommendation[] = [];
  const recommendedIdSet = new Set<string>();

  const tryAddRecommendation = (
    lessonId: string,
    source: LearningPathRecommendation['source'],
    reasonTag: string
  ) => {
    if (recommendations.length >= MAX_RECOMMENDATIONS) return;
    if (focusLessonIdSet.has(lessonId) || recommendedIdSet.has(lessonId)) return;
    const found = allNodeById.get(lessonId);
    if (!found || found.node.status === 'completed' || found.node.status === 'skipped') return;

    recommendedIdSet.add(lessonId);
    recommendations.push({
      node: found.node,
      clusterTitle: found.clusterTitle,
      tone: found.tone,
      source,
      reasonTag,
    });
  };

  // Signal 1: Recent daily check-ins (up to 2)
  for (const hint of checkInHints.slice(0, 2)) {
    tryAddRecommendation(hint.lessonId, 'checkin', hint.reasonTag);
  }

  // Signal 2: Next-step lessons (overflow from focus clusters or top extra clusters)
  for (const overflowId of overflowNextStepIds) {
    tryAddRecommendation(overflowId, 'next-step', 'Bước tiếp theo');
  }
  for (const extraCluster of extraClusters) {
    const candidate = extraCluster.nodes.find((n) => n.status !== 'completed');
    if (candidate) {
      tryAddRecommendation(
        candidate.lesson.id,
        'next-step',
        extraCluster.isRecommendedForChild ? 'Khớp dấu hiệu' : 'Bước tiếp theo'
      );
    }
    if (recommendations.length >= MAX_RECOMMENDATIONS - 1) break;
  }

  // Signal 3: Age-appropriate bonus lessons
  for (const bonusId of AGE_BONUS_LESSON_IDS[studyAge]) {
    tryAddRecommendation(bonusId, 'age-bonus', AGE_SHORT_TAG[studyAge]);
  }

  // Final fallback from remaining uncompleted extra lessons if still < 3
  for (const extraCluster of extraClusters) {
    for (const node of extraCluster.nodes) {
      tryAddRecommendation(node.lesson.id, 'age-bonus', AGE_SHORT_TAG[studyAge]);
    }
  }

  const focusCompletedLessons = focusClusters.reduce((sum, c) => sum + c.completedCount, 0);
  const focusTotalLessons = focusClusters.reduce((sum, c) => sum + c.totalCount, 0);

  return {
    clusters: allClusters,
    focusClusters,
    extraClusters,
    recommendations,
    currentNode,
    currentClusterId,
    completedLessons,
    totalLessons: lessonsPool.length,
    focusCompletedLessons,
    focusTotalLessons,
    completedClusters,
    skippedCount: skippedLessonIds.size,
    isPersonalized: hasProfileSignals,
  };
}
