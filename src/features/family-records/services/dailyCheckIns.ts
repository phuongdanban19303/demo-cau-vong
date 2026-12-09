import { isSleepDurationInReferenceRange } from '@/features/family-records/services/checkInAge';
import { toLocalDateKey } from '@/features/family-records/services/recordsHelpers';
import type {
  DailyCheckIn,
  DailyCheckInCategory,
  MealAmount,
  MealCheckInPayload,
  MealFeedingSupport,
  MealLocation,
  MealSummary,
  MealType,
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

const VALID_CATEGORIES = new Set<DailyCheckInCategory>([
  'food',
  'sleep',
  'urination',
  'bowel',
  'mood',
]);

const VALID_MEAL_TYPES = new Set<MealType>(['breakfast', 'lunch', 'dinner', 'snack']);

const VALID_MEAL_AMOUNTS = new Set<MealAmount>([
  'zero',
  'up_to_quarter',
  'about_half',
  'about_three_quarters',
  'nearly_all',
  'all',
  'unknown',
]);

const VALID_FEEDING_SUPPORTS = new Set<MealFeedingSupport>([
  'independent',
  'assisted',
  'fed',
  'other',
]);

const VALID_LOCATIONS = new Set<MealLocation>(['home', 'school', 'other']);

const VALID_SLEEP_RECORD_TYPES = new Set<SleepRecordType>(['night', 'nap', 'daily_total']);
const VALID_SLEEP_QUALITIES = new Set<SleepQuality>([
  'easy',
  'hard_to_fall_asleep',
  'night_waking',
  'unknown',
]);
const VALID_SLEEP_SUPPORTS = new Set<SleepSupport>([
  'independent',
  'adult_support',
  'routine_cue',
  'other',
]);
const VALID_SLEEP_DAYTIME_STATES = new Set<SleepDaytimeState>([
  'alert',
  'daytime_sleepy',
  'tired',
  'other',
]);

const VALID_URINATION_STATUSES = new Set<UrinationStatus>(['urinated', 'not_urinated', 'unknown']);
const VALID_URINATION_SOURCES = new Set<UrinationKnowSource>([
  'observed_urinating',
  'wet_diaper',
  'child_told',
  'caregiver_reported',
  'other',
]);
const VALID_URINATION_METHODS = new Set<UrinationMethod>(['diaper', 'potty', 'toilet', 'other']);
const VALID_URINATION_SUPPORTS = new Set<UrinationSupport>([
  'self_initiated',
  'prompted',
  'assisted',
  'other',
]);

const VALID_MOOD_EMOTIONS = new Set<MoodEmotion>([
  'happy',
  'calm',
  'sad',
  'anxious',
  'upset',
  'unknown',
]);
const VALID_MOOD_SOURCES = new Set<MoodSource>([
  'child_expressed',
  'adult_observed',
  'unknown',
  'other',
]);
const VALID_MOOD_CONTEXTS = new Set<MoodContextLocation>(['home', 'school', 'peers', 'other']);

const CLOCK_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/;

function normalizeOptionalText(value: unknown, maxLength = 120): string | undefined {
  if (typeof value !== 'string') {
    return undefined;
  }
  const trimmed = value.trim();
  if (!trimmed) {
    return undefined;
  }
  return trimmed.slice(0, maxLength);
}

/**
 * Validates an enum option against `validValues` and preserves its trimmed custom `*Other`
 * explanation only when the normalized option equals `'other'`.
 */
function normalizeOptionWithOther<T extends string>(
  rawValue: unknown,
  rawOther: unknown,
  validValues: ReadonlySet<T>
): { value?: T; other?: string } {
  if (typeof rawValue !== 'string' || !validValues.has(rawValue as T)) {
    return {};
  }
  const value = rawValue as T;
  if (value !== 'other') {
    return { value };
  }
  const other = normalizeOptionalText(rawOther);
  return other !== undefined ? { value, other } : { value };
}

function normalizeOptionalClock(value: unknown): string | undefined {
  if (typeof value !== 'string') {
    return undefined;
  }
  const trimmed = value.trim();
  return CLOCK_PATTERN.test(trimmed) ? trimmed : undefined;
}

function normalizeAgeYears(value: unknown): number | undefined {
  if (typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= 18) {
    return value;
  }
  return undefined;
}

function normalizePositiveMinutes(value: unknown): number | undefined {
  if (typeof value === 'number' && Number.isInteger(value) && value >= 1 && value <= 1440) {
    return value;
  }
  return undefined;
}

function normalizeMealPayload(raw: unknown): MealCheckInPayload | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return null;
  }
  const obj = raw as Record<string, unknown>;
  if (
    typeof obj.mealType !== 'string' ||
    !VALID_MEAL_TYPES.has(obj.mealType as MealType) ||
    typeof obj.amount !== 'string' ||
    !VALID_MEAL_AMOUNTS.has(obj.amount as MealAmount)
  ) {
    return null;
  }

  const normalized: MealCheckInPayload = {
    mealType: obj.mealType as MealType,
    amount: obj.amount as MealAmount,
  };

  const feedingSupport = normalizeOptionWithOther(
    obj.feedingSupport,
    obj.feedingSupportOther,
    VALID_FEEDING_SUPPORTS
  );
  if (feedingSupport.value) normalized.feedingSupport = feedingSupport.value;
  if (feedingSupport.other) normalized.feedingSupportOther = feedingSupport.other;

  const foodsEaten = normalizeOptionalText(obj.foodsEaten);
  if (foodsEaten !== undefined) {
    normalized.foodsEaten = foodsEaten;
  }

  const foodsLeft = normalizeOptionalText(obj.foodsLeft);
  if (foodsLeft !== undefined) {
    normalized.foodsLeft = foodsLeft;
  }

  if (typeof obj.hadExtra === 'boolean') {
    normalized.hadExtra = obj.hadExtra;
  }

  const location = normalizeOptionWithOther(obj.location, obj.locationOther, VALID_LOCATIONS);
  if (location.value) normalized.location = location.value;
  if (location.other) normalized.locationOther = location.other;

  const ageYears = normalizeAgeYears(obj.ageYearsAtRecord);
  if (ageYears !== undefined) {
    normalized.ageYearsAtRecord = ageYears;
  }

  return normalized;
}

