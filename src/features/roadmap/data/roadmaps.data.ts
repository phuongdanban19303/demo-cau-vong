import { PROBLEM_DOMAINS, type ProblemId } from '@/features/assessment';
import { getActivityById } from '@/features/activities';
import { SOS_SAFE_STEPS } from '@/features/safety-sos';
import type { GoalDefinition } from '@/types/care';
import type {
  ChildResponse,
  PresetRoadmapDefinition,
  RoadmapDuration,
  SlotTimeWindow,
  TaskTimingMode,
  TimeSlot,
  TimetableTask,
} from '../types/roadmap.types';

export const WEEKDAYS = ['Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7', 'CN'] as const;

export const WEEKDAY_SHORT_LABELS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'] as const;

export const TIME_SLOTS: Array<{ key: TimeSlot; label: string }> = [
  { key: 'morning', label: 'Sáng' },
  { key: 'noon', label: 'Trưa' },
  { key: 'afternoon', label: 'Chiều' },
  { key: 'evening', label: 'Tối' },
];

export const DEFAULT_SLOT_TIME_WINDOWS: Record<TimeSlot, SlotTimeWindow> = {
  morning: { start: '08:00', end: '09:00' },
  noon: { start: '12:00', end: '13:00' },
  afternoon: { start: '16:30', end: '17:30' },
  evening: { start: '19:30', end: '20:30' },
};

export function formatSlotWindowLabel(slot: TimeSlot, window?: SlotTimeWindow): string {
  const meta = TIME_SLOTS.find((s) => s.key === slot);
  const label = meta ? `Buổi ${meta.label}` : 'Buổi Tối';
  if (window?.start && window?.end) {
    return `${label} · ${window.start}–${window.end}`;
  }
  return label;
}

export interface DailyFixedRoutine {
  id: string;
  slot: TimeSlot;
  title: string;
  activityId?: string;
}

export const DAILY_FIXED_ROUTINES: DailyFixedRoutine[] = [
  {
    id: 'routine-shoes',
    slot: 'morning',
    title: 'Cất giày khi về nhà',
    activityId: 'self-care-shoes',
  },
  {
    id: 'routine-wash',
    slot: 'afternoon',
    title: 'Rửa tay sạch trước khi ăn',
    activityId: 'self-care-wash-hands',
  },
  { id: 'routine-sleep', slot: 'evening', title: 'Tắt màn hình 45p trước ngủ' },
];

export interface RoadmapStageInfo {
  stageNumber: 1 | 2 | 3;
  shortLabel: string;
  label: string;
}

export function getRoadmapStageForWeek(weekNumber: number): RoadmapStageInfo {
  if (weekNumber <= 1) {
    return {
      stageNumber: 1,
      shortLabel: 'Giai đoạn 1: Làm quen & Tạo nếp',
      label: 'Giai đoạn 1: Làm quen & Tạo nếp ngắn mỗi ngày (5–8p)',
    };
  }
  if (weekNumber <= 3) {
    return {
      stageNumber: 2,
      shortLabel: 'Giai đoạn 2: Luyện đều & Mở rộng',
      label: 'Giai đoạn 2: Luyện ngắn mỗi ngày & Mở rộng kỹ năng',
    };
  }
  return {
    stageNumber: 3,
    shortLabel: 'Giai đoạn 3: Duy trì & Tự lập',
    label: 'Giai đoạn 3: Duy trì tự lập & Ứng dụng tự nhiên',
  };
}

export const DURATION_WEEKS_COUNT: Record<RoadmapDuration, number> = {
  '1w': 1,
  '1m': 4,
  '2m': 8,
};

interface TaskBlueprint {
  dayIndex: number;
  slot: TimeSlot;
  title: string;
  goal: string;
  materialId: string;
  durationMinutes: number;
  timingMode: TaskTimingMode;
  flexibleContext?: string;
  symptomTags: string[];
}

