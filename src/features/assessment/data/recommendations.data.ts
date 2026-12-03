import type {
  ChildCapabilities,
  GoalDefinition,
  ProblemId,
  RecommendationMatch,
  RecommendationRule,
} from '@/types/care';

export const GOAL_DEFINITIONS: GoalDefinition[] = [
  {
    id: 'goal-comm-choice-aac',
    version: 1,
    problemId: 'communication',
    category: 'skill',
    title: 'Bày tỏ nhu cầu/lựa chọn bằng thẻ hình, chỉ tay hoặc lời',
    observableBehavior:
      'Trong tình huống có 2 lựa chọn quen thuộc, trẻ nhìn/chạm thẻ, chỉ tay hoặc nói từ khóa để bày tỏ điều mình muốn.',
    passCriteria: 'Trẻ chọn và chuyển thông điệp rõ ràng tới bố mẹ mà không kéo tay hay gào khóc.',
    measurementMode: 'counts',
    measurementUnit: 'lượt',
    usualSupportCondition: 'Đặt tối đa 2 thẻ ảnh rõ trước mặt, chờ 3 giây.',
    difficultyLabel: 'Cơ bản (2 lựa chọn)',
    sourceSymptoms: ['Chậm nói / nhại lời', 'Ít phản hồi tên gọi', 'Né giao tiếp mắt'],
    materialIds: ['sol-comm-2', 'sol-comm-1'],
    activityIds: ['comm-what-to-play', 'comm-point-need'],
  },
  {
    id: 'goal-comm-joint-turn',
    version: 1,
    problemId: 'communication',
    category: 'skill',
    title: 'Quay đầu, chào hỏi và luân phiên 1–1 cùng bố mẹ',
    observableBehavior:
      'Khi bố mẹ gọi tên một lần hoặc chơi luân phiên, trẻ quay hướng về người lớn hoặc thực hiện lượt đáp lại.',
    passCriteria: 'Trẻ tham gia đáp lại trong khung chơi 1-1 nhẹ nhàng với tối đa 1 gợi ý.',
    measurementMode: 'counts',
    measurementUnit: 'lượt',
    usualSupportCondition: 'Ngồi ngang tầm mắt, gọi tên 1 lần hoặc chạm vai nhẹ.',
    difficultyLabel: 'Cơ bản (1-1 ngắn)',
    sourceSymptoms: ['Ít phản hồi tên gọi', 'Né giao tiếp mắt'],
    materialIds: ['sol-comm-1', 'sol-comm-3'],
    activityIds: ['comm-greet-wave', 'social-peekaboo'],
  },
  {
    id: 'goal-rep-match-transition',
    version: 1,
    problemId: 'repetitive',
    category: 'skill',
    title: 'Quan sát ghép đôi và chuyển hoạt động theo trình tự quen',
    observableBehavior:
      'Trẻ nhận ra đồ vật/hình giống nhau hoặc hoàn tất các bước ngắn trong sinh hoạt khi có thẻ Bây giờ – Tiếp theo.',
    passCriteria: 'Hoàn thành bước hoặc ghép đúng theo nhịp gợi ý êm ái, không bị ép buộc.',
    measurementMode: 'steps',
    measurementUnit: 'bước',
    usualSupportCondition: 'Báo trước bằng thẻ Bây giờ – Tiếp theo và đồng hồ trực quan.',
    difficultyLabel: 'Cơ bản (2–3 bước)',
    sourceSymptoms: ['Căng thẳng khi đổi việc', 'Xếp hàng / xoay bánh', 'Vẫy tay / nhón chân'],
    materialIds: ['sol-cog-socks', 'sol-rep-1', 'sol-rep-2', 'sol-rep-3'],
    activityIds: ['cog-match-socks', 'self-care-tidy-toys', 'social-build-block'],
  },
  {
    id: 'goal-sen-calm-notice',
    version: 1,
    problemId: 'sensory',
    category: 'skill',
    title: 'Nhận biết quá tải giác quan và chủ động chọn cách nghỉ an toàn',
    observableBehavior:
      'Khi thấy ồn, chói sáng hoặc khó chịu, trẻ chọn thẻ nghỉ/góc yên tĩnh/giúp con thay vì chịu đựng quá sức.',
    passCriteria:
      'Trẻ sử dụng tín hiệu nghỉ hoặc chấp nhận gợi ý vào góc yên tĩnh trước khi căng thẳng tăng cao.',
    measurementMode: 'counts',
    measurementUnit: 'cơ hội',
    usualSupportCondition: 'Thẻ Con muốn nghỉ đặt trong tầm tay; không dùng góc yên tĩnh để phạt.',
    difficultyLabel: 'Cơ bản (nhận biết nhu cầu nghỉ)',
    sourceSymptoms: ['Bịt tai vì tiếng ồn', 'Khó chịu mác vải', 'Nhìn đèn / ít cảm giác đau'],
    materialIds: ['sol-sen-1', 'sol-sen-2'],
    activityIds: ['sensory-rest-choice'],
  },
  {
    id: 'goal-feeding-meal-comms',
    version: 1,
    problemId: 'feeding-gi',
    category: 'skill',
    title: 'Bày tỏ nhu cầu trong bữa ăn (tiếp tục, nghỉ, cần giúp)',
    observableBehavior:
      'Trong bữa ăn, trẻ dùng thẻ hình, cử chỉ hoặc lời nói để báo muốn ăn tiếp, tạm nghỉ hoặc cần giúp thay vì hất bát.',
    passCriteria:
      'Trẻ bày tỏ được một tín hiệu nhu cầu ăn uống và được người lớn tôn trọng phản hồi.',
    measurementMode: 'counts',
    measurementUnit: 'cơ hội',
    usualSupportCondition: 'Giữ món quen trên đĩa, không ép ăn hoặc so sánh lượng ăn.',
    difficultyLabel: 'Cơ bản (bày tỏ nhu cầu bữa ăn)',
    sourceSymptoms: ['Kén ăn theo màu/vị'],
    materialIds: ['sol-gi-2'],
    activityIds: ['feeding-meal-needs'],
  },
  {
    id: 'goal-feeding-gi-monitoring',
    version: 1,
    problemId: 'feeding-gi',
    category: 'health-monitoring',
    title: 'Theo dõi dấu hiệu tiêu hóa và khó chịu thực thể cần lưu ý y tế',
    observableBehavior:
      'Phụ huynh ghi nhận số lần đi tiêu, biểu hiện tỳ bụng/nôn trớ hoặc khó chịu sau ăn để trao đổi với bác sĩ nhi khi cần.',
    passCriteria:
      'Ghi nhận đều các dấu hiệu thực thể và phân biệt với bài tập kỹ năng; khám nhi nếu có cờ đỏ.',
    measurementMode: 'counts',
    measurementUnit: 'ngày ghi nhận',
    usualSupportCondition: 'Đây là mục tiêu theo dõi sức khỏe, không phải bài luyện tăng lượng ăn.',
    difficultyLabel: 'Theo dõi sức khỏe',
    sourceSymptoms: ['Táo bón / đầy hơi', 'Cáu gắt / tỳ bụng'],
    materialIds: ['sol-gi-1'],
    activityIds: [],
  },
  {
    id: 'goal-emo-bedtime-routine',
    version: 1,
    problemId: 'emotion-sleep',
    category: 'skill',
    title: 'Thực hành chuỗi chuẩn bị đi ngủ êm dịu theo trình tự hình',
    observableBehavior:
      'Trẻ làm quen thứ tự các bước chuẩn bị ngủ trên thẻ hình và phối hợp từng bước ngoài đời trước giờ lên giường.',
    passCriteria: 'Trẻ đi qua các bước sinh hoạt tối với nhịp êm dịu, tắt màn hình trước giờ ngủ.',
    measurementMode: 'steps',
    measurementUnit: 'bước',
    usualSupportCondition: 'Ánh sáng dịu, tắt màn hình 45 phút trước giờ ngủ; giữ giờ cố định.',
    difficultyLabel: 'Cơ bản (3 bước tối)',
    sourceSymptoms: [
      'Khó ngủ / tỉnh đêm',
      'Chống đối giờ ngủ / dậy sớm',
      'Lo âu nơi lạ',
      'Cơn Meltdown / Shutdown',
    ],
    materialIds: ['sol-emo-2', 'sol-emo-1', 'sol-sleep-1', 'sol-sleep-2'],
    activityIds: ['emotion-bedtime-sequence'],
  },
  {
    id: 'goal-loud-heavy-work',
    version: 1,
    problemId: 'loud-force',
    category: 'skill',
    title: 'Nạp cảm giác bản thể & Điều chỉnh âm lượng 5 mức, Bàn tay dịu dàng',
    observableBehavior:
      'Trẻ thực hiện Heavy Work 10–15p trước lúc cần yên tĩnh, nhìn thước âm lượng 0–4 và chạm vai xin phép thay vì hét/xô đẩy.',
    passCriteria: 'Hạ giọng theo nhắc nhở mức 2 và giữ lực tay êm dịu trong hoạt động chung.',
    measurementMode: 'counts',
    measurementUnit: 'lần điều chỉnh',
    usualSupportCondition:
      'Dùng bảng âm lượng 5 mức (Xanh dương → Đỏ), không quát to át tiếng con.',
    difficultyLabel: 'Cơ bản (Hạ tông + Heavy Work)',
    sourceSymptoms: [
      'Nói hét quá to nơi yên tĩnh',
      'Ôm siết / xô đẩy mạnh tay',
      'Chen giọng / giật đồ bạn',
    ],
    materialIds: ['sol-loud-1', 'sol-loud-2', 'sol-loud-3'],
    activityIds: ['sensory-rest-choice'],
  },
  {
    id: 'goal-sib-safe-regulation',
    version: 1,
    problemId: 'self-injury',
    category: 'health-monitoring',
    title: 'Chặn lực an toàn tức thời, Kiểm tra đau ẩn & Hạ tải cảnh báo sớm',
    observableBehavior:
      'Phụ huynh nhận biết sớm dấu hiệu Rumbling, luồn gối/tay bảo vệ không ghì chặt, kiểm tra đau thực thể ẩn và giảm tải giác quan.',
    passCriteria:
      'Giữ an toàn vật lý cho con không thương tích và ghi nhận nguyên nhân kích hoạt sau cơn.',
    measurementMode: 'counts',
    measurementUnit: 'lần xử trí an toàn',
    usualSupportCondition: 'Ưu tiên kiểm tra đau răng/tai/táo bón và giữ giọng trầm cực ngắn.',
    difficultyLabel: 'An toàn ưu tiên số 1',
    sourceSymptoms: [
      'Đập đầu / tự tát mặt',
      'Cắn tay / cấu xé da',
      'Dấu hiệu sắp bùng nổ (Rumbling)',
    ],
    materialIds: ['sol-sib-1', 'sol-sib-2'],
    activityIds: [],
  },
];

