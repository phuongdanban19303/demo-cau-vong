import {
  resolveCheckInAgeContext,
  type CheckInAgeContext,
  type CheckInUiAgeGroup,
  type FoodReferenceBracket,
} from '@/features/family-records/services/checkInAge';
import type {
  MealAmount,
  MealCheckInPayload,
  MealFeedingSupport,
  MealLocation,
  MealSummary,
  MealType,
} from '@/features/family-records/types/familyRecords.types';

export type FoodUiAgeGroup = CheckInUiAgeGroup;
export type NutritionReferenceBracket = FoodReferenceBracket;
export type MealDetailFieldKey =
  'feedingSupport' | 'foodsEaten' | 'foodsLeft' | 'hadExtra' | 'location' | 'note';

export type FoodAgeContext = CheckInAgeContext;

export const MEAL_TYPE_OPTIONS: ReadonlyArray<{
  value: MealType;
  label: string;
  noun: string;
}> = [
  { value: 'breakfast', label: 'Sáng', noun: 'bữa sáng' },
  { value: 'lunch', label: 'Trưa', noun: 'bữa trưa' },
  { value: 'dinner', label: 'Tối', noun: 'bữa tối' },
  { value: 'snack', label: 'Bữa phụ', noun: 'bữa phụ' },
];

export const MEAL_AMOUNT_OPTIONS: ReadonlyArray<{
  value: MealAmount;
  label: string;
  summaryPhrase: string;
  cue?: string;
}> = [
  { value: 'zero', label: '0%', summaryPhrase: '0%' },
  { value: 'up_to_quarter', label: 'Vài miếng đến ¼', summaryPhrase: 'ăn vài miếng đến ¼ phần' },
  { value: 'about_half', label: 'Khoảng ½', summaryPhrase: 'ăn khoảng ½ phần' },
  {
    value: 'about_three_quarters',
    label: 'Khoảng ¾',
    summaryPhrase: 'ăn khoảng ¾ phần',
  },
  {
    value: 'nearly_all',
    label: 'Gần hết',
    summaryPhrase: 'ăn gần hết phần',
    cue: 'Khoảng 90%',
  },
  { value: 'all', label: 'Hết', summaryPhrase: 'ăn hết phần' },
  { value: 'unknown', label: 'Chưa rõ', summaryPhrase: 'chưa rõ lượng ăn' },
];

export const MEAL_FEEDING_SUPPORT_OPTIONS: ReadonlyArray<{
  value: MealFeedingSupport;
  label: string;
}> = [
  { value: 'independent', label: 'Tự ăn' },
  { value: 'assisted', label: 'Có hỗ trợ' },
  { value: 'fed', label: 'Được đút' },
  { value: 'other', label: 'Khác' },
];

export const MEAL_LOCATION_OPTIONS: ReadonlyArray<{
  value: MealLocation;
  label: string;
}> = [
  { value: 'home', label: 'Ở nhà' },
  { value: 'school', label: 'Ở trường' },
  { value: 'other', label: 'Khác' },
];

export const MEAL_EXTRA_OPTIONS: ReadonlyArray<{
  value: boolean;
  label: string;
}> = [
  { value: true, label: 'Có' },
  { value: false, label: 'Không' },
];

const MEAL_TYPE_MAP = new Map(MEAL_TYPE_OPTIONS.map((item) => [item.value, item]));
const MEAL_AMOUNT_MAP = new Map(MEAL_AMOUNT_OPTIONS.map((item) => [item.value, item]));
const SUPPORT_LABEL_MAP = new Map(
  MEAL_FEEDING_SUPPORT_OPTIONS.map((item) => [item.value, item.label])
);
const LOCATION_LABEL_MAP = new Map(MEAL_LOCATION_OPTIONS.map((item) => [item.value, item.label]));

const DECISION_640_LINK = {
  label: 'Giới thiệu bộ tháp theo Quyết định 640/QĐ-VDD',
  url: 'https://viendinhduong.vn/vi/article/tin-tuc/mot-so-nhan-dinh-ve-huong-dan-dinh-duong-cho-nguoi-my-giai-doan-2025---2030-va-thap-dinh-duong-cho-nguoi-viet-nam-697977e31d149757620b7ae3',
} as const;

export interface NutritionReferenceContent {
  title: string;
  dailyHeading: string;
  summary: string;
  portionNote: string;
  links: ReadonlyArray<{ label: string; url: string }>;
}

const NUTRITION_REFERENCES: Record<
  NutritionReferenceBracket | 'general',
  NutritionReferenceContent
