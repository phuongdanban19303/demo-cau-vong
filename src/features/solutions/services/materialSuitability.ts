import {
  GOAL_DEFINITIONS,
  PROBLEM_DOMAINS,
  RECOMMENDATION_RULES,
  getSelectedCommunicationLevels,
  type ProblemId,
} from '@/features/assessment';
import { getAgeGroupLabel } from '@/features/auth';
import type {
  AutismSupportLevel,
  ChildAgeGroup,
  ChildCapabilities,
  CommunicationLevel,
  VisualSupportLevel,
} from '@/types/care';
import type { MaterialFeedbackValue } from '@/types/parentJourney';
import type { LearningMaterial } from '../types/solution.types';
import type { StudyAge, UnifiedLesson } from '../types/studyLesson.types';

export interface ChildMaterialMatchInput {
  selectedProblemIds: ProblemId[];
  observedSymptoms?: string[];
  selectedGoalIds?: string[];
  capabilities?: ChildCapabilities;
  autismSupportLevel?: AutismSupportLevel;
  childAgeGroup?: ChildAgeGroup;
  studyAge?: StudyAge | 'all';
  materialFeedback?: Record<string, MaterialFeedbackValue>;
  childName?: string;
}

export interface MaterialSuitabilityResult {
  isSuitable: boolean;
  score: number;
  matchedSymptoms: string[];
  matchedGoalTitles: string[];
  fitSummaryText: string;
}

const COMMUNICATION_HINT_MAP: Partial<Record<CommunicationLevel, string>> = {
  'pre-verbal': 'hợp trẻ giao tiếp cử chỉ/kéo tay',
  'gestures-cards': 'hợp trẻ dùng chỉ tay, thẻ hình',
  'short-phrases': 'hợp trẻ tập từ đơn, cụm ngắn',
  sentences: 'hợp trẻ nói câu ngắn tăng tương tác',
};

const VISUAL_HINT_MAP: Partial<Record<VisualSupportLevel, string>> = {
  'needs-real-objects': 'kèm đồ vật thật quen thuộc',
  'two-cards': 'thẻ 2 lựa chọn dễ nhìn',
  'multi-cards': 'kèm trình tự nhiều thẻ trực quan',
  'short-text': 'kèm các bước ngắn rõ ràng',
};

