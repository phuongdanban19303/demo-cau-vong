import {
  getRoadmapStartDate,
  type DailyOutcomeRecord,
  type FeedingMethodId,
  type TimetableTask,
} from '@/features/roadmap';
import type {
  FeedingConclusionStatus,
  FeedingImpactSummary,
  FeedingMethodStat,
  FeedingPeriodPoint,
  Timeframe,
} from '../types/progress.types';

interface FeedingAnalyzerInput {
  timeframe: Timeframe;
  records: DailyOutcomeRecord[];
  tasks?: TimetableTask[];
  roadmapStartDate?: string;
  now?: Date;
}

const EXPOSURE_BENCHMARK_TARGET = 15;

function getPeriodRange(timeframe: Timeframe, now: Date): readonly [Date, Date] {
  const year = now.getFullYear();
  const month = now.getMonth();
  const day = now.getDate();

  if (timeframe === 'day') {
    return [new Date(year, month, day), new Date(year, month, day + 1)];
  }
  if (timeframe === 'week') {
    const start = new Date(`${getRoadmapStartDate(now)}T00:00:00`);
    const end = new Date(start);
    end.setDate(start.getDate() + 7);
    return [start, end];
  }
  if (timeframe === 'month') {
    return [new Date(year, month, 1), new Date(year, month + 1, 1)];
  }
  return [new Date(year, 0, 1), new Date(year + 1, 0, 1)];
}

function buildEmptySeries(timeframe: Timeframe): FeedingPeriodPoint[] {
  let labels: string[];
  if (timeframe === 'day') {
    labels = ['Sáng', 'Trưa/Chiều', 'Tối'];
  } else if (timeframe === 'week') {
    labels = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
  } else if (timeframe === 'month') {
    labels = ['Tuần 1', 'Tuần 2', 'Tuần 3', 'Tuần 4'];
  } else {
    labels = Array.from({ length: 12 }, (_, idx) => `T${idx + 1}`);
  }
  return labels.map((label) => ({ label, notEaten: 0, eaten: 0, liked: 0 }));
}

function getBucketIndex(record: DailyOutcomeRecord, timeframe: Timeframe): number {
  if (timeframe === 'day') {
    const parsedTime = Date.parse(record.recordedAt);
    if (!Number.isNaN(parsedTime)) {
      const hour = new Date(parsedTime).getHours();
      return hour < 12 ? 0 : hour < 18 ? 1 : 2;
    }
    return 1;
  }
  const date = new Date(`${record.date}T12:00:00`);
  if (timeframe === 'week') {
    return (date.getDay() + 6) % 7;
  }
  if (timeframe === 'month') {
    return Math.min(3, Math.floor((date.getDate() - 1) / 7));
  }
  return date.getMonth();
}

function computeAcceptedRate(items: DailyOutcomeRecord[]): number {
  if (items.length === 0) {
    return 0;
  }
  const accepted = items.filter((r) => r.rating === 'eaten' || r.rating === 'liked').length;
  return Math.round((accepted / items.length) * 100);
}

