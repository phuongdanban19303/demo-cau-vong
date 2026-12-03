import type { ChildAgeGroup } from '@/types/care';

export const CHILD_AGE_GROUP_LABELS: Record<ChildAgeGroup, string> = {
  '2-4': 'Từ 2 đến dưới 4 tuổi',
  '4-6': 'Từ 4 đến dưới 6 tuổi',
  '6-8': 'Từ 6 đến dưới 8 tuổi',
};

export interface ChildAgeSummary {
  valid: boolean;
  isSupportedAge: boolean;
  years: number;
  months: number;
  birthYear?: number;
  birthMonth?: number;
  ageGroup: ChildAgeGroup | null;
  ageGroupLabel: string | null;
  ageLabel: string;
  error?: string;
}

export function getAgeGroupLabel(ageGroup: ChildAgeGroup | undefined | null): string | null {
  if (!ageGroup) {
    return null;
  }
  return CHILD_AGE_GROUP_LABELS[ageGroup];
}

export function classifyAgeGroup(years: number): ChildAgeGroup | null {
  if (years >= 2 && years < 4) {
    return '2-4';
  }
  if (years >= 4 && years < 6) {
    return '4-6';
  }
  if (years >= 6 && years < 8) {
    return '6-8';
  }
  return null;
}

export function formatIsoDateForDisplay(birthDate: string | undefined): string {
  if (!birthDate) {
    return '';
  }
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(birthDate.trim());
  if (!match) {
    return birthDate;
  }
  return `${match[3]}/${match[2]}/${match[1]}`;
}

export function calculateChildAgeFromBirthDate(
  birthDateStr: string,
  now: Date = new Date()
): ChildAgeSummary {
  const trimmed = birthDateStr.trim();
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (!match) {
    return {
      valid: false,
      isSupportedAge: false,
      years: 0,
      months: 0,
      ageGroup: null,
      ageGroupLabel: null,
      ageLabel: '',
      error: 'Hãy chọn ngày sinh hợp lệ của bé.',
    };
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const candidate = new Date(year, month - 1, day);
  if (
    candidate.getFullYear() !== year ||
    candidate.getMonth() !== month - 1 ||
    candidate.getDate() !== day
  ) {
    return {
      valid: false,
      isSupportedAge: false,
      years: 0,
      months: 0,
      ageGroup: null,
      ageGroupLabel: null,
      ageLabel: '',
      error: 'Ngày sinh không tồn tại trong lịch.',
    };
  }

  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (candidate.getTime() > today.getTime()) {
    return {
      valid: false,
      isSupportedAge: false,
      years: 0,
      months: 0,
      ageGroup: null,
      ageGroupLabel: null,
      ageLabel: '',
      error: 'Ngày sinh không được lớn hơn ngày hôm nay.',
    };
  }

  let totalMonths = (today.getFullYear() - year) * 12 + (today.getMonth() + 1 - month);
  if (today.getDate() < day) {
    totalMonths -= 1;
  }
  totalMonths = Math.max(0, totalMonths);

  const years = Math.floor(totalMonths / 12);
  const months = totalMonths % 12;
  const ageGroup = classifyAgeGroup(years);
  const isSupportedAge = ageGroup !== null;
  const ageLabel =
    years === 0
      ? `${months} tháng`
      : months > 0
        ? `${years} tuổi ${months} tháng`
        : `${years} tuổi`;

  return {
    valid: true,
    isSupportedAge,
    years,
    months,
    birthYear: year,
    birthMonth: month,
    ageGroup,
    ageGroupLabel: getAgeGroupLabel(ageGroup),
    ageLabel,
    error: isSupportedAge
      ? undefined
      : 'Ứng dụng hiện phân loại và thiết kế lộ trình cho bé từ 2 đến dưới 8 tuổi.',
  };
}
