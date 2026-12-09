import {
  SLEEP_REFERENCE_RANGES_MINUTES,
  type CheckInAgeContext,
  type MoodReferenceBracket,
  type SleepReferenceBracket,
  type UrinationReferenceBracket,
} from '@/features/family-records/services/checkInAge';
import {
  MEAL_LOCATION_OPTIONS,
  formatOptionWithOther,
} from '@/features/family-records/services/mealCheckIn';
import type {
  MoodCheckInPayload,
  MoodContextLocation,
  MoodEmotion,
  MoodSource,
  MoodSummary,
  SleepCheckInPayload,
  SleepDaytimeState,
  SleepQuality,
  SleepRecordType,
  SleepSummary,
  SleepSupport,
  UrinationCheckInPayload,
  UrinationKnowSource,
  UrinationMethod,
  UrinationStatus,
  UrinationSummary,
  UrinationSupport,
} from '@/features/family-records/types/familyRecords.types';

export interface ReferenceLinkItem {
  label: string;
  url: string;
}

export interface CategoryReferenceContent {
  heading: string;
  sourceTitle: string;
  summary: string;
  note?: string;
  links: ReadonlyArray<ReferenceLinkItem>;
}

const LOCATION_LABEL_MAP = new Map(MEAL_LOCATION_OPTIONS.map((item) => [item.value, item.label]));

/* -------------------- SLEEP -------------------- */

export const SLEEP_RECORD_TYPE_OPTIONS: ReadonlyArray<{
  value: SleepRecordType;
  label: string;
}> = [
  { value: 'night', label: 'Giấc đêm' },
  { value: 'nap', label: 'Giấc ngày' },
  { value: 'daily_total', label: 'Tổng 24 giờ' },
];

export const SLEEP_QUALITY_OPTIONS: ReadonlyArray<{
  value: SleepQuality;
  label: string;
}> = [
  { value: 'easy', label: 'Ngủ dễ' },
  { value: 'hard_to_fall_asleep', label: 'Khó vào giấc' },
  { value: 'night_waking', label: 'Thức giữa giấc' },
  { value: 'unknown', label: 'Chưa rõ' },
];

export const SLEEP_SUPPORT_OPTIONS: ReadonlyArray<{
  value: SleepSupport;
  label: string;
}> = [
  { value: 'independent', label: 'Tự ngủ' },
  { value: 'adult_support', label: 'Cần người lớn hỗ trợ' },
  { value: 'routine_cue', label: 'Nghe nhạc/đọc sách' },
  { value: 'other', label: 'Khác' },
];

export const SLEEP_DAYTIME_STATE_OPTIONS: ReadonlyArray<{
  value: SleepDaytimeState;
  label: string;
}> = [
  { value: 'alert', label: 'Tỉnh táo' },
  { value: 'daytime_sleepy', label: 'Buồn ngủ ban ngày' },
  { value: 'tired', label: 'Mệt mỏi' },
  { value: 'other', label: 'Khác' },
];

export type SleepDetailFieldKey =
  'sleepSupport' | 'duration' | 'scheduleTimes' | 'location' | 'daytimeState' | 'note';

const SLEEP_RECORD_TYPE_MAP = new Map(SLEEP_RECORD_TYPE_OPTIONS.map((o) => [o.value, o.label]));
const SLEEP_QUALITY_MAP = new Map(SLEEP_QUALITY_OPTIONS.map((o) => [o.value, o.label]));
const SLEEP_SUPPORT_MAP = new Map(SLEEP_SUPPORT_OPTIONS.map((o) => [o.value, o.label]));
const SLEEP_DAYTIME_MAP = new Map(SLEEP_DAYTIME_STATE_OPTIONS.map((o) => [o.value, o.label]));

const AASM_LINK: ReferenceLinkItem = {
  label: 'Đồng thuận về thời lượng ngủ của AASM',
  url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4877308/',
};
const WHO_SLEEP_LINK: ReferenceLinkItem = {
  label: 'Hướng dẫn hoạt động và giấc ngủ trẻ dưới 5 tuổi của WHO',
  url: 'https://iris.who.int/bitstream/handle/10665/325147/WHO-NMH-PND-2019.4-eng.pdf#page=3',
};

