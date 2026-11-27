import type { ProblemId } from '@/features/assessment';
import type { DomainProgressPoint, Timeframe, TimeframeMetrics } from '../types/progress.types';

export const TIMEFRAME_METRICS: Record<Timeframe, TimeframeMetrics> = {
  week: {
    timeframe: 'week',
    label: 'Theo Tuần',
    completionRate: 72,
    sessionsCount: 11,
    meltdownReductionPercent: 18,
    interactionGainPercent: 22,
    series: [
      { label: 'T2', interactionScore: 38, meltdownLevel: 65 },
      { label: 'T3', interactionScore: 42, meltdownLevel: 60 },
      { label: 'T4', interactionScore: 46, meltdownLevel: 55 },
      { label: 'T5', interactionScore: 50, meltdownLevel: 52 },
      { label: 'T6', interactionScore: 55, meltdownLevel: 48 },
      { label: 'T7', interactionScore: 60, meltdownLevel: 44 },
      { label: 'CN', interactionScore: 64, meltdownLevel: 40 },
    ],
  },
  month: {
    timeframe: 'month',
    label: 'Theo Tháng',
    completionRate: 84,
    sessionsCount: 42,
    meltdownReductionPercent: 41,
    interactionGainPercent: 48,
    series: [
      { label: 'Tuần 1', interactionScore: 35, meltdownLevel: 70 },
      { label: 'Tuần 2', interactionScore: 48, meltdownLevel: 56 },
      { label: 'Tuần 3', interactionScore: 61, meltdownLevel: 43 },
      { label: 'Tuần 4', interactionScore: 74, meltdownLevel: 32 },
    ],
  },
  year: {
    timeframe: 'year',
    label: 'Theo Năm',
    completionRate: 91,
    sessionsCount: 312,
    meltdownReductionPercent: 68,
    interactionGainPercent: 76,
    series: [
      { label: 'Q1', interactionScore: 34, meltdownLevel: 72 },
      { label: 'Q2', interactionScore: 52, meltdownLevel: 52 },
      { label: 'Q3', interactionScore: 70, meltdownLevel: 34 },
      { label: 'Q4', interactionScore: 84, meltdownLevel: 21 },
    ],
  },
};

export const DOMAIN_IMPACT_BASELINE: Record<ProblemId, DomainProgressPoint> = {
  communication: {
    problemId: 'communication',
    label: 'Giao tiếp & Xã hội',
    beforeScore: 32,
    afterScore: 74,
    highlight: 'Quay đầu khi gọi tên và chủ động chỉ tay chọn đồ vật.',
  },
  repetitive: {
    problemId: 'repetitive',
    label: 'Hành vi lặp lại',
    beforeScore: 35,
    afterScore: 78,
    highlight: 'Chuyển hoạt động êm ái nhờ thẻ TEACCH & báo trước 5p.',
  },
  sensory: {
    problemId: 'sensory',
    label: 'Xử lý giác quan',
    beforeScore: 40,
    afterScore: 76,
    highlight: 'Tự vào Góc yên tĩnh khi quá tải tiếng ồn thay vì hoảng loạn.',
  },
  'feeding-gi': {
    problemId: 'feeding-gi',
    label: 'Ăn uống & Tiêu hóa',
    beforeScore: 38,
    afterScore: 72,
    highlight: 'Theo dõi táo bón qua thang Bristol và thử thêm 3 món mới.',
  },
  'emotion-sleep': {
    problemId: 'emotion-sleep',
    label: 'Cảm xúc & Giấc ngủ',
    beforeScore: 30,
    afterScore: 75,
    highlight: 'Hạ nhiệt Meltdown nhanh hơn và vào giấc buổi tối ổn định.',
  },
};