function normalizeSleepPayload(raw: unknown): SleepCheckInPayload | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return null;
  }
  const obj = raw as Record<string, unknown>;
  if (
    typeof obj.recordType !== 'string' ||
    !VALID_SLEEP_RECORD_TYPES.has(obj.recordType as SleepRecordType)
  ) {
    return null;
  }

  const recordType = obj.recordType as SleepRecordType;
  const durationMinutes = normalizePositiveMinutes(obj.durationMinutes);
  const durationUnknown = obj.durationUnknown === true;

  if (recordType === 'daily_total') {
    if (!durationUnknown && durationMinutes === undefined) {
      return null;
    }
    if (obj.durationMinutes !== undefined && durationMinutes === undefined && !durationUnknown) {
      return null;
    }
  } else {
    if (
      typeof obj.quality !== 'string' ||
      !VALID_SLEEP_QUALITIES.has(obj.quality as SleepQuality)
    ) {
      return null;
    }
  }

  const normalized: SleepCheckInPayload = { recordType };
  if (
    recordType !== 'daily_total' &&
    typeof obj.quality === 'string' &&
    VALID_SLEEP_QUALITIES.has(obj.quality as SleepQuality)
  ) {
    normalized.quality = obj.quality as SleepQuality;
  }
  if (durationUnknown && recordType === 'daily_total') {
    normalized.durationUnknown = true;
  } else if (durationMinutes !== undefined) {
    normalized.durationMinutes = durationMinutes;
  }

  const sleepStartTime = normalizeOptionalClock(obj.sleepStartTime);
  if (sleepStartTime) {
    normalized.sleepStartTime = sleepStartTime;
  }
  const wakeEndTime = normalizeOptionalClock(obj.wakeEndTime);
  if (wakeEndTime) {
    normalized.wakeEndTime = wakeEndTime;
  }
  const sleepSupport = normalizeOptionWithOther(
    obj.sleepSupport,
    obj.sleepSupportOther,
    VALID_SLEEP_SUPPORTS
  );
  if (sleepSupport.value) normalized.sleepSupport = sleepSupport.value;
  if (sleepSupport.other) normalized.sleepSupportOther = sleepSupport.other;

  const location = normalizeOptionWithOther(obj.location, obj.locationOther, VALID_LOCATIONS);
  if (location.value) normalized.location = location.value;
  if (location.other) normalized.locationOther = location.other;

  const daytimeState = normalizeOptionWithOther(
    obj.daytimeState,
    obj.daytimeStateOther,
    VALID_SLEEP_DAYTIME_STATES
  );
  if (daytimeState.value) normalized.daytimeState = daytimeState.value;
  if (daytimeState.other) normalized.daytimeStateOther = daytimeState.other;
  const ageYears = normalizeAgeYears(obj.ageYearsAtRecord);
  if (ageYears !== undefined) {
    normalized.ageYearsAtRecord = ageYears;
  }

  return normalized;
}

