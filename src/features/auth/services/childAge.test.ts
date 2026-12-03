import { describe, expect, it } from 'vitest';
import {
  CHILD_AGE_GROUP_LABELS,
  calculateChildAgeFromBirthDate,
  getAgeGroupLabel,
} from './childAge';

describe('childAge', () => {
  const fixedNow = new Date(2026, 11, 3); // 2026-12-03

  it('classifies ages 2 to under 4 into 2-4 group', () => {
    const res = calculateChildAgeFromBirthDate('2023-06-15', fixedNow);
    expect(res.valid).toBe(true);
    expect(res.isSupportedAge).toBe(true);
    expect(res.years).toBe(3);
    expect(res.months).toBe(5);
    expect(res.ageGroup).toBe('2-4');
    expect(res.ageGroupLabel).toBe(CHILD_AGE_GROUP_LABELS['2-4']);
    expect(res.ageLabel).toBe('3 tuổi 5 tháng');
    expect(res.birthYear).toBe(2023);
    expect(res.birthMonth).toBe(6);
  });

  it('classifies exact 4th birthday into 4-6 group and under 6 into 4-6 group', () => {
    const exactFour = calculateChildAgeFromBirthDate('2022-12-03', fixedNow);
    expect(exactFour.valid).toBe(true);
    expect(exactFour.years).toBe(4);
    expect(exactFour.months).toBe(0);
    expect(exactFour.ageGroup).toBe('4-6');
    expect(exactFour.ageLabel).toBe('4 tuổi');

    const almostSix = calculateChildAgeFromBirthDate('2020-12-04', fixedNow);
    expect(almostSix.years).toBe(5);
    expect(almostSix.ageGroup).toBe('4-6');
    expect(getAgeGroupLabel('4-6')).toBe('Từ 4 đến dưới 6 tuổi');
  });

  it('classifies ages 6 to under 8 into 6-8 group', () => {
    const sixYears = calculateChildAgeFromBirthDate('2020-12-03', fixedNow);
    expect(sixYears.years).toBe(6);
    expect(sixYears.ageGroup).toBe('6-8');
    expect(sixYears.isSupportedAge).toBe(true);

    const sevenAndHalf = calculateChildAgeFromBirthDate('2019-05-01', fixedNow);
    expect(sevenAndHalf.years).toBe(7);
    expect(sevenAndHalf.ageGroup).toBe('6-8');
    expect(sevenAndHalf.isSupportedAge).toBe(true);
  });

  it('marks ages under 2 or 8+ as unsupported for age-group classification', () => {
    const underTwo = calculateChildAgeFromBirthDate('2025-05-01', fixedNow);
    expect(underTwo.valid).toBe(true);
    expect(underTwo.isSupportedAge).toBe(false);
    expect(underTwo.ageGroup).toBeNull();

    const eightYears = calculateChildAgeFromBirthDate('2018-12-03', fixedNow);
    expect(eightYears.valid).toBe(true);
    expect(eightYears.years).toBe(8);
    expect(eightYears.isSupportedAge).toBe(false);
    expect(eightYears.ageGroup).toBeNull();
  });

  it('rejects invalid calendar dates or future dates', () => {
    expect(calculateChildAgeFromBirthDate('2024-02-31', fixedNow).valid).toBe(false);
    expect(calculateChildAgeFromBirthDate('2027-01-01', fixedNow).valid).toBe(false);
    expect(calculateChildAgeFromBirthDate('not-a-date', fixedNow).valid).toBe(false);
  });
});
