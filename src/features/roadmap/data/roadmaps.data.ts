import type { ProblemId } from '@/features/assessment';
import { SOS_SAFE_STEPS } from '@/features/safety-sos';
import type {
  ChildResponse,
  DailyOutcomeRating,
  DailyOutcomeRecord,
  FeedingMethodId,
  FeedingPlanPresetId,
  RoadmapDuration,
  TimeSlot,
  TimetableTask,
} from '../types/roadmap.types';

export const FEEDING_METHOD_LABELS: Record<FeedingMethodId, string> = {
  'sos-6-steps': 'SOS 6 nấc & Khay 80/20',
  'food-chaining': 'Nối chuỗi thực phẩm (Food Chaining)',
  'meal-structure': 'Tư thế 90–90–90 & Không màn hình',
  'gi-fiber': 'Chất xơ ẩn & Thang Bristol',
};

export interface FeedingPlanPreset {
  id: FeedingPlanPresetId;
  label: string;
  description: string;
}

export const FEEDING_PLAN_PRESETS: FeedingPlanPreset[] = [
  {
    id: 'veggie-color-intro',
    label: 'Mẫu 1: Làm quen rau màu cam/xanh cùng cơm & mì',
    description: 'Kết hợp Khay 80/20 + SOS 6 nấc + Bông cải/Cà rốt hấp',
  },
  {
    id: 'crunchy-food-chaining',
    label: 'Mẫu 2: Nối chuỗi đồ giòn (Khoai tây → Cà rốt/Bí đỏ nướng)',
    description: 'Giữ nguyên độ giòn quen thuộc, đổi dần sang rau củ',
  },
  {
    id: 'balanced-80-20',
    label: 'Mẫu 3: Khay 80/20 + Cắt táo bón (Thang Bristol)',
    description: 'Ưu tiên tư thế 90–90–90, nước ấm & chất xơ ẩn dễ ăn',
  },
];

export const WEEKDAYS = ['Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7', 'CN'] as const;

export const WEEKDAY_SHORT_LABELS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'] as const;

export const TIME_SLOTS: Array<{ key: TimeSlot; label: string }> = [
  { key: 'morning', label: 'Sáng' },
  { key: 'afternoon', label: 'Chiều' },
  { key: 'evening', label: 'Tối' },
];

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
  methodId?: FeedingMethodId;
  methodTag?: string;
  targetFood?: string;
}