const BLUEPRINTS_BY_PROBLEM: Record<ProblemId, TaskBlueprint[]> = {
  communication: [
    {
      dayIndex: 0,
      slot: 'morning',
      title: 'Ú òa & chờ ánh mắt 3s',
      goal: 'Tăng tần suất trẻ chủ động nhìn vào mắt bố mẹ khi chơi 1-1.',
      materialId: 'sol-comm-1',
      durationMinutes: 8,
      timingMode: 'scheduled',
      symptomTags: ['Ít phản hồi tên gọi', 'Né giao tiếp mắt'],
    },
    {
      dayIndex: 2,
      slot: 'afternoon',
      title: 'Con muốn chơi gì? (Chỉ tay đổi thẻ)',
      goal: 'Trẻ bày tỏ một lựa chọn giữa quả bóng và ô tô bằng chạm thẻ, chỉ tay hoặc nói.',
      materialId: 'sol-comm-2',
      durationMinutes: 8,
      timingMode: 'scheduled',
      symptomTags: ['Chậm nói / nhại lời'],
    },
    {
      dayIndex: 4,
      slot: 'evening',
      title: 'Đọc sách & gọi tên quay đầu',
      goal: 'Tạo phản xạ quay đầu tích cực khi nghe tên gọi và bắt chước âm thanh.',
      materialId: 'sol-comm-3',
      durationMinutes: 8,
      timingMode: 'scheduled',
      symptomTags: ['Ít phản hồi tên gọi', 'Chậm nói / nhại lời'],
    },
    {
      dayIndex: 5,
      slot: 'morning',
      title: 'Ôn 3 lượt chơi tương tác',
      goal: 'Duy trì niềm vui giao tiếp luân phiên không ép buộc.',
      materialId: 'sol-comm-1',
      durationMinutes: 6,
      timingMode: 'scheduled',
      symptomTags: ['Né giao tiếp mắt'],
    },
  ],
  repetitive: [
    {
      dayIndex: 0,
      slot: 'morning',
      title: 'Dán lịch thẻ Bây giờ – Tiếp theo',
      goal: 'Giúp trẻ nhìn trước việc sắp làm để giảm lo âu khi đổi hoạt động.',
      materialId: 'sol-rep-1',
      durationMinutes: 5,
      timingMode: 'flexible',
      flexibleContext: 'Linh hoạt khi chuyển việc',
      symptomTags: ['Căng thẳng khi đổi việc'],
    },
    {
      dayIndex: 2,
      slot: 'afternoon',
      title: 'Tìm chiếc tất giống nhau',
      goal: 'Trẻ ghép hai chiếc tất cùng màu sắc và họa tiết thành một đôi.',
      materialId: 'sol-cog-socks',
      durationMinutes: 8,
      timingMode: 'scheduled',
      symptomTags: ['Xếp hàng / xoay bánh', 'Vẫy tay / nhón chân'],
    },
    {
      dayIndex: 3,
      slot: 'evening',
      title: 'Đồng hồ màu báo trước 5p',
      goal: 'Báo trước trực quan để ngắt giờ chơi êm ái.',
      materialId: 'sol-rep-2',
      durationMinutes: 5,
      timingMode: 'flexible',
      flexibleContext: 'Trước khi dừng chơi / đổi việc',
      symptomTags: ['Căng thẳng khi đổi việc'],
    },
    {
      dayIndex: 6,
      slot: 'afternoon',
      title: 'Mở rộng trò chơi từ xếp xe (Join & Expand)',
      goal: 'Ngồi chơi song song với con rồi thêm 1 biến thể nhỏ.',
      materialId: 'sol-rep-3',
      durationMinutes: 8,
      timingMode: 'scheduled',
      symptomTags: ['Xếp hàng / xoay bánh', 'Vẫy tay / nhón chân'],
    },
  ],
  sensory: [
    {
      dayIndex: 1,
      slot: 'morning',
      title: 'Đẩy tường & bóp bóng 10s',
      goal: 'Hỗ trợ điều hòa cảm giác bản thể nhẹ nhàng cùng bố mẹ.',
      materialId: 'sol-sen-2',
      durationMinutes: 6,
      timingMode: 'scheduled',
      symptomTags: ['Nhìn đèn / ít cảm giác đau'],
    },
    {
      dayIndex: 3,
      slot: 'afternoon',
      title: 'Thực hành Góc yên tĩnh (Calm Corner)',
      goal: 'Cho trẻ vào góc êm dịu bất cứ khi nào thấy quá ồn hoặc chói sáng.',
      materialId: 'sol-sen-1',
      durationMinutes: 5,
      timingMode: 'flexible',
      flexibleContext: 'Khi con thấy ồn / khó chịu',
      symptomTags: ['Bịt tai vì tiếng ồn', 'Khó chịu mác vải'],
    },
    {
      dayIndex: 5,
      slot: 'evening',
      title: 'Thư giãn ôm gối mềm trước ngủ',
      goal: 'Tạo cảm giác êm dịu theo sự thoải mái của trẻ.',
      materialId: 'sol-sen-2',
      durationMinutes: 6,
      timingMode: 'scheduled',
      symptomTags: ['Khó chịu mác vải', 'Nhìn đèn / ít cảm giác đau'],
    },
  ],
  'feeding-gi': [
    {
      dayIndex: 0,
      slot: 'morning',
      title: 'Uống nước ấm & ghi Bristol',
      goal: 'Theo dõi phân và dấu hiệu đau bụng ẩn trong ngày.',
      materialId: 'sol-gi-1',
      durationMinutes: 5,
      timingMode: 'flexible',
      flexibleContext: 'Linh hoạt trong ngày',
      symptomTags: ['Táo bón / đầy hơi', 'Cáu gắt / tỳ bụng'],
    },
    {
      dayIndex: 2,
      slot: 'afternoon',
      title: 'Khay 80/20 & Bát không cảm ơn',
      goal: 'Cho trẻ nhìn/chạm 1 mẩu món mới cạnh đĩa quen trong bữa ăn mà không ép.',
      materialId: 'sol-gi-2',
      durationMinutes: 10,
      timingMode: 'flexible',
      flexibleContext: 'Linh hoạt trong bữa ăn',
      symptomTags: ['Kén ăn theo màu/vị', 'Sợ kết cấu / nôn ọe'],
    },
    {
      dayIndex: 4,
      slot: 'evening',
      title: 'Food Chaining nối món quen sang rau củ',
      goal: 'Giữ hình dáng/độ giòn quen thuộc và đổi 1 đặc tính nhỏ khi con ăn bữa chính.',
      materialId: 'sol-gi-3',
      durationMinutes: 10,
      timingMode: 'flexible',
      flexibleContext: 'Linh hoạt trong bữa ăn',
      symptomTags: ['Kén ăn theo màu/vị', 'Sợ kết cấu / nôn ọe'],
    },
    {
      dayIndex: 3,
      slot: 'noon',
      title: 'Thổi bong bóng & hút sinh tố luyện cơ miệng',
      goal: 'Tăng lực cơ hàm và độ bền nhai nuốt qua trò thổi hơi nhẹ nhàng.',
      materialId: 'sol-gi-4',
      durationMinutes: 6,
      timingMode: 'scheduled',
      symptomTags: ['Sợ kết cấu / nôn ọe', 'Kén ăn theo màu/vị'],
    },
    {
      dayIndex: 5,
      slot: 'evening',
      title: 'Massage bụng chiều kim đồng hồ',
      goal: 'Hỗ trợ nhu động ruột và giúp con thư giãn trước ngủ.',
      materialId: 'sol-gi-1',
      durationMinutes: 6,
      timingMode: 'scheduled',
      symptomTags: ['Táo bón / đầy hơi', 'Cáu gắt / tỳ bụng'],
    },
  ],
  'emotion-sleep': [
    {
      dayIndex: 0,
      slot: 'morning',
      title: 'Hít thở chậm & thẻ Muốn nghỉ',
      goal: 'Giúp con chỉ thẻ xin nghỉ kịp lúc khi bắt đầu căng thẳng.',
      materialId: 'sol-emo-1',
      durationMinutes: 5,
      timingMode: 'flexible',
      flexibleContext: 'Khi con lo âu / căng thẳng',
      symptomTags: ['Lo âu nơi lạ', 'Cơn Meltdown / Shutdown'],
    },
    {
      dayIndex: 1,
      slot: 'morning',
      title: 'Đón nắng sáng 15p & tối ưu phòng ngủ dịu',
      goal: 'Cố định giờ thức dậy, chuẩn bị rèm cản sáng, đèn hổ phách & white noise.',
      materialId: 'sol-sleep-1',
      durationMinutes: 10,
      timingMode: 'flexible',
      flexibleContext: 'Buổi sáng & chuẩn bị phòng tối',
      symptomTags: ['Khó ngủ / tỉnh đêm', 'Chống đối giờ ngủ / dậy sớm'],
    },
    {
      dayIndex: 2,
      slot: 'afternoon',
      title: 'Hạ nhiệt 4 bước khi quá tải (SOS)',
      goal: 'Giảm ánh sáng, giảm ồn và giữ an toàn vật lý cho con.',
      materialId: 'sol-emo-1',
      durationMinutes: 5,
      timingMode: 'flexible',
      flexibleContext: 'Khi con bùng nổ / căng thẳng',
      symptomTags: ['Cơn Meltdown / Shutdown', 'Lo âu nơi lạ'],
    },
    {
      dayIndex: 4,
      slot: 'evening',
      title: 'Tắt màn hình 45p & Thẻ thông hành Bedtime Pass',
      goal: 'Xây dựng chuỗi Tắm ấm → Đọc sách → Tắt đèn & phát 1–2 thẻ yêu cầu ngắn.',
      materialId: 'sol-sleep-2',
      durationMinutes: 10,
      timingMode: 'scheduled',
      symptomTags: ['Khó ngủ / tỉnh đêm', 'Chống đối giờ ngủ / dậy sớm'],
    },
    {
      dayIndex: 6,
      slot: 'evening',
      title: 'Đọc sách & giữ nếp ngủ ổn định',
      goal: 'Giữ khung giờ lên giường cố định giúp con dễ vào giấc.',
      materialId: 'sol-emo-2',
      durationMinutes: 10,
      timingMode: 'scheduled',
      symptomTags: ['Khó ngủ / tỉnh đêm', 'Chống đối giờ ngủ / dậy sớm'],
    },
  ],
  'loud-force': [
    {
      dayIndex: 0,
      slot: 'morning',
      title: 'Nạp bản thể Heavy Work (đẩy tường / nhào nặn)',
      goal: 'Thực hiện 10p đẩy tường, bóp bóng cứng giúp ổn định lực khớp–cơ.',
      materialId: 'sol-loud-1',
      durationMinutes: 10,
      timingMode: 'scheduled',
      symptomTags: ['Ôm siết / xô đẩy mạnh tay', 'Nói hét quá to nơi yên tĩnh'],
    },
    {
      dayIndex: 2,
      slot: 'noon',
      title: 'Bảng màu âm lượng 5 mức & Hạ tông ngược',
      goal: 'Chỉ bảng màu mức 2 (Vàng) và hạ giọng nhẹ nhàng thay vì quát.',
      materialId: 'sol-loud-2',
      durationMinutes: 5,
      timingMode: 'flexible',
      flexibleContext: 'Trước khi vào nơi cần yên tĩnh',
      symptomTags: ['Nói hét quá to nơi yên tĩnh', 'Chen giọng / giật đồ bạn'],
    },
    {
      dayIndex: 4,
      slot: 'evening',
      title: 'Thực hành Bàn tay dịu dàng & Chạm vai xin phép',
      goal: 'Vuốt nhẹ thú bông lúc bình tĩnh và chạm vai 2 lần thay cho giật đồ.',
      materialId: 'sol-loud-3',
      durationMinutes: 8,
      timingMode: 'scheduled',
      symptomTags: ['Ôm siết / xô đẩy mạnh tay', 'Chen giọng / giật đồ bạn'],
    },
  ],
  'self-injury': [
    {
      dayIndex: 1,
      slot: 'afternoon',
      title: 'Nhận diện sớm Rumbling & kiểm tra đau ẩn',
      goal: 'Theo dõi dấu hiệu đỏ mặt/bịt tai để cho nghỉ sớm & kiểm tra răng/tai/bụng.',
      materialId: 'sol-sib-2',
      durationMinutes: 5,
      timingMode: 'flexible',
      flexibleContext: 'Khi thấy dấu hiệu sắp bùng nổ',
      symptomTags: ['Dấu hiệu sắp bùng nổ (Rumbling)', 'Đập đầu / tự tát mặt'],
    },
    {
      dayIndex: 3,
      slot: 'evening',
      title: 'Chắn gối an toàn & nạp áp lực sâu êm dịu',
      goal: 'Luồn gối mềm, tắt ồn hạ sáng, nói ngắn “Mẹ ở đây” không ghì siết.',
      materialId: 'sol-sib-1',
      durationMinutes: 6,
      timingMode: 'flexible',
      flexibleContext: 'Áp dụng an toàn tức thời',
      symptomTags: ['Đập đầu / tự tát mặt', 'Cắn tay / cấu xé da'],
    },
    {
      dayIndex: 5,
      slot: 'evening',
      title: 'Thực hành ôm gối mềm & thẻ Xin nghỉ',
      goal: 'Giúp con dùng thẻ Xin nghỉ thay cho cắn tay hay đập đầu khi căng thẳng.',
      materialId: 'sol-sib-2',
      durationMinutes: 6,
      timingMode: 'scheduled',
      symptomTags: ['Cắn tay / cấu xé da', 'Dấu hiệu sắp bùng nổ (Rumbling)'],
    },
  ],
};