function normalizeUrinationPayload(raw: unknown): UrinationCheckInPayload | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return null;
  }
  const obj = raw as Record<string, unknown>;
  if (
    typeof obj.status !== 'string' ||
    !VALID_URINATION_STATUSES.has(obj.status as UrinationStatus)
  ) {
    return null;
  }

  const status = obj.status as UrinationStatus;
  const observedDurationMinutes = normalizePositiveMinutes(obj.observedDurationMinutes);
  if (status === 'not_urinated' && observedDurationMinutes === undefined) {
    return null;
  }

  const normalized: UrinationCheckInPayload = { status };
  if (observedDurationMinutes !== undefined && status === 'not_urinated') {
    normalized.observedDurationMinutes = observedDurationMinutes;
  }
  const knowSource = normalizeOptionWithOther(
    obj.knowSource,
    obj.knowSourceOther,
    VALID_URINATION_SOURCES
  );
  if (knowSource.value) normalized.knowSource = knowSource.value;
  if (knowSource.other) normalized.knowSourceOther = knowSource.other;

  const observedTime = normalizeOptionalClock(obj.observedTime);
  if (observedTime) {
    normalized.observedTime = observedTime;
  }

  const method = normalizeOptionWithOther(obj.method, obj.methodOther, VALID_URINATION_METHODS);
  if (method.value) normalized.method = method.value;
  if (method.other) normalized.methodOther = method.other;

  const support = normalizeOptionWithOther(obj.support, obj.supportOther, VALID_URINATION_SUPPORTS);
  if (support.value) normalized.support = support.value;
  if (support.other) normalized.supportOther = support.other;

  if (typeof obj.wetClothes === 'boolean') {
    normalized.wetClothes = obj.wetClothes;
  }

  const location = normalizeOptionWithOther(obj.location, obj.locationOther, VALID_LOCATIONS);
  if (location.value) normalized.location = location.value;
  if (location.other) normalized.locationOther = location.other;
  const ageYears = normalizeAgeYears(obj.ageYearsAtRecord);
  if (ageYears !== undefined) {
    normalized.ageYearsAtRecord = ageYears;
  }

  return normalized;
}

