import type { DemoPreset, ProblemDomain } from '../types/problem.types';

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
    title: 'Kén ăn cực độ & Táo bón / Tiêu hóa',
    shortTitle: 'Ăn uống & Tiêu hóa',
    parentBenefit: 'Mở rộng thực đơn từng nấc SOS, nối chuỗi món giòn & cắt táo bón',
    summary:
      'Chỉ ăn 3–5 món quen (cơm trắng, đồ giòn màu be), sợ kết cấu lạ/nôn ọe hoặc táo bón, đầy hơi.',
    symptoms: [
      'Kén ăn theo màu/vị',
      'Sợ kết cấu / nôn ọe',
      'Táo bón / đầy hơi',
      'Cáu gắt / tỳ bụng',
    ],
    recommendedMethod: 'SOS Feeding 6 nấc + Food Chaining + Bristol',
  },
  {
    id: 'emotion-sleep',
    title: 'Rối loạn giấc ngủ & Bất ổn cảm xúc ban ngày',
    shortTitle: 'Cảm xúc & Giấc ngủ',
    parentBenefit: 'Lùi giờ ngủ êm ái, giảm thức đêm & hạ nhiệt cơn Meltdown',
    summary:
      'Trằn trọc 30–60p+, chống đối giờ ngủ, tỉnh giữa đêm, dậy quá sớm hoặc dễ bùng nổ ban ngày.',
    symptoms: [
      'Khó ngủ / tỉnh đêm',
      'Chống đối giờ ngủ / dậy sớm',
      'Lo âu nơi lạ',
      'Cơn Meltdown / Shutdown',
    ],
    recommendedMethod: 'Bedtime Pass + Fading + Hạ nhiệt 4 bước',
  },
  {
    id: 'loud-force',
    title: 'Hành vi Ồn ào — To tiếng & Mạnh tay không phù hợp',
    shortTitle: 'Ồn ào & Mạnh tay',
    parentBenefit: 'Điều chỉnh âm lượng 5 mức, nạp bản thể an toàn & Bàn tay dịu dàng',
    summary:
      'Nói hét quá to nơi yên tĩnh, ôm siết/xô đẩy mạnh tay thiếu kiểm soát lực, chen giọng hoặc giật đồ.',
    symptoms: [
      'Nói hét quá to nơi yên tĩnh',
      'Ôm siết / xô đẩy mạnh tay',
      'Chen giọng / giật đồ bạn',
    ],
    recommendedMethod: 'Heavy Work + Thước âm lượng 5 mức + Bàn tay dịu dàng',
  },
  {
    id: 'self-injury',
    title: 'Hành vi Tự làm đau & Cảnh báo bùng nổ',
    shortTitle: 'Tự làm đau',
    parentBenefit: 'Chặn lực an toàn tức thời, tìm đau ẩn & hạ tải trước cơn Rumbling',
    summary:
      'Đập đầu, tự tát má, cắn mu bàn tay/môi, cấu xé da hoặc có dấu hiệu căng gồng trước bùng nổ.',
    symptoms: ['Đập đầu / tự tát mặt', 'Cắn tay / cấu xé da', 'Dấu hiệu sắp bùng nổ (Rumbling)'],
    recommendedMethod: 'Chặn lực an toàn + Kiểm tra đau ẩn & Áp lực sâu',
  },
];

export const DEMO_PRESETS: DemoPreset[] = [
  {
    id: 'preset-toddler-speech-gi',
    label: 'Bé 2–3 tuổi: Chậm nói & kén ăn',
    description: 'Giao tiếp + Ăn uống & Tiêu hóa',
    problemIds: ['communication', 'feeding-gi'],
  },
  {
    id: 'preset-preschool-sensory-meltdown',
    label: 'Bé 4–5 tuổi: Nhạy âm thanh & Giấc ngủ',
    description: 'Lặp lại + Giác quan + Cảm xúc & Giấc ngủ',
    problemIds: ['repetitive', 'sensory', 'emotion-sleep'],
  },
  {
    id: 'preset-loud-self-safety',
    label: 'Bé tăng tìm cảm giác bản thể & bùng nổ',
    description: 'Ồn ào Mạnh tay + Tự làm đau + Giác quan',
    problemIds: ['loud-force', 'self-injury', 'sensory'],
  },
];