export const PRESET_ROADMAPS: PresetRoadmapDefinition[] = [
  {
    id: 'preset-custom-matched',
    title: 'Lộ trình Tổng hợp 4 tuần (Theo biểu hiện của bé)',
    subtitle:
      'Tự động ghép bài hẹn giờ đúng khung giờ rảnh + việc sinh hoạt linh hoạt theo vấn đề con gặp.',
    targetProblems: [
      'communication',
      'repetitive',
      'sensory',
      'feeding-gi',
      'emotion-sleep',
      'loud-force',
      'self-injury',
    ],
    durationLabel: '4 tuần (1 tháng)',
    highlightCountText: 'Khớp toàn bộ biểu hiện đã chọn',
    scheduleDomains: [],
  },
  {
    id: 'preset-feeding-gi',
    title: 'Lộ trình 4 tuần: Kén ăn 6 nấc SOS & Cắt táo bón',
    subtitle: 'Khay 80/20 + Food Chaining + Luyện cơ miệng + Nhật ký phân Bristol.',
    targetProblems: ['feeding-gi'],
    durationLabel: '4 tuần (1 tháng)',
    highlightCountText: 'Chuyên sâu Ăn uống & Tiêu hóa',
    scheduleDomains: ['feeding-gi'],
  },
  {
    id: 'preset-sleep-emotion',
    title: 'Lộ trình 4 tuần: Ngủ sâu & Hạ nhiệt Meltdown',
    subtitle: 'Ánh sáng sáng + Bedtime Pass + Fading + Quy trình hạ nhiệt 4 bước an toàn.',
    targetProblems: ['emotion-sleep', 'sensory'],
    durationLabel: '4 tuần (1 tháng)',
    highlightCountText: 'Chuyên sâu Giấc ngủ & Cảm xúc',
    scheduleDomains: ['emotion-sleep'],
  },
  {
    id: 'preset-loud-force',
    title: 'Lộ trình 4 tuần: Điều chỉnh giọng nói & Lực tay dịu dàng',
    subtitle: 'Heavy Work đẩy tường + Thước đo âm lượng 5 mức + Bàn tay dịu dàng.',
    targetProblems: ['loud-force', 'sensory'],
    durationLabel: '4 tuần (1 tháng)',
    highlightCountText: 'Chuyên sâu Ồn ào & Mạnh tay',
    scheduleDomains: ['loud-force', 'sensory'],
  },
  {
    id: 'preset-self-injury',
    title: 'Lộ trình 4 tuần: An toàn Tự làm đau & Cảnh báo sớm',
    subtitle: 'Chắn gối an toàn không ghì + Đọc sớm Rumbling + Kiểm tra đau ẩn.',
    targetProblems: ['self-injury', 'emotion-sleep'],
    durationLabel: '4 tuần (1 tháng)',
    highlightCountText: 'Ưu tiên An toàn Tự làm đau',
    scheduleDomains: ['self-injury', 'sensory'],
  },
  {
    id: 'preset-comm-social',
    title: 'Lộ trình 4 tuần: Giao tiếp 1-1 & Phản hồi tên gọi',
    subtitle: 'Chơi 3 lần vui 1 gợi ý + Đổi thẻ Quick-AAC + Gọi tên quay đầu.',
    targetProblems: ['communication'],
    durationLabel: '4 tuần (1 tháng)',
    highlightCountText: 'Chuyên sâu Giao tiếp & Ngôn ngữ',
    scheduleDomains: ['communication'],
  },
  {
    id: 'preset-rep-teacch',
    title: 'Lộ trình 4 tuần: Chuyển tiếp êm ái TEACCH',
    subtitle: 'Thẻ Bây giờ – Tiếp theo + Visual Timer 5p/1p + Join & Expand.',
    targetProblems: ['repetitive'],
    durationLabel: '4 tuần (1 tháng)',
    highlightCountText: 'Chuyên sâu Lặp lại & Chuyển việc',
    scheduleDomains: ['repetitive'],
  },
];

