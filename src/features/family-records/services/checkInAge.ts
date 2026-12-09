import { calculateChildAgeFromBirthDate } from '@/features/auth';

export type CheckInUiAgeGroup = '2-3' | '4-5' | '6-8';
export type FoodReferenceBracket = '2-5' | '3-5' | '6-11';
export type SleepReferenceBracket = '1-2' | '3-5' | '6-12';
export type UrinationReferenceBracket = '2-5' | '6-8';
export type MoodReferenceBracket = '2' | '3-5' | '6-8';

export type CheckInAgeContext =
  | {
      status: 'in-range';
      years: number;
      uiAgeGroup: CheckInUiAgeGroup;
      foodReferenceBracket: FoodReferenceBracket;
      sleepReferenceBracket: SleepReferenceBracket;
      urinationReferenceBracket: UrinationReferenceBracket;
      moodReferenceBracket: MoodReferenceBracket;
    }
  | { status: 'out-of-range'; years: number }
  | { status: 'missing-or-invalid' };

export const SLEEP_REFERENCE_RANGES_MINUTES: Record<
  SleepReferenceBracket,
  { minMinutes: number; maxMinutes: number; label: string }
> = {
  '1-2': { minMinutes: 11 * 60, maxMinutes: 14 * 60, label: '11–14 giờ' },
  '3-5': { minMinutes: 10 * 60, maxMinutes: 13 * 60, label: '10–13 giờ' },
  '6-12': { minMinutes: 9 * 60, maxMinutes: 12 * 60, label: '9–12 giờ' },
};

export function getSleepReferenceBracketForYears(years: number): SleepReferenceBracket | null {
  if (years === 2) {
    return '1-2';
  }
  if (years >= 3 && years <= 5) {
    return '3-5';
  }
  if (years >= 6 && years <= 8) {
    return '6-12';
  }
  return null;
}

export function isSleepDurationInReferenceRange(years: number, durationMinutes: number): boolean {
  const bracket = getSleepReferenceBracketForYears(years);
  if (!bracket) {
    return false;
  }
  const range = SLEEP_REFERENCE_RANGES_MINUTES[bracket];
  return durationMinutes >= range.minMinutes && durationMinutes <= range.maxMinutes;
}

export function resolveCheckInAgeContext(
  birthDate: string | undefined,
  referenceDate: Date = new Date()
): CheckInAgeContext {
  if (!birthDate?.trim()) {
    return { status: 'missing-or-invalid' };
  }
  const age = calculateChildAgeFromBirthDate(birthDate, referenceDate);
  if (!age.valid) {
    return { status: 'missing-or-invalid' };
  }
  if (age.years < 2 || age.years > 8) {
    return { status: 'out-of-range', years: age.years };
  }

  return {
    status: 'in-range',
    years: age.years,
    uiAgeGroup: age.years <= 3 ? '2-3' : age.years <= 5 ? '4-5' : '6-8',
    foodReferenceBracket: age.years === 2 ? '2-5' : age.years <= 5 ? '3-5' : '6-11',
    sleepReferenceBracket: age.years === 2 ? '1-2' : age.years <= 5 ? '3-5' : '6-12',
    urinationReferenceBracket: age.years <= 5 ? '2-5' : '6-8',
    moodReferenceBracket: age.years === 2 ? '2' : age.years <= 5 ? '3-5' : '6-8',
  };
}