function normalizeMoodPayload(raw: unknown): MoodCheckInPayload | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return null;
  }
  const obj = raw as Record<string, unknown>;
  if (typeof obj.emotion !== 'string' || !VALID_MOOD_EMOTIONS.has(obj.emotion as MoodEmotion)) {
    return null;
  }

  const normalized: MoodCheckInPayload = {
    emotion: obj.emotion as MoodEmotion,
  };
  const source = normalizeOptionWithOther(obj.source, obj.sourceOther, VALID_MOOD_SOURCES);
  if (source.value) normalized.source = source.value;
  if (source.other) normalized.sourceOther = source.other;

  const situation = normalizeOptionalText(obj.situation);
  if (situation !== undefined) {
    normalized.situation = situation;
  }
  const childSignal = normalizeOptionalText(obj.childSignal);
  if (childSignal !== undefined) {
    normalized.childSignal = childSignal;
  }
  const calmingHelp = normalizeOptionalText(obj.calmingHelp);
  if (calmingHelp !== undefined) {
    normalized.calmingHelp = calmingHelp;
  }

  const context = normalizeOptionWithOther(obj.context, obj.contextOther, VALID_MOOD_CONTEXTS);
  if (context.value) normalized.context = context.value;
  if (context.other) normalized.contextOther = context.other;
  const ageYears = normalizeAgeYears(obj.ageYearsAtRecord);
  if (ageYears !== undefined) {
    normalized.ageYearsAtRecord = ageYears;
  }

  return normalized;
}

export function normalizeDailyCheckIns(raw: unknown): DailyCheckIn[] {
  if (!Array.isArray(raw)) return [];

  const entries = new Map<string, DailyCheckIn>();
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;

    const { id, category, observation, note, recordedAt, meal, sleep, urination, mood } =
      item as Record<string, unknown>;
    if (
      typeof id !== 'string' ||
      !id.trim() ||
      entries.has(id) ||
      typeof category !== 'string' ||
      !VALID_CATEGORIES.has(category as DailyCheckInCategory) ||
      typeof observation !== 'string' ||
      !observation.trim() ||
      typeof note !== 'string' ||
      typeof recordedAt !== 'string' ||
      !Number.isFinite(Date.parse(recordedAt))
    ) {
      continue;
    }

    const baseEntry: DailyCheckIn = {
      id,
      category: category as DailyCheckInCategory,
      observation,
      note,
      recordedAt,
    };

    if (meal !== undefined) {
      if (category !== 'food') continue;
      const normalizedMeal = normalizeMealPayload(meal);
      if (!normalizedMeal) continue;
      baseEntry.meal = normalizedMeal;
    }

    if (sleep !== undefined) {
      if (category !== 'sleep') continue;
      const normalizedSleep = normalizeSleepPayload(sleep);
      if (!normalizedSleep) continue;
      baseEntry.sleep = normalizedSleep;
    }

    if (urination !== undefined) {
      if (category !== 'urination') continue;
      const normalizedUrination = normalizeUrinationPayload(urination);
      if (!normalizedUrination) continue;
      baseEntry.urination = normalizedUrination;
    }

    if (mood !== undefined) {
      if (category !== 'mood') continue;
      const normalizedMood = normalizeMoodPayload(mood);
      if (!normalizedMood) continue;
      baseEntry.mood = normalizedMood;
    }

    entries.set(id, baseEntry);
  }

  return [...entries.values()];
}

export interface ResolvedHistoryWindow {
  mode: 'trailing' | 'week';
  startKey: string;
  endKey: string;
  dayKeys: string[];
  selectedDateKey?: string;
  isLatest: boolean;
  rangeLabel: string;
}

export interface CalendarMonthCell {
  dateKey: string;
  dayNumber: number;
  inCurrentMonth: boolean;
}

const DATE_KEY_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

/**
 * Parses a local `YYYY-MM-DD` key into a local-noon `Date` so calendar arithmetic avoids DST skips.
 */
export function parseLocalDateKey(dateKey: string): Date | null {
  const match = DATE_KEY_PATTERN.exec(dateKey);
  if (!match) {
    return null;
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const candidate = new Date(year, month - 1, day, 12, 0, 0, 0);
  if (
    candidate.getFullYear() !== year ||
    candidate.getMonth() !== month - 1 ||
    candidate.getDate() !== day
  ) {
    return null;
  }
  return candidate;
}

export function addLocalDays(date: Date, deltaDays: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + deltaDays, 12, 0, 0, 0);
}

