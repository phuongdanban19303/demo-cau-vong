import type {
  AbcIncidentRecord,
  AbcPhysicalObservation,
  CaregiverVocalTag,
  ChildReactionOutcome,
  ProfilePromotionSection,
} from '../types/familyRecords.types';

export const ABC_OBSERVATION_OPTIONS: Array<{ value: AbcPhysicalObservation; label: string }> = [
  { value: 'pain', label: 'Đau' },
  { value: 'tired', label: 'Mệt' },
  { value: 'sleep-deprived', label: 'Thiếu ngủ' },
];

export const CAREGIVER_VOCAL_TAGS: Array<{ value: CaregiverVocalTag; label: string }> = [
  { value: 'happy', label: 'Con có vẻ vui' },
  { value: 'self-regulating', label: 'Có thể con đang tự điều hòa' },
  { value: 'communicating', label: 'Có thể con đang giao tiếp' },
  { value: 'unclear', label: 'Chưa rõ ý' },
];

export const CHILD_REACTION_OPTIONS: Array<{ value: ChildReactionOutcome; label: string }> = [
  { value: 'unclear', label: 'Chưa rõ ý' },
  { value: 'accepted', label: 'Con đón nhận / đồng ý' },
  { value: 'refused', label: 'Con từ chối' },
];

export const PROFILE_SECTION_OPTIONS: Array<{ value: ProfilePromotionSection; label: string }> = [
  { value: 'interests', label: 'Sở thích' },
  { value: 'communication', label: 'Cách con giao tiếp hoặc từ chối' },
  { value: 'triggers', label: 'Yếu tố dễ gây khó chịu' },
  { value: 'helpful', label: 'Điều từng giúp' },
  { value: 'avoid', label: 'Điều người lớn nên tránh' },
];

export function deduplicateRecordSave<T extends { id: string }>(list: T[], record: T): T[] {
  const index = list.findIndex((item) => item.id === record.id);
  if (index >= 0) {
    return list.map((item) => (item.id === record.id ? record : item));
  }
  return [record, ...list];
}

export function toLocalDateKey(input: Date | string = new Date()): string {
  const date = typeof input === 'string' ? new Date(input) : input;
  if (Number.isNaN(date.getTime())) {
    return '';
  }
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(
    date.getDate()
  ).padStart(2, '0')}`;
}

export function countIncidentsOnDate(records: AbcIncidentRecord[], dateKey: string): number {
  return records.filter((record) => toLocalDateKey(record.occurredAt) === dateKey).length;
}

export function reconcileNoIncidentDates(dates: string[], records: AbcIncidentRecord[]): string[] {
  const incidentDays = new Set(records.map((record) => toLocalDateKey(record.occurredAt)));
  return dates.filter((dateKey) => !incidentDays.has(dateKey));
}

export function formatRecordDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return iso;
  }
  return date.toLocaleString('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}