const SLEEP_REFERENCES: Record<SleepReferenceBracket | 'general', CategoryReferenceContent> = {
  '1-2': {
    heading: 'Thời lượng ngủ tham khảo trong 24 giờ',
    sourceTitle: 'Trẻ 2 tuổi · Mốc nguồn AASM 1–2 tuổi',
    summary: `${SLEEP_REFERENCE_RANGES_MINUTES['1-2'].label}, gồm giấc ngày.`,
    note: 'Chỉ đối chiếu khi ghi Tổng 24 giờ đã biết.',
    links: [AASM_LINK, WHO_SLEEP_LINK],
  },
  '3-5': {
    heading: 'Thời lượng ngủ tham khảo trong 24 giờ',
    sourceTitle: 'Trẻ 3–5 tuổi · Mốc nguồn AASM 3–5 tuổi',
    summary: `${SLEEP_REFERENCE_RANGES_MINUTES['3-5'].label}, gồm giấc ngày.`,
    note: 'Chỉ đối chiếu khi ghi Tổng 24 giờ đã biết.',
    links: [AASM_LINK, WHO_SLEEP_LINK],
  },
  '6-12': {
    heading: 'Thời lượng ngủ tham khảo trong 24 giờ',
    sourceTitle: 'Trẻ 6–8 tuổi · Mốc nguồn AASM 6–12 tuổi',
    summary: `${SLEEP_REFERENCE_RANGES_MINUTES['6-12'].label}.`,
    note: 'Chỉ đối chiếu khi ghi Tổng 24 giờ đã biết.',
    links: [AASM_LINK],
  },
  general: {
    heading: 'Thời lượng ngủ tham khảo trong 24 giờ',
    sourceTitle: 'Tham khảo chung theo AASM & WHO',
    summary: 'Cập nhật ngày sinh của bé (2–8 tuổi) để xem khoảng thời lượng ngủ đúng nhóm tuổi.',
    note: 'Chỉ đối chiếu khi ghi Tổng 24 giờ đã biết.',
    links: [AASM_LINK, WHO_SLEEP_LINK],
  },
};

export function getSleepReference(ageContext: CheckInAgeContext): CategoryReferenceContent {
  if (ageContext.status === 'in-range') {
    return SLEEP_REFERENCES[ageContext.sleepReferenceBracket];
  }
  return SLEEP_REFERENCES.general;
}

export function getSleepDetailFieldOrder(
  ageContext: CheckInAgeContext,
  recordType: SleepRecordType | null
): readonly SleepDetailFieldKey[] {
  const includeDuration = recordType !== 'daily_total';
  let order: SleepDetailFieldKey[];
  if (ageContext.status === 'in-range') {
    if (ageContext.uiAgeGroup === '2-3') {
      order = ['sleepSupport', 'duration', 'scheduleTimes', 'location', 'daytimeState', 'note'];
    } else if (ageContext.uiAgeGroup === '4-5') {
      order = ['sleepSupport', 'location', 'scheduleTimes', 'duration', 'daytimeState', 'note'];
    } else {
      order = ['scheduleTimes', 'daytimeState', 'duration', 'location', 'sleepSupport', 'note'];
    }
  } else {
    order = ['duration', 'scheduleTimes', 'sleepSupport', 'location', 'daytimeState', 'note'];
  }
  return includeDuration ? order : order.filter((k) => k !== 'duration');
}

export function formatMinutesAsHoursMinutes(totalMinutes: number): string {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours > 0 && minutes > 0) {
    return `${hours} giờ ${minutes} phút`;
  }
  if (hours > 0) {
    return `${hours} giờ`;
  }
  return `${minutes} phút`;
}

export function formatSleepObservation(payload: SleepCheckInPayload): string {
  const typeLabel = SLEEP_RECORD_TYPE_MAP.get(payload.recordType) ?? payload.recordType;
  if (payload.recordType === 'daily_total') {
    if (payload.durationUnknown) {
      return `${typeLabel} · Chưa rõ`;
    }
    if (payload.durationMinutes !== undefined) {
      return `${typeLabel} · ${formatMinutesAsHoursMinutes(payload.durationMinutes)}`;
    }
    return typeLabel;
  }
  const qualityLabel = payload.quality
    ? (SLEEP_QUALITY_MAP.get(payload.quality) ?? payload.quality)
    : '';
  return qualityLabel ? `${typeLabel} · ${qualityLabel}` : typeLabel;
}