export function getMondayOfWeek(date: Date): Date {
  const dayOfWeek = date.getDay();
  const offsetToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  return addLocalDays(date, offsetToMonday);
}

export function formatHistoryDateRange(startKey: string, endKey: string): string {
  const startDate = parseLocalDateKey(startKey);
  const endDate = parseLocalDateKey(endKey);
  if (!startDate || !endDate) {
    return '';
  }
  const dd1 = String(startDate.getDate()).padStart(2, '0');
  const mm1 = String(startDate.getMonth() + 1).padStart(2, '0');
  const yyyy1 = startDate.getFullYear();
  const dd2 = String(endDate.getDate()).padStart(2, '0');
  const mm2 = String(endDate.getMonth() + 1).padStart(2, '0');
  const yyyy2 = endDate.getFullYear();
  if (yyyy1 !== yyyy2) {
    return `${dd1}/${mm1}/${yyyy1}–${dd2}/${mm2}/${yyyy2}`;
  }
  return `${dd1}/${mm1}–${dd2}/${mm2}/${yyyy2}`;
}

function buildWindowFromEnd(
  mode: 'trailing' | 'week',
  endDate: Date,
  isLatest: boolean,
  selectedDateKey?: string
): ResolvedHistoryWindow {
  const startDate = addLocalDays(endDate, -6);
  const startKey = toLocalDateKey(startDate);
  const endKey = toLocalDateKey(endDate);
  const dayKeys = Array.from({ length: 7 }, (_, idx) =>
    toLocalDateKey(addLocalDays(startDate, idx))
  );
  return {
    mode,
    startKey,
    endKey,
    dayKeys,
    selectedDateKey,
    isLatest,
    rangeLabel: formatHistoryDateRange(startKey, endKey),
  };
}

export function resolveDefaultTrailingWindow(today = new Date()): ResolvedHistoryWindow {
  const endDate = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 12, 0, 0, 0);
  return buildWindowFromEnd('trailing', endDate, true);
}

export function resolveWeekWindowForDate(
  selectedDateKey: string,
  today = new Date()
): ResolvedHistoryWindow {
  const todayNoon = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 12, 0, 0, 0);
  const todayKey = toLocalDateKey(todayNoon);
  const parsed = parseLocalDateKey(selectedDateKey);
  const effectiveKey = parsed && selectedDateKey <= todayKey ? selectedDateKey : todayKey;
  const effectiveDate = parseLocalDateKey(effectiveKey) ?? todayNoon;
  const monday = getMondayOfWeek(effectiveDate);
  const sunday = addLocalDays(monday, 6);
  const latestMondayKey = toLocalDateKey(getMondayOfWeek(todayNoon));
  return buildWindowFromEnd(
    'week',
    sunday,
    toLocalDateKey(monday) >= latestMondayKey,
    effectiveKey
  );
}

export function shiftHistoryWindow(
  current: ResolvedHistoryWindow,
  direction: -1 | 1,
  today = new Date()
): ResolvedHistoryWindow {
  const todayNoon = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 12, 0, 0, 0);
  const todayKey = toLocalDateKey(todayNoon);

  if (current.mode === 'trailing') {
    const currentEnd = parseLocalDateKey(current.endKey) ?? todayNoon;
    const candidateEnd = addLocalDays(currentEnd, direction * 7);
    const candidateKey = toLocalDateKey(candidateEnd);
    const clampedEnd = candidateKey >= todayKey ? todayNoon : candidateEnd;
    return buildWindowFromEnd('trailing', clampedEnd, toLocalDateKey(clampedEnd) >= todayKey);
  }

  const currentMonday = parseLocalDateKey(current.startKey) ?? getMondayOfWeek(todayNoon);
  const latestMonday = getMondayOfWeek(todayNoon);
  const latestMondayKey = toLocalDateKey(latestMonday);
  const candidateMonday = addLocalDays(currentMonday, direction * 7);
  const candidateMondayKey = toLocalDateKey(candidateMonday);
  const clampedMonday = candidateMondayKey >= latestMondayKey ? latestMonday : candidateMonday;
  const clampedSunday = addLocalDays(clampedMonday, 6);
  return buildWindowFromEnd(
    'week',
    clampedSunday,
    toLocalDateKey(clampedMonday) >= latestMondayKey
  );
}

