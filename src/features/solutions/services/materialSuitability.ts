import {
  GOAL_DEFINITIONS,
  PROBLEM_DOMAINS,
  RECOMMENDATION_RULES,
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

export interface ChildMaterialMatchInput {
  selectedProblemIds: ProblemId[];
  observedSymptoms?: string[];
  selectedGoalIds?: string[];
  capabilities?: ChildCapabilities;
  autismSupportLevel?: AutismSupportLevel;
  childAgeGroup?: ChildAgeGroup;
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
  'pre-verbal': 'hợp trẻ giao tiếp bằng cử chỉ/kéo tay',
  'gestures-cards': 'hợp trẻ dùng chỉ tay, thẻ hình',
  'short-phrases': 'hợp trẻ đang tập từ đơn, cụm ngắn',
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
  if (material.levelLabel && input.capabilities?.communicationLevel) {
    const lvl = input.capabilities.communicationLevel;
    const isM1 = material.levelLabel.startsWith('M1');
    const isM2 = material.levelLabel.startsWith('M2');
    const isM3 = material.levelLabel.startsWith('M3');
    const isM4 = material.levelLabel.startsWith('M4');
    if (
      (lvl === 'pre-verbal' && isM1) ||
      (lvl === 'gestures-cards' && (isM1 || isM2)) ||
      (lvl === 'short-phrases' && (isM2 || isM3)) ||
      (lvl === 'sentences' && (isM3 || isM4))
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

  const commHint = input.capabilities?.communicationLevel
    ? COMMUNICATION_HINT_MAP[input.capabilities.communicationLevel]
    : undefined;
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