export function getMatchedPresetRoadmaps(problemIds: ProblemId[]): PresetRoadmapDefinition[] {
  const targetSet = new Set(problemIds);
  const scored = PRESET_ROADMAPS.map((preset, index) => {
    const overlapCount =
      preset.id === 'preset-custom-matched'
        ? targetSet.size + 10
        : preset.targetProblems.filter((id) => targetSet.has(id)).length;
    return { preset, overlapCount, index };
  });
  return scored
    .sort((a, b) => b.overlapCount - a.overlapCount || a.index - b.index)
    .map((entry) => entry.preset);
}

export function inferTaskTimingMeta(
  task: Pick<TimetableTask, 'materialId' | 'problemId' | 'timingMode' | 'flexibleContext' | 'title'>
): { timingMode: TaskTimingMode; flexibleContext?: string } {
  if (task.timingMode === 'flexible') {
    return {
      timingMode: 'flexible',
      flexibleContext:
        task.flexibleContext ??
        (task.problemId === 'feeding-gi' ? 'Linh hoạt trong bữa ăn' : 'Linh hoạt trong ngày'),
    };
  }
  if (task.timingMode === 'scheduled') {
    return { timingMode: 'scheduled' };
  }

  const normalized = `${task.materialId} ${task.title}`.toLowerCase();
  if (
    task.materialId === 'sol-gi-2' ||
    task.materialId === 'sol-gi-3' ||
    /khay 80\/20|food chaining|món mới|bữa ăn/.test(normalized)
  ) {
    return { timingMode: 'flexible', flexibleContext: 'Linh hoạt trong bữa ăn' };
  }
  if (
    (task.materialId === 'sol-gi-1' || /bristol/.test(normalized)) &&
    !/massage/.test(normalized)
  ) {
    return { timingMode: 'flexible', flexibleContext: 'Linh hoạt trong ngày' };
  }
  if (task.materialId === 'sol-sen-1' || /góc yên tĩnh/.test(normalized)) {
    return { timingMode: 'flexible', flexibleContext: 'Khi con thấy ồn / khó chịu' };
  }
  if (task.materialId === 'sol-loud-2' || /bảng màu âm lượng|hạ tông/.test(normalized)) {
    return { timingMode: 'flexible', flexibleContext: 'Trước khi vào nơi cần yên tĩnh' };
  }
  if (
    task.materialId === 'sol-sib-1' ||
    (/rumbling|chắn gối|an toàn tức thời/.test(normalized) && !/ôm gối mềm/.test(normalized))
  ) {
    return { timingMode: 'flexible', flexibleContext: 'Khi có dấu hiệu căng thẳng / bùng nổ' };
  }
  if (
    task.materialId === 'sol-rep-1' ||
    task.materialId === 'sol-rep-2' ||
    /teacch|đồng hồ màu|bây giờ.*tiếp theo|chuyển tiếp/.test(normalized)
  ) {
    return { timingMode: 'flexible', flexibleContext: 'Linh hoạt khi chuyển việc' };
  }
  if (task.materialId === 'sol-emo-1' || /meltdown|muốn nghỉ/.test(normalized)) {
    return { timingMode: 'flexible', flexibleContext: 'Khi con căng thẳng' };
  }
  return { timingMode: 'scheduled' };
}