export const REFERENCE_ONLY_MATERIAL_IDS: readonly string[] = [
  'sol-comm-1',
  'sol-comm-3',
  'sol-rep-1',
  'sol-rep-2',
  'sol-rep-3',
  'sol-sen-1',
  'sol-sen-2',
  'sol-gi-1',
  'sol-gi-2',
  'sol-gi-3',
  'sol-gi-4',
  'sol-emo-1',
  'sol-emo-2',
  'sol-sleep-1',
  'sol-sleep-2',
  'sol-loud-1',
  'sol-loud-2',
  'sol-loud-3',
  'sol-sib-1',
  'sol-sib-2',
];

export const RECOMMENDATION_RULES: RecommendationRule[] = [
  {
    id: 'rule-comm-choice-aac',
    problemId: 'communication',
    symptomTags: ['Chậm nói / nhại lời', 'Ít phản hồi tên gọi'],
    goalIds: ['goal-comm-choice-aac'],
    materialIds: ['sol-comm-2'],
    activityIds: ['comm-what-to-play', 'comm-point-need'],
    referenceOnlyMaterialIds: ['sol-comm-1'],
    rationale:
      'Con cần công cụ bày tỏ lựa chọn rõ ràng bằng thẻ hình, chỉ tay hoặc từ ngắn trước khi tăng áp lực nói câu dài.',
  },
  {
    id: 'rule-comm-joint-turn',
    problemId: 'communication',
    symptomTags: ['Né giao tiếp mắt', 'Ít phản hồi tên gọi'],
    goalIds: ['goal-comm-joint-turn'],
    materialIds: ['sol-comm-1', 'sol-comm-3'],
    activityIds: ['comm-greet-wave', 'social-peekaboo'],
    referenceOnlyMaterialIds: ['sol-comm-1', 'sol-comm-3'],
    rationale:
      'Chơi mặt-đối-mặt theo lượt ngắn và chờ 3 giây giúp con kết nối tự nhiên không bị dồn dập.',
  },
  {
    id: 'rule-rep-match-transition',
    problemId: 'repetitive',
    symptomTags: ['Căng thẳng khi đổi việc', 'Xếp hàng / xoay bánh', 'Vẫy tay / nhón chân'],
    goalIds: ['goal-rep-match-transition'],
    materialIds: ['sol-cog-socks', 'sol-rep-1', 'sol-rep-2', 'sol-rep-3'],
    activityIds: ['cog-match-socks', 'self-care-tidy-toys', 'social-build-block'],
    referenceOnlyMaterialIds: ['sol-rep-1', 'sol-rep-2', 'sol-rep-3'],
    rationale:
      'Ghép đôi trực quan kết hợp lịch thẻ Bây giờ – Tiếp theo và tham gia chơi luân phiên giúp con dự đoán và chuyển việc êm hơn.',
  },
  {
    id: 'rule-sen-calm-notice',
    problemId: 'sensory',
    symptomTags: ['Bịt tai vì tiếng ồn', 'Khó chịu mác vải', 'Nhìn đèn / ít cảm giác đau'],
    goalIds: ['goal-sen-calm-notice'],
    materialIds: ['sol-sen-1', 'sol-sen-2'],
    activityIds: ['sensory-rest-choice'],
    referenceOnlyMaterialIds: ['sol-sen-1', 'sol-sen-2'],
    rationale:
      'Kết hợp hướng dẫn Góc yên tĩnh với bài Con chọn cách nghỉ để con biết báo khi thấy ồn hoặc quá tải.',
  },
  {
    id: 'rule-feeding-meal-comms',
    problemId: 'feeding-gi',
    symptomTags: ['Kén ăn theo màu/vị', 'Sợ kết cấu / nôn ọe'],
    goalIds: ['goal-feeding-meal-comms'],
    materialIds: ['sol-gi-2', 'sol-gi-3', 'sol-gi-4'],
    activityIds: ['feeding-meal-needs'],
    referenceOnlyMaterialIds: ['sol-gi-2', 'sol-gi-3', 'sol-gi-4'],
    rationale:
      'Kết hợp giải mẫn cảm 6 nấc SOS, Khay 80/20, Food Chaining & vận động miệng ngoài bữa ăn giúp con tiếp cận món mới không áp lực.',
  },
  {
    id: 'rule-feeding-gi-monitoring',
    problemId: 'feeding-gi',
    symptomTags: ['Táo bón / đầy hơi', 'Cáu gắt / tỳ bụng'],
    goalIds: ['goal-feeding-gi-monitoring'],
    materialIds: ['sol-gi-1'],
    activityIds: [],
    referenceOnlyMaterialIds: ['sol-gi-1'],
    rationale:
      'Các dấu hiệu đau bụng, táo bón cần được ghi nhận riêng theo thang Bristol để theo dõi sức khỏe và trao đổi bác sĩ nhi khi cần.',
  },
  {
    id: 'rule-emo-bedtime-routine',
    problemId: 'emotion-sleep',
    symptomTags: [
      'Khó ngủ / tỉnh đêm',
      'Chống đối giờ ngủ / dậy sớm',
      'Lo âu nơi lạ',
      'Cơn Meltdown / Shutdown',
    ],
    goalIds: ['goal-emo-bedtime-routine'],
    materialIds: ['sol-emo-2', 'sol-emo-1', 'sol-sleep-1', 'sol-sleep-2'],
    activityIds: ['emotion-bedtime-sequence'],
    referenceOnlyMaterialIds: ['sol-emo-1', 'sol-emo-2', 'sol-sleep-1', 'sol-sleep-2'],
    rationale:
      'Tái thiết lập nhịp sinh học sáng, phòng ngủ thân thiện giác quan, Bedtime Pass / Fading & quy trình hạ nhiệt 4 bước an toàn.',
  },
  {
    id: 'rule-loud-heavy-work',
    problemId: 'loud-force',
    symptomTags: [
      'Nói hét quá to nơi yên tĩnh',
      'Ôm siết / xô đẩy mạnh tay',
      'Chen giọng / giật đồ bạn',
    ],
    goalIds: ['goal-loud-heavy-work'],
    materialIds: ['sol-loud-1', 'sol-loud-2', 'sol-loud-3'],
    activityIds: ['sensory-rest-choice'],
    referenceOnlyMaterialIds: ['sol-loud-1', 'sol-loud-2', 'sol-loud-3'],
    rationale:
      'Nạp cảm giác bản thể Heavy Work, trực quan hóa thước âm lượng 5 mức & dạy Bàn tay dịu dàng giúp con tự điều chỉnh tự nhiên.',
  },
  {
    id: 'rule-sib-safe-regulation',
    problemId: 'self-injury',
    symptomTags: ['Đập đầu / tự tát mặt', 'Cắn tay / cấu xé da', 'Dấu hiệu sắp bùng nổ (Rumbling)'],
    goalIds: ['goal-sib-safe-regulation'],
    materialIds: ['sol-sib-1', 'sol-sib-2'],
    activityIds: [],
    referenceOnlyMaterialIds: ['sol-sib-1', 'sol-sib-2'],
    rationale:
      'Chặn lực an toàn tức thời không ghì chặt, ưu tiên kiểm tra đau thực thể ẩn và đọc sớm dấu hiệu Rumbling trước bùng nổ.',
  },
];