export function evaluateMaterialSuitability(
  material: LearningMaterial,
  input: ChildMaterialMatchInput
): MaterialSuitabilityResult {
  const feedback = input.materialFeedback?.[material.id];
  if (feedback === 'not-relevant') {
    return {
      isSuitable: false,
      score: -100,
      matchedSymptoms: [],
      matchedGoalTitles: [],
      fitSummaryText: '',
    };
  }

  const observedSymptomSet = new Set(input.observedSymptoms ?? []);
  const selectedProblemSet = new Set(input.selectedProblemIds);
  const selectedGoalSet = new Set(input.selectedGoalIds ?? []);

  const matchedSymptomSet = new Set<string>();
  for (const rule of RECOMMENDATION_RULES) {
    if (!rule.materialIds.includes(material.id)) {
      continue;
    }
    for (const tag of rule.symptomTags) {
      if (observedSymptomSet.has(tag)) {
        matchedSymptomSet.add(tag);
      }
    }
  }

  const matchedGoalTitles: string[] = [];
  for (const goal of GOAL_DEFINITIONS) {
    if (!goal.materialIds.includes(material.id)) {
      continue;
    }
    if (selectedGoalSet.has(goal.id)) {
      matchedGoalTitles.push(goal.title);
    }
    for (const symptom of goal.sourceSymptoms) {
      if (observedSymptomSet.has(symptom)) {
        matchedSymptomSet.add(symptom);
      }
    }
  }

  const matchedSymptoms = Array.from(matchedSymptomSet);
  const effectiveTopic = material.topicId ?? material.problemId;
  if (effectiveTopic === 'receptive-language' && observedSymptomSet.has('Ít phản hồi tên gọi')) {
    if (!matchedSymptoms.includes('Ít phản hồi tên gọi')) {
      matchedSymptoms.push('Ít phản hồi tên gọi');
    }
  }
  if (effectiveTopic === 'expressive-speech' && observedSymptomSet.has('Chậm nói / nhại lời')) {
    if (!matchedSymptoms.includes('Chậm nói / nhại lời')) {
      matchedSymptoms.push('Chậm nói / nhại lời');
    }
  }
  if (
    material.sourceCode === 'BT01' &&
    observedSymptomSet.has('Né giao tiếp mắt') &&
    !matchedSymptoms.includes('Né giao tiếp mắt')
  ) {
    matchedSymptoms.push('Né giao tiếp mắt');
  }
  const isDomainSelected = selectedProblemSet.has(material.problemId);
  const isRelevantFeedback = feedback === 'relevant';
  const isSuitable =
    matchedSymptoms.length > 0 ||
    matchedGoalTitles.length > 0 ||
    isDomainSelected ||
    isRelevantFeedback;

  let levelBonus = 0;
  const selectedCommLevels = input.capabilities
    ? getSelectedCommunicationLevels(input.capabilities)
    : [];
  if (material.levelLabel && selectedCommLevels.length > 0) {
    const isM1 = material.levelLabel.startsWith('M1');
    const isM2 = material.levelLabel.startsWith('M2');
    const isM3 = material.levelLabel.startsWith('M3');
    const isM4 = material.levelLabel.startsWith('M4');
    if (
      selectedCommLevels.some(
        (lvl) =>
          (lvl === 'pre-verbal' && isM1) ||
          (lvl === 'gestures-cards' && (isM1 || isM2)) ||
          (lvl === 'short-phrases' && (isM2 || isM3)) ||
          (lvl === 'sentences' && (isM3 || isM4))
      )
    ) {
      levelBonus = 1;
    }
  }

  const score =
    (matchedSymptoms.length > 0 ? 4 : 0) +
    (matchedGoalTitles.length > 0 ? 3 : 0) +
    (isDomainSelected ? 2 : 0) +
    (isRelevantFeedback ? 2 : 0) +
    levelBonus;

  if (!isSuitable) {
    return {
      isSuitable: false,
      score,
      matchedSymptoms,
      matchedGoalTitles,
      fitSummaryText: '',
    };
  }

  const domainLabel =
    PROBLEM_DOMAINS.find((d) => d.id === material.problemId)?.shortTitle ?? material.problemId;
  const reasonParts: string[] = [];

  if (matchedSymptoms.length > 0) {
    reasonParts.push(`Khớp dấu hiệu ${matchedSymptoms.join(', ')}`);
  } else if (matchedGoalTitles.length > 0) {
    reasonParts.push(`Theo mục tiêu ${matchedGoalTitles[0]}`);
  } else if (isDomainSelected) {
    reasonParts.push(`Ưu tiên nhóm ${domainLabel}`);
  } else {
    reasonParts.push('Bố mẹ đánh dấu gần nhu cầu');
  }

  const commHint = selectedCommLevels
    .map((lvl) => COMMUNICATION_HINT_MAP[lvl])
    .find((hint): hint is string => Boolean(hint));
  const visualHint = input.capabilities?.visualSupport
    ? VISUAL_HINT_MAP[input.capabilities.visualSupport]
    : undefined;

  if (commHint) {
    reasonParts.push(commHint);
  } else if (visualHint) {
    reasonParts.push(visualHint);
  }

  const ageLabel = getAgeGroupLabel(input.childAgeGroup);
  if (ageLabel) {
    reasonParts.push(ageLabel);
  }

  return {
    isSuitable: true,
    score,
    matchedSymptoms,
    matchedGoalTitles,
    fitSummaryText: reasonParts.join(' · '),
  };
}

