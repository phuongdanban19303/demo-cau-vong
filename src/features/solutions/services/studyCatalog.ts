import type { ChildAgeGroup } from '@/types/care';
import type { StudyAge, StudyGroup, StudyLesson, StudySource } from '../types/studyLesson.types';

export const STUDY_AGES: Record<StudyAge, string> = {
  '2-4': 'Từ 2 đến dưới 4 tuổi',
  '4-6': 'Từ 4 đến dưới 6 tuổi',
  '6-8': 'Từ 6 đến 8 tuổi',
  'over-8': 'Trên 8 tuổi',
};

export interface ResolvedChildStudyAge {
  studyAge: StudyAge | 'all';
  bracketLabel: string;
  exactAgeLabel: string | null;
}

export const STUDY_GROUPS: Record<StudyGroup, string> = {
  communication: 'Giao tiếp',
  participation: 'Hành vi & tham gia',
  understanding: 'Hiểu lời',
  expression: 'Diễn đạt',
  conversation: 'Hội thoại & xã hội',
  everyday: 'Dùng kỹ năng ở nhà và lớp',
};

type StudyDraft = Omit<StudyLesson, 'video' | 'reading' | 'quiz'> &
  Partial<Pick<StudyLesson, 'video' | 'reading' | 'quiz'>>;

export function classifyStudyAge(months?: number): StudyAge | 'all' {
  if (months === undefined || !Number.isInteger(months) || months < 24) return 'all';
  if (months < 48) return '2-4';
  if (months < 72) return '4-6';
  return months <= 96 ? '6-8' : 'over-8';
}

export function resolveChildStudyAge(
  ageInMonths?: number,
  childAgeGroup?: ChildAgeGroup
): ResolvedChildStudyAge {
  let exactAgeLabel: string | null = null;
  if (ageInMonths !== undefined && Number.isInteger(ageInMonths) && ageInMonths >= 0) {
    const years = Math.floor(ageInMonths / 12);
    const months = ageInMonths % 12;
    exactAgeLabel =
      years === 0
        ? `${months} tháng`
        : months > 0
          ? `${years} tuổi ${months} tháng`
          : `${years} tuổi`;
  }

  const byMonths = classifyStudyAge(ageInMonths);
  if (byMonths !== 'all') {
    return {
      studyAge: byMonths,
      bracketLabel: STUDY_AGES[byMonths],
      exactAgeLabel,
    };
  }

  if (childAgeGroup) {
    return {
      studyAge: childAgeGroup,
      bracketLabel: STUDY_AGES[childAgeGroup],
      exactAgeLabel,
    };
  }

  return {
    studyAge: 'all',
    bracketLabel: 'Tất cả độ tuổi',
    exactAgeLabel,
  };
}

const hasText = (text: string) => text.trim().length > 0;
const hasSource = ({ volume, pages }: StudySource) =>
  (volume === 1 || volume === 2) && hasText(pages);

function isComplete({ video, reading, quiz }: StudyDraft): boolean {
  return Boolean(
    video &&
    hasText(video.src) &&
    hasText(video.poster) &&
    reading &&
    reading.paragraphs.some(hasText) &&
    reading.sources.length > 0 &&
    reading.sources.every(hasSource) &&
    quiz?.length &&
    quiz.every(
      ({ prompt, options, correctIndex, explanation, source }) =>
        hasText(prompt) &&
        options.length >= 2 &&
        options.every(hasText) &&
        Number.isInteger(correctIndex) &&
        Boolean(options[correctIndex]) &&
        hasText(explanation) &&
        hasSource(source)
    )
  );
}

export function filterStudyLessons(
  lessons: readonly StudyDraft[],
  age: StudyAge | 'all',
  group: StudyGroup | 'all'
): StudyLesson[] {
  const seen = new Set<string>();
  return lessons.filter((lesson): lesson is StudyLesson => {
    const matches =
      !seen.has(lesson.id) &&
      (age === 'all' || lesson.ages.includes(age)) &&
      (group === 'all' || lesson.group === group) &&
      isComplete(lesson);
    if (matches) seen.add(lesson.id);
    return matches;
  });
}

export function formatStudySource({ volume, pages }: StudySource) {
  return `Tập ${volume}, trang in ${pages}`;
}