/**
 * Builds Monday-first calendar cells for a given month `(year, monthIndex)` to render a crisp 7-column picker.
 */
export function buildCalendarMonthGrid(year: number, monthIndex: number): CalendarMonthCell[] {
  const firstOfMonth = new Date(year, monthIndex, 1, 12, 0, 0, 0);
  const gridStart = getMondayOfWeek(firstOfMonth);
  const lastOfMonth = new Date(year, monthIndex + 1, 0, 12, 0, 0, 0);
  const totalSpanDays =
    Math.round((lastOfMonth.getTime() - gridStart.getTime()) / (24 * 60 * 60 * 1000)) + 1;
  const cellCount = Math.ceil(totalSpanDays / 7) * 7;

  return Array.from({ length: cellCount }, (_, idx) => {
    const cellDate = addLocalDays(gridStart, idx);
    return {
      dateKey: toLocalDateKey(cellDate),
      dayNumber: cellDate.getDate(),
      inCurrentMonth: cellDate.getFullYear() === year && cellDate.getMonth() === monthIndex,
    };
  });
}

export function getRecentWindowBounds(today = new Date()): {
  firstDayMs: number;
  tomorrowMs: number;
} {
  const year = today.getFullYear();
  const month = today.getMonth();
  const day = today.getDate();
  return {
    firstDayMs: new Date(year, month, day - 6).getTime(),
    tomorrowMs: new Date(year, month, day + 1).getTime(),
  };
}

export function groupRecentDailyCheckIns(
  entries: readonly DailyCheckIn[],
  today = new Date()
): { date: string; entries: DailyCheckIn[] }[] {
  const { firstDayMs, tomorrowMs } = getRecentWindowBounds(today);
  const sorted = entries
    .map((entry) => ({ entry, time: Date.parse(entry.recordedAt) }))
    .filter(({ time }) => time >= firstDayMs && time < tomorrowMs)
    .sort((a, b) => b.time - a.time);

  const grouped = new Map<string, { date: string; entries: DailyCheckIn[] }>();
  for (const { entry, time } of sorted) {
    const date = toLocalDateKey(new Date(time));
    const group = grouped.get(date);
    if (group) {
      group.entries.push(entry);
    } else {
      grouped.set(date, { date, entries: [entry] });
    }
  }

  return [...grouped.values()];
}

export function summarizeMealCheckIns(
  entries: readonly DailyCheckIn[],
  mealType: MealType,
  today = new Date()
): MealSummary {
  const { firstDayMs, tomorrowMs } = getRecentWindowBounds(today);
  const amountCounts: Record<Exclude<MealAmount, 'unknown'>, number> = {
    zero: 0,
    up_to_quarter: 0,
    about_half: 0,
    about_three_quarters: 0,
    nearly_all: 0,
    all: 0,
  };
  let totalCount = 0;
  let knownCount = 0;
  let unknownCount = 0;

  for (const entry of entries) {
    if (entry.category !== 'food' || !entry.meal || entry.meal.mealType !== mealType) {
      continue;
    }
    const time = Date.parse(entry.recordedAt);
    if (!Number.isFinite(time) || time < firstDayMs || time >= tomorrowMs) {
      continue;
    }

    totalCount += 1;
    if (entry.meal.amount === 'unknown') {
      unknownCount += 1;
    } else {
      knownCount += 1;
      amountCounts[entry.meal.amount] += 1;
    }
  }

  return {
    mealType,
    totalCount,
    knownCount,
    unknownCount,
    amountCounts,
  };
}