const LESSON_SYMPTOM_MAP: Record<string, readonly string[]> = {
  'lesson-attention-sharing': ['Né giao tiếp mắt'],
  'lesson-express-wants': ['Chậm nói / nhại lời'],
  'lesson-conversation-turns': [
    'Né giao tiếp mắt',
    'Chậm nói / nhại lời',
    'Chen giọng / giật đồ bạn',
  ],
  'lesson-greeting-initiation': ['Né giao tiếp mắt', 'Ít phản hồi tên gọi'],
  'lesson-respond-when-called': ['Ít phản hồi tên gọi'],
  'lesson-follow-instructions': ['Ít phản hồi tên gọi'],
  'lesson-understand-first-then': ['Ít phản hồi tên gọi', 'Căng thẳng khi đổi việc'],
  'lesson-understand-answer-questions': ['Chậm nói / nhại lời'],
  'lesson-imitate-sounds-play': ['Chậm nói / nhại lời'],
  'lesson-single-words': ['Chậm nói / nhại lời'],
  'lesson-phrases-short-sentences': ['Chậm nói / nhại lời'],
  'lesson-retell-recent-event': ['Chậm nói / nhại lời'],
  'lesson-transition-prep': ['Căng thẳng khi đổi việc', 'Lo âu nơi lạ'],
  'lesson-expand-play': ['Xếp hàng / xoay bánh', 'Vẫy tay / nhón chân'],
  'lesson-respectful-stim-support': ['Vẫy tay / nhón chân', 'Xếp hàng / xoay bánh'],
  'lesson-flexible-daily-changes': ['Căng thẳng khi đổi việc', 'Lo âu nơi lạ'],
  'lesson-recognize-match-pairs': ['Xếp hàng / xoay bánh'],
  'lesson-sort-familiar-groups': ['Xếp hàng / xoay bánh'],
  'lesson-find-hidden-memory': ['Né giao tiếp mắt'],
  'lesson-visual-daily-sequence': ['Căng thẳng khi đổi việc', 'Ít phản hồi tên gọi'],
  'lesson-notice-sensory-overload': [
    'Bịt tai vì tiếng ồn',
    'Khó chịu mác vải',
    'Nhìn đèn / ít cảm giác đau',
  ],
  'lesson-choose-regulation-activity': [
    'Bịt tai vì tiếng ồn',
    'Khó chịu mác vải',
    'Nhìn đèn / ít cảm giác đau',
    'Vẫy tay / nhón chân',
    'Ôm siết / xô đẩy mạnh tay',
  ],
  'lesson-tactile-desensitization': ['Khó chịu mác vải', 'Bịt tai vì tiếng ồn'],
  'lesson-create-calm-corner': [
    'Bịt tai vì tiếng ồn',
    'Khó chịu mác vải',
    'Cơn Meltdown / Shutdown',
  ],
  'lesson-introduce-new-foods': ['Kén ăn theo màu/vị', 'Sợ kết cấu / nôn ọe'],
  'lesson-track-eating-digestion': ['Táo bón / đầy hơi', 'Cáu gắt / tỳ bụng'],
  'lesson-food-chaining-steps': ['Kén ăn theo màu/vị', 'Sợ kết cấu / nôn ọe'],
  'lesson-calm-mealtime-routine': [
    'Kén ăn theo màu/vị',
    'Sợ kết cấu / nôn ọe',
    'Cáu gắt / tỳ bụng',
  ],
  'lesson-signal-needs-break': [
    'Cơn Meltdown / Shutdown',
    'Căng thẳng khi đổi việc',
    'Dấu hiệu sắp bùng nổ (Rumbling)',
  ],
  'lesson-support-during-overload': ['Cơn Meltdown / Shutdown', 'Lo âu nơi lạ'],
  'lesson-build-sleep-routine': ['Khó ngủ / tỉnh đêm', 'Chống đối giờ ngủ / dậy sớm'],
  'lesson-prepare-unfamiliar-places': ['Lo âu nơi lạ', 'Cơn Meltdown / Shutdown'],
  'lesson-adjust-voice-volume': ['Nói hét quá to nơi yên tĩnh', 'Chen giọng / giật đồ bạn'],
  'lesson-gentle-touch-ask': ['Ôm siết / xô đẩy mạnh tay', 'Chen giọng / giật đồ bạn'],
  'lesson-heavy-work-regulation': ['Ôm siết / xô đẩy mạnh tay', 'Vẫy tay / nhón chân'],
  'lesson-ask-share-not-grab': ['Chen giọng / giật đồ bạn', 'Ôm siết / xô đẩy mạnh tay'],
  'lesson-spot-early-signs': ['Dấu hiệu sắp bùng nổ (Rumbling)', 'Cắn tay / cấu xé da'],
  'lesson-keep-immediate-safety': ['Đập đầu / tự tát mặt', 'Cắn tay / cấu xé da'],
  'lesson-check-hidden-pain-needs': [
    'Đập đầu / tự tát mặt',
    'Cắn tay / cấu xé da',
    'Cáu gắt / tỳ bụng',
  ],
  'lesson-safe-sensory-replacement': [
    'Đập đầu / tự tát mặt',
    'Cắn tay / cấu xé da',
    'Dấu hiệu sắp bùng nổ (Rumbling)',
  ],
};

