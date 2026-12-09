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

  it('supports age 8 (up to day before 9th birthday) while keeping roadmap practice group null, and rejects under 2 or 9+', () => {
    const dayBeforeTwo = calculateChildAgeFromBirthDate('2024-12-04', fixedNow);
    expect(dayBeforeTwo.valid).toBe(true);
    expect(dayBeforeTwo.years).toBe(1);
    expect(dayBeforeTwo.isSupportedAge).toBe(false);
    expect(dayBeforeTwo.ageGroup).toBeNull();

    const exactTwo = calculateChildAgeFromBirthDate('2024-12-03', fixedNow);
    expect(exactTwo.valid).toBe(true);
    expect(exactTwo.years).toBe(2);
    expect(exactTwo.isSupportedAge).toBe(true);
    expect(exactTwo.ageGroup).toBe('2-4');

    const exactEight = calculateChildAgeFromBirthDate('2018-12-03', fixedNow);
    expect(exactEight.valid).toBe(true);
    expect(exactEight.years).toBe(8);
    expect(exactEight.isSupportedAge).toBe(true);
    expect(exactEight.ageGroup).toBeNull();

    const dayBeforeNine = calculateChildAgeFromBirthDate('2017-12-04', fixedNow);
    expect(dayBeforeNine.valid).toBe(true);
    expect(dayBeforeNine.years).toBe(8);
    expect(dayBeforeNine.isSupportedAge).toBe(true);
    expect(dayBeforeNine.ageGroup).toBeNull();

    const exactNine = calculateChildAgeFromBirthDate('2017-12-03', fixedNow);
    expect(exactNine.valid).toBe(true);
    expect(exactNine.years).toBe(9);
    expect(exactNine.isSupportedAge).toBe(false);
    expect(exactNine.ageGroup).toBeNull();
  });

  it('rejects invalid calendar dates or future dates', () => {
    expect(calculateChildAgeFromBirthDate('2024-02-31', fixedNow).valid).toBe(false);
    expect(calculateChildAgeFromBirthDate('2027-01-01', fixedNow).valid).toBe(false);
    expect(calculateChildAgeFromBirthDate('not-a-date', fixedNow).valid).toBe(false);
  });
});