const BLUEPRINTS_BY_PROBLEM: Record<ProblemId, TaskBlueprint[]> = {
  communication: [
    {
      dayIndex: 0,
      slot: 'morning',
      title: 'Ú òa & chờ ánh mắt 3s',
      goal: 'Tăng tần suất trẻ chủ động nhìn vào mắt bố mẹ khi chơi 1-1.',
      materialId: 'sol-comm-1',
      durationMinutes: 10,
    },
    {
      dayIndex: 2,
      slot: 'afternoon',
      title: 'Con muốn chơi gì? (Chỉ tay đổi thẻ)',
      goal: 'Trẻ bày tỏ một lựa chọn giữa quả bóng và ô tô bằng chạm thẻ, chỉ tay hoặc nói.',
      materialId: 'sol-comm-2',
      durationMinutes: 15,
    },
    {
      dayIndex: 4,
      slot: 'evening',
      title: 'Đọc sách & gọi tên quay đầu',
      goal: 'Tạo phản xạ quay đầu tích cực khi nghe tên gọi và bắt chước âm thanh.',
      materialId: 'sol-comm-3',
      durationMinutes: 10,
    },
    {
      dayIndex: 5,
      slot: 'morning',
      title: 'Ôn 3 lượt chơi tương tác',
      goal: 'Duy trì niềm vui giao tiếp luân phiên không ép buộc.',
      materialId: 'sol-comm-1',
      durationMinutes: 10,
    },
  ],
  repetitive: [
    {
      dayIndex: 0,
      slot: 'morning',
      title: 'Dán lịch thẻ TEACCH',
      goal: 'Giúp trẻ dự đoán được 3 hoạt động chính trong ngày.',
      materialId: 'sol-rep-1',
      durationMinutes: 10,
    },
    {
      dayIndex: 2,
      slot: 'afternoon',
      title: 'Tìm chiếc tất giống nhau',
      goal: 'Trẻ ghép hai chiếc tất cùng màu sắc và họa tiết thành một đôi.',
      materialId: 'sol-cog-socks',
      durationMinutes: 10,
    },
    {
      dayIndex: 3,
      slot: 'evening',
      title: 'Đồng hồ màu báo trước 5p',
      goal: 'Giảm phản ứng chống đối khi ngắt giờ chơi.',
      materialId: 'sol-rep-2',
      durationMinutes: 10,
    },
    {
      dayIndex: 6,
      slot: 'afternoon',
      title: 'Chuyển tiếp qua hộp Đã xong',
      goal: 'Củng cố thói quen tự cất thẻ khi hoàn thành việc.',
      materialId: 'sol-rep-1',
      durationMinutes: 10,
    },
  ],
  sensory: [
    {
      dayIndex: 1,
      slot: 'morning',
      title: 'Đẩy tường & bóp bóng 10s',
      goal: 'Hỗ trợ điều hòa cảm giác bản thể nhẹ nhàng đầu ngày.',
      materialId: 'sol-sen-2',
      durationMinutes: 10,
    },
    {
      dayIndex: 3,
      slot: 'afternoon',
      title: 'Thực hành Góc yên tĩnh',
      goal: 'Dạy trẻ tự tìm vào góc êm dịu khi thấy quá ồn hoặc chói sáng.',
      materialId: 'sol-sen-1',
      durationMinutes: 10,
    },
    {
      dayIndex: 5,
      slot: 'evening',
      title: 'Thư giãn ôm gối mềm trước ngủ',
      goal: 'Tạo cảm giác êm dịu theo sự thoải mái của trẻ trước giờ đi ngủ.',
      materialId: 'sol-sen-2',
      durationMinutes: 10,
    },
  ],
  'feeding-gi': [
    {
      dayIndex: 0,
      slot: 'morning',
      title: 'Khay 80/20 + Làm quen 1 miếng rau nhỏ',
      goal: 'Đặt 80% cơm/mì quen + 20% rau ở ngăn riêng và bát không cảm ơn.',
      materialId: 'sol-gi-2',
      methodId: 'sos-6-steps',
      methodTag: 'SOS 6 nấc & Khay 80/20',
      targetFood: 'Bông cải xanh hấp nhỏ',
      durationMinutes: 15,
    },
    {
      dayIndex: 2,
      slot: 'afternoon',
      title: 'Nối chuỗi giòn: Cà rốt / Khoai lang nướng que',
      goal: 'Giữ hình que giòn giống khoai chiên để con tự cầm chạm và nếm thử.',
      materialId: 'sol-gi-3',
      methodId: 'food-chaining',
      methodTag: 'Nối chuỗi thực phẩm (Food Chaining)',
      targetFood: 'Cà rốt nướng que giòn',
      durationMinutes: 15,
    },
    {
      dayIndex: 4,
      slot: 'evening',
      title: 'Ngồi 90–90–90, chất xơ ẩn & ghi Bristol',
      goal: 'Tắt màn hình khi ăn, kê chân vững và bổ sung sinh tố/nước ấm.',
      materialId: 'sol-gi-1',
      methodId: 'gi-fiber',
      methodTag: 'Chất xơ ẩn & Thang Bristol',
      targetFood: 'Bí đỏ nghiền mịn / Yến mạch xay',
      durationMinutes: 10,
    },
  ],
  'emotion-sleep': [
    {
      dayIndex: 0,
      slot: 'morning',
      title: 'Hít thở chậm & thẻ Muốn nghỉ',
      goal: 'Luyện phản xạ chỉ thẻ xin nghỉ trước khi quá tải.',
      materialId: 'sol-emo-1',
      durationMinutes: 10,
    },
    {
      dayIndex: 2,
      slot: 'afternoon',
      title: 'Ôn quy trình 4 bước Meltdown',
      goal: 'Giữ bình tĩnh, đảm bảo an toàn vật lý nếu trẻ có cơn căng thẳng.',
      materialId: 'sol-emo-1',
      durationMinutes: 10,
    },
    {
      dayIndex: 4,
      slot: 'evening',
      title: 'Tắt màn hình 45p trước ngủ',
      goal: 'Xây dựng chuỗi Tắm ấm → Đọc sách → Tắt đèn cố định.',
      materialId: 'sol-emo-2',
      durationMinutes: 15,
    },
    {
      dayIndex: 6,
      slot: 'evening',
      title: 'Duy trì nếp ngủ cuối tuần',
      goal: 'Giữ khung giờ lên giường ổn định tránh lệch nhịp sinh học.',
      materialId: 'sol-emo-2',
      durationMinutes: 15,
    },
  ],
};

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
          methodId: bp.methodId,
          methodTag: bp.methodTag,
          targetFood: bp.targetFood,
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

