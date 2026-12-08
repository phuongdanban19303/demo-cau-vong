import type {
  AssessmentAnswerValue,
  ChildCapabilities,
  CommunicationLevel,
  AdultSupportPreference,
  ProblemId,
  VisualSupportLevel,
} from '@/types/care';

export interface ObservationQuestion {
  id: string;
  problemId: ProblemId;
  symptomTag: string;
  prompt: string;
  hint: string;
}

export const OBSERVATION_ANSWER_OPTIONS: Array<{
  value: AssessmentAnswerValue;
  label: string;
}> = [
  { value: 'often', label: 'Thường xuyên' },
  { value: 'sometimes', label: 'Thỉnh thoảng' },
  { value: 'no-issue', label: 'Không thấy khó khăn' },
  { value: 'not-observed', label: 'Chưa quan sát' },
  { value: 'unknown', label: 'Chưa rõ' },
];

export const OBSERVATION_QUESTIONS: ObservationQuestion[] = [
  {
    id: 'comm-speech',
    problemId: 'communication',
    symptomTag: 'Chậm nói / nhại lời',
    prompt: 'Con ít nói từ mới, hay nhại lại lời hoặc khó tự bày tỏ điều muốn bằng lời/thẻ?',
    hint: 'Quan sát khi con muốn đồ chơi, đồ ăn hoặc cần gọi người lớn.',
  },
  {
    id: 'comm-name-eye',
    problemId: 'communication',
    symptomTag: 'Ít phản hồi tên gọi',
    prompt: 'Khi gọi tên 1–2 lần ở khoảng cách gần, con ít quay đầu hoặc ít nhìn theo ánh mắt?',
    hint: 'Chọn Chưa quan sát nếu bố mẹ chưa thử trong môi trường yên tĩnh.',
  },
  {
    id: 'rep-transition',
    problemId: 'repetitive',
    symptomTag: 'Căng thẳng khi đổi việc',
    prompt: 'Con dễ căng thẳng, khóc hoặc phản kháng khi phải dừng trò đang chơi để chuyển việc?',
    hint: 'Ví dụ chuyển từ xem hoạt hình sang tắm hoặc dọn đồ chơi.',
  },
  {
    id: 'rep-routine',
    problemId: 'repetitive',
    symptomTag: 'Xếp hàng / xoay bánh',
    prompt: 'Con thường xếp đồ thành hàng dài, xoay bánh xe hoặc lặp lại một thao tác cố định?',
    hint: 'Giúp gợi ý hoạt động mở rộng nhẹ nhàng từ sở thích của con.',
  },
  {
    id: 'sen-noise',
    problemId: 'sensory',
    symptomTag: 'Bịt tai vì tiếng ồn',
    prompt:
      'Con hay bịt tai, giật mình hoặc né tránh khi gặp tiếng máy, đám đông hay ánh sáng mạnh?',
    hint: 'Gợi ý các cách báo nghỉ và góc yên tĩnh an toàn.',
  },
  {
    id: 'feeding-picky',
    problemId: 'feeding-gi',
    symptomTag: 'Kén ăn theo màu/vị',
    prompt: 'Con rất kén theo màu, mùi hoặc kết cấu món ăn, dễ khó chịu hoặc hất bát trong bữa?',
    hint: 'Chỉ để gợi ý giao tiếp nhu cầu bữa ăn, không ép ăn nhiều.',
  },
  {
    id: 'gi-constipation',
    problemId: 'feeding-gi',
    symptomTag: 'Táo bón / đầy hơi',
    prompt: 'Con hay táo bón, đầy hơi, tỳ bụng hoặc cáu gắt khó chịu liên quan tiêu hóa?',
    hint: 'Mục này tách riêng để theo dõi sức khỏe và hỏi bác sĩ nhi khi cần.',
  },
  {
    id: 'emo-sleep',
    problemId: 'emotion-sleep',
    symptomTag: 'Khó ngủ / tỉnh đêm',
    prompt: 'Con khó vào giấc buổi tối, hay tỉnh giấc đêm hoặc bùng nổ cơn căng thẳng khi mệt?',
    hint: 'Gợi ý chuỗi chuẩn bị ngủ không màn hình và hạ nhiệt an toàn.',
  },
  {
    id: 'loud-voice',
    problemId: 'loud-force',
    symptomTag: 'Nói hét quá to nơi yên tĩnh',
    prompt: 'Con hay nói oang oang, hét lớn hoặc ôm siết, xô đẩy mạnh tay chưa kiểm soát lực?',
    hint: 'Gợi ý nạp cảm giác bản thể (Heavy Work), thước đo âm lượng 5 mức & Bàn tay dịu dàng.',
  },
  {
    id: 'sib-safety',
    problemId: 'self-injury',
    symptomTag: 'Đập đầu / tự tát mặt',
    prompt: 'Con có hành vi đập đầu, cắn tay, cấu da hoặc căng gồng trước cơn bùng nổ?',
    hint: 'Ưu tiên chặn lực an toàn tức thời, kiểm tra đau thực thể ẩn và giảm tải giác quan.',
  },
];

