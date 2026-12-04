import { describe, expect, it } from 'vitest';
import {
  groupRecentDailyCheckIns,
  normalizeDailyCheckIns,
} from '@/features/family-records/services/dailyCheckIns';
import type { DailyCheckIn } from '@/features/family-records/types/familyRecords.types';

const checkIn: DailyCheckIn = {
  id: 'sleep-1',
  category: 'sleep',
  observation: 'Ngủ dễ',
  note: 'Ngủ trưa',
  recordedAt: '2026-12-04T05:00:00.000Z',
};

describe('daily check-ins', () => {
  it('accepts valid records and rejects missing or malformed storage data', () => {
    expect(normalizeDailyCheckIns(undefined)).toEqual([]);
    expect(
      normalizeDailyCheckIns([
        null,
        { ...checkIn, id: '' },
        { ...checkIn, category: 'unknown' },
        { ...checkIn, observation: ' ' },
        { ...checkIn, recordedAt: 'invalid' },
        { ...checkIn, note: null },
        checkIn,
        checkIn,
        { ...checkIn, id: 'mood-1', category: 'mood', note: '' },
      ])
    ).toEqual([checkIn, { ...checkIn, id: 'mood-1', category: 'mood', note: '' }]);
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
});