export function formatSleepRecordDetails(sleep: SleepCheckInPayload): string[] {
  const details: string[] = [];
  if (sleep.sleepStartTime && sleep.wakeEndTime) {
    details.push(`${sleep.sleepStartTime}–${sleep.wakeEndTime}`);
  } else if (sleep.sleepStartTime) {
    details.push(`Ngủ lúc ${sleep.sleepStartTime}`);
  } else if (sleep.wakeEndTime) {
    details.push(`Thức lúc ${sleep.wakeEndTime}`);
  }
  if (sleep.recordType !== 'daily_total' && sleep.durationMinutes !== undefined) {
    details.push(`Thực ngủ: ${formatMinutesAsHoursMinutes(sleep.durationMinutes)}`);
  }
  if (sleep.sleepSupport) {
    details.push(
      `Hỗ trợ: ${formatOptionWithOther(SLEEP_SUPPORT_MAP, sleep.sleepSupport, sleep.sleepSupportOther)}`
    );
  }
  if (sleep.location) {
    details.push(
      `Nơi ngủ: ${formatOptionWithOther(LOCATION_LABEL_MAP, sleep.location, sleep.locationOther)}`
    );
  }
  if (sleep.daytimeState) {
    details.push(
      `Hôm sau: ${formatOptionWithOther(
        SLEEP_DAYTIME_MAP,
        sleep.daytimeState,
        sleep.daytimeStateOther
      )}`
    );
  }
  return details;
}

export function formatSleepSummaryLines(summary: SleepSummary): string[] {
  const lines: string[] = [];
  if (summary.knownWithAgeDays > 0) {
    lines.push(
      `${summary.inRangeDays}/${summary.knownWithAgeDays} ngày có tổng 24 giờ trong khoảng tham khảo`
    );
  }
  if (summary.unknownTotalDays > 0) {
    lines.push(`${summary.unknownTotalDays} ngày chưa rõ tổng thời gian ngủ`);
  }
  const singleParts: string[] = [];
  if (summary.nightCount > 0) singleParts.push(`${summary.nightCount} giấc đêm`);
  if (summary.napCount > 0) singleParts.push(`${summary.napCount} giấc ngày`);
  if (singleParts.length > 0) {
    const qualityParts = SLEEP_QUALITY_OPTIONS.filter(
      (opt) => summary.qualityCounts[opt.value] > 0
    ).map((opt) => `${summary.qualityCounts[opt.value]} ${opt.label}`);
    lines.push(
      qualityParts.length > 0
        ? `${singleParts.join(' · ')} (${qualityParts.join(', ')})`
        : singleParts.join(' · ')
    );
  }
  return lines;
}

/* -------------------- URINATION -------------------- */

export const URINATION_STATUS_OPTIONS: ReadonlyArray<{
  value: UrinationStatus;
  label: string;
}> = [
  { value: 'urinated', label: 'Đã đi tiểu' },
  { value: 'not_urinated', label: 'Chưa đi tiểu trong khoảng quan sát' },
  { value: 'unknown', label: 'Chưa rõ' },
];

export const URINATION_KNOW_SOURCE_OPTIONS: ReadonlyArray<{
  value: UrinationKnowSource;
  label: string;
}> = [
  { value: 'observed_urinating', label: 'Thấy con đi tiểu' },
  { value: 'wet_diaper', label: 'Thấy bỉm ướt' },
  { value: 'child_told', label: 'Con kể' },
  { value: 'caregiver_reported', label: 'Người chăm sóc báo' },
  { value: 'other', label: 'Khác' },
];

export const URINATION_METHOD_OPTIONS: ReadonlyArray<{
  value: UrinationMethod;
  label: string;
}> = [
  { value: 'diaper', label: 'Bỉm' },
  { value: 'potty', label: 'Bô' },
  { value: 'toilet', label: 'Bồn cầu' },
  { value: 'other', label: 'Khác' },
];

export const URINATION_SUPPORT_OPTIONS: ReadonlyArray<{
  value: UrinationSupport;
  label: string;
}> = [
  { value: 'self_initiated', label: 'Con tự báo' },
  { value: 'prompted', label: 'Được nhắc' },
  { value: 'assisted', label: 'Có hỗ trợ' },
  { value: 'other', label: 'Khác' },
];

export const URINATION_WET_CLOTHES_OPTIONS: ReadonlyArray<{
  value: boolean;
  label: string;
}> = [
  { value: true, label: 'Có' },
  { value: false, label: 'Không' },
];