export function buildTrainingPlanFromSurvey(input: {
  symptoms: string[];
  preferredSlots: TimeSlot[];
  slotTimeWindows?: Partial<Record<TimeSlot, SlotTimeWindow>>;
  presetId?: string;
  favoriteNote?: string;
  childName?: string;
}): {
  selectedProblemIds: ProblemId[];
  symptoms: string[];
  presetId: string;
  presetTitle: string;
  tasks: TimetableTask[];
} {
  const { symptoms, preferredSlots, slotTimeWindows, presetId, favoriteNote, childName } = input;
  const chosenSlots: TimeSlot[] = preferredSlots.length > 0 ? preferredSlots : ['evening'];
  const matchedDomains = PROBLEM_DOMAINS.filter((domain) =>
    domain.symptoms.some((symptom) => symptoms.includes(symptom))
  );
  const selectedProblemIds: ProblemId[] =
    matchedDomains.length > 0 ? matchedDomains.map((d) => d.id) : ['communication'];

  const matchedPresets = getMatchedPresetRoadmaps(selectedProblemIds);
  const activePreset =
    (presetId ? PRESET_ROADMAPS.find((p) => p.id === presetId) : undefined) ??
    matchedPresets[0] ??
    PRESET_ROADMAPS[0]!;

  const activeScheduleDomains: ProblemId[] =
    activePreset.scheduleDomains.length > 0 ? activePreset.scheduleDomains : selectedProblemIds;

  const trimmedFav = favoriteNote?.trim();
  const displayName = childName?.trim() || 'bé';
  const personalCue = trimmedFav ? `Kết hợp sở thích của ${displayName}: ${trimmedFav}` : undefined;
  const symptomSet = new Set(symptoms);

  const selectedBlueprints: Array<{ problemId: ProblemId; bp: TaskBlueprint }> = [];
  for (const problemId of activeScheduleDomains) {
    const allForDomain = BLUEPRINTS_BY_PROBLEM[problemId];
    const matched = allForDomain.filter((bp) => bp.symptomTags.some((tag) => symptomSet.has(tag)));
    const sourceBps = matched.length > 0 ? matched : allForDomain;
    sourceBps.forEach((bp) => selectedBlueprints.push({ problemId, bp }));
  }

  const tasks: TimetableTask[] = [];
  const scheduledBps = selectedBlueprints.filter((item) => item.bp.timingMode === 'scheduled');
  const flexibleBps = selectedBlueprints.filter((item) => item.bp.timingMode === 'flexible');

  for (let weekNumber = 1; weekNumber <= 4; weekNumber += 1) {
    if (scheduledBps.length > 0) {
      for (let dayIndex = 0; dayIndex < 7; dayIndex += 1) {
        const picked = scheduledBps[(dayIndex + weekNumber - 1) % scheduledBps.length]!;
        const chosenSlot = chosenSlots[(dayIndex + weekNumber - 1) % chosenSlots.length]!;
        const slotWindow = slotTimeWindows?.[chosenSlot] ?? DEFAULT_SLOT_TIME_WINDOWS[chosenSlot];
        tasks.push({
          id: `sched-w${weekNumber}-d${dayIndex}-${picked.problemId}`,
          problemId: picked.problemId,
          materialId: picked.bp.materialId,
          presetId: activePreset.id,
          timingMode: 'scheduled',
          symptomTags: picked.bp.symptomTags.filter((tag) => symptomSet.has(tag)),
          weekNumber,
          dayIndex,
          slot: chosenSlot,
          timeWindow: { ...slotWindow },
          title: picked.bp.title,
          goal: picked.bp.goal,
          personalNote: personalCue,
          durationMinutes: picked.bp.durationMinutes,
          completed: false,
        });
      }
    }

    for (let dayIndex = 0; dayIndex < 7; dayIndex += 1) {
      flexibleBps.forEach(({ problemId, bp }, fIdx) => {
        tasks.push({
          id: `flex-w${weekNumber}-d${dayIndex}-${problemId}-${fIdx}`,
          problemId,
          materialId: bp.materialId,
          presetId: activePreset.id,
          timingMode: 'flexible',
          flexibleContext: bp.flexibleContext ?? 'Linh hoạt trong ngày',
          symptomTags: bp.symptomTags.filter((tag) => symptomSet.has(tag)),
          weekNumber,
          dayIndex,
          slot: 'afternoon',
          title: bp.title,
          goal: bp.goal,
          personalNote: personalCue,
          durationMinutes: bp.durationMinutes,
          completed: false,
        });
      });
    }
  }

  return {
    selectedProblemIds: activeScheduleDomains,
    symptoms,
    presetId: activePreset.id,
    presetTitle: activePreset.title,
    tasks,
  };
}

