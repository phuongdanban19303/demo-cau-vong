import {
  formatBowelSummaryLine,
  formatCommunicationSummaryLines,
  formatMoodSummaryLine,
  formatSleepSummaryLines,
  formatUrinationSummaryLine,
} from '@/features/family-records/services/checkInForms';
import {
  computeGentleCheckInInsights,
  summarizeBowelCheckIns,
  summarizeCommunicationCheckIns,
  summarizeMealCheckIns,
  summarizeMoodCheckIns,
  summarizeSleepCheckIns,
  summarizeUrinationCheckIns,
  type ResolvedHistoryWindow,
} from '@/features/family-records/services/dailyCheckIns';
import {
  formatMealSummaryLines,
  MEAL_TYPE_OPTIONS,
} from '@/features/family-records/services/mealCheckIn';
import type {
  CheckInGentleInsight,
  DailyCheckIn,
} from '@/features/family-records/types/familyRecords.types';

export type SpecialistReportSectionKey = 'food' | 'sleep' | 'toileting' | 'mood' | 'communication';

export interface SpecialistReportSection {
  key: SpecialistReportSectionKey;
  title: string;
  lines: string[];
  hasData: boolean;
}

export interface SpecialistSevenDayReportData {
  rangeLabel: string;
  ageYears?: number;
  totalCount: number;
  sections: SpecialistReportSection[];
  insights: CheckInGentleInsight[];
  plainText: string;
}

/**
 * Builds both structured UI sections and a concise plain-text report from a single source of truth,
 * suitable for rendering the dedicated Specialist Report modal and copying to Zalo / email.
 */
export function buildSpecialistSevenDayReportData({
  entries,
  historyWindow,
  windowEndDate,
  ageYears,
  totalCount,
}: {
  entries: readonly DailyCheckIn[];
  historyWindow: ResolvedHistoryWindow;
  windowEndDate: Date;
  ageYears?: number;
  totalCount?: number;
}): SpecialistSevenDayReportData {
  // 1. Meal summary
  const mealParts: string[] = [];
  for (const mealOpt of MEAL_TYPE_OPTIONS) {
    const summary = summarizeMealCheckIns(entries, mealOpt.value, windowEndDate);
    if (summary.totalCount > 0) {
      const formatted = formatMealSummaryLines(summary);
      mealParts.push(
        ...formatted.knownLines,
        ...(formatted.emptyKnownLine ? [formatted.emptyKnownLine] : []),
        ...(formatted.unknownLine ? [formatted.unknownLine] : [])
      );
    }
  }

  // 2. Sleep summary
  const sleepLines = formatSleepSummaryLines(summarizeSleepCheckIns(entries, windowEndDate));

  // 3. Toileting (Urination + Bowel)
  const urinationSummary = summarizeUrinationCheckIns(entries, windowEndDate);
  const hasUrination =
    urinationSummary.urinatedCount +
      urinationSummary.notUrinatedCount +
      urinationSummary.unknownCount >
    0;
  const bowelLine = formatBowelSummaryLine(summarizeBowelCheckIns(entries, windowEndDate));
  const toiletParts: string[] = [];
  if (hasUrination) toiletParts.push(`Đi tiểu: ${formatUrinationSummaryLine(urinationSummary)}`);
  if (bowelLine) toiletParts.push(`Đi tiêu: ${bowelLine}`);

  // 4. Mood summary
  const moodLine = formatMoodSummaryLine(summarizeMoodCheckIns(entries, windowEndDate));

  // 5. Communication summary
  const commLines = formatCommunicationSummaryLines(
    summarizeCommunicationCheckIns(entries, windowEndDate)
  );

  // 6. Gentle clinical insights
  const insights = computeGentleCheckInInsights(entries, windowEndDate);

  const sections: SpecialistReportSection[] = [
    {
      key: 'food',
      title: 'Ăn uống',
      lines: mealParts.length > 0 ? mealParts : ['Chưa có ghi nhận cấu trúc.'],
      hasData: mealParts.length > 0,
    },
    {
      key: 'sleep',
      title: 'Giấc ngủ',
      lines: sleepLines.length > 0 ? sleepLines : ['Chưa có ghi nhận cấu trúc.'],
      hasData: sleepLines.length > 0,
    },
    {
      key: 'toileting',
      title: 'Vệ sinh',
      lines: toiletParts.length > 0 ? toiletParts : ['Chưa có ghi nhận cấu trúc.'],
      hasData: toiletParts.length > 0,
    },
    {
      key: 'mood',
      title: 'Tâm trạng',
      lines: moodLine ? [moodLine] : ['Chưa có ghi nhận cấu trúc.'],
      hasData: Boolean(moodLine),
    },
    {
      key: 'communication',
      title: 'Giao tiếp (4 mức)',
      lines: commLines.length > 0 ? commLines : ['Chưa có ghi nhận cấu trúc.'],
      hasData: commLines.length > 0,
    },
  ];

  const plainLines: string[] = [];
  plainLines.push(`TÓM TẮT GHI NHANH 7 NGÀY (${historyWindow.rangeLabel})`);
  if (ageYears !== undefined) {
    plainLines.push(`Độ tuổi của trẻ: ${ageYears} tuổi`);
  }
  plainLines.push(
    mealParts.length > 0
      ? `- Ăn uống: ${mealParts.join('; ')}`
      : '- Ăn uống: Chưa có ghi nhận cấu trúc.'
  );
  plainLines.push(
    sleepLines.length > 0
      ? `- Giấc ngủ: ${sleepLines.join('; ')}`
      : '- Giấc ngủ: Chưa có ghi nhận cấu trúc.'
  );
  plainLines.push(
    toiletParts.length > 0
      ? `- Vệ sinh: ${toiletParts.join(' | ')}`
      : '- Vệ sinh: Chưa có ghi nhận cấu trúc.'
  );
  plainLines.push(
    moodLine ? `- Tâm trạng: ${moodLine}` : '- Tâm trạng: Chưa có ghi nhận cấu trúc.'
  );
  plainLines.push(
    commLines.length > 0
      ? `- Giao tiếp (4 mức): ${commLines.join('; ')}`
      : '- Giao tiếp: Chưa có ghi nhận cấu trúc.'
  );
  if (insights.length > 0) {
    plainLines.push('Điểm cần lưu ý khi trao đổi chuyên viên:');
    for (const item of insights) {
      plainLines.push(`• ${item.title}: ${item.detail}`);
    }
  }

  return {
    rangeLabel: historyWindow.rangeLabel,
    ageYears,
    totalCount: totalCount ?? entries.length,
    sections,
    insights,
    plainText: plainLines.join('\n'),
  };
}

/**
 * Formats a concise, structured 7-day text summary suitable for sharing with
 * pediatricians, speech-language pathologists (SLP), or occupational therapists (OT).
 */
export function buildSpecialistSevenDayReport(params: {
  entries: readonly DailyCheckIn[];
  historyWindow: ResolvedHistoryWindow;
  windowEndDate: Date;
  ageYears?: number;
}): string {
  return buildSpecialistSevenDayReportData(params).plainText;
}
