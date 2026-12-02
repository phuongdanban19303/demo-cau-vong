import type { ProblemId } from '@/features/assessment';
import { getActivityById } from '@/features/activities';
import { SOS_SAFE_STEPS } from '@/features/safety-sos';
import type { GoalDefinition } from '@/types/care';
import type {
  ChildResponse,
  RoadmapDuration,
  TimeSlot,
  TimetableTask,
} from '../types/roadmap.types';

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
      title: 'Uống nước ấm & ghi Bristol',
      goal: 'Theo dõi phân và dấu hiệu đau bụng ẩn sau cáu gắt.',
      materialId: 'sol-gi-1',
      durationMinutes: 5,
    },
    {
      dayIndex: 2,
      slot: 'afternoon',
      title: 'Làm quen 1 mẩu món mới',
      goal: 'Cho trẻ nhìn/chạm món mới cạnh đĩa quen mà không ép ăn.',
      materialId: 'sol-gi-2',
      durationMinutes: 15,
    },
    {
      dayIndex: 4,
      slot: 'evening',
      title: 'Massage bụng chiều kim đồng hồ',
      goal: 'Hỗ trợ nhu động ruột và giảm đầy hơi buổi tối.',
      materialId: 'sol-gi-1',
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