export function generateTimetable(
  selectedProblemIds: ProblemId[],
  duration: RoadmapDuration
): TimetableTask[] {
  const weekCount = DURATION_WEEKS_COUNT[duration];
  const tasks: TimetableTask[] = [];
  const activeIds =
    selectedProblemIds.length > 0 ? selectedProblemIds : (['communication'] as ProblemId[]);

  for (let week = 1; week <= weekCount; week += 1) {
    activeIds.forEach((problemId, pIdx) => {
      const blueprints = BLUEPRINTS_BY_PROBLEM[problemId];
      blueprints.forEach((bp, bIdx) => {
        const dayIndex = (bp.dayIndex + pIdx + (week - 1)) % 7;
        tasks.push({
          id: `w${week}-${problemId}-${bIdx}`,
          problemId,
          materialId: bp.materialId,
          timingMode: bp.timingMode,
          flexibleContext: bp.flexibleContext,
          symptomTags: bp.symptomTags,
          weekNumber: week,
          dayIndex,
          slot: bp.slot,
          title: bp.title,
          goal: bp.goal,
          durationMinutes: bp.durationMinutes,
          completed: false,
        });
      });
    });
  }

  return tasks;
}

export function getTodayDayIndex(date: Date = new Date()): number {
  return (date.getDay() + 6) % 7;
}

/** Monday of the local calendar week, stored without a timezone. */
export function getRoadmapStartDate(date: Date = new Date()): string {
  const monday = new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate() - getTodayDayIndex(date)
  );
  const month = String(monday.getMonth() + 1).padStart(2, '0');
  const day = String(monday.getDate()).padStart(2, '0');
  return `${monday.getFullYear()}-${month}-${day}`;
}

export function getRoadmapWeek(startDate: string, date: Date = new Date()): number {
  const monday = Date.parse(getRoadmapStartDate(date));
  return 1 + Math.floor((monday - Date.parse(startDate)) / (7 * 86_400_000));
}

export function moveTaskInList(
  tasks: TimetableTask[],
  taskId: string,
  targetDayIndex: number,
  targetSlot: TimeSlot
): TimetableTask[] {
  return tasks.map((task) =>
    task.id === taskId ? { ...task, dayIndex: targetDayIndex, slot: targetSlot } : task
  );
}

export function deleteTaskInList(tasks: TimetableTask[], taskId: string): TimetableTask[] {
  return tasks.filter((task) => task.id !== taskId);
}

