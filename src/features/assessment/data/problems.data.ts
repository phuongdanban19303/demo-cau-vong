import type {
  DemoPreset,
  FeedingScienceNote,
  FeedingSymptomOption,
  ProblemDomain,
} from '../types/problem.types';

export const PROBLEM_DOMAINS: ProblemDomain[] = [
  {
    id: 'communication',
    title: 'Hạn chế giao tiếp và tương tác xã hội',
    shortTitle: 'Giao tiếp & Xã hội',
    parentBenefit: 'Giúp con quay đầu khi gọi tên, nhìn mắt & chỉ tay',
    summary: 'Ít quay đầu khi gọi tên, né tránh ánh mắt, chậm nói hoặc ít chỉ tay.',
    symptoms: ['Ít phản hồi tên gọi', 'Né giao tiếp mắt', 'Chậm nói / nhại lời'],
    recommendedMethod: 'NDBIs / ESDM + Quick-AAC',
  },
  {
    id: 'repetitive',
    title: 'Hành vi lặp lại và cứng nhắc thói quen',
    shortTitle: 'Hành vi lặp lại',
    parentBenefit: 'Giúp con chuyển hoạt động êm ái, giảm bám lịch cứng',
    summary: 'Động tác định hình, xếp đồ thành hàng và căng thẳng khi thay đổi lịch.',
    symptoms: ['Vẫy tay / nhón chân', 'Xếp hàng / xoay bánh', 'Căng thẳng khi đổi việc'],
    recommendedMethod: 'TEACCH + Visual Timer',
  },
  {
    id: 'sensory',
    title: 'Rối loạn xử lý giác quan',
    shortTitle: 'Xử lý giác quan',
    parentBenefit: 'Giúp con điều hòa tiếng ồn, ánh sáng & xúc giác',
    summary: 'Quá nhạy với tiếng ồn/vải áo hoặc ít cảm giác đau, thích nhìn đèn/quạt.',
    symptoms: ['Bịt tai vì tiếng ồn', 'Khó chịu mác vải', 'Nhìn đèn / ít cảm giác đau'],
    recommendedMethod: 'Sensory Diet + Góc yên tĩnh',
  },
  {
    id: 'feeding-gi',
    title: 'Vấn đề về ăn uống và tiêu hóa',
    shortTitle: 'Ăn uống & Tiêu hóa',
    parentBenefit: 'Giảm kén ăn theo màu/rau & hỗ trợ tiêu hóa êm dịu',
    summary: 'Chỉ ăn món trắng/be (cơm, mì), từ chối rau xanh và dễ táo bón, đầy hơi.',
    symptoms: ['Chỉ ăn cơm/mì trắng', 'Từ chối rau / sợ món mới', 'Hay táo bón / đầy bụng'],
    recommendedMethod: 'SOS 6 nấc + Food Chaining + Bristol',
  },
  {
    id: 'emotion-sleep',
    title: 'Bất ổn tâm lý, cảm xúc và giấc ngủ',
    shortTitle: 'Cảm xúc & Giấc ngủ',
    parentBenefit: 'Hạ nhiệt cơn Meltdown an toàn & vào giấc ngủ dễ hơn',
    summary: 'Dễ lo âu khi đổi môi trường, bùng nổ meltdown/shutdown và khó ngủ đêm.',
    symptoms: ['Lo âu nơi lạ', 'Cơn Meltdown / Shutdown', 'Khó ngủ / tỉnh đêm'],
    recommendedMethod: 'SOS 4 bước + Vệ sinh giấc ngủ',
  },
];

export const DEMO_PRESETS: DemoPreset[] = [
  {
    id: 'preset-feeding-selective',
    label: 'Bé chỉ ăn cơm/mì, kén rau',
    description: 'Luồng Demo 5 bước từ nghiên cứu kén ăn',
    problemIds: ['feeding-gi'],
  },
  {
    id: 'preset-toddler-speech-gi',
    label: 'Bé 2–3 tuổi: Chậm nói & kén ăn',
    description: 'Giao tiếp + Ăn uống & Tiêu hóa',
    problemIds: ['communication', 'feeding-gi'],
  },
  {
    id: 'preset-preschool-sensory-meltdown',
    label: 'Bé 4–5 tuổi: Nhạy âm thanh & Meltdown',
    description: 'Lặp lại + Giác quan + Cảm xúc',
    problemIds: ['repetitive', 'sensory', 'emotion-sleep'],
  },
];

export const FEEDING_SYMPTOM_OPTIONS: FeedingSymptomOption[] = [
  {
    id: 'beige-diet',
    label: 'Chỉ ăn món màu trắng/be (cơm trắng, mì trơn, bánh mì, đồ chiên giòn)',
  },
  {
    id: 'reject-veggies',
    label: 'Từ chối mạnh rau xanh, trái cây tươi hoặc món xào trộn nhiều nguyên liệu',
  },
  {
    id: 'no-touching',
    label: 'Không chịu để hai món chạm nhau trên đĩa, đòi đúng hình dáng/hãng quen',
  },
  {
    id: 'gag-reaction',
    label: 'Nôn ọe, quay mặt hoặc khóc khi ngửi mùi, nhìn thấy hay bị ép nếm món mới',
  },
  {
    id: 'constipation-gi',
    label: 'Hay táo bón, đi tiêu khó, đầy hơi hoặc đau bụng âm ỉ',
  },
];

export const FEEDING_SCIENCE_NOTE: FeedingScienceNote = {
  causeTitle: 'Vì sao con lại kén ăn như vậy?',
  explanation:
    'Theo nghiên cứu (Mayes & Zickgraf, 2019; McElhanon et al., 2014), khoảng 70,4% trẻ phổ tự kỷ gặp khó khăn ăn uống và 92% ưu tiên nhóm tinh bột màu trắng/be (cơm, mì, bánh quy), kèm nguy cơ táo bón cao gấp 3,9 lần. Nguyên nhân chính là quá tải 5 giác quan cùng lúc (mùi, màu, kết cấu lợn cợn), nhu cầu thức ăn ổn định dễ đoán hoặc cơ nhai nuốt còn yếu — hoàn toàn không phải do con bướng hay lỗi của bố mẹ.',
  medicalRedFlags: [
    'Ăn dưới 10–15 món hoặc bỏ hoàn toàn một nhóm chất',
    'Chậm tăng cân, sụt cân hoặc hay nôn ói khi nuốt',
    'Táo bón kéo dài trên 2 tuần → nên khám Bác sĩ Nhi tiêu hóa / Dinh dưỡng & chuyên viên OT/SLP',
  ],
};
