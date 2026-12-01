import {
  FEEDING_MEAL_SLOTS,
  FEEDING_METHOD_LABELS,
  FEEDING_WEEKDAYS,
  formatLocalDateKey,
} from '../data/feedingDemo.data';
import type {
  DailyFeedingOutcomeRecord,
  FeedingAnalyticsSummary,
  FeedingChartBucket,
  FeedingMethodStat,
  FeedingMethodTag,
  FeedingPlanTask,
  FeedingTimeframe,
  FeedingVerdictCode,
} from '../types/feedingDemo.types';

function parseDateKey(dateKey: string): Date {
  const [yStr, mStr, dStr] = dateKey.split('-');
  const y = Number(yStr);
  const m = Number(mStr);
  const d = Number(dStr);
  if (!Number.isInteger(y) || !Number.isInteger(m) || !Number.isInteger(d)) {
    return new Date();
  }
  return new Date(y, m - 1, d, 12, 0, 0);
}

function getMondayStart(date: Date): Date {
  const day = date.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + diff, 0, 0, 0);
}

function pct(num: number, den: number): number {
  if (den <= 0) return 0;
  return Math.round((num / den) * 100);
}

export interface EvaluateFeedingAnalyticsInput {
  timeframe: FeedingTimeframe;
  referenceDate?: string;
  tasks: FeedingPlanTask[];
  records: DailyFeedingOutcomeRecord[];
}