export type UrinationDetailFieldKey =
  'method' | 'support' | 'knowSource' | 'wetClothes' | 'observedTime' | 'location' | 'note';

const URINATION_STATUS_MAP = new Map(URINATION_STATUS_OPTIONS.map((o) => [o.value, o.label]));
const URINATION_SOURCE_MAP = new Map(URINATION_KNOW_SOURCE_OPTIONS.map((o) => [o.value, o.label]));
const URINATION_METHOD_MAP = new Map(URINATION_METHOD_OPTIONS.map((o) => [o.value, o.label]));
const URINATION_SUPPORT_MAP = new Map(URINATION_SUPPORT_OPTIONS.map((o) => [o.value, o.label]));

const AAP_TOILET_LINK: ReferenceLinkItem = {
  label: 'AAP về mức sẵn sàng tập đi vệ sinh',
  url: 'https://www.healthychildren.org/English/ages-stages/toddler/toilet-training/Pages/the-right-age-to-toilet-train.aspx?form=HealthyChildren',
};
const RCH_URINATION_LINK: ReferenceLinkItem = {
  label: 'Royal Children’s Hospital về nhật ký đi tiểu ở trẻ tuổi đi học',
  url: 'https://www.rch.org.au/clinicalguide/guideline_index/Urinary_incontinence/',
};

const URINATION_REFERENCES: Record<
  UrinationReferenceBracket | 'general',
  CategoryReferenceContent
> = {
  '2-5': {
    heading: 'Tham khảo theo mức sẵn sàng (2–5 tuổi)',
    sourceTitle: 'AAP về mức sẵn sàng tập đi vệ sinh',
    summary:
      'Gợi ý tập vệ sinh đi theo dấu hiệu sẵn sàng của con; một lần thấy bỉm ướt chỉ tính một quan sát.',
    links: [AAP_TOILET_LINK],
  },
  '6-8': {
    heading: 'Nhật ký đi tiểu tuổi đi học (6–8 tuổi)',
    sourceTitle: 'Royal Children’s Hospital',
    summary:
      'Ưu tiên ghi lại giờ quan sát, địa điểm (ở nhà/ở trường) và biểu hiện để trao đổi với bác sĩ khi cần.',
    links: [RCH_URINATION_LINK],
  },
  general: {
    heading: 'Tham khảo theo dõi đi tiểu',
    sourceTitle: 'AAP & Royal Children’s Hospital',
    summary: 'Cập nhật ngày sinh của bé (2–8 tuổi) để hiển thị gợi ý phù hợp theo độ tuổi.',
    links: [AAP_TOILET_LINK, RCH_URINATION_LINK],
  },
};

export function getUrinationReference(ageContext: CheckInAgeContext): CategoryReferenceContent {
  if (ageContext.status === 'in-range') {
    return URINATION_REFERENCES[ageContext.urinationReferenceBracket];
  }
  return URINATION_REFERENCES.general;
}

export function getUrinationDetailFieldOrder(
  ageContext: CheckInAgeContext
): readonly UrinationDetailFieldKey[] {
  if (ageContext.status === 'in-range') {
    if (ageContext.uiAgeGroup === '2-3') {
      return ['method', 'support', 'knowSource', 'observedTime', 'wetClothes', 'location', 'note'];
    }
    if (ageContext.uiAgeGroup === '4-5') {
      return ['support', 'wetClothes', 'method', 'knowSource', 'observedTime', 'location', 'note'];
    }
    return ['observedTime', 'location', 'knowSource', 'method', 'support', 'wetClothes', 'note'];
  }
  return ['knowSource', 'method', 'support', 'observedTime', 'wetClothes', 'location', 'note'];
}

export function formatUrinationObservation(payload: UrinationCheckInPayload): string {
  return URINATION_STATUS_MAP.get(payload.status) ?? payload.status;
}