> = {
  '2-5': {
    title: 'Tài liệu 2–5 tuổi',
    dailyHeading: 'Mức tham khảo theo ngày',
    summary:
      'Với trẻ 2 tuổi, gợi ý 3 bữa chính, 2 bữa phụ và dùng bát riêng để dễ quan sát phần ăn của con.',
    portionNote: 'Phần trăm của bản ghi lấy từ phần ăn thực tế đã dọn.',
    links: [
      {
        label: 'Tài liệu 2–5 tuổi, Tranh 8',
        url: 'https://viendinhduong.vn/storage/app/uploads/public/2025/03/28/tlt5g0001nd_tre_so_sinh_va_tre_nho2011.pdf#page=16',
      },
      DECISION_640_LINK,
    ],
  },
  '3-5': {
    title: 'Tháp 3–5 tuổi',
    dailyHeading: 'Mức tham khảo theo ngày',
    summary:
      'Trung bình 5–6 đơn vị ngũ cốc, khoai củ mỗi ngày. Một đơn vị quy đổi, ví dụ, là ½ bát con cơm trắng khoảng 50 g.',
    portionNote: 'Phần trăm của bản ghi lấy từ phần ăn thực tế đã dọn.',
    links: [
      {
        label: 'Tháp 3–5 tuổi',
        url: 'https://viendinhduong.vn/storage/app/uploads/public/2026/08/17/y2026_dich_el_7_thap_dd_v01.pdf#page=1',
      },
      DECISION_640_LINK,
    ],
  },
  '6-11': {
    title: 'Tháp 6–11 tuổi',
    dailyHeading: 'Mức tham khảo theo ngày',
    summary:
      'Trung bình 8–13 đơn vị ngũ cốc, khoai củ mỗi ngày. Một đơn vị quy đổi, ví dụ, là ½ bát con cơm trắng khoảng 50 g.',
    portionNote: 'Phần trăm của bản ghi lấy từ phần ăn thực tế đã dọn.',
    links: [
      {
        label: 'Tháp 6–11 tuổi',
        url: 'https://viendinhduong.vn/storage/app/uploads/public/2026/08/17/y2026_dich_el_7_thap_dd_v01.pdf#page=2',
      },
      DECISION_640_LINK,
    ],
  },
  general: {
    title: 'Tham khảo theo ngày',
    dailyHeading: 'Mức tham khảo theo ngày',
    summary: 'Cập nhật ngày sinh của bé (2–8 tuổi) để xem tháp dinh dưỡng theo đúng mốc tuổi.',
    portionNote: 'Phần trăm của bản ghi lấy từ phần ăn thực tế đã dọn.',
    links: [DECISION_640_LINK],
  },
};

export function resolveFoodAgeContext(
  birthDate: string | undefined,
  referenceDate: Date = new Date()
): FoodAgeContext {
  return resolveCheckInAgeContext(birthDate, referenceDate);
}

export function getNutritionReference(ageContext: FoodAgeContext): NutritionReferenceContent {
  if (ageContext.status === 'in-range') {
    return NUTRITION_REFERENCES[ageContext.foodReferenceBracket];
  }
  return NUTRITION_REFERENCES.general;
}

export function getMealDetailFieldOrder(ageContext: FoodAgeContext): readonly MealDetailFieldKey[] {
  if (ageContext.status === 'in-range') {
    if (ageContext.uiAgeGroup === '2-3') {
      return ['feedingSupport', 'foodsEaten', 'foodsLeft', 'hadExtra', 'location', 'note'];
    }
    if (ageContext.uiAgeGroup === '4-5') {
      return ['foodsEaten', 'foodsLeft', 'feedingSupport', 'hadExtra', 'location', 'note'];
    }
    return ['location', 'feedingSupport', 'foodsEaten', 'foodsLeft', 'hadExtra', 'note'];
  }
  return ['feedingSupport', 'foodsEaten', 'foodsLeft', 'hadExtra', 'location', 'note'];
}

export function formatOptionWithOther<T extends string>(
  labelMap: ReadonlyMap<T, string>,
  value: T,
  otherText?: string
): string {
  if (value === 'other' && otherText) {
    return `Khác: ${otherText}`;
  }
  return labelMap.get(value) ?? value;
}

export function formatMealObservation(mealType: MealType, amount: MealAmount): string {
  const mealLabel = MEAL_TYPE_MAP.get(mealType)?.label ?? mealType;
  const amountLabel = MEAL_AMOUNT_MAP.get(amount)?.label ?? amount;
  return `${mealLabel} · ${amountLabel}`;
}

export function formatMealRecordDetails(meal: MealCheckInPayload): string[] {
  const details: string[] = [];
  if (meal.hadExtra === true) {
    details.push('Ăn thêm: Có');
  } else if (meal.hadExtra === false) {
    details.push('Ăn thêm: Không');
  }
  if (meal.feedingSupport) {
    details.push(
      `Cách ăn: ${formatOptionWithOther(
        SUPPORT_LABEL_MAP,
        meal.feedingSupport,
        meal.feedingSupportOther
      )}`
    );
  }
  if (meal.foodsEaten) {
    details.push(`Đã ăn: ${meal.foodsEaten}`);
  }
  if (meal.foodsLeft) {
    details.push(`Để lại: ${meal.foodsLeft}`);
  }
  if (meal.location) {
    details.push(
      `Địa điểm: ${formatOptionWithOther(LOCATION_LABEL_MAP, meal.location, meal.locationOther)}`
    );
  }
  return details;
}

export function formatMealSummaryLines(summary: MealSummary): {
  knownLines: string[];
  emptyKnownLine: string | null;
  unknownLine: string | null;
} {
  const mealNoun = MEAL_TYPE_MAP.get(summary.mealType)?.noun ?? 'bữa';
  const knownLines: string[] = [];

  if (summary.knownCount > 0) {
    const rankedAmounts = MEAL_AMOUNT_OPTIONS.filter(
      (
        opt
      ): opt is (typeof MEAL_AMOUNT_OPTIONS)[number] & {
        value: Exclude<MealAmount, 'unknown'>;
      } => opt.value !== 'unknown' && summary.amountCounts[opt.value] > 0
    ).sort((a, b) => summary.amountCounts[b.value] - summary.amountCounts[a.value]);

    for (const option of rankedAmounts) {
      const count = summary.amountCounts[option.value];
      knownLines.push(
        `${count}/${summary.knownCount} ${mealNoun} ghi nhận ${option.summaryPhrase}`
      );
    }
  }

  const emptyKnownLine =
    summary.knownCount === 0 && summary.unknownCount > 0
      ? `Chưa có ${mealNoun} biết lượng đã ăn.`
      : null;

  const unknownLine =
    summary.unknownCount > 0 ? `${summary.unknownCount} ${mealNoun} chưa rõ lượng ăn` : null;

  return { knownLines, emptyKnownLine, unknownLine };
}