export function evaluateFeedingAnalytics({
  timeframe,
  referenceDate,
  tasks,
  records,
}: EvaluateFeedingAnalyticsInput): FeedingAnalyticsSummary {
  const refKey = referenceDate ?? formatLocalDateKey(new Date());
  const refDate = parseDateKey(refKey);
  const refYear = refDate.getFullYear();
  const refMonth = refDate.getMonth();
  const jsDay = refDate.getDay();
  const refDayIdx = jsDay === 0 ? 6 : jsDay - 1;

  let periodLabel = '';
  let periodRecords: DailyFeedingOutcomeRecord[] = [];
  let scheduledTargetCount = 0;
  let buckets: FeedingChartBucket[] = [];

  if (timeframe === 'day') {
    periodLabel = `Ngày ${refDate.getDate()}/${refMonth + 1}/${refYear}`;
    periodRecords = records.filter((r) => r.date === refKey);
    scheduledTargetCount = Math.max(
      tasks.filter((t) => t.dayIndex === refDayIdx).length,
      periodRecords.length
    );
    buckets = FEEDING_MEAL_SLOTS.map((slot) => {
      const list = periodRecords.filter((r) => r.mealSlot === slot.key);
      return {
        label: slot.label,
        notEatenCount: list.filter((r) => r.rating === 'not-eaten').length,
        eatenCount: list.filter((r) => r.rating === 'eaten').length,
        likedCount: list.filter((r) => r.rating === 'liked').length,
        total: list.length,
      };
    });
  } else if (timeframe === 'week') {
    const monday = getMondayStart(refDate);
    const sunday = new Date(
      monday.getFullYear(),
      monday.getMonth(),
      monday.getDate() + 6,
      23,
      59,
      59
    );
    const startKey = formatLocalDateKey(monday);
    const endKey = formatLocalDateKey(sunday);
    periodLabel = `Tuần ${monday.getDate()}/${monday.getMonth() + 1} – ${sunday.getDate()}/${sunday.getMonth() + 1}`;
    periodRecords = records.filter((r) => r.date >= startKey && r.date <= endKey);
    scheduledTargetCount = Math.max(tasks.length, periodRecords.length);

    buckets = FEEDING_WEEKDAYS.map((dayLabel, idx) => {
      const bucketDate = new Date(
        monday.getFullYear(),
        monday.getMonth(),
        monday.getDate() + idx,
        12,
        0,
        0
      );
      const bKey = formatLocalDateKey(bucketDate);
      const list = periodRecords.filter((r) => r.date === bKey);
      return {
        label: dayLabel,
        notEatenCount: list.filter((r) => r.rating === 'not-eaten').length,
        eatenCount: list.filter((r) => r.rating === 'eaten').length,
        likedCount: list.filter((r) => r.rating === 'liked').length,
        total: list.length,
      };
    });
  } else if (timeframe === 'month') {
    const monthPrefix = `${refYear}-${String(refMonth + 1).padStart(2, '0')}`;
    periodLabel = `Tháng ${refMonth + 1}/${refYear}`;
    // Include rolling 30-day window if records span end of previous month (e.g. 14-day sample on day 1-13 of month!)
    const windowStart = new Date(refYear, refMonth, refDate.getDate() - 29, 0, 0, 0);
    const windowStartKey = formatLocalDateKey(windowStart);
    periodRecords = records.filter(
      (r) => r.date.startsWith(monthPrefix) || (r.date >= windowStartKey && r.date <= refKey)
    );
    scheduledTargetCount = Math.max(tasks.length * 2, periodRecords.length);

    buckets = [0, 1, 2, 3].map((weekIdx) => {
      const list = periodRecords.filter((r) => {
        const d = parseDateKey(r.date).getDate();
        const bucketIdx = Math.min(3, Math.floor((d - 1) / 7));
        return bucketIdx === weekIdx;
      });
      return {
        label: `Tuần ${weekIdx + 1}`,
        notEatenCount: list.filter((r) => r.rating === 'not-eaten').length,
        eatenCount: list.filter((r) => r.rating === 'eaten').length,
        likedCount: list.filter((r) => r.rating === 'liked').length,
        total: list.length,
      };
    });
  } else {
    const yearPrefix = `${refYear}-`;
    periodLabel = `Năm ${refYear}`;
    periodRecords = records.filter((r) => r.date.startsWith(yearPrefix));
    scheduledTargetCount = Math.max(tasks.length * 4, periodRecords.length);

    buckets = Array.from({ length: 12 }, (_, mIdx) => {
      const mPrefix = `${refYear}-${String(mIdx + 1).padStart(2, '0')}`;
      const list = periodRecords.filter((r) => r.date.startsWith(mPrefix));
      return {
        label: `T${mIdx + 1}`,
        notEatenCount: list.filter((r) => r.rating === 'not-eaten').length,
        eatenCount: list.filter((r) => r.rating === 'eaten').length,
        likedCount: list.filter((r) => r.rating === 'liked').length,
        total: list.length,
      };
    });
  }

  const sorted = [...periodRecords].sort((a, b) => a.date.localeCompare(b.date));
  const total = sorted.length;
  const notEatenCount = sorted.filter((r) => r.rating === 'not-eaten').length;
  const eatenCount = sorted.filter((r) => r.rating === 'eaten').length;
  const likedCount = sorted.filter((r) => r.rating === 'liked').length;
  const cooperativeCount = eatenCount + likedCount;
  const cooperativeRate = pct(cooperativeCount, total);
  const likedRate = pct(likedCount, total);
  const adherenceRate =
    scheduledTargetCount > 0 ? Math.min(100, pct(total, scheduledTargetCount)) : 0;

  let cooperativeDelta: number | null = null;
  if (sorted.length >= 4) {
    const mid = Math.floor(sorted.length / 2);
    const firstHalf = sorted.slice(0, mid);
    const secondHalf = sorted.slice(mid);
    const firstRate = pct(
      firstHalf.filter((r) => r.rating !== 'not-eaten').length,
      firstHalf.length
    );
    const secondRate = pct(
      secondHalf.filter((r) => r.rating !== 'not-eaten').length,
      secondHalf.length
    );
    cooperativeDelta = secondRate - firstRate;
  }

  const allMethodTags: FeedingMethodTag[] = [
    'sos-6-steps',
    'food-chaining',
    'tray-80-20-posture',
    'bristol-hydration',
  ];
  const methodStats: FeedingMethodStat[] = allMethodTags.map((tag) => {
    const mList = sorted.filter((r) => r.methodTag === tag);
    const mCoop = mList.filter((r) => r.rating !== 'not-eaten').length;
    const mLiked = mList.filter((r) => r.rating === 'liked').length;
    return {
      methodTag: tag,
      label: FEEDING_METHOD_LABELS[tag],
      totalCount: mList.length,
      cooperativeCount: mCoop,
      likedCount: mLiked,
      cooperativeRate: pct(mCoop, mList.length),
    };
  });

  const notEatenRatio = total > 0 ? (notEatenCount / total) * 100 : 0;
  let verdict: FeedingVerdictCode = 'early-progress';
  let verdictTitle = 'Đang tiến triển bước đầu / Ổn định';

  if (
    total >= 4 &&
    cooperativeRate >= 50 &&
    ((cooperativeDelta !== null && cooperativeDelta >= 15) || likedCount >= 2)
  ) {
    verdict = 'strong-improvement';
    verdictTitle = 'Cải thiện rõ rệt';
  } else if ((total >= 5 && notEatenRatio > 80) || (total >= 5 && adherenceRate < 30)) {
    verdict = 'needs-adjustment';
    verdictTitle = 'Chưa cải thiện rõ — Cần điều chỉnh bước nhỏ hơn';
  }

  const bestMethod = [...methodStats]
    .filter((m) => m.totalCount > 0)
    .sort((a, b) => b.cooperativeRate - a.cooperativeRate)[0];

  const positiveHighlight =
    total === 0
      ? 'Chưa có bữa ăn nào được ghi nhận trong kỳ này. Hãy hoàn thành 1 bữa ăn ở Bước 4 hoặc tạo dữ liệu mẫu 14 ngày để xem phân tích.'
      : `Con đã tích lũy ${total} lượt tiếp xúc tích cực với thực phẩm mới (mốc nghiên cứu: 10–15 lần tiếp xúc), trong đó có ${cooperativeCount} bữa hợp tác nếm/ăn (${cooperativeRate}%) và ${likedCount} bữa con thích ăn (${likedRate}%).`;

  const methodRecommendation =
    verdict === 'needs-adjustment'
      ? 'Tỷ lệ “Con chưa ăn” hiện trên 80%: bố mẹ hãy lùi 1 nấc SOS (chỉ nhìn, ngửi, chạm muỗng với Bát không cảm ơn), giữ nguyên độ giòn quen thuộc và kiểm tra xem con có đang đầy bụng/táo bón không.'
      : bestMethod
        ? `Phương pháp đang hợp với con nhất là “${bestMethod.label}” (hợp tác ${bestMethod.cooperativeRate}% trên ${bestMethod.totalCount} bữa). Hãy duy trì 5–7 bữa ổn định trước khi nối thêm món rau củ mới.`
        : 'Hãy duy trì đều đặn khay 80/20 và nguyên tắc 10–15 lần tiếp xúc không ép ăn để con xây dựng lòng tin.';

  const medicalSafetyNote =
    verdict === 'needs-adjustment'
      ? 'Lưu ý an toàn y khoa: Nếu kéo dài nhiều tuần chưa cải thiện hoặc con ăn dưới 10–15 món, bỏ hẳn 1 nhóm chất, sụt cân, nôn nghẹn hay táo bón phân cứng > 2 tuần, gia đình nên đưa bé khám Bác sĩ Nhi tiêu hóa / Dinh dưỡng hoặc chuyên viên OT – SLP.'
      : 'Ranh giới y khoa: Kết quả theo dõi tại nhà hỗ trợ xây dựng thói quen ăn uống tích cực, không thay thế chẩn đoán y khoa. Luôn trao đổi bác sĩ nếu con sụt cân, nôn ói hoặc táo bón kéo dài > 2 tuần.';

  return {
    timeframe,
    periodLabel,
    scheduledTargetCount,
    completedSessionCount: total,
    adherenceRate,
    notEatenCount,
    eatenCount,
    likedCount,
    cooperativeCount,
    cooperativeRate,
    likedRate,
    cooperativeDelta,
    totalPositiveExposures: records.length,
    buckets,
    methodStats,
    dayRecords: sorted,
    verdict,
    verdictTitle,
    positiveHighlight,
    methodRecommendation,
    medicalSafetyNote,
  };
}