export function summarizeSleepCheckIns(
  entries: readonly DailyCheckIn[],
  today = new Date()
): SleepSummary {
  const { firstDayMs, tomorrowMs } = getRecentWindowBounds(today);
  let nightCount = 0;
  let napCount = 0;
  const qualityCounts: Record<SleepQuality, number> = {
    easy: 0,
    hard_to_fall_asleep: 0,
    night_waking: 0,
    unknown: 0,
  };

  const singleSleepDays = new Set<string>();
  const latestDailyTotalByDay = new Map<string, { time: number; sleep: SleepCheckInPayload }>();

  for (const entry of entries) {
    if (entry.category !== 'sleep' || !entry.sleep) {
      continue;
    }
    const time = Date.parse(entry.recordedAt);
    if (!Number.isFinite(time) || time < firstDayMs || time >= tomorrowMs) {
      continue;
    }
    const dateKey = toLocalDateKey(new Date(time));
    const payload = entry.sleep;

    if (payload.recordType === 'night') {
      nightCount += 1;
      if (payload.quality) qualityCounts[payload.quality] += 1;
      singleSleepDays.add(dateKey);
    } else if (payload.recordType === 'nap') {
      napCount += 1;
      if (payload.quality) qualityCounts[payload.quality] += 1;
      singleSleepDays.add(dateKey);
    } else {
      const existing = latestDailyTotalByDay.get(dateKey);
      if (!existing || time >= existing.time) {
        latestDailyTotalByDay.set(dateKey, { time, sleep: payload });
      }
    }
  }

  let knownWithAgeDays = 0;
  let inRangeDays = 0;
  let unknownTotalDays = 0;

  for (const { sleep } of latestDailyTotalByDay.values()) {
    if (sleep.durationUnknown) {
      unknownTotalDays += 1;
      continue;
    }
    if (sleep.durationMinutes !== undefined && sleep.ageYearsAtRecord !== undefined) {
      knownWithAgeDays += 1;
      if (isSleepDurationInReferenceRange(sleep.ageYearsAtRecord, sleep.durationMinutes)) {
        inRangeDays += 1;
      }
    }
  }

  const daysWithoutDailyTotal = [...singleSleepDays].filter(
    (dateKey) => !latestDailyTotalByDay.has(dateKey)
  );

  return {
    nightCount,
    napCount,
    qualityCounts,
    knownWithAgeDays,
    inRangeDays,
    unknownTotalDays,
    daysWithoutDailyTotal,
  };
}

export function summarizeUrinationCheckIns(
  entries: readonly DailyCheckIn[],
  today = new Date()
): UrinationSummary {
  const { firstDayMs, tomorrowMs } = getRecentWindowBounds(today);
  let urinatedCount = 0;
  let notUrinatedCount = 0;
  let unknownCount = 0;

  for (const entry of entries) {
    if (entry.category !== 'urination' || !entry.urination) {
      continue;
    }
    const time = Date.parse(entry.recordedAt);
    if (!Number.isFinite(time) || time < firstDayMs || time >= tomorrowMs) {
      continue;
    }
    if (entry.urination.status === 'urinated') {
      urinatedCount += 1;
    } else if (entry.urination.status === 'not_urinated') {
      notUrinatedCount += 1;
    } else {
      unknownCount += 1;
    }
  }

  return { urinatedCount, notUrinatedCount, unknownCount };
}

export function summarizeMoodCheckIns(
  entries: readonly DailyCheckIn[],
  today = new Date()
): MoodSummary {
  const { firstDayMs, tomorrowMs } = getRecentWindowBounds(today);
  const emotionCounts: Record<MoodEmotion, number> = {
    happy: 0,
    calm: 0,
    sad: 0,
    anxious: 0,
    upset: 0,
    unknown: 0,
  };

  for (const entry of entries) {
    if (entry.category !== 'mood' || !entry.mood) {
      continue;
    }
    const time = Date.parse(entry.recordedAt);
    if (!Number.isFinite(time) || time < firstDayMs || time >= tomorrowMs) {
      continue;
    }
    emotionCounts[entry.mood.emotion] += 1;
  }

  return { emotionCounts };
}