export const COMMUNICATION_LEVEL_OPTIONS: Array<{
  value: CommunicationLevel;
  label: string;
}> = [
  { value: 'pre-verbal', label: 'Chủ yếu kéo tay / phát âm chưa rõ từ' },
  { value: 'gestures-cards', label: 'Chỉ tay, cử chỉ hoặc dùng thẻ hình' },
  { value: 'short-phrases', label: 'Nói từ đơn hoặc cụm 2–3 từ' },
  { value: 'sentences', label: 'Nói được câu ngắn nhưng còn ngại tương tác' },
  { value: 'unknown', label: 'Chưa rõ / Chưa quan sát' },
];

export const VISUAL_SUPPORT_OPTIONS: Array<{
  value: VisualSupportLevel;
  label: string;
}> = [
  { value: 'needs-real-objects', label: 'Cần đồ vật thật trước mặt' },
  { value: 'two-cards', label: 'Chọn dễ nhất với 2 thẻ ảnh lớn' },
  { value: 'multi-cards', label: 'Xem được chuỗi 3+ thẻ hoặc xếp trình tự' },
  { value: 'short-text', label: 'Đọc được chữ ngắn kèm hình' },
  { value: 'unknown', label: 'Chưa rõ / Chưa quan sát' },
];

export const ADULT_SUPPORT_OPTIONS: Array<{
  value: AdultSupportPreference;
  label: string;
}> = [
  { value: 'full-together', label: 'Cần bố mẹ ngồi sát, làm mẫu từng bước' },
  { value: 'light-cue', label: 'Chỉ cần nhắc nhẹ bằng lời hoặc chỉ tay' },
  { value: 'mostly-independent', label: 'Con tự thao tác tốt khi đã quen nhịp' },
  { value: 'unknown', label: 'Chưa rõ / Chưa quan sát' },
];

export function deriveAssessmentSummary(answers: Record<string, AssessmentAnswerValue>): {
  selectedProblemIds: ProblemId[];
  observedSymptoms: string[];
} {
  const problemSet = new Set<ProblemId>();
  const symptomSet = new Set<string>();

  for (const q of OBSERVATION_QUESTIONS) {
    const answer = answers[q.id];
    if (answer === 'often' || answer === 'sometimes') {
      problemSet.add(q.problemId);
      symptomSet.add(q.symptomTag);
    }
  }

  return {
    selectedProblemIds: Array.from(problemSet),
    observedSymptoms: Array.from(symptomSet),
  };
}

export function getSelectedCommunicationLevels(
  capabilities: ChildCapabilities
): CommunicationLevel[] {
  const fromArray = Array.isArray(capabilities.communicationLevels)
    ? capabilities.communicationLevels.filter((level) => level !== 'unknown')
    : [];
  if (fromArray.length > 0) {
    return Array.from(new Set(fromArray));
  }
  return capabilities.communicationLevel !== 'unknown' ? [capabilities.communicationLevel] : [];
}

export function toggleCommunicationLevel(
  capabilities: ChildCapabilities,
  target: CommunicationLevel
): ChildCapabilities {
  if (target === 'unknown') {
    return {
      ...capabilities,
      communicationLevel: 'unknown',
      communicationLevels: [],
    };
  }
  const current = getSelectedCommunicationLevels(capabilities);
  const exists = current.includes(target);
  const nextList = exists ? current.filter((item) => item !== target) : [...current, target];
  return {
    ...capabilities,
    communicationLevel: nextList[nextList.length - 1] ?? 'unknown',
    communicationLevels: nextList,
  };
}

export function isCapabilitiesStarted(capabilities: ChildCapabilities): boolean {
  return (
    getSelectedCommunicationLevels(capabilities).length > 0 ||
    capabilities.visualSupport !== 'unknown' ||
    capabilities.adultSupport !== 'unknown'
  );
}