const LESSON_COMM_LEVELS_MAP: Record<string, readonly CommunicationLevel[]> = {
  'lesson-attention-sharing': ['pre-verbal', 'gestures-cards'],
  'lesson-express-wants': ['pre-verbal', 'gestures-cards', 'short-phrases'],
  'lesson-conversation-turns': ['short-phrases', 'sentences'],
  'lesson-greeting-initiation': ['pre-verbal', 'gestures-cards', 'short-phrases', 'sentences'],
  'lesson-respond-when-called': ['pre-verbal', 'gestures-cards'],
  'lesson-follow-instructions': ['pre-verbal', 'gestures-cards', 'short-phrases', 'sentences'],
  'lesson-understand-first-then': ['pre-verbal', 'gestures-cards', 'short-phrases', 'sentences'],
  'lesson-understand-answer-questions': ['short-phrases', 'sentences'],
  'lesson-imitate-sounds-play': ['pre-verbal', 'gestures-cards'],
  'lesson-single-words': ['pre-verbal', 'gestures-cards', 'short-phrases'],
  'lesson-phrases-short-sentences': ['short-phrases', 'sentences'],
  'lesson-retell-recent-event': ['sentences'],
};

export function evaluateUnifiedLessonSuitability(
  lesson: UnifiedLesson,
  input: ChildMaterialMatchInput
): MaterialSuitabilityResult {
  const feedback =
    input.materialFeedback?.[lesson.id] ??
    lesson.sourceIds.map((sid) => input.materialFeedback?.[sid]).find((val) => val !== undefined);

  if (feedback === 'not-relevant') {
    return {
      isSuitable: false,
      score: -100,
      matchedSymptoms: [],
      matchedGoalTitles: [],
      fitSummaryText: '',
    };
  }

  const observedList = input.observedSymptoms ?? [];
  const observedSymptomSet = new Set(observedList);
  const selectedProblemSet = new Set(input.selectedProblemIds);
  const selectedGoalSet = new Set(input.selectedGoalIds ?? []);
  const lessonIdSet = new Set([lesson.id, ...lesson.sourceIds]);

  const directLessonSymptoms = LESSON_SYMPTOM_MAP[lesson.id] ?? [];
  const matchedSymptoms = directLessonSymptoms.filter((tag) => observedSymptomSet.has(tag));

  const matchedGoalTitles: string[] = [];
  for (const goal of GOAL_DEFINITIONS) {
    if (!goal.materialIds.some((id) => lessonIdSet.has(id))) {
      continue;
    }
    if (selectedGoalSet.has(goal.id) && !matchedGoalTitles.includes(goal.title)) {
      matchedGoalTitles.push(goal.title);
    }
  }

  const isDomainSelected = lesson.matchedProblemIds.some((pid) => selectedProblemSet.has(pid));
  const isRelevantFeedback = feedback === 'relevant';
  const ageMatches =
    !input.studyAge || input.studyAge === 'all' || lesson.ages.includes(input.studyAge);

  const selectedCommLevels = input.capabilities
    ? getSelectedCommunicationLevels(input.capabilities)
    : [];
  const allowedCommLevels = LESSON_COMM_LEVELS_MAP[lesson.id];
  const commMatched =
    selectedCommLevels.length === 0 ||
    !allowedCommLevels ||
    selectedCommLevels.some((lvl) => allowedCommLevels.includes(lvl));

  // When parent selected specific symptoms, strictly prioritize lessons matching those symptoms or chosen goals
  const hasSpecificSymptoms = observedList.length > 0;
  const contentMatches = hasSpecificSymptoms
    ? (matchedSymptoms.length > 0 && commMatched) ||
      matchedGoalTitles.length > 0 ||
      isRelevantFeedback
    : (isDomainSelected && commMatched) || matchedGoalTitles.length > 0 || isRelevantFeedback;

  const isSuitable = contentMatches && (ageMatches || isRelevantFeedback);

  const commBonus =
    selectedCommLevels.length > 0 &&
    allowedCommLevels &&
    selectedCommLevels.some((lvl) => allowedCommLevels.includes(lvl))
      ? 1
      : 0;

  const score =
    (matchedSymptoms.length > 0 ? 4 + Math.min(2, matchedSymptoms.length - 1) : 0) +
    (matchedGoalTitles.length > 0 ? 3 : 0) +
    (isDomainSelected ? 2 : 0) +
    (isRelevantFeedback ? 2 : 0) +
    (ageMatches ? 1 : 0) +
    commBonus;

  if (!isSuitable) {
    return {
      isSuitable: false,
      score,
      matchedSymptoms,
      matchedGoalTitles,
      fitSummaryText: '',
    };
  }

  const primaryDomainLabel =
    PROBLEM_DOMAINS.find((d) => d.id === lesson.primaryProblemId)?.shortTitle ??
    lesson.primaryProblemId;

  let shortReason: string;
  if (matchedSymptoms.length > 0) {
    shortReason = `Khớp dấu hiệu ${matchedSymptoms[0]}`;
  } else if (matchedGoalTitles.length > 0) {
    shortReason = `Theo mục tiêu ${matchedGoalTitles[0]}`;
  } else if (isDomainSelected) {
    const commHint =
      commBonus > 0
        ? selectedCommLevels.map((lvl) => COMMUNICATION_HINT_MAP[lvl]).find(Boolean)
        : undefined;
    shortReason = commHint
      ? `${primaryDomainLabel} · ${commHint}`
      : `Ưu tiên nhóm ${primaryDomainLabel}`;
  } else {
    shortReason = 'Gần nhu cầu gia đình đã chọn';
  }

  return {
    isSuitable: true,
    score,
    matchedSymptoms,
    matchedGoalTitles,
    fitSummaryText: shortReason,
  };
}

export function getChildFocusTags(input: ChildMaterialMatchInput): string[] {
  const tags: string[] = [];
  for (const symptom of input.observedSymptoms ?? []) {
    if (!tags.includes(symptom)) {
      tags.push(symptom);
    }
  }
  for (const problemId of input.selectedProblemIds) {
    const title = PROBLEM_DOMAINS.find((d) => d.id === problemId)?.shortTitle;
    if (title && !tags.includes(title)) {
      tags.push(title);
    }
  }
  const ageLabel = getAgeGroupLabel(input.childAgeGroup);
  if (ageLabel) {
    tags.push(ageLabel);
  }
  if (input.autismSupportLevel === 'level-1') {
    tags.push('Hỗ trợ nhẹ');
  } else if (input.autismSupportLevel === 'level-2') {
    tags.push('Hỗ trợ vừa');
  } else if (input.autismSupportLevel === 'level-3') {
    tags.push('Hỗ trợ nhiều');
  }
  return tags.slice(0, 5);
}