function deriveConclusion(
  records: DailyOutcomeRecord[],
  acceptanceRate: number | null,
  acceptanceDelta: number,
  likedCount: number,
  methodBreakdown: FeedingMethodStat[]
): {
  status: FeedingConclusionStatus;
  title: string;
  summary: string;
  whatWorkedWell: string;
  nextAdjustmentTip: string;
  medicalRedFlagAdvice: string;
} {
  const total = records.length;
  const topMethod = methodBreakdown[0];
  const medicalRedFlagAdvice =
    'Nếu con ăn dưới 10–15 món, sụt cân, nôn ói khi nuốt hoặc táo bón kéo dài > 2 tuần, bố mẹ nên đưa con khám Nhi tiêu hóa / Dinh dưỡng & chuyên viên OT/SLP.';

  if (total === 0 || acceptanceRate === null) {
    return {
      status: 'progressing',
      title: 'Đang chờ dữ liệu đánh giá đầu tiên',
      summary:
        'Bố mẹ hãy hoàn thành hoạt động trên lịch và chọn 1 trong 3 mức (Con chưa ăn / Con đã ăn / Con thích ăn) để hệ thống phân tích hiệu quả.',
      whatWorkedWell: 'Bước đầu giữ lịch đều đặn giúp con làm quen cảm giác an toàn tại bàn ăn.',
      nextAdjustmentTip:
        'Thử bấm “Tạo dữ liệu mẫu 14 ngày” ở Bước 4 nếu muốn xem trước biểu đồ tổng hợp theo Ngày/Tuần/Tháng/Năm.',
      medicalRedFlagAdvice,
    };
  }

  if (total >= 3 && acceptanceRate >= 50 && (acceptanceDelta >= 0 || likedCount >= 1)) {
    return {
      status: 'improved',
      title: 'Cải thiện rõ rệt — Con hợp tác ăn tốt hơn',
      summary: `Con đã ăn hoặc thích ăn ở ${acceptanceRate}% số lượt đánh giá${
        acceptanceDelta > 0 ? ` (tăng +${acceptanceDelta}% so với nửa đầu kỳ)` : ''
      }.`,
      whatWorkedWell: topMethod
        ? `Phương pháp hiệu quả nhất: ${topMethod.methodLabel} (${topMethod.acceptanceRate}% lượt con đã ăn/thích ăn).`
        : 'Con phản hồi tích cực khi giữ khay 80/20 không ép ăn.',
      nextAdjustmentTip:
        'Tiếp tục duy trì món con vừa chấp nhận và đổi dần 1 đặc tính nhỏ tiếp theo theo Food Chaining.',
      medicalRedFlagAdvice,
    };
  }

  if (total >= 5 && acceptanceRate < 20) {
    return {
      status: 'not-yet',
      title: 'Chưa cải thiện rõ — Cần điều chỉnh cách tiếp cận',
      summary: `Sau ${total} lượt làm quen, con vẫn chủ yếu ở mức “Con chưa ăn” (${100 - acceptanceRate}%). Đây là tín hiệu cần lùi bước nhẹ nhàng hơn.`,
      whatWorkedWell: `Gia đình đã kiên trì tạo được ${total} lượt tiếp xúc không ép buộc — đây vẫn là nền tảng rất quý cho con.`,
      nextAdjustmentTip:
        'Tạm dừng yêu cầu nếm/nuốt; quay lại nấc 1–4 của SOS (nhìn, chạm thìa, ngửi, chơi với rau ngoài bữa ăn) hoặc giữ độ giòn quen theo Food Chaining và kiểm tra táo bón theo Thang Bristol.',
      medicalRedFlagAdvice,
    };
  }

  return {
    status: 'progressing',
    title: 'Đang tiến triển bước đầu — Cần thêm lượt tiếp xúc',
    summary: `Hiện đạt ${acceptanceRate}% lượt con đã ăn/thích ăn qua ${total} lần ghi nhận. Theo nghiên cứu, trẻ cần 10–15 lần tiếp xúc êm dịu trước khi quen món mới.`,
    whatWorkedWell: topMethod
      ? `${topMethod.methodLabel} đang ghi nhận ${topMethod.acceptedCount}/${topMethod.total} lượt con hợp tác.`
      : 'Bố mẹ đang duy trì đúng nguyên tắc không ép ăn và không trừ sao.',
    nextAdjustmentTip:
      'Giữ khay 80% món an toàn + 20% lượng nhỏ món mới, duy trì đều mỗi ngày để tích lũy đủ 10–15 lượt tiếp xúc.',
    medicalRedFlagAdvice,
  };
}

/**
 * Aggregates 3-level daily feeding outcomes across Day, Week, Month, or Year
 * and generates parent-friendly impact metrics and overall improvement status.
 */
