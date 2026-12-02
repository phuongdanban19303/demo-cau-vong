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
    title: 'Vấn đề về ăn uống và tiêu hóa',
    shortTitle: 'Ăn uống & Tiêu hóa',
    parentBenefit: 'Giảm kén ăn & phát hiện sớm khó chịu đường ruột',
    summary: 'Kén ăn chọn lọc theo kết cấu/màu sắc, dễ táo bón, đầy hơi hoặc trào ngược.',
    symptoms: ['Kén ăn theo màu/vị', 'Táo bón / đầy hơi', 'Cáu gắt / tỳ bụng'],
    recommendedMethod: 'Nhật ký Bristol + Làm quen vị',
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