function formatLocalDateYmd(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Resolves the local calendar YYYY-MM-DD date for a timetable task.
 */
export function resolveTaskCalendarDate(
  roadmapStartDate: string,
  weekNumber: number,
  dayIndex: number
): string {
  const anchor = new Date(`${roadmapStartDate}T12:00:00`);
  if (Number.isNaN(anchor.getTime())) {
    return formatLocalDateYmd(new Date());
  }
  anchor.setDate(anchor.getDate() + (weekNumber - 1) * 7 + dayIndex);
  return formatLocalDateYmd(anchor);
}

/**
 * Builds a feeding-focused preset schedule for the selected preset and duration.
 */
export function generateFeedingTimetablePreset(
  presetId: FeedingPlanPresetId,
  duration: RoadmapDuration
): TimetableTask[] {
  const baseTasks = generateTimetable(['feeding-gi'], duration);
  if (presetId === 'crunchy-food-chaining') {
    return baseTasks.map((task, idx) =>
      idx % 2 === 0
        ? {
            ...task,
            title: 'Khoai tây nướng → Cà rốt que giòn',
            methodId: 'food-chaining',
            methodTag: FEEDING_METHOD_LABELS['food-chaining'],
            targetFood: 'Cà rốt nướng que giòn',
            materialId: 'sol-gi-3',
          }
        : task
    );
  }
  if (presetId === 'balanced-80-20') {
    return baseTasks.map((task, idx) =>
      idx % 2 === 1
        ? {
            ...task,
            title: 'Khay 80/20 + Tư thế 90–90–90 & Nước ấm',
            methodId: 'meal-structure',
            methodTag: FEEDING_METHOD_LABELS['meal-structure'],
            targetFood: 'Cơm trắng + Bầu/Bí hấp mềm',
            materialId: 'sol-gi-1',
          }
        : task
    );
  }
  return baseTasks;
}

/**
 * Generates 14 days of realistic feeding outcome records showing gradual sensory progress.
 */
export function generateFeedingSample14Days(now: Date = new Date()): DailyOutcomeRecord[] {
  const samplePattern: Array<{
    rating: DailyOutcomeRating;
    methodId: FeedingMethodId;
    title: string;
    food: string;
    note: string;
  }> = [
    {
      rating: 'not-eaten',
      methodId: 'sos-6-steps',
      title: 'Khay 80/20 + Bát không cảm ơn',
      food: 'Bông cải xanh hấp nhỏ',
      note: 'Con chịu để rau ở ngăn riêng không khóc',
    },
    {
      rating: 'not-eaten',
      methodId: 'sos-6-steps',
      title: 'Làm quen mùi & chạm thìa vào rau',
      food: 'Bông cải xanh hấp nhỏ',
      note: 'Chạm ngón tay vào miếng rau rồi rửa tay',
    },
    {
      rating: 'not-eaten',
      methodId: 'meal-structure',
      title: 'Ngồi 90–90–90 không màn hình',
      food: 'Cơm trắng + Bí đỏ nghiền',
      note: 'Ngồi yên trọn bữa 12 phút không xem TV',
    },
    {
      rating: 'eaten',
      methodId: 'food-chaining',
      title: 'Nối chuỗi giòn: Khoai lang nướng que',
      food: 'Khoai lang nướng que',
      note: 'Cắn thử 2 miếng nhỏ vì giống khoai chiên',
    },
    {
      rating: 'not-eaten',
      methodId: 'sos-6-steps',
      title: 'Chạm môi & bát học hỏi',
      food: 'Cà rốt hấp cắt que',
      note: 'Liếm nhẹ rồi bỏ vào bát học hỏi',
    },
    {
      rating: 'eaten',
      methodId: 'food-chaining',
      title: 'Nối chuỗi giòn: Cà rốt nướng que',
      food: 'Cà rốt nướng que',
      note: 'Nhai nuốt được 2 que cà rốt nhỏ',
    },
    {
      rating: 'eaten',
      methodId: 'gi-fiber',
      title: 'Sinh tố bí đỏ ẩn chất xơ + Bristol',
      food: 'Sinh tố bí đỏ yến mạch',
      note: 'Uống hết nửa cốc qua ống hút',
    },
    {
      rating: 'eaten',
      methodId: 'sos-6-steps',
      title: 'Khay 80/20 + Bông cải xanh',
      food: 'Bông cải xanh hấp nhỏ',
      note: 'Chịu nhai thử 1 nhánh nhỏ',
    },
    {
      rating: 'liked',
      methodId: 'food-chaining',
      title: 'Cà rốt nướng que giòn',
      food: 'Cà rốt nướng que',
      note: 'Con tự cầm ăn hết 4 que cà rốt',
    },
    {
      rating: 'eaten',
      methodId: 'meal-structure',
      title: 'Bữa tối 90–90–90 cùng gia đình',
      food: 'Chả gà trộn cà rốt xay mịn',
      note: 'Ăn hết 2 viên chả gà trộn cà rốt',
    },
    {
      rating: 'liked',
      methodId: 'food-chaining',
      title: 'Bí đỏ nướng que giòn',
      food: 'Bí đỏ nướng que',
      note: 'Con cười và xin thêm miếng thứ 3',
    },
    {
      rating: 'eaten',
      methodId: 'sos-6-steps',
      title: 'Rửa rau cùng mẹ + ăn thử',
      food: 'Dưa chuột bỏ vỏ cắt thanh',
      note: 'Tự chọn thanh dưa chuột ở ngăn phụ',
    },
    {
      rating: 'liked',
      methodId: 'gi-fiber',
      title: 'Sinh tố bơ yến mạch & đi tiêu đều',
      food: 'Sinh tố bơ yến mạch',
      note: 'Phân Bristol mức 4 đẹp, con uống vui vẻ',
    },
    {
      rating: 'liked',
      methodId: 'food-chaining',
      title: 'Cà rốt & Bí đỏ nướng que cùng cơm',
      food: 'Cà rốt & Bí đỏ nướng',
      note: 'Chủ động ăn hết phần rau trong khay',
    },
  ];

  return samplePattern.map((entry, idx) => {
    const dayDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (13 - idx), 18, 0);
    const ymd = formatLocalDateYmd(dayDate);
    return {
      id: `sample-feeding-14d-${idx + 1}`,
      taskId: `sample-task-${idx + 1}`,
      date: ymd,
      activityTitle: entry.title,
      targetFood: entry.food,
      methodId: entry.methodId,
      methodLabel: FEEDING_METHOD_LABELS[entry.methodId],
      rating: entry.rating,
      note: entry.note,
      recordedAt: dayDate.toISOString(),
    };
  });
}
