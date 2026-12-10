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
  BowelBristolGroup,
  BowelCheckInPayload,
  BowelStatus,
  BowelSummary,
  CommunicationActivityContext,
  CommunicationCheckInPayload,
  CommunicationEnvironment,
  CommunicationInitiation,
  CommunicationLevel,
  CommunicationPartner,
  CommunicationSummary,
  MoodCalmingTag,
  MoodCheckInPayload,
  MoodContextLocation,
  MoodEmotion,
  MoodRecoverySpeed,
  MoodSource,
  MoodSummary,
  MoodTriggerTag,
  MoodZone,
  SleepCheckInPayload,
  SleepDaytimeState,
  SleepOnsetLatency,
  SleepQuality,
  SleepRecordType,
  SleepRedFlag,
  SleepSummary,
  SleepSupport,
  UrinationCheckInPayload,
  UrinationColor,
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

/* -------------------- SLEEP (AAN 2020 + AASM + WHO) -------------------- */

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
  { value: 'bedtime_resistance', label: 'Chống đối giờ ngủ' },
  { value: 'hard_to_fall_asleep', label: 'Khó vào giấc' },
  { value: 'night_waking', label: 'Thức giữa giấc' },
  { value: 'unknown', label: 'Chưa rõ' },
];

export const SLEEP_ONSET_LATENCY_OPTIONS: ReadonlyArray<{
  value: SleepOnsetLatency;
  label: string;
}> = [
  { value: 'under_20', label: 'Dưới 20 phút' },
  { value: '20_to_45', label: '20–45 phút' },
  { value: 'over_45', label: 'Trên 45 phút' },
];

export const SLEEP_SCREEN_FREE_OPTIONS: ReadonlyArray<{
  value: boolean;
  label: string;
}> = [
  { value: true, label: 'Có' },
  { value: false, label: 'Không' },
];