export function adjustTasksForWeekPace(
  tasks: TimetableTask[],
  weekNumber: number,
  response: ChildResponse,
  todayDayIndex: number = getTodayDayIndex()
): TimetableTask[] {
  if (response === 'challenging') {
    const softened = tasks.map((task) => {
      if (task.weekNumber !== weekNumber || task.completed) {
        return task;
      }
      return {
        ...task,
        durationMinutes: Math.min(10, Math.max(5, task.durationMinutes - 5)),
      };
    });

    const hasCalmSession = softened.some(
      (task) =>
        task.weekNumber === weekNumber &&
        (task.materialId === 'sol-sen-1' || task.id.startsWith(`calm-w${weekNumber}-`))
    );
    if (!hasCalmSession) {
      return [
        ...softened,
        {
          id: `calm-w${weekNumber}-${todayDayIndex}`,
          problemId: 'sensory',
          materialId: 'sol-sen-1',
          weekNumber,
          dayIndex: todayDayIndex,
          slot: 'afternoon',
          title: 'Thư giãn Góc yên tĩnh (giảm tải)',
          goal: 'Giúp con hạ nhịp căng thẳng nhẹ nhàng trong 5 phút.',
          durationMinutes: 5,
          completed: false,
        },
      ];
    }
    return softened;
  }

  if (response === 'positive') {
    return tasks.map((task) => {
      if (task.weekNumber !== weekNumber || task.completed) {
        return task;
      }
      return {
        ...task,
        durationMinutes: Math.max(10, task.durationMinutes),
      };
    });
  }

  return tasks;
}

const LEGACY_UNSAFE_PATTERN = /cuộn chăn|cuộn bánh mì|quấn chăn|quấn trẻ|ghì chặt/i;

/**
 * Replaces legacy blanket-wrapping or unsafe restraint tasks loaded from old saved state.
 */
export function sanitizeLegacyTimetableTasks(tasks: TimetableTask[]): TimetableTask[] {
  return tasks.map((task) => {
    if (!LEGACY_UNSAFE_PATTERN.test(`${task.title} ${task.goal}`)) {
      return task;
    }
    return {
      ...task,
      title: 'Thư giãn ôm gối mềm trước ngủ',
      goal: 'Tạo cảm giác êm dịu theo sự thoải mái của trẻ trước giờ đi ngủ.',
      materialId: 'sol-sen-2',
    };
  });
}

export const MELTDOWN_SOS_STEPS: string[] = SOS_SAFE_STEPS.map(
  (step) => `${step.title}: ${step.action}`
);

export function generateSevenDayPreviewSchedule(input: {
  goals: GoalDefinition[];
  preferredSlots: TimeSlot[];
  weekNumber?: number;
}): TimetableTask[] {
  const { goals, preferredSlots, weekNumber = 1 } = input;
  const skillGoals = goals.filter((g) => g.category === 'skill').slice(0, 2);
  if (skillGoals.length === 0) {
    return [];
  }

  const allowedSlots: TimeSlot[] =
    preferredSlots.length > 0 ? preferredSlots : (['evening'] as TimeSlot[]);
  const tasks: TimetableTask[] = [];

  for (let dayIndex = 0; dayIndex < 7; dayIndex += 1) {
    const goal = skillGoals[dayIndex % skillGoals.length]!;
    const activityId =
      goal.activityIds.length > 0
        ? goal.activityIds[Math.floor(dayIndex / skillGoals.length) % goal.activityIds.length]
        : undefined;
    const activity = activityId ? getActivityById(activityId) : undefined;
    const slot = allowedSlots[dayIndex % allowedSlots.length]!;
    const materialId = goal.materialIds[0] ?? '';

    tasks.push({
      id: `preview-w${weekNumber}-d${dayIndex}-${goal.id}`,
      problemId: goal.problemId,
      materialId,
      activityId: activity?.id,
      goalId: goal.id,
      goalVersion: goal.version,
      isPriorityGoal: true,
      weekNumber,
      dayIndex,
      slot,
      title: activity?.title ?? goal.title,
      goal: goal.observableBehavior,
      durationMinutes: activity?.recommendedMinutes ?? 10,
      completed: false,
    });
  }

  return tasks;
}

export function applySchedulePreviewPreservingHistory(
  existingTasks: TimetableTask[],
  incomingTasks: TimetableTask[],
  currentWeek: number,
  todayDayIndex: number
): TimetableTask[] {
  const preserved = existingTasks.filter((task) => {
    if (task.completed) {
      return true;
    }
    return (
      task.weekNumber < currentWeek ||
      (task.weekNumber === currentWeek && task.dayIndex < todayDayIndex)
    );
  });

  const existingIds = new Set(preserved.map((t) => t.id));
  const filteredIncoming = incomingTasks.filter((t) => !existingIds.has(t.id));
  return [...preserved, ...filteredIncoming];
}

function clampMicroDuration(minutes: number): number {
  return Math.min(8, Math.max(5, Math.round(minutes / 2) || 5));
}

function getFeedingStageTaskMeta(week: number): { title: string; materialId: string } {
  if (week <= 1) {
    return {
      title: 'Khay 80/20 & Bát không cảm ơn (làm quen nhìn/chạm)',
      materialId: 'sol-gi-2',
    };
  }
  if (week <= 3) {
    return {
      title: 'Food Chaining: Nối chuỗi món giòn/trắng sang rau củ',
      materialId: 'sol-gi-3',
    };
  }
  return {
    title: 'Tư thế 90–90–90, mở rộng 2 màu rau củ & ghi Bristol',
    materialId: 'sol-gi-1',
  };
}