export function analyzeFeedingOutcomes({
  timeframe,
  records,
  tasks = [],
  roadmapStartDate,
  now = new Date(),
}: FeedingAnalyzerInput): FeedingImpactSummary {
  const [start, end] = getPeriodRange(timeframe, now);

  const inPeriod = records
    .filter((record) => {
      const parsedDate = Date.parse(`${record.date}T12:00:00`);
      if (Number.isNaN(parsedDate)) {
        return false;
      }
      return parsedDate >= start.getTime() && parsedDate < end.getTime();
    })
    .sort((a, b) => {
      const cmp = a.date.localeCompare(b.date);
      return cmp !== 0 ? cmp : a.recordedAt.localeCompare(b.recordedAt);
    });

  const series = buildEmptySeries(timeframe);
  let notEatenCount = 0;
  let eatenCount = 0;
  let likedCount = 0;

  const methodMap = new Map<
    FeedingMethodId,
    { methodLabel: string; total: number; acceptedCount: number }
  >();

  for (const record of inPeriod) {
    const idx = getBucketIndex(record, timeframe);
    const point = series[idx];
    if (record.rating === 'not-eaten') {
      notEatenCount += 1;
      if (point) point.notEaten += 1;
    } else if (record.rating === 'eaten') {
      eatenCount += 1;
      if (point) point.eaten += 1;
    } else {
      likedCount += 1;
      if (point) point.liked += 1;
    }

    const currentMethod = methodMap.get(record.methodId) ?? {
      methodLabel: record.methodLabel,
      total: 0,
      acceptedCount: 0,
    };
    currentMethod.total += 1;
    if (record.rating === 'eaten' || record.rating === 'liked') {
      currentMethod.acceptedCount += 1;
    }
    methodMap.set(record.methodId, currentMethod);
  }

  const totalEvaluations = inPeriod.length;
  const acceptanceRate =
    totalEvaluations > 0 ? Math.round(((eatenCount + likedCount) / totalEvaluations) * 100) : null;
  const likedRate = totalEvaluations > 0 ? Math.round((likedCount / totalEvaluations) * 100) : null;

  let acceptanceDelta = 0;
  if (inPeriod.length >= 2) {
    const mid = Math.floor(inPeriod.length / 2);
    const firstHalfRate = computeAcceptedRate(inPeriod.slice(0, mid));
    const secondHalfRate = computeAcceptedRate(inPeriod.slice(mid));
    acceptanceDelta = secondHalfRate - firstHalfRate;
  }

  const anchor = new Date(`${roadmapStartDate ?? getRoadmapStartDate(now)}T00:00:00`);
  const feedingTasksInPeriod = tasks.filter((task) => {
    if (task.problemId !== 'feeding-gi') {
      return false;
    }
    const taskDate = new Date(anchor);
    taskDate.setDate(taskDate.getDate() + (task.weekNumber - 1) * 7 + task.dayIndex);
    return taskDate >= start && taskDate < end;
  });
  const scheduledFeedingTasks = feedingTasksInPeriod.length;
  const completedFeedingTasks = feedingTasksInPeriod.filter((t) => t.completed).length;
  const scheduleMaintenanceRate =
    scheduledFeedingTasks > 0
      ? Math.round((completedFeedingTasks / scheduledFeedingTasks) * 100)
      : null;

  const methodBreakdown: FeedingMethodStat[] = Array.from(methodMap.entries())
    .map(([methodId, stats]) => ({
      methodId,
      methodLabel: stats.methodLabel,
      total: stats.total,
      acceptedCount: stats.acceptedCount,
      acceptanceRate: stats.total > 0 ? Math.round((stats.acceptedCount / stats.total) * 100) : 0,
    }))
    .sort((a, b) => b.acceptanceRate - a.acceptanceRate || b.total - a.total);

  const conclusion = deriveConclusion(
    inPeriod,
    acceptanceRate,
    acceptanceDelta,
    likedCount,
    methodBreakdown
  );

  return {
    totalEvaluations,
    notEatenCount,
    eatenCount,
    likedCount,
    acceptanceRate,
    likedRate,
    acceptanceDelta,
    scheduleMaintenanceRate,
    scheduledFeedingTasks,
    completedFeedingTasks,
    exposureBenchmarkTarget: EXPOSURE_BENCHMARK_TARGET,
    series,
    methodBreakdown,
    conclusionStatus: conclusion.status,
    conclusionTitle: conclusion.title,
    conclusionSummary: conclusion.summary,
    whatWorkedWell: conclusion.whatWorkedWell,
    nextAdjustmentTip: conclusion.nextAdjustmentTip,
    medicalRedFlagAdvice: conclusion.medicalRedFlagAdvice,
  };
}