export function formatUrinationRecordDetails(urination: UrinationCheckInPayload): string[] {
  const details: string[] = [];
  if (urination.observedDurationMinutes !== undefined) {
    details.push(`Theo dõi: ${formatMinutesAsHoursMinutes(urination.observedDurationMinutes)}`);
  }
  if (urination.knowSource) {
    details.push(
      formatOptionWithOther(URINATION_SOURCE_MAP, urination.knowSource, urination.knowSourceOther)
    );
  }
  if (urination.observedTime) {
    details.push(`Lúc ${urination.observedTime}`);
  }
  if (urination.method) {
    details.push(
      formatOptionWithOther(URINATION_METHOD_MAP, urination.method, urination.methodOther)
    );
  }
  if (urination.support) {
    details.push(
      formatOptionWithOther(URINATION_SUPPORT_MAP, urination.support, urination.supportOther)
    );
  }
  if (urination.wetClothes === true) {
    details.push('Ướt quần: Có');
  } else if (urination.wetClothes === false) {
    details.push('Ướt quần: Không');
  }
  if (urination.location) {
    details.push(
      formatOptionWithOther(LOCATION_LABEL_MAP, urination.location, urination.locationOther)
    );
  }
  return details;
}

export function formatUrinationSummaryLine(summary: UrinationSummary): string {
  return `${summary.urinatedCount} quan sát có đi tiểu · ${summary.notUrinatedCount} khoảng theo dõi chưa đi tiểu · ${summary.unknownCount} chưa rõ`;
}

/* -------------------- MOOD -------------------- */

export const MOOD_EMOTION_OPTIONS: ReadonlyArray<{
  value: MoodEmotion;
  label: string;
}> = [
  { value: 'happy', label: 'Vui vẻ' },
  { value: 'calm', label: 'Bình tĩnh' },
  { value: 'sad', label: 'Buồn' },
  { value: 'anxious', label: 'Lo lắng' },
  { value: 'upset', label: 'Khó chịu' },
  { value: 'unknown', label: 'Chưa rõ' },
];

export const MOOD_SOURCE_OPTIONS: ReadonlyArray<{
  value: MoodSource;
  label: string;
}> = [
  { value: 'child_expressed', label: 'Con nói/chọn thẻ' },
  { value: 'adult_observed', label: 'Người lớn quan sát' },
  { value: 'unknown', label: 'Chưa rõ' },
  { value: 'other', label: 'Khác' },
];

export const MOOD_CONTEXT_OPTIONS: ReadonlyArray<{
  value: MoodContextLocation;
  label: string;
}> = [
  { value: 'home', label: 'Ở nhà' },
  { value: 'school', label: 'Ở trường' },
  { value: 'peers', label: 'Bạn bè' },
  { value: 'other', label: 'Khác' },
];

export type MoodDetailFieldKey = 'situation' | 'childSignal' | 'calmingHelp' | 'context' | 'note';

const MOOD_EMOTION_MAP = new Map(MOOD_EMOTION_OPTIONS.map((o) => [o.value, o.label]));
const MOOD_SOURCE_MAP = new Map(MOOD_SOURCE_OPTIONS.map((o) => [o.value, o.label]));
const MOOD_CONTEXT_MAP = new Map(MOOD_CONTEXT_OPTIONS.map((o) => [o.value, o.label]));

const CDC_2YO_LINK: ReferenceLinkItem = {
  label: 'CDC mốc phát triển xã hội và cảm xúc 2 tuổi',
  url: 'https://www.cdc.gov/act-early/milestones/2-years.html',
};
const AAP_5YO_LINK: ReferenceLinkItem = {
  label: 'AAP gợi ý phát triển cảm xúc đến 5 tuổi',
  url: 'https://www.aap.org/en/patient-care/early-childhood/milestone-timeline/',
};
const CDC_6_8_LINK: ReferenceLinkItem = {
  label: 'CDC gợi ý trò chuyện với trẻ 6–8 tuổi',
  url: 'https://stacks.cdc.gov/view/cdc/155268/cdc_155268_DS1.pdf#page=1',
};

const MOOD_REFERENCES: Record<MoodReferenceBracket | 'general', CategoryReferenceContent> = {
  '2': {
    heading: 'Tham khảo phát triển cảm xúc (2 tuổi)',
    sourceTitle: 'CDC mốc phát triển 2 tuổi',
    summary:
      'Ghi lại điều bố mẹ thấy trong bối cảnh thực tế và điều giúp con dịu lại bằng mô tả trung tính.',
    links: [CDC_2YO_LINK],
  },
  '3-5': {
    heading: 'Tham khảo phát triển cảm xúc (3–5 tuổi)',
    sourceTitle: 'AAP gợi ý đến 5 tuổi',
    summary:
      'Cho phép trẻ gọi tên cảm xúc bằng lời, cử chỉ hoặc thẻ hình, ghi lại chuyện vừa xảy ra.',
    links: [AAP_5YO_LINK],
  },
  '6-8': {
    heading: 'Tham khảo trò chuyện cảm xúc (6–8 tuổi)',
    sourceTitle: 'CDC gợi ý trẻ 6–8 tuổi',
    summary:
      'Ưu tiên ghi lời hoặc cách con tự biểu đạt cùng bối cảnh ở nhà, ở trường hay với bạn bè.',
    links: [CDC_6_8_LINK],
  },
  general: {
    heading: 'Tham khảo ghi nhận cảm xúc',
    sourceTitle: 'CDC & AAP',
    summary: 'Cập nhật ngày sinh của bé (2–8 tuổi) để xem gợi ý tương tác cảm xúc theo tuổi.',
    links: [CDC_2YO_LINK, AAP_5YO_LINK, CDC_6_8_LINK],
  },
};

