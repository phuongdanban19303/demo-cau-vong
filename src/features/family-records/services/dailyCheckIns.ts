import { toLocalDateKey } from '@/features/family-records/services/recordsHelpers';
import type { DailyCheckIn } from '@/features/family-records/types/familyRecords.types';

export function normalizeDailyCheckIns(raw: unknown): DailyCheckIn[] {
  if (!Array.isArray(raw)) return [];

  const entries = new Map<string, DailyCheckIn>();
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;

    const { id, category, observation, note, recordedAt } = item as Record<string, unknown>;
    if (
      typeof id !== 'string' ||
      !id.trim() ||
      entries.has(id) ||
      (category !== 'food' &&
        category !== 'sleep' &&
        category !== 'bowel' &&
        category !== 'mood') ||
      typeof observation !== 'string' ||
      !observation.trim() ||
      typeof note !== 'string' ||
      typeof recordedAt !== 'string' ||
      !Number.isFinite(Date.parse(recordedAt))
    ) {
      continue;
    }

    entries.set(id, { id, category, observation, note, recordedAt });
  }

  return [...entries.values()];
}

export function groupRecentDailyCheckIns(
  entries: readonly DailyCheckIn[],
  today = new Date()
): { date: string; entries: DailyCheckIn[] }[] {
  const year = today.getFullYear();
  const month = today.getMonth();
  const day = today.getDate();
  const firstDay = new Date(year, month, day - 6).getTime();
  const tomorrow = new Date(year, month, day + 1).getTime();
  const sorted = entries
    .map((entry) => ({ entry, time: Date.parse(entry.recordedAt) }))
    .filter(({ time }) => time >= firstDay && time < tomorrow)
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