export function generatePersonalizedSchedule(input: {
  goals: GoalDefinition[];
  selectedProblemIds: ProblemId[];
  preferredSlots: TimeSlot[];
  duration: RoadmapDuration;
  favoriteNote?: string;
  childName?: string;
}): TimetableTask[] {
  const { goals, selectedProblemIds, preferredSlots, duration, favoriteNote, childName } = input;
  const weekCount = DURATION_WEEKS_COUNT[duration];
  const allowedSlots: TimeSlot[] =
    preferredSlots.length > 0 ? preferredSlots : (['evening'] as TimeSlot[]);
  const skillGoals = goals.filter((g) => g.category === 'skill').slice(0, 2);
  const trimmedFav = favoriteNote?.trim();
  const displayName = childName?.trim() || 'bé';
  const personalCue = trimmedFav ? `Kết hợp sở thích của ${displayName}: ${trimmedFav}` : undefined;
  const activeProblems: ProblemId[] =
    selectedProblemIds.length > 0
      ? selectedProblemIds
      : skillGoals.length > 0
        ? Array.from(new Set(skillGoals.map((g) => g.problemId)))
        : (['communication'] as ProblemId[]);

  const getSecondarySlot = (primarySlot: TimeSlot, dayIndex: number): TimeSlot => {
    const otherPreferred = allowedSlots.filter((s) => s !== primarySlot);
    if (otherPreferred.length > 0) {
      return otherPreferred[dayIndex % otherPreferred.length]!;
    }
    return primarySlot === 'morning' ? 'evening' : 'morning';
  };

  if (skillGoals.length > 0) {
    const allWeeks: TimetableTask[] = [];
    for (let week = 1; week <= weekCount; week += 1) {
      const stage = getRoadmapStageForWeek(week);
      const weekPreview = generateSevenDayPreviewSchedule({
        goals: skillGoals,
        preferredSlots: allowedSlots,
        weekNumber: week,
      }).map((task) => {
        const shortDuration = clampMicroDuration(task.durationMinutes);
        if (task.problemId === 'feeding-gi') {
          const stageTaskMeta = getFeedingStageTaskMeta(week);
          return {
            ...task,
            title: stageTaskMeta.title,
            materialId: stageTaskMeta.materialId,
            goal: `${stage.shortLabel}: ${task.goal}`,
            durationMinutes: shortDuration,
            personalNote: personalCue,
          };
        }
        return {
          ...task,
          durationMinutes: shortDuration,
          personalNote: personalCue,
        };
      });

      allWeeks.push(...weekPreview);

      // Add a second short daily micro-session (5–8m) rotating across all selected symptom domains
      const primaryByDay = new Map<number, TimetableTask>();
      for (const t of weekPreview) {
        primaryByDay.set(t.dayIndex, t);
      }
      const rotatingDomains = activeProblems;
      for (let dayIndex = 0; dayIndex < 7; dayIndex += 1) {
        const primaryTask = primaryByDay.get(dayIndex);
        let domain = rotatingDomains[(dayIndex + (week - 1)) % rotatingDomains.length]!;
        if (primaryTask && domain === primaryTask.problemId && rotatingDomains.length > 1) {
          domain = rotatingDomains[(dayIndex + (week - 1) + 1) % rotatingDomains.length]!;
        }
        const domainBlueprints = BLUEPRINTS_BY_PROBLEM[domain];
        const bp = domainBlueprints[(dayIndex + week - 1) % domainBlueprints.length]!;
        const slot = getSecondarySlot(primaryTask?.slot ?? allowedSlots[0]!, dayIndex);
        const feedingMeta = domain === 'feeding-gi' ? getFeedingStageTaskMeta(week) : null;

        allWeeks.push({
          id: `daily-w${week}-d${dayIndex}-${domain}`,
          problemId: domain,
          materialId: feedingMeta ? feedingMeta.materialId : bp.materialId,
          weekNumber: week,
          dayIndex,
          slot,
          title: feedingMeta ? feedingMeta.title : bp.title,
          goal: feedingMeta ? `${stage.shortLabel}: ${bp.goal}` : bp.goal,
          personalNote: personalCue,
          durationMinutes: clampMicroDuration(bp.durationMinutes),
          completed: false,
        });
      }
    }
    return allWeeks;
  }

  // Fallback when no explicit skill goals were picked: 1-2 short daily micro-sessions covering all selected domains
  const result: TimetableTask[] = [];
  for (let week = 1; week <= weekCount; week += 1) {
    const stage = getRoadmapStageForWeek(week);
    for (let dayIndex = 0; dayIndex < 7; dayIndex += 1) {
      const domain = activeProblems[(dayIndex + (week - 1)) % activeProblems.length]!;
      const domainBlueprints = BLUEPRINTS_BY_PROBLEM[domain];
      const bp = domainBlueprints[(dayIndex + week - 1) % domainBlueprints.length]!;
      const slot = allowedSlots[dayIndex % allowedSlots.length]!;
      const feedingMeta = domain === 'feeding-gi' ? getFeedingStageTaskMeta(week) : null;
      result.push({
        id: `pers-w${week}-d${dayIndex}-${domain}`,
        problemId: domain,
        materialId: feedingMeta ? feedingMeta.materialId : bp.materialId,
        weekNumber: week,
        dayIndex,
        slot,
        title: feedingMeta ? feedingMeta.title : bp.title,
        goal: feedingMeta ? `${stage.shortLabel}: ${bp.goal}` : bp.goal,
        personalNote: personalCue,
        durationMinutes: clampMicroDuration(bp.durationMinutes),
        completed: false,
      });
    }
  }
  return result;
}
