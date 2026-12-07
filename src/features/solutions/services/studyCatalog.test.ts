import { describe, expect, it } from 'vitest';
import { STUDY_LESSONS } from '../data/studyLessons';
import { classifyStudyAge, filterStudyLessons, resolveChildStudyAge } from './studyCatalog';

describe('study catalog', () => {
  it.each([
    [undefined, 'all'],
    [23, 'all'],
    [24, '2-4'],
    [47, '2-4'],
    [48, '4-6'],
    [71, '4-6'],
    [72, '6-8'],
    [96, '6-8'],
    [97, 'over-8'],
  ] as const)('classifies %s completed months as %s', (months, expected) => {
    expect(classifyStudyAge(months)).toBe(expected);
  });

  it('contains 16 unique complete lessons in six groups with concise card copy', () => {
    const lessons = filterStudyLessons(STUDY_LESSONS, 'all', 'all');
    expect(lessons).toHaveLength(16);
    expect(new Set(lessons.map(({ id }) => id)).size).toBe(16);
    expect(
      [
        'communication',
        'participation',
        'understanding',
        'expression',
        'conversation',
        'everyday',
      ].map((group) => lessons.filter((lesson) => lesson.group === group).length)
    ).toEqual([3, 3, 3, 3, 2, 2]);
    for (const lesson of lessons) {
      expect((lesson.cardTitle ?? lesson.title).split(/\s+/).length).toBeLessThanOrEqual(7);
      expect(lesson.goal.split(/\s+/).length).toBeLessThanOrEqual(12);
      expect(lesson.ages.length).toBeGreaterThan(0);
      expect(lesson.quiz).toHaveLength(2);
    }
  });

  it('applies both filters and returns the same lesson ID across ages without duplicates', () => {
    const ids = (age: '2-4' | '6-8' | 'over-8') =>
      filterStudyLessons(STUDY_LESSONS, age, 'communication').map((lesson) => lesson.id);
    expect(ids('2-4')).toHaveLength(3);
    expect(ids('6-8')).toEqual(['study-xin-do-choi']);
    expect(ids('2-4')).toContain(ids('6-8')[0]);
    expect(ids('over-8')).toEqual([]);
  });

  it('excludes every lesson missing a required part or with an invalid answer', () => {
    const original = STUDY_LESSONS[0]!;
    expect(
      filterStudyLessons(
        [
          original,
          { ...original, id: 'missing-video', video: undefined },
          { ...original, id: 'missing-reading', reading: undefined },
          { ...original, id: 'missing-quiz', quiz: [] },
          { ...original, id: 'invalid-quiz', quiz: [{ ...original.quiz[0]!, correctIndex: 9 }] },
        ],
        'all',
        'all'
      ).map((lesson) => lesson.id)
    ).toEqual([original.id]);
  });

  it('resolves child study age and display label automatically from months or childAgeGroup fallback', () => {
    expect(resolveChildStudyAge(41, '2-4')).toEqual({
      studyAge: '2-4',
      bracketLabel: 'Từ 2 đến dưới 4 tuổi',
      exactAgeLabel: '3 tuổi 5 tháng',
    });
    expect(resolveChildStudyAge(undefined, '4-6')).toEqual({
      studyAge: '4-6',
      bracketLabel: 'Từ 4 đến dưới 6 tuổi',
      exactAgeLabel: null,
    });
    expect(resolveChildStudyAge(100, undefined)).toEqual({
      studyAge: 'over-8',
      bracketLabel: 'Trên 8 tuổi',
      exactAgeLabel: '8 tuổi 4 tháng',
    });
    expect(resolveChildStudyAge(undefined, undefined)).toEqual({
      studyAge: 'all',
      bracketLabel: 'Tất cả độ tuổi',
      exactAgeLabel: null,
    });
  });
});