export function getMoodReference(ageContext: CheckInAgeContext): CategoryReferenceContent {
  if (ageContext.status === 'in-range') {
    return MOOD_REFERENCES[ageContext.moodReferenceBracket];
  }
  return MOOD_REFERENCES.general;
}

export function getMoodDetailFieldOrder(
  ageContext: CheckInAgeContext
): readonly MoodDetailFieldKey[] {
  if (ageContext.status === 'in-range') {
    if (ageContext.uiAgeGroup === '2-3') {
      return ['situation', 'calmingHelp', 'childSignal', 'context', 'note'];
    }
    if (ageContext.uiAgeGroup === '4-5') {
      return ['childSignal', 'situation', 'calmingHelp', 'context', 'note'];
    }
    return ['childSignal', 'context', 'situation', 'calmingHelp', 'note'];
  }
  return ['situation', 'childSignal', 'calmingHelp', 'context', 'note'];
}

export function formatMoodObservation(payload: MoodCheckInPayload): string {
  return MOOD_EMOTION_MAP.get(payload.emotion) ?? payload.emotion;
}

export function formatMoodRecordDetails(mood: MoodCheckInPayload): string[] {
  const details: string[] = [];
  if (mood.source) {
    details.push(formatOptionWithOther(MOOD_SOURCE_MAP, mood.source, mood.sourceOther));
  }
  if (mood.context) {
    details.push(formatOptionWithOther(MOOD_CONTEXT_MAP, mood.context, mood.contextOther));
  }
  if (mood.childSignal) {
    details.push(`Biểu đạt: ${mood.childSignal}`);
  }
  if (mood.situation) {
    details.push(`Tình huống: ${mood.situation}`);
  }
  if (mood.calmingHelp) {
    details.push(`Dịu lại: ${mood.calmingHelp}`);
  }
  return details;
}

export function formatMoodSummaryLine(summary: MoodSummary): string | null {
  const parts: string[] = [];
  for (const opt of MOOD_EMOTION_OPTIONS) {
    const count = summary.emotionCounts[opt.value];
    if (count > 0) {
      parts.push(opt.value === 'unknown' ? `${count} chưa rõ` : `${count} ghi nhận ${opt.label}`);
    }
  }
  return parts.length > 0 ? parts.join(' · ') : null;
}

/**
 * Parses separate hours and minutes form text inputs into integer total minutes (1..1440).
 * Returns `null` when both inputs are empty, or `-1` when non-integer, negative, or out of range.
 */
export function parseHoursMinutesInput(hoursText: string, minutesText: string): number | null {
  const hTrim = hoursText.trim();
  const mTrim = minutesText.trim();
  if (!hTrim && !mTrim) {
    return null;
  }
  const h = hTrim === '' ? 0 : Number(hTrim);
  const m = mTrim === '' ? 0 : Number(mTrim);
  if (!Number.isInteger(h) || !Number.isInteger(m) || h < 0 || m < 0) {
    return -1;
  }
  const total = h * 60 + m;
  if (total <= 0 || total > 1440) {
    return -1;
  }
  return total;
}

/**
 * Splits stored total minutes into separate form input strings for editing.
 */
export function splitMinutesToHoursMinutes(totalMinutes?: number): {
  hoursText: string;
  minutesText: string;
} {
  if (totalMinutes === undefined || !Number.isInteger(totalMinutes) || totalMinutes <= 0) {
    return { hoursText: '', minutesText: '' };
  }
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return {
    hoursText: hours > 0 ? String(hours) : '0',
    minutesText: String(minutes),
  };
}