export const SLEEP_RED_FLAG_OPTIONS: ReadonlyArray<{
  value: SleepRedFlag;
  label: string;
}> = [
  { value: 'snoring', label: 'Ngáy to' },
  { value: 'mouth_breathing', label: 'Thở miệng' },
  { value: 'restless_legs', label: 'Cựa quậy chân' },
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
  | 'sleepSupport'
  | 'onsetLatency'
  | 'duration'
  | 'scheduleTimes'
  | 'screenFree'
  | 'redFlags'
  | 'location'
  | 'daytimeState'
  | 'note';

const SLEEP_RECORD_TYPE_MAP = new Map(SLEEP_RECORD_TYPE_OPTIONS.map((o) => [o.value, o.label]));
const SLEEP_QUALITY_MAP = new Map(SLEEP_QUALITY_OPTIONS.map((o) => [o.value, o.label]));
const SLEEP_ONSET_MAP = new Map(SLEEP_ONSET_LATENCY_OPTIONS.map((o) => [o.value, o.label]));
const SLEEP_RED_FLAG_MAP = new Map(SLEEP_RED_FLAG_OPTIONS.map((o) => [o.value, o.label]));
const SLEEP_SUPPORT_MAP = new Map(SLEEP_SUPPORT_OPTIONS.map((o) => [o.value, o.label]));
const SLEEP_DAYTIME_MAP = new Map(SLEEP_DAYTIME_STATE_OPTIONS.map((o) => [o.value, o.label]));

const AASM_LINK: ReferenceLinkItem = {
  label: 'Đồng thuận về thời lượng ngủ của AASM',
  url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4877308/',
};
const AAN_2020_LINK: ReferenceLinkItem = {
  label: 'Hướng dẫn giấc ngủ ở trẻ tự kỷ của AAN (2020)',
  url: 'https://pubmed.ncbi.nlm.nih.gov/32051244/',
};
const WHO_SLEEP_LINK: ReferenceLinkItem = {
  label: 'Hướng dẫn hoạt động và giấc ngủ trẻ dưới 5 tuổi của WHO',
  url: 'https://iris.who.int/bitstream/handle/10665/325147/WHO-NMH-PND-2019.4-eng.pdf#page=3',
};

const SLEEP_REFERENCES: Record<SleepReferenceBracket | 'general', CategoryReferenceContent> = {
  '1-2': {
    heading: 'Thời lượng ngủ tham khảo trong 24 giờ',
    sourceTitle: 'Trẻ 2 tuổi · AASM (1–2 tuổi) & AAN 2020',
    summary: `${SLEEP_REFERENCE_RANGES_MINUTES['1-2'].label}, gồm giấc ngày. AAN 2020 ưu tiên theo dõi chống đối giờ ngủ và thời gian vào giấc.`,
    note: 'Chỉ đối chiếu khi ghi Tổng 24 giờ đã biết.',
    links: [AASM_LINK, AAN_2020_LINK, WHO_SLEEP_LINK],
  },
  '3-5': {
    heading: 'Thời lượng ngủ tham khảo trong 24 giờ',
    sourceTitle: 'Trẻ 3–5 tuổi · AASM (3–5 tuổi) & AAN 2020',
    summary: `${SLEEP_REFERENCE_RANGES_MINUTES['3-5'].label}, gồm giấc ngày. Ngắt màn hình ≥60 phút trước ngủ giúp giảm thời gian trằn trọc.`,
    note: 'Chỉ đối chiếu khi ghi Tổng 24 giờ đã biết.',
    links: [AASM_LINK, AAN_2020_LINK, WHO_SLEEP_LINK],
  },
  '6-12': {
    heading: 'Thời lượng ngủ tham khảo trong 24 giờ',
    sourceTitle: 'Trẻ 6–8 tuổi · AASM (6–12 tuổi) & AAN 2020',
    summary: `${SLEEP_REFERENCE_RANGES_MINUTES['6-12'].label}. Ghi thêm thời gian vào giấc (>45 phút) và trạng thái ban ngày để trao đổi bác sĩ.`,
    note: 'Chỉ đối chiếu khi ghi Tổng 24 giờ đã biết.',
    links: [AASM_LINK, AAN_2020_LINK],
  },
  general: {
    heading: 'Thời lượng ngủ tham khảo trong 24 giờ',
    sourceTitle: 'Tham khảo chung theo AASM, AAN 2020 & WHO',
    summary: 'Cập nhật ngày sinh của bé (2–8 tuổi) để xem khoảng thời lượng ngủ đúng nhóm tuổi.',
    note: 'Chỉ đối chiếu khi ghi Tổng 24 giờ đã biết.',
    links: [AASM_LINK, AAN_2020_LINK, WHO_SLEEP_LINK],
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
      order = [
        'sleepSupport',
        'onsetLatency',
        'duration',
        'scheduleTimes',
        'screenFree',
        'redFlags',
        'location',
        'daytimeState',
        'note',
      ];
    } else if (ageContext.uiAgeGroup === '4-5') {
      order = [
        'sleepSupport',
        'onsetLatency',
        'screenFree',
        'location',
        'scheduleTimes',
        'duration',
        'redFlags',
        'daytimeState',
        'note',
      ];
    } else {
      order = [
        'scheduleTimes',
        'onsetLatency',
        'daytimeState',
        'screenFree',
        'redFlags',
        'duration',
        'location',
        'sleepSupport',
        'note',
      ];
    }
  } else {
    order = [
      'onsetLatency',
      'duration',
      'scheduleTimes',
      'screenFree',
      'sleepSupport',
      'redFlags',
      'location',
      'daytimeState',
      'note',
    ];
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
  if (sleep.sleepOnsetLatency) {
    details.push(
      `Vào giấc: ${SLEEP_ONSET_MAP.get(sleep.sleepOnsetLatency) ?? sleep.sleepOnsetLatency}`
    );
  }
  if (sleep.screenFreeBeforeBed === true) {
    details.push('Ngắt màn hình ≥60p: Có');
  } else if (sleep.screenFreeBeforeBed === false) {
    details.push('Ngắt màn hình ≥60p: Không');
  }
  if (sleep.redFlagSigns && sleep.redFlagSigns.length > 0) {
    details.push(
      `Lưu ý: ${sleep.redFlagSigns.map((s) => SLEEP_RED_FLAG_MAP.get(s) ?? s).join(', ')}`
    );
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

/* -------------------- URINATION (AAP + ICCS + RCH) -------------------- */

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

export const URINATION_COLOR_OPTIONS: ReadonlyArray<{
  value: UrinationColor;
  label: string;
}> = [
  { value: 'pale', label: 'Vàng nhạt' },
  { value: 'dark_yellow', label: 'Vàng đậm' },
  { value: 'unknown', label: 'Chưa rõ' },
];

export type UrinationDetailFieldKey =
  | 'method'
  | 'support'
  | 'knowSource'
  | 'urineColor'
  | 'wetClothes'
  | 'bedwetting'
  | 'observedTime'
  | 'location'
  | 'note';

const URINATION_STATUS_MAP = new Map(URINATION_STATUS_OPTIONS.map((o) => [o.value, o.label]));
const URINATION_SOURCE_MAP = new Map(URINATION_KNOW_SOURCE_OPTIONS.map((o) => [o.value, o.label]));
const URINATION_METHOD_MAP = new Map(URINATION_METHOD_OPTIONS.map((o) => [o.value, o.label]));
const URINATION_SUPPORT_MAP = new Map(URINATION_SUPPORT_OPTIONS.map((o) => [o.value, o.label]));
const URINATION_COLOR_MAP = new Map(URINATION_COLOR_OPTIONS.map((o) => [o.value, o.label]));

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
    sourceTitle: 'AAP & ICCS về theo dõi đi tiểu',
    summary:
      'Gợi ý tập vệ sinh đi theo dấu hiệu sẵn sàng của con; một lần thấy bỉm ướt chỉ tính một quan sát. Màu nước tiểu vàng đậm gợi ý cần bổ sung thêm nước.',
    links: [AAP_TOILET_LINK],
  },
  '6-8': {
    heading: 'Nhật ký đi tiểu tuổi đi học (6–8 tuổi)',
    sourceTitle: 'Royal Children’s Hospital & ICCS',
    summary:
      'Ưu tiên ghi lại giờ quan sát, địa điểm (ở nhà/ở trường), màu nước tiểu và biểu hiện đái dầm để trao đổi với bác sĩ khi cần.',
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
      return [
        'method',
        'support',
        'knowSource',
        'urineColor',
        'observedTime',
        'wetClothes',
        'location',
        'note',
      ];
    }
    if (ageContext.uiAgeGroup === '4-5') {
      return [
        'support',
        'wetClothes',
        'urineColor',
        'bedwetting',
        'method',
        'knowSource',
        'observedTime',
        'location',
        'note',
      ];
    }
    return [
      'observedTime',
      'location',
      'knowSource',
      'urineColor',
      'bedwetting',
      'method',
      'support',
      'wetClothes',
      'note',
    ];
  }
  return [
    'knowSource',
    'method',
    'support',
    'urineColor',
    'observedTime',
    'wetClothes',
    'bedwetting',
    'location',
    'note',
  ];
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
  if (urination.urineColor) {
    details.push(`Màu: ${URINATION_COLOR_MAP.get(urination.urineColor) ?? urination.urineColor}`);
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
  if (urination.bedwetting === true) {
    details.push('Đái dầm đêm: Có');
  } else if (urination.bedwetting === false) {
    details.push('Đái dầm đêm: Không');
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

/* -------------------- BOWEL (ICCS + BRISTOL STOOL SCALE + ROME IV) -------------------- */

export const BOWEL_STATUS_OPTIONS: ReadonlyArray<{
  value: BowelStatus;
  label: string;
}> = [
  { value: 'passed', label: 'Đã đi tiêu' },
  { value: 'not_passed', label: 'Chưa đi tiêu hôm nay' },
  { value: 'unknown', label: 'Chưa rõ' },
];

export const BOWEL_BRISTOL_OPTIONS: ReadonlyArray<{
  value: BowelBristolGroup;
  label: string;
  shortLabel: string;
  subtitle: string;
}> = [
  {
    value: 'hard_1_2',
    label: 'Loại 1–2 · Cứng / vón cục',
    shortLabel: 'Bristol 1–2 (Cứng)',
    subtitle: 'Gợi ý nguy cơ táo bón',
  },
  {
    value: 'normal_3_4',
    label: 'Loại 3–4 · Mềm vừa',
    shortLabel: 'Bristol 3–4 (Mềm chuẩn)',
    subtitle: 'Kết cấu lý tưởng',
  },
  {
    value: 'loose_5_7',
    label: 'Loại 5–7 · Nhão / lỏng',
    shortLabel: 'Bristol 5–7 (Nhão/lỏng)',
    subtitle: 'Theo dõi tiêu hóa / nước',
  },
];

const BOWEL_STATUS_MAP = new Map(BOWEL_STATUS_OPTIONS.map((o) => [o.value, o.label]));
const BOWEL_BRISTOL_SHORT_MAP = new Map(BOWEL_BRISTOL_OPTIONS.map((o) => [o.value, o.shortLabel]));

const MCELHANON_GI_LINK: ReferenceLinkItem = {
  label: 'McElhanon et al. (2014, Pediatrics) — Tiêu hóa & táo bón ở trẻ ASD',
  url: 'https://pubmed.ncbi.nlm.nih.gov/24777214/',
};
const ICCS_BBD_LINK: ReferenceLinkItem = {
  label: 'ICCS & Rome IV — Nhật ký đi tiêu theo Thang phân Bristol',
  url: 'https://pubmed.ncbi.nlm.nih.gov/27144627/',
};

export function getBowelReference(): CategoryReferenceContent {
  return {
    heading: 'Theo dõi tiêu hóa theo Thang phân Bristol & Rome IV',
    sourceTitle: 'ICCS, Rome IV & McElhanon et al. (2014)',
    summary:
      'Trẻ phổ tự kỷ có nguy cơ táo bón cao gấp ~3,9 lần. Ghi nhận kết cấu phân Bristol 1–2, đau khi đi hoặc hành vi nín nhịn giúp phát hiện sớm táo bón ẩn.',
    note: 'Nếu trẻ đi <3 lần/tuần hoặc táo bón >2 tuần, bố mẹ nên mang nhật ký 7 ngày trao đổi bác sĩ Nhi tiêu hóa.',
    links: [MCELHANON_GI_LINK, ICCS_BBD_LINK],
  };
}

export function formatBowelObservation(payload: BowelCheckInPayload): string {
  const statusLabel = BOWEL_STATUS_MAP.get(payload.status) ?? payload.status;
  if (payload.status === 'passed' && payload.bristolGroup) {
    return `${statusLabel} · ${BOWEL_BRISTOL_SHORT_MAP.get(payload.bristolGroup) ?? payload.bristolGroup}`;
  }
  return statusLabel;
}

export function formatBowelRecordDetails(bowel: BowelCheckInPayload): string[] {
  const details: string[] = [];
  if (bowel.painOrStraining === true) {
    details.push('Đau/rặn khó: Có');
  } else if (bowel.painOrStraining === false) {
    details.push('Đau/rặn khó: Không');
  }
  if (bowel.withholding === true) {
    details.push('Nín nhịn: Có');
  } else if (bowel.withholding === false) {
    details.push('Nín nhịn: Không');
  }
  if (bowel.soiling === true) {
    details.push('Són phân: Có');
  }
  if (bowel.method) {
    details.push(formatOptionWithOther(URINATION_METHOD_MAP, bowel.method, bowel.methodOther));
  }
  if (bowel.location) {
    details.push(formatOptionWithOther(LOCATION_LABEL_MAP, bowel.location, bowel.locationOther));
  }
  return details;
}

export function formatBowelSummaryLine(summary: BowelSummary): string | null {
  const total = summary.passedCount + summary.notPassedCount + summary.unknownCount;
  if (total === 0) {
    return null;
  }
  const parts: string[] = [];
  parts.push(`${summary.passedCount} lần đi tiêu`);
  if (summary.bristolCounts.hard_1_2 > 0) {
    parts.push(`${summary.bristolCounts.hard_1_2} Bristol 1–2 (cứng)`);
  }
  if (summary.bristolCounts.normal_3_4 > 0) {
    parts.push(`${summary.bristolCounts.normal_3_4} Bristol 3–4 (mềm chuẩn)`);
  }
  if (summary.bristolCounts.loose_5_7 > 0) {
    parts.push(`${summary.bristolCounts.loose_5_7} Bristol 5–7 (nhão/lỏng)`);
  }
  if (summary.notPassedCount > 0) {
    parts.push(`${summary.notPassedCount} ngày chưa đi tiêu`);
  }
  if (summary.painOrWithholdingCount > 0) {
    parts.push(`${summary.painOrWithholdingCount} lần đau/nín nhịn`);
  }
  return parts.join(' · ');
}

/* -------------------- MOOD (ZONES OF REGULATION + MAZEFSKY + CDC/AAP) -------------------- */

export const MOOD_EMOTION_OPTIONS: ReadonlyArray<{
  value: MoodEmotion;
  label: string;
  zone: MoodZone;
  zoneLabel: string;
}> = [
  { value: 'happy', label: 'Vui vẻ', zone: 'green', zoneLabel: 'Vùng xanh lá' },
  { value: 'calm', label: 'Bình tĩnh', zone: 'green', zoneLabel: 'Vùng xanh lá' },
  { value: 'sad', label: 'Buồn', zone: 'blue', zoneLabel: 'Vùng xanh dương' },
  { value: 'anxious', label: 'Lo lắng', zone: 'yellow', zoneLabel: 'Vùng vàng' },
  { value: 'upset', label: 'Khó chịu', zone: 'yellow', zoneLabel: 'Vùng vàng' },
  { value: 'overloaded', label: 'Quá tải / Bùng nổ', zone: 'red', zoneLabel: 'Vùng đỏ dịu' },
  { value: 'shutdown', label: 'Thu mình / Đơ', zone: 'blue', zoneLabel: 'Vùng xanh dương' },
  { value: 'unknown', label: 'Chưa rõ', zone: 'neutral', zoneLabel: 'Chưa rõ' },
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

export const MOOD_TRIGGER_TAG_OPTIONS: ReadonlyArray<{
  value: MoodTriggerTag;
  label: string;
}> = [
  { value: 'noise_light', label: 'Ồn / chói sáng' },
  { value: 'routine_change', label: 'Đổi lịch đột ngột' },
  { value: 'hungry_tired', label: 'Đói / mệt' },
  { value: 'communication_gap', label: 'Khó diễn đạt ý' },
  { value: 'physical_discomfort', label: 'Đau / khó chịu người' },
];

export const MOOD_CALMING_TAG_OPTIONS: ReadonlyArray<{
  value: MoodCalmingTag;
  label: string;
}> = [
  { value: 'quiet_corner', label: 'Góc yên tĩnh' },
  { value: 'deep_pressure', label: 'Ôm / áp lực sâu' },
  { value: 'visual_cue', label: 'Thẻ tranh / hẹn giờ' },
  { value: 'no_demand_rest', label: 'Nghỉ, không ép nói' },
];

export const MOOD_RECOVERY_SPEED_OPTIONS: ReadonlyArray<{
  value: MoodRecoverySpeed;
  label: string;
}> = [
  { value: 'fast', label: 'Nhanh (<10p)' },
  { value: 'medium', label: 'Vừa (10–30p)' },
  { value: 'slow', label: 'Lâu (>30p)' },
];

export type MoodDetailFieldKey =
  | 'situation'
  | 'childSignal'
  | 'triggerTags'
  | 'calmingTags'
  | 'calmingHelp'
  | 'recoverySpeed'
  | 'context'
  | 'note';

const MOOD_EMOTION_MAP = new Map(MOOD_EMOTION_OPTIONS.map((o) => [o.value, o.label]));
const MOOD_ZONE_MAP = new Map(MOOD_EMOTION_OPTIONS.map((o) => [o.value, o.zone]));
const MOOD_SOURCE_MAP = new Map(MOOD_SOURCE_OPTIONS.map((o) => [o.value, o.label]));
const MOOD_CONTEXT_MAP = new Map(MOOD_CONTEXT_OPTIONS.map((o) => [o.value, o.label]));
const MOOD_TRIGGER_MAP = new Map(MOOD_TRIGGER_TAG_OPTIONS.map((o) => [o.value, o.label]));
const MOOD_CALMING_MAP = new Map(MOOD_CALMING_TAG_OPTIONS.map((o) => [o.value, o.label]));
const MOOD_RECOVERY_MAP = new Map(MOOD_RECOVERY_SPEED_OPTIONS.map((o) => [o.value, o.label]));

export function getMoodZoneForEmotion(emotion: MoodEmotion): MoodZone {
  return MOOD_ZONE_MAP.get(emotion) ?? 'neutral';
}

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
const MAZEFSKY_ER_LINK: ReferenceLinkItem = {
  label: 'Mazefsky et al. — Điều hòa cảm xúc ở trẻ phổ tự kỷ',
  url: 'https://pubmed.ncbi.nlm.nih.gov/23800481/',
};

const MOOD_REFERENCES: Record<MoodReferenceBracket | 'general', CategoryReferenceContent> = {
  '2': {
    heading: 'Tham khảo phát triển cảm xúc (2 tuổi)',
    sourceTitle: 'CDC mốc 2 tuổi & Zones of Regulation',
    summary:
      'Ghi lại tín hiệu cơ thể, tác nhân giác quan và cách giúp con dịu lại bằng mô tả trung tính.',
    links: [CDC_2YO_LINK, MAZEFSKY_ER_LINK],
  },
  '3-5': {
    heading: 'Tham khảo phát triển cảm xúc (3–5 tuổi)',
    sourceTitle: 'AAP & Mazefsky về điều hòa cảm xúc',
    summary:
      'Khuyến khích con chọn khuôn mặt/vùng màu cảm xúc, ghi nhận cách làm dịu hiệu quả để lặp lại.',
    links: [AAP_5YO_LINK, MAZEFSKY_ER_LINK],
  },
  '6-8': {
    heading: 'Tham khảo trò chuyện cảm xúc (6–8 tuổi)',
    sourceTitle: 'CDC trẻ 6–8 tuổi & Zones of Regulation',
    summary:
      'Ưu tiên ghi lời con tự biểu đạt, tác nhân quá tải và tốc độ dịu lại trong bối cảnh ở nhà/ở trường.',
    links: [CDC_6_8_LINK, MAZEFSKY_ER_LINK],
  },
  general: {
    heading: 'Tham khảo ghi nhận cảm xúc',
    sourceTitle: 'CDC, AAP & Zones of Regulation',
    summary: 'Cập nhật ngày sinh của bé (2–8 tuổi) để xem gợi ý tương tác cảm xúc theo tuổi.',
    links: [CDC_2YO_LINK, AAP_5YO_LINK, CDC_6_8_LINK, MAZEFSKY_ER_LINK],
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
      return [
        'situation',
        'triggerTags',
        'calmingTags',
        'calmingHelp',
        'recoverySpeed',
        'childSignal',
        'context',
        'note',
      ];
    }
    if (ageContext.uiAgeGroup === '4-5') {
      return [
        'childSignal',
        'triggerTags',
        'calmingTags',
        'situation',
        'calmingHelp',
        'recoverySpeed',
        'context',
        'note',
      ];
    }
    return [
      'childSignal',
      'context',
      'triggerTags',
      'calmingTags',
      'recoverySpeed',
      'situation',
      'calmingHelp',
      'note',
    ];
  }
  return [
    'situation',
    'triggerTags',
    'calmingTags',
    'childSignal',
    'calmingHelp',
    'recoverySpeed',
    'context',
    'note',
  ];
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
  if (mood.triggerTags && mood.triggerTags.length > 0) {
    details.push(
      `Tác nhân: ${mood.triggerTags.map((t) => MOOD_TRIGGER_MAP.get(t) ?? t).join(', ')}`
    );
  }
  if (mood.calmingTags && mood.calmingTags.length > 0) {
    details.push(
      `Cách dịu: ${mood.calmingTags.map((c) => MOOD_CALMING_MAP.get(c) ?? c).join(', ')}`
    );
  }
  if (mood.recoverySpeed) {
    details.push(`Dịu sau: ${MOOD_RECOVERY_MAP.get(mood.recoverySpeed) ?? mood.recoverySpeed}`);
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

/* -------------------- COMMUNICATION (ĐÁNH THỨC NGÔN NGỮ Ở TRẺ TỰ KỶ) -------------------- */

export const COMMUNICATION_LEVEL_OPTIONS: ReadonlyArray<{
  value: CommunicationLevel;
  label: string;
  tierBadge: string;
  example: string;
}> = [
  {
    value: 'preverbal',
    label: 'Ánh mắt / Cử chỉ',
    tierBadge: 'Mức 1',
    example: 'Nhìn mắt, chỉ tay, kéo tay, vẫy chào',
  },
  {
    value: 'single_word',
    label: 'Từ đơn',
    tierBadge: 'Mức 2',
    example: '"ăn", "uống", "mẹ", "bóng"',
  },
  {
    value: 'phrase_2_3',
    label: 'Cụm 2–3 từ',
    tierBadge: 'Mức 3',
    example: '"ăn cơm", "mẹ bế", "nữa bóng"',
  },
  {
    value: 'short_sentence',
    label: 'Câu ngắn / Hội thoại',
    tierBadge: 'Mức 4',
    example: '"Con muốn uống nước", luân phiên 2–3 lượt',
  },
  {
    value: 'no_attempt',
    label: 'Chưa thấy biểu đạt mới',
    tierBadge: 'Quan sát',
    example: 'Ghi nhận bình thản, kiên trì tạo cơ hội ngày mai',
  },
];

export const COMMUNICATION_INITIATION_OPTIONS: ReadonlyArray<{
  value: CommunicationInitiation;
  label: string;
}> = [
  { value: 'spontaneous', label: 'Con tự phát' },
  { value: 'prompted', label: 'Được nhắc / làm mẫu' },
  { value: 'unknown', label: 'Chưa rõ' },
];

export const COMMUNICATION_ACTIVITY_OPTIONS: ReadonlyArray<{
  value: CommunicationActivityContext;
  label: string;
}> = [
  { value: 'meal', label: 'Bữa ăn' },
  { value: 'play', label: 'Giờ chơi' },
  { value: 'bath_care', label: 'Tắm / vệ sinh' },
  { value: 'study', label: 'Giờ học' },
  { value: 'outing', label: 'Đi chơi / siêu thị' },
  { value: 'other', label: 'Khác' },
];

export const COMMUNICATION_ENVIRONMENT_OPTIONS: ReadonlyArray<{
  value: CommunicationEnvironment;
  label: string;
}> = [
  { value: 'home', label: 'Ở nhà' },
  { value: 'school', label: 'Ở lớp' },
  { value: 'therapy_center', label: 'Trung tâm trị liệu' },
  { value: 'community', label: 'Ngoài xã hội' },
  { value: 'other', label: 'Khác' },
];

export const COMMUNICATION_PARTNER_OPTIONS: ReadonlyArray<{
  value: CommunicationPartner;
  label: string;
}> = [
  { value: 'parent', label: 'Bố mẹ' },
  { value: 'teacher', label: 'Cô giáo / Chuyên viên' },
  { value: 'peers', label: 'Bạn bè' },
  { value: 'relative', label: 'Người thân' },
  { value: 'other', label: 'Khác' },
];

const COMM_LEVEL_MAP = new Map(COMMUNICATION_LEVEL_OPTIONS.map((o) => [o.value, o.label]));
const COMM_INITIATION_MAP = new Map(
  COMMUNICATION_INITIATION_OPTIONS.map((o) => [o.value, o.label])
);
const COMM_ACTIVITY_MAP = new Map(COMMUNICATION_ACTIVITY_OPTIONS.map((o) => [o.value, o.label]));
const COMM_ENV_MAP = new Map(COMMUNICATION_ENVIRONMENT_OPTIONS.map((o) => [o.value, o.label]));
const COMM_PARTNER_MAP = new Map(COMMUNICATION_PARTNER_OPTIONS.map((o) => [o.value, o.label]));

const KASARI_LINK: ReferenceLinkItem = {
  label: 'Kasari et al. (2010) — Giao tiếp khởi xướng sớm ở trẻ tự kỷ',
  url: 'https://pubmed.ncbi.nlm.nih.gov/20672299/',
};

export function getCommunicationReference(): CategoryReferenceContent {
  return {
    heading: 'Nhật ký 7 ngày giao tiếp & khái quát hóa đa môi trường',
    sourceTitle: 'Đánh thức ngôn ngữ ở trẻ tự kỷ (tr. 129, 162–164, 175, 212–216)',
    summary:
      'Ghi lại mức biểu đạt (Mức 1 Tiền ngôn ngữ → Mức 4 Câu ngắn/Hội thoại), ngữ cảnh sinh hoạt và môi trường giúp chuyên viên thấy trẻ đã khái quát hóa ngôn ngữ hay mới chỉ dùng trong tình huống quen.',
    note: 'Mỗi âm, từ hay cử chỉ nhỏ đều là một "viên gạch nền" đáng trân trọng — không so sánh con với trẻ khác.',
    links: [KASARI_LINK],
  };
}

export function formatCommunicationObservation(payload: CommunicationCheckInPayload): string {
  const levelLabel = COMM_LEVEL_MAP.get(payload.level) ?? payload.level;
  if (payload.level === 'no_attempt') {
    return levelLabel;
  }
  const initLabel = COMM_INITIATION_MAP.get(payload.initiation) ?? payload.initiation;
  return `${levelLabel} · ${initLabel}`;
}

export function formatCommunicationRecordDetails(comm: CommunicationCheckInPayload): string[] {
  const details: string[] = [];
  if (comm.utterance) {
    details.push(`“${comm.utterance}”`);
  }
  if (comm.activityContext) {
    details.push(
      `Ngữ cảnh: ${formatOptionWithOther(
        COMM_ACTIVITY_MAP,
        comm.activityContext,
        comm.activityContextOther
      )}`
    );
  }
  if (comm.environment) {
    details.push(
      `Môi trường: ${formatOptionWithOther(COMM_ENV_MAP, comm.environment, comm.environmentOther)}`
    );
  }
  if (comm.partner) {
    details.push(
      `Cùng: ${formatOptionWithOther(COMM_PARTNER_MAP, comm.partner, comm.partnerOther)}`
    );
  }
  return details;
}

export function getCommunicationEnvironmentLabel(env: CommunicationEnvironment): string {
  return COMM_ENV_MAP.get(env) ?? env;
}

export function formatCommunicationSummaryLines(summary: CommunicationSummary): string[] {
  if (summary.totalCount === 0) {
    return [];
  }
  const lines: string[] = [];
  const levelParts = COMMUNICATION_LEVEL_OPTIONS.filter(
    (opt) => summary.levelCounts[opt.value] > 0
  ).map((opt) => `${summary.levelCounts[opt.value]} ${opt.label}`);
  if (levelParts.length > 0) {
    lines.push(levelParts.join(' · '));
  }
  const initParts: string[] = [];
  if (summary.spontaneousCount > 0) initParts.push(`${summary.spontaneousCount} tự phát`);
  if (summary.promptedCount > 0) initParts.push(`${summary.promptedCount} được nhắc`);
  if (summary.environments.length > 0) {
    initParts.push(
      `Khái quát hóa ${summary.environments.length} môi trường (${summary.environments
        .map((e) => getCommunicationEnvironmentLabel(e))
        .join(', ')})`
    );
  }
  if (initParts.length > 0) {
    lines.push(initParts.join(' · '));
  }
  return lines;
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