export function getGoalDefinitionById(goalId: string): GoalDefinition | undefined {
  return GOAL_DEFINITIONS.find((goal) => goal.id === goalId);
}

export function isReferenceOnlyMaterial(materialId: string): boolean {
  return REFERENCE_ONLY_MATERIAL_IDS.includes(materialId);
}

export function getRecommendationsForAssessment(input: {
  selectedProblemIds: ProblemId[];
  observedSymptoms?: string[];
  capabilities?: ChildCapabilities;
}): RecommendationMatch[] {
  const { selectedProblemIds, observedSymptoms = [] } = input;
  if (selectedProblemIds.length === 0) {
    return [];
  }

  const symptomSet = new Set(observedSymptoms);
  const matches: RecommendationMatch[] = [];

  for (const rule of RECOMMENDATION_RULES) {
    if (!selectedProblemIds.includes(rule.problemId)) {
      continue;
    }
    const matchedSymptoms = rule.symptomTags.filter((tag) => symptomSet.has(tag));
    for (const goalId of rule.goalIds) {
      const goal = getGoalDefinitionById(goalId);
      if (!goal) {
        continue;
      }
      matches.push({
        ruleId: rule.id,
        problemId: rule.problemId,
        goal,
        rationale: rule.rationale,
        materialIds: [...rule.materialIds],
        activityIds: [...rule.activityIds],
        referenceOnlyMaterialIds: [...rule.referenceOnlyMaterialIds],
        matchedSymptoms,
      });
    }
  }

  return matches;
}

export function getRecommendedMaterialIds(problemIds: ProblemId[]): string[] {
  const ids = new Set<string>();
  for (const rule of RECOMMENDATION_RULES) {
    if (!problemIds.includes(rule.problemId)) {
      continue;
    }
    for (const materialId of rule.materialIds) {
      ids.add(materialId);
    }
  }
  return Array.from(ids);
}

export function getRecommendedActivityIds(problemIds: ProblemId[]): string[] {
  const ids = new Set<string>();
  for (const rule of RECOMMENDATION_RULES) {
    if (!problemIds.includes(rule.problemId)) {
      continue;
    }
    for (const activityId of rule.activityIds) {
      ids.add(activityId);
    }
  }
  return Array.from(ids);
}
