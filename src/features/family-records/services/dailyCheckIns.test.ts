import { describe, expect, it } from 'vitest';
import { resolveCheckInAgeContext } from '@/features/family-records/services/checkInAge';
import {
  computeGentleCheckInInsights,
  formatHistoryDateRange,
  groupRecentDailyCheckIns,
  normalizeDailyCheckIns,
  resolveDefaultTrailingWindow,
  resolveWeekWindowForDate,
  shiftHistoryWindow,
  summarizeBowelCheckIns,
  summarizeCommunicationCheckIns,
  summarizeMealCheckIns,
  summarizeMoodCheckIns,
  summarizeSleepCheckIns,
  summarizeUrinationCheckIns,
} from '@/features/family-records/services/dailyCheckIns';
import { buildSpecialistSevenDayReport } from '@/features/family-records/services/specialistReport';
import type { DailyCheckIn } from '@/features/family-records/types/familyRecords.types';

const checkIn: DailyCheckIn = {
  id: 'sleep-1',
  category: 'sleep',
  observation: 'Ngủ dễ',
  note: 'Ngủ trưa',
  recordedAt: '2026-12-04T05:00:00.000Z',
};

describe('daily check-ins', () => {
  it('accepts valid records including urination, structured meals, legacy food/bowel, and rejects malformed storage data', () => {
    const legacyFood: DailyCheckIn = {
      id: 'food-legacy-1',
      category: 'food',
      observation: 'Ăn ít hơn',
      note: 'Bữa cũ',
      recordedAt: '2026-12-04T04:00:00.000Z',
    };
    const legacyBowel: DailyCheckIn = {
      id: 'bowel-legacy-1',
      category: 'bowel',
      observation: 'Đi tiêu dễ',
      note: '',
      recordedAt: '2026-12-04T03:00:00.000Z',
    };
    const urinationEntry: DailyCheckIn = {
      id: 'urination-1',
      category: 'urination',
      observation: 'Đã đi tiểu',
      note: 'Buổi sáng',
      recordedAt: '2026-12-04T06:00:00.000Z',
    };
    const mealZero: DailyCheckIn = {
      id: 'meal-zero-1',
      category: 'food',
      observation: 'Sáng · 0%',
      note: '',
      recordedAt: '2026-12-04T01:00:00.000Z',
      meal: {
        mealType: 'breakfast',
        amount: 'zero',
        ageYearsAtRecord: 2,
      },
    };
    const mealUnknown: DailyCheckIn = {
      id: 'meal-unknown-1',
      category: 'food',
      observation: 'Trưa · Chưa rõ',
      note: 'Ăn ở lớp',
      recordedAt: '2026-12-04T05:30:00.000Z',
      meal: {
        mealType: 'lunch',
        amount: 'unknown',
        location: 'school',
        ageYearsAtRecord: 8,
      },
    };
    const mealAllExtra: DailyCheckIn = {
      id: 'meal-all-extra-1',
      category: 'food',
      observation: 'Tối · Hết',
      note: '',
      recordedAt: '2026-12-04T11:30:00.000Z',
      meal: {
        mealType: 'dinner',
        amount: 'all',
        feedingSupport: 'assisted',
        foodsEaten: 'Cơm, cá',
        foodsLeft: 'Rau',
        hadExtra: true,
        location: 'home',
        ageYearsAtRecord: 4,
      },
    };

    expect(normalizeDailyCheckIns(undefined)).toEqual([]);
    expect(
      normalizeDailyCheckIns([
        null,
        { ...checkIn, id: '' },
        { ...checkIn, category: 'unknown' },
        { ...checkIn, observation: ' ' },
        { ...checkIn, recordedAt: 'invalid' },
        { ...checkIn, note: null },
        {
          id: 'bad-meal-1',
          category: 'food',
          observation: 'Trưa · Khoảng ½',
          note: '',
          recordedAt: '2026-12-04T05:00:00.000Z',
          meal: { mealType: 'brunch', amount: 'about_half' },
        },
        {
          id: 'bad-meal-2',
          category: 'food',
          observation: 'Trưa · Khoảng ½',
          note: '',
          recordedAt: '2026-12-04T05:00:00.000Z',
          meal: { mealType: 'lunch', amount: '999%' },
        },
        checkIn,
        checkIn,
        legacyFood,
        legacyBowel,
        urinationEntry,
        mealZero,
        mealUnknown,
        mealAllExtra,
        { ...checkIn, id: 'mood-1', category: 'mood', note: '' },
      ])
    ).toEqual([
      checkIn,
      legacyFood,
      legacyBowel,
      urinationEntry,
      mealZero,
      mealUnknown,
      mealAllExtra,
      { ...checkIn, id: 'mood-1', category: 'mood', note: '' },
    ]);
  });

  it('groups the last seven local calendar days and orders newest entries first', () => {
    const entryAt = (id: string, at: Date): DailyCheckIn => ({
      ...checkIn,
      id,
      recordedAt: at.toISOString(),
    });
    const today = new Date(2026, 11, 4, 18);
    const earlyToday = entryAt('early-today', new Date(2026, 11, 4, 0, 5));
    const lateToday = entryAt('late-today', new Date(2026, 11, 4, 15));
    const sixthDay = entryAt('sixth-day', new Date(2026, 10, 28, 0, 5));
    const seventhDay = entryAt('seventh-day', new Date(2026, 10, 27, 23, 59));
    const tomorrow = entryAt('tomorrow', new Date(2026, 11, 5, 0, 5));

    expect(
      groupRecentDailyCheckIns([earlyToday, sixthDay, tomorrow, seventhDay, lateToday], today)
    ).toEqual([
      { date: '2026-12-04', entries: [lateToday, earlyToday] },
      { date: '2026-11-28', entries: [sixthDay] },
    ]);
  });

  it('summarizes 7-day meal amounts using known-amount entries as denominator and counting unknown separately', () => {
    const today = new Date(2026, 11, 9, 18);
    const makeLunch = (
      id: string,
      at: Date,
      amount: NonNullable<DailyCheckIn['meal']>['amount']
    ): DailyCheckIn => ({
      id,
      category: 'food',
      observation: `Trưa · ${amount}`,
      note: '',
      recordedAt: at.toISOString(),
      meal: { mealType: 'lunch', amount },
    });

    const entries: DailyCheckIn[] = [
      makeLunch('l1', new Date(2026, 11, 9, 12), 'about_half'),
      makeLunch('l2', new Date(2026, 11, 8, 12), 'about_half'),
      makeLunch('l3', new Date(2026, 11, 3, 12), 'about_half'), // 6th day prior -> included
      makeLunch('l4', new Date(2026, 11, 7, 12), 'zero'),
      makeLunch('l5', new Date(2026, 11, 6, 12), 'all'),
      makeLunch('l6', new Date(2026, 11, 5, 12), 'unknown'),
      // Excluded from lunch denominator:
      makeLunch('l-old', new Date(2026, 11, 2, 12), 'about_half'), // 7th day prior -> excluded
      makeLunch('l-future', new Date(2026, 11, 10, 12), 'about_half'), // tomorrow -> excluded
      {
        id: 'legacy-food',
        category: 'food',
        observation: 'Ăn như thường',
        note: '',
        recordedAt: new Date(2026, 11, 9, 13).toISOString(),
      },
      {
        id: 'dinner-1',
        category: 'food',
        observation: 'Tối · Hết',
        note: '',
        recordedAt: new Date(2026, 11, 9, 19).toISOString(),
        meal: { mealType: 'dinner', amount: 'all' },
      },
    ];

    const summary = summarizeMealCheckIns(entries, 'lunch', today);
    expect(summary).toEqual({
      mealType: 'lunch',
      totalCount: 6,
      knownCount: 5,
      unknownCount: 1,
      amountCounts: {
        zero: 1,
        up_to_quarter: 0,
        about_half: 3,
        about_three_quarters: 0,
        nearly_all: 0,
        all: 1,
      },
    });
  });

  it('normalizes structured sleep, urination, and mood payloads while rejecting invalid bounds and keeping legacy entries', () => {
    const overnightSleep: DailyCheckIn = {
      id: 'sleep-night-1',
      category: 'sleep',
      observation: 'Giấc đêm · Ngủ dễ',
      note: 'Ngủ sâu',
      recordedAt: '2026-12-09T06:15:00.000Z',
      sleep: {
        recordType: 'night',
        quality: 'easy',
        durationMinutes: 540,
        sleepStartTime: '21:00',
        wakeEndTime: '06:00',
        sleepSupport: 'adult_support',
        location: 'home',
        daytimeState: 'alert',
        ageYearsAtRecord: 2,
      },
    };
    const dailyTotalSleep: DailyCheckIn = {
      id: 'sleep-total-1',
      category: 'sleep',
      observation: 'Tổng 24 giờ · 11 giờ',
      note: '',
      recordedAt: '2026-12-09T20:00:00.000Z',
      sleep: {
        recordType: 'daily_total',
        durationMinutes: 660,
        ageYearsAtRecord: 2,
      },
    };
    const dailyTotalUnknownSleep: DailyCheckIn = {
      id: 'sleep-total-unknown',
      category: 'sleep',
      observation: 'Tổng 24 giờ · Chưa rõ',
      note: '',
      recordedAt: '2026-12-08T20:00:00.000Z',
      sleep: {
        recordType: 'daily_total',
        durationUnknown: true,
        ageYearsAtRecord: 3,
      },
    };
    const notUrinated: DailyCheckIn = {
      id: 'urination-not-1',
      category: 'urination',
      observation: 'Chưa đi tiểu trong khoảng quan sát',
      note: 'Theo dõi ở nhà',
      recordedAt: '2026-12-09T10:00:00.000Z',
      urination: {
        status: 'not_urinated',
        observedDurationMinutes: 60,
        knowSource: 'caregiver_reported',
        observedTime: '10:00',
        method: 'potty',
        support: 'prompted',
        wetClothes: false,
        location: 'home',
        ageYearsAtRecord: 4,
      },
    };
    const moodWithSource: DailyCheckIn = {
      id: 'mood-sad-1',
      category: 'mood',
      observation: 'Buồn',
      note: '',
      recordedAt: '2026-12-09T14:00:00.000Z',
      mood: {
        emotion: 'sad',
        source: 'child_expressed',
        situation: 'Bạn vừa về',
        childSignal: 'Con chọn thẻ Buồn',
        calmingHelp: 'Ngồi cạnh ôm con',
        context: 'home',
        ageYearsAtRecord: 4,
      },
    };
    const legacySleep: DailyCheckIn = {
      id: 'sleep-legacy',
      category: 'sleep',
      observation: 'Khó vào giấc',
      note: 'Nhãn cũ',
      recordedAt: '2026-12-09T01:00:00.000Z',
    };

    const normalized = normalizeDailyCheckIns([
      overnightSleep,
      dailyTotalSleep,
      dailyTotalUnknownSleep,
      notUrinated,
      moodWithSource,
      legacySleep,
      // Invalid sleep records:
      {
        ...overnightSleep,
        id: 'bad-sleep-no-quality',
        sleep: { recordType: 'night' },
      },
      {
        ...dailyTotalSleep,
        id: 'bad-sleep-total-zero',
        sleep: { recordType: 'daily_total', durationMinutes: 0 },
      },
      {
        ...dailyTotalSleep,
        id: 'bad-sleep-total-over-1440',
        sleep: { recordType: 'daily_total', durationMinutes: 1441 },
      },
      {
        ...dailyTotalSleep,
        id: 'bad-sleep-total-float',
        sleep: { recordType: 'daily_total', durationMinutes: 600.5 },
      },
      // Invalid urination records:
      {
        ...notUrinated,
        id: 'bad-urination-no-duration',
        urination: { status: 'not_urinated' },
      },
      {
        ...notUrinated,
        id: 'bad-urination-zero-duration',
        urination: { status: 'not_urinated', observedDurationMinutes: 0 },
      },
      // Invalid mood records:
      {
        ...moodWithSource,
        id: 'bad-mood-emotion',
        mood: { emotion: 'angry' },
      },
    ]);

    expect(normalized).toEqual([
      overnightSleep,
      dailyTotalSleep,
      dailyTotalUnknownSleep,
      notUrinated,
      moodWithSource,
      legacySleep,
    ]);
  });

  it('summarizes 7-day sleep using latest daily total per local day with known duration & age, plus urination and mood counts excluding legacy records', () => {
    const today = new Date(2026, 11, 9, 22, 0);

    const sleepEntries: DailyCheckIn[] = [
      // Day 9: two daily totals -> latest (21:00) is 10h30 (630m) in 3-5 range (600-780); earlier (19:00) was 500m out of range
      {
        id: 's-d9-early',
        category: 'sleep',
        observation: 'Tổng 24 giờ · 8 giờ 20 phút',
        note: '',
        recordedAt: new Date(2026, 11, 9, 19, 0).toISOString(),
        sleep: { recordType: 'daily_total', durationMinutes: 500, ageYearsAtRecord: 3 },
      },
      {
        id: 's-d9-latest',
        category: 'sleep',
        observation: 'Tổng 24 giờ · 10 giờ 30 phút',
        note: '',
        recordedAt: new Date(2026, 11, 9, 21, 0).toISOString(),
        sleep: { recordType: 'daily_total', durationMinutes: 630, ageYearsAtRecord: 3 },
      },
      // Day 8: age 2 total 12h (720m) in 1-2 range (660-840)
      {
        id: 's-d8-total',
        category: 'sleep',
        observation: 'Tổng 24 giờ · 12 giờ',
        note: '',
        recordedAt: new Date(2026, 11, 8, 20, 0).toISOString(),
        sleep: { recordType: 'daily_total', durationMinutes: 720, ageYearsAtRecord: 2 },
      },
      // Day 7: age 6 total 8h (480m) BELOW 6-12 range (540-720) -> knownWithAgeDays +1, inRangeDays +0
      {
        id: 's-d7-total',
        category: 'sleep',
        observation: 'Tổng 24 giờ · 8 giờ',
        note: '',
        recordedAt: new Date(2026, 11, 7, 20, 0).toISOString(),
        sleep: { recordType: 'daily_total', durationMinutes: 480, ageYearsAtRecord: 6 },
      },
      // Day 6: total unknown -> counted in unknownTotalDays, excluded from N
      {
        id: 's-d6-unknown',
        category: 'sleep',
        observation: 'Tổng 24 giờ · Chưa rõ',
        note: '',
        recordedAt: new Date(2026, 11, 6, 20, 0).toISOString(),
        sleep: { recordType: 'daily_total', durationUnknown: true, ageYearsAtRecord: 4 },
      },
      // Day 5: total missing age -> excluded from N
      {
        id: 's-d5-no-age',
        category: 'sleep',
        observation: 'Tổng 24 giờ · 10 giờ',
        note: '',
        recordedAt: new Date(2026, 11, 5, 20, 0).toISOString(),
        sleep: { recordType: 'daily_total', durationMinutes: 600 },
      },
      // Day 4: only single night sleep (no daily_total)
      {
        id: 's-d4-night',
        category: 'sleep',
        observation: 'Giấc đêm · Ngủ dễ',
        note: '',
        recordedAt: new Date(2026, 11, 4, 7, 0).toISOString(),
        sleep: { recordType: 'night', quality: 'easy' },
      },
      // Day 9: single nap + legacy sleep
      {
        id: 's-d9-nap',
        category: 'sleep',
        observation: 'Giấc ngày · Khó vào giấc',
        note: '',
        recordedAt: new Date(2026, 11, 9, 13, 0).toISOString(),
        sleep: { recordType: 'nap', quality: 'hard_to_fall_asleep' },
      },
      {
        id: 's-legacy',
        category: 'sleep',
        observation: 'Ngủ dễ',
        note: '',
        recordedAt: new Date(2026, 11, 9, 8, 0).toISOString(),
      },
    ];

    expect(summarizeSleepCheckIns(sleepEntries, today)).toEqual({
      nightCount: 1,
      napCount: 1,
      qualityCounts: {
        easy: 1,
        bedtime_resistance: 0,
        hard_to_fall_asleep: 1,
        night_waking: 0,
        unknown: 0,
      },
      knownWithAgeDays: 3,
      inRangeDays: 2,
      unknownTotalDays: 1,
      daysWithoutDailyTotal: ['2026-12-04'],
    });

    const urinationEntries: DailyCheckIn[] = [
      {
        id: 'u1',
        category: 'urination',
        observation: 'Đã đi tiểu',
        note: '',
        recordedAt: new Date(2026, 11, 9, 9).toISOString(),
        urination: { status: 'urinated', knowSource: 'wet_diaper', method: 'diaper' },
      },
      {
        id: 'u2',
        category: 'urination',
        observation: 'Chưa đi tiểu trong khoảng quan sát',
        note: '',
        recordedAt: new Date(2026, 11, 9, 11).toISOString(),
        urination: { status: 'not_urinated', observedDurationMinutes: 60 },
      },
      {
        id: 'u3',
        category: 'urination',
        observation: 'Chưa rõ',
        note: '',
        recordedAt: new Date(2026, 11, 9, 15).toISOString(),
        urination: { status: 'unknown' },
      },
      {
        id: 'u-legacy',
        category: 'urination',
        observation: 'Đã đi tiểu',
        note: '',
        recordedAt: new Date(2026, 11, 9, 16).toISOString(),
      },
    ];
    expect(summarizeUrinationCheckIns(urinationEntries, today)).toEqual({
      urinatedCount: 1,
      notUrinatedCount: 1,
      unknownCount: 1,
    });

    const moodEntries: DailyCheckIn[] = [
      {
        id: 'm1',
        category: 'mood',
        observation: 'Bình tĩnh',
        note: '',
        recordedAt: new Date(2026, 11, 9, 9).toISOString(),
        mood: { emotion: 'calm', source: 'adult_observed' },
      },
      {
        id: 'm2',
        category: 'mood',
        observation: 'Bình tĩnh',
        note: '',
        recordedAt: new Date(2026, 11, 9, 12).toISOString(),
        mood: { emotion: 'calm', source: 'child_expressed' },
      },
      {
        id: 'm3',
        category: 'mood',
        observation: 'Lo lắng',
        note: '',
        recordedAt: new Date(2026, 11, 9, 14).toISOString(),
        mood: { emotion: 'anxious', source: 'adult_observed' },
      },
      {
        id: 'm4',
        category: 'mood',
        observation: 'Chưa rõ',
        note: '',
        recordedAt: new Date(2026, 11, 9, 16).toISOString(),
        mood: { emotion: 'unknown' },
      },
      {
        id: 'm-legacy',
        category: 'mood',
        observation: 'Vui vẻ',
        note: '',
        recordedAt: new Date(2026, 11, 9, 17).toISOString(),
      },
    ];
    expect(summarizeMoodCheckIns(moodEntries, today)).toEqual({
      emotionCounts: {
        happy: 0,
        calm: 2,
        sad: 0,
        anxious: 1,
        upset: 0,
        overloaded: 0,
        shutdown: 0,
        unknown: 1,
      },
    });
  });

  it('separates shared UI age groups (2-3, 4-5, 6-8) from category reference source brackets at exact birthdays', () => {
    const onDec9 = new Date(2026, 11, 9, 10, 0);

    const age2 = resolveCheckInAgeContext('2024-12-09', onDec9);
    expect(age2).toEqual({
      status: 'in-range',
      years: 2,
      uiAgeGroup: '2-3',
      foodReferenceBracket: '2-5',
      sleepReferenceBracket: '1-2',
      urinationReferenceBracket: '2-5',
      moodReferenceBracket: '2',
    });

    const age3 = resolveCheckInAgeContext('2023-12-09', onDec9);
    expect(age3).toEqual({
      status: 'in-range',
      years: 3,
      uiAgeGroup: '2-3',
      foodReferenceBracket: '3-5',
      sleepReferenceBracket: '3-5',
      urinationReferenceBracket: '2-5',
      moodReferenceBracket: '3-5',
    });

    const age4 = resolveCheckInAgeContext('2022-12-09', onDec9);
    expect(age4).toMatchObject({
      status: 'in-range',
      years: 4,
      uiAgeGroup: '4-5',
      foodReferenceBracket: '3-5',
      sleepReferenceBracket: '3-5',
      urinationReferenceBracket: '2-5',
      moodReferenceBracket: '3-5',
    });

    const age8 = resolveCheckInAgeContext('2018-12-09', onDec9);
    expect(age8).toEqual({
      status: 'in-range',
      years: 8,
      uiAgeGroup: '6-8',
      foodReferenceBracket: '6-11',
      sleepReferenceBracket: '6-12',
      urinationReferenceBracket: '6-8',
      moodReferenceBracket: '6-8',
    });

    expect(resolveCheckInAgeContext('2017-12-09', onDec9)).toEqual({
      status: 'out-of-range',
      years: 9,
    });
    expect(resolveCheckInAgeContext(undefined, onDec9)).toEqual({
      status: 'missing-or-invalid',
    });
  });

  it('normalizes optional Khác custom text (*Other) across all 4 categories only when option is other', () => {
    const normalized = normalizeDailyCheckIns([
      {
        id: 'food-other',
        category: 'food',
        observation: 'Trưa · Hết',
        note: '',
        recordedAt: '2026-12-09T11:30:00.000Z',
        meal: {
          mealType: 'lunch',
          amount: 'all',
          feedingSupport: 'other',
          feedingSupportOther: '  Tự bốc đồ ăn  ',
          location: 'home',
          locationOther: 'Should be stripped because location !== other',
        },
      },
      {
        id: 'sleep-other',
        category: 'sleep',
        observation: 'Giấc ngày · Ngủ dễ',
        note: '',
        recordedAt: '2026-12-09T13:30:00.000Z',
        sleep: {
          recordType: 'nap',
          quality: 'easy',
          sleepSupport: 'other',
          sleepSupportOther: '  Đung đưa võng ',
          location: 'other',
          locationOther: ' Trên xe ô tô ',
          daytimeState: 'other',
          daytimeStateOther: '   ',
        },
      },
      {
        id: 'urination-other',
        category: 'urination',
        observation: 'Đã đi tiểu',
        note: '',
        recordedAt: '2026-12-09T15:00:00.000Z',
        urination: {
          status: 'urinated',
          knowSource: 'other',
          knowSourceOther: 'Cô giáo nhắn',
          method: 'other',
          methodOther: 'Bô du lịch',
          support: 'other',
          supportOther: 'Nhắc bằng đồng hồ cát',
          location: 'other',
          locationOther: 'Công viên',
        },
      },
      {
        id: 'mood-other',
        category: 'mood',
        observation: 'Bình tĩnh',
        note: '',
        recordedAt: '2026-12-09T16:00:00.000Z',
        mood: {
          emotion: 'calm',
          source: 'other',
          sourceOther: '  Con vẽ tranh mặt cười  ',
          context: 'other',
          contextOther: '  Siêu thị  ',
        },
      },
    ]);

    expect(normalized).toHaveLength(4);
    expect(normalized[0]?.meal).toEqual({
      mealType: 'lunch',
      amount: 'all',
      feedingSupport: 'other',
      feedingSupportOther: 'Tự bốc đồ ăn',
      location: 'home',
    });
    expect(normalized[1]?.sleep).toEqual({
      recordType: 'nap',
      quality: 'easy',
      sleepSupport: 'other',
      sleepSupportOther: 'Đung đưa võng',
      location: 'other',
      locationOther: 'Trên xe ô tô',
      daytimeState: 'other',
    });
    expect(normalized[2]?.urination).toEqual({
      status: 'urinated',
      knowSource: 'other',
      knowSourceOther: 'Cô giáo nhắn',
      method: 'other',
      methodOther: 'Bô du lịch',
      support: 'other',
      supportOther: 'Nhắc bằng đồng hồ cát',
      location: 'other',
      locationOther: 'Công viên',
    });
    expect(normalized[3]?.mood).toEqual({
      emotion: 'calm',
      source: 'other',
      sourceOther: 'Con vẽ tranh mặt cười',
      context: 'other',
      contextOther: 'Siêu thị',
    });
  });

  it('resolves trailing 7-day windows, Monday-Sunday calendar weeks (mid-week, Sunday, cross-month/year), and week shifts', () => {
    const today = new Date(2026, 11, 9, 10, 0); // Wed 09/12/2026

    const defaultTrailing = resolveDefaultTrailingWindow(today);
    expect(defaultTrailing).toMatchObject({
      mode: 'trailing',
      startKey: '2026-12-03',
      endKey: '2026-12-09',
      isLatest: true,
      rangeLabel: '03/12–09/12/2026',
    });

    const prevTrailing = shiftHistoryWindow(defaultTrailing, -1, today);
    expect(prevTrailing).toMatchObject({
      mode: 'trailing',
      startKey: '2026-11-26',
      endKey: '2026-12-02',
      isLatest: false,
      rangeLabel: '26/11–02/12/2026',
    });

    // Mid-week Thu 03/12/2026 -> Mon 30/11..Sun 06/12 (cross-month)
    const midWeek = resolveWeekWindowForDate('2026-12-03', today);
    expect(midWeek).toEqual({
      mode: 'week',
      startKey: '2026-11-30',
      endKey: '2026-12-06',
      selectedDateKey: '2026-12-03',
      isLatest: false,
      rangeLabel: '30/11–06/12/2026',
      dayKeys: [
        '2026-11-30',
        '2026-12-01',
        '2026-12-02',
        '2026-12-03',
        '2026-12-04',
        '2026-12-05',
        '2026-12-06',
      ],
    });

    // Selecting Sunday 06/12/2026 stays in the exact same Mon..Sun week
    const sundayWeek = resolveWeekWindowForDate('2026-12-06', today);
    expect(sundayWeek.startKey).toBe('2026-11-30');
    expect(sundayWeek.endKey).toBe('2026-12-06');
    expect(sundayWeek.selectedDateKey).toBe('2026-12-06');

    // Shifting forward from 30/11..06/12 reaches current week 07/12..13/12 (latest)
    const nextWeek = shiftHistoryWindow(midWeek, 1, today);
    expect(nextWeek).toMatchObject({
      mode: 'week',
      startKey: '2026-12-07',
      endKey: '2026-12-13',
      isLatest: true,
      rangeLabel: '07/12–13/12/2026',
    });

    // Cross-year week (31/12/2025 or 01/01/2026 -> 29/12/2025–04/01/2026)
    const janToday = new Date(2026, 0, 15, 10, 0);
    const crossYear = resolveWeekWindowForDate('2026-01-01', janToday);
    expect(crossYear).toMatchObject({
      mode: 'week',
      startKey: '2025-12-29',
      endKey: '2026-01-04',
      rangeLabel: '29/12/2025–04/01/2026',
    });
    expect(formatHistoryDateRange('2025-12-29', '2026-01-04')).toBe('29/12/2025–04/01/2026');
  });

  it('normalizes and summarizes Gói 1 & 2 clinical fields (ASD meal sensory, AAN 2020 sleep, Bristol bowel, Zones mood, communication generalization, gentle insights & specialist report)', () => {
    const today = new Date(2026, 11, 10, 12, 0);
    const normalized = normalizeDailyCheckIns([
      {
        id: 'meal-asd-1',
        category: 'food',
        observation: 'Trưa · Khoảng ½',
        note: '',
        recordedAt: '2026-12-10T05:00:00.000Z',
        meal: {
          mealType: 'lunch',
          amount: 'about_half',
          waterIntake: 'low',
          sensoryReaction: 'avoid_smell_texture',
          newFoodStep: 'tasted',
          ageYearsAtRecord: 4,
        },
      },
      {
        id: 'meal-asd-2',
        category: 'food',
        observation: 'Tối · Vài miếng đến ¼',
        note: '',
        recordedAt: '2026-12-09T11:00:00.000Z',
        meal: {
          mealType: 'dinner',
          amount: 'up_to_quarter',
          sensoryReaction: 'gag_or_refuse',
          ageYearsAtRecord: 4,
        },
      },
      {
        id: 'sleep-aan-1',
        category: 'sleep',
        observation: 'Giấc đêm · Chống đối giờ ngủ',
        note: '',
        recordedAt: '2026-12-10T01:00:00.000Z',
        sleep: {
          recordType: 'night',
          quality: 'bedtime_resistance',
          sleepOnsetLatency: 'over_45',
          screenFreeBeforeBed: false,
          redFlagSigns: ['snoring', 'mouth_breathing'],
          ageYearsAtRecord: 4,
        },
      },
      {
        id: 'sleep-aan-2',
        category: 'sleep',
        observation: 'Giấc đêm · Khó vào giấc',
        note: '',
        recordedAt: '2026-12-09T01:00:00.000Z',
        sleep: {
          recordType: 'night',
          quality: 'hard_to_fall_asleep',
          sleepOnsetLatency: 'over_45',
          ageYearsAtRecord: 4,
        },
      },
      {
        id: 'bowel-1',
        category: 'bowel',
        observation: 'Đã đi tiêu · Bristol 1–2 (Cứng)',
        note: '',
        recordedAt: '2026-12-10T03:00:00.000Z',
        bowel: {
          status: 'passed',
          bristolGroup: 'hard_1_2',
          painOrStraining: true,
          withholding: true,
          method: 'potty',
          ageYearsAtRecord: 4,
        },
      },
      {
        id: 'bowel-2',
        category: 'bowel',
        observation: 'Đã đi tiêu · Bristol 1–2 (Cứng)',
        note: '',
        recordedAt: '2026-12-08T03:00:00.000Z',
        bowel: {
          status: 'passed',
          bristolGroup: 'hard_1_2',
          painOrStraining: false,
          ageYearsAtRecord: 4,
        },
      },
      {
        id: 'mood-zones-1',
        category: 'mood',
        observation: 'Quá tải / Bùng nổ',
        note: '',
        recordedAt: '2026-12-10T04:00:00.000Z',
        mood: {
          emotion: 'overloaded',
          source: 'adult_observed',
          triggerTags: ['noise_light', 'routine_change'],
          calmingTags: ['quiet_corner', 'deep_pressure'],
          recoverySpeed: 'medium',
          ageYearsAtRecord: 4,
        },
      },
      {
        id: 'comm-1',
        category: 'communication',
        observation: 'Cụm 2–3 từ · Con tự phát',
        note: '',
        recordedAt: '2026-12-10T05:30:00.000Z',
        communication: {
          level: 'phrase_2_3',
          initiation: 'spontaneous',
          utterance: 'ăn cơm',
          activityContext: 'meal',
          environment: 'home',
          partner: 'parent',
          ageYearsAtRecord: 4,
        },
      },
      {
        id: 'comm-2',
        category: 'communication',
        observation: 'Từ đơn · Được nhắc / làm mẫu',
        note: '',
        recordedAt: '2026-12-09T05:30:00.000Z',
        communication: {
          level: 'single_word',
          initiation: 'prompted',
          utterance: 'uống',
          activityContext: 'meal',
          environment: 'school',
          partner: 'teacher',
          ageYearsAtRecord: 4,
        },
      },
    ]);

    expect(normalized).toHaveLength(9);
    expect(normalized[0]?.meal?.waterIntake).toBe('low');
    expect(normalized[0]?.meal?.newFoodStep).toBe('tasted');
    expect(normalized[2]?.sleep?.redFlagSigns).toEqual(['snoring', 'mouth_breathing']);

    const bowelSummary = summarizeBowelCheckIns(normalized, today);
    expect(bowelSummary).toEqual({
      passedCount: 2,
      notPassedCount: 0,
      unknownCount: 0,
      bristolCounts: { hard_1_2: 2, normal_3_4: 0, loose_5_7: 0 },
      painOrWithholdingCount: 1,
    });

    const commSummary = summarizeCommunicationCheckIns(normalized, today);
    expect(commSummary.totalCount).toBe(2);
    expect(commSummary.spontaneousCount).toBe(1);
    expect(commSummary.promptedCount).toBe(1);
    expect(commSummary.environments).toEqual(['home', 'school']);
    expect(commSummary.mealOnlyWarning).toBe(true);

    const insights = computeGentleCheckInInsights(normalized, today);
    expect(insights.map((i) => i.id)).toEqual(
      expect.arrayContaining([
        'sleep-gentle-cue',
        'bowel-gentle-cue',
        'food-sensory-cue',
        'comm-generalization-cue',
      ])
    );

    const report = buildSpecialistSevenDayReport({
      entries: normalized,
      historyWindow: resolveDefaultTrailingWindow(today),
      windowEndDate: today,
      ageYears: 4,
    });
    expect(report).toContain('TÓM TẮT GHI NHANH 7 NGÀY');
    expect(report).toContain('Độ tuổi của trẻ: 4 tuổi');
    expect(report).toContain('Bristol 1–2');
    expect(report).toContain('Quá tải / Bùng nổ');
    expect(report).toContain('Khái quát hóa 2 môi trường');
    expect(report).toContain('Gợi ý mở rộng ngữ cảnh giao tiếp');
  });
});
