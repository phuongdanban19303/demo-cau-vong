import { describe, expect, it } from 'vitest';
import { ACTIVITIES } from '@/features/activities';
import { LEGACY_SOURCE_TARGETS } from '../data/legacySourceMap.data';
import { SHEET_EXERCISES } from '../data/sheetExercises.data';
import { LEARNING_MATERIALS } from '../data/solutions.data';
import { STUDY_LESSONS } from '../data/studyLessons';
import { STUDY_TOPICS } from '../data/studyTopics.data';
import { UNIFIED_LESSONS } from '../data/unifiedLessons.data';
import {
  computeUnifiedProgress,
  consolidateSavedLessonIds,
  lessonMatchesSearch,
  resolveUnifiedLessonTarget,
  toggleSavedLessonIds,
} from './unifiedCatalog';

describe('Unified Góc Học Tập catalog & 79-source mapping', () => {
  it('defines exactly 10 topics including Nhận thức trực quan and 40 unified lessons (4 per topic)', () => {
    expect(STUDY_TOPICS).toHaveLength(10);
    expect(
      STUDY_TOPICS.some(
        (t) => t.id === 'visual-cognition' && t.shortTitle === 'Nhận thức trực quan'
      )
    ).toBe(true);

    expect(UNIFIED_LESSONS).toHaveLength(40);
    expect(new Set(UNIFIED_LESSONS.map((l) => l.id)).size).toBe(40);

    const countsByTopic = STUDY_TOPICS.map(
      (topic) => UNIFIED_LESSONS.filter((lesson) => lesson.topicId === topic.id).length
    );
    expect(countsByTopic).toEqual([4, 4, 4, 4, 4, 4, 4, 4, 4, 4]);
  });

  it('enforces concise card copy (<= 7 title words, <= 12 description words), complete 5 reading blocks, demo/video, and quiz for all 40 lessons', () => {
    for (const lesson of UNIFIED_LESSONS) {
      expect(lesson.title.trim().split(/\s+/).length).toBeLessThanOrEqual(7);
      expect(lesson.shortDescription.trim().split(/\s+/).length).toBeLessThanOrEqual(12);
      expect(lesson.illustration).toBeTruthy();
      expect(lesson.ages.length).toBeGreaterThan(0);

      expect(lesson.demo.title.trim().length).toBeGreaterThan(0);
      expect(lesson.demo.chapters.length).toBeGreaterThanOrEqual(2);
      expect(lesson.demo.subtitles.length).toBeGreaterThanOrEqual(2);

      expect(lesson.reading.goal.trim().length).toBeGreaterThan(0);
      expect(lesson.reading.understand.summary.trim().length).toBeGreaterThan(0);
      expect(lesson.reading.understand.details.length).toBeGreaterThan(0);
      expect(lesson.reading.practice.startNow.trim().length).toBeGreaterThan(0);
      expect(lesson.reading.practice.steps.length).toBeGreaterThan(0);
      expect(lesson.reading.examples.length).toBeGreaterThan(0);
      expect(lesson.reading.observations.items.length).toBeGreaterThan(0);
      expect(lesson.reading.sources.length).toBeGreaterThan(0);
      for (const source of lesson.reading.sources) {
        expect(source.document.trim().length).toBeGreaterThan(0);
        expect(source.location.trim().length).toBeGreaterThan(0);
      }

      expect(lesson.quiz.length).toBeGreaterThanOrEqual(3);
      for (const q of lesson.quiz) {
        expect(q.options.length).toBeGreaterThanOrEqual(3);
        expect(q.correctIndex).toBeGreaterThanOrEqual(0);
        expect(q.correctIndex).toBeLessThan(q.options.length);
        expect(q.explanation.trim().length).toBeGreaterThan(0);
      }
    }
  });

  it('maps all 79 legacy IDs (23 sol-*, 40 sheet-bt*, 16 study-*) 1-to-1 to primary unified lessons and valid examples', () => {
    const allOriginalIds = [
      ...LEARNING_MATERIALS.map((m) => m.id),
      ...SHEET_EXERCISES.map((s) => s.id),
      ...STUDY_LESSONS.map((l) => l.id),
    ];
    expect(allOriginalIds).toHaveLength(79);
    expect(LEGACY_SOURCE_TARGETS).toHaveLength(79);
    expect(new Set(LEGACY_SOURCE_TARGETS.map((t) => t.sourceId)).size).toBe(79);

    const activityIds = new Set(ACTIVITIES.map((a) => a.id));

    for (const id of allOriginalIds) {
      const target = resolveUnifiedLessonTarget(id);
      expect(target, `Missing target for ${id}`).not.toBeNull();
      expect(target!.lesson.sourceIds).toContain(id);
      if (target!.exampleId) {
        expect(
          target!.lesson.reading.examples.some((ex) => ex.id === target!.exampleId),
          `Missing example ${target!.exampleId} in ${target!.lesson.id}`
        ).toBe(true);
      }
    }

    for (const lesson of UNIFIED_LESSONS) {
      for (const ex of lesson.reading.examples) {
        if (ex.activityId) {
          expect(activityIds.has(ex.activityId)).toBe(true);
        }
      }
    }
  });

  it('configures key editorial requirements: Nhận biết và ghép đôi, Báo nhu cầu và xin nghỉ (Ca 16 V5), Bắt chước âm qua chơi (Ca lâm sàng 2), Làm theo hướng dẫn 1-2-3 bước, Chuẩn bị khi đổi hoạt động', () => {
    const matchLesson = UNIFIED_LESSONS.find((l) => l.id === 'lesson-recognize-match-pairs')!;
    expect(matchLesson.topicId).toBe('visual-cognition');
    expect(matchLesson.title).toBe('Nhận biết và ghép đôi');
    expect(matchLesson.demo.mode).toBe('simulation');
    const socksEx = matchLesson.reading.examples.find((e) => e.id === 'ex-match-socks');
    expect(socksEx?.activityId).toBe('cog-match-socks');
    expect(matchLesson.reading.examples.length).toBeGreaterThanOrEqual(3);

    const ca16Lesson = UNIFIED_LESSONS.find((l) => l.id === 'lesson-signal-needs-break')!;
    expect(ca16Lesson.demo.mode).toBe('video');
    expect(ca16Lesson.demo.videoSrc).toBeTruthy();
    expect(ca16Lesson.reading.examples.some((e) => Boolean(e.image))).toBe(true);

    const ca2Lesson = UNIFIED_LESSONS.find((l) => l.id === 'lesson-imitate-sounds-play')!;
    expect(ca2Lesson.demo.mode).toBe('video');
    expect(ca2Lesson.demo.videoSrc).toBeTruthy();

    const followLesson = UNIFIED_LESSONS.find((l) => l.id === 'lesson-follow-instructions')!;
    const followLevels = followLesson.reading.examples
      .map((e) => e.levelBadge ?? e.title)
      .join(' ');
    expect(followLevels).toMatch(/1 bước|một bước/i);
    expect(followLevels).toMatch(/2 bước|hai bước/i);
    expect(followLevels).toMatch(/3 bước|ba bước/i);

    const transLesson = UNIFIED_LESSONS.find((l) => l.id === 'lesson-transition-prep')!;
    expect(transLesson.reading.examples.some((e) => /lịch ba thẻ/i.test(e.title))).toBe(true);
    expect(transLesson.reading.examples.some((e) => /đồng hồ màu/i.test(e.title))).toBe(true);
  });

  it('contains zero unsafe restraint or judgmental phrases across all 40 lessons', () => {
    const serialized = JSON.stringify(UNIFIED_LESSONS);
    expect(serialized).not.toMatch(/trừ khi trẻ tự làm đau/i);
    expect(serialized).not.toMatch(/cuộn bánh mì|cuộn nhẹ trẻ trong chăn|quấn chăn|cuộn chăn/i);
    expect(serialized).not.toMatch(/nhại lời vô nghĩa/i);
  });

  it('finds target lesson by old title, accentless Vietnamese, and BT code', () => {
    const matchByOldName = UNIFIED_LESSONS.filter((l) =>
      lessonMatchesSearch(l, 'Ghép đôi tất giống nhau')
    );
    expect(matchByOldName.map((l) => l.id)).toEqual(['lesson-recognize-match-pairs']);

    const matchAccentless = UNIFIED_LESSONS.filter((l) =>
      lessonMatchesSearch(l, 'thuoc am luong 5 muc')
    );
    expect(matchAccentless.map((l) => l.id)).toEqual(['lesson-adjust-voice-volume']);

    const matchBt = UNIFIED_LESSONS.filter((l) => lessonMatchesSearch(l, 'BT20'));
    expect(matchBt.map((l) => l.id)).toEqual(['lesson-follow-instructions']);
  });

  it('consolidates legacy saved IDs onto target lessons and removes all mapped old IDs on unsave', () => {
    const consolidated = consolidateSavedLessonIds(['sol-comm-1', 'sheet-bt03', 'sol-cog-socks']);
    expect(Array.from(consolidated)).toEqual([
      'lesson-attention-sharing',
      'lesson-recognize-match-pairs',
    ]);

    const afterUnsave = toggleSavedLessonIds(
      ['sol-comm-1', 'sheet-bt03', 'sol-cog-socks'],
      'lesson-attention-sharing'
    );
    expect(afterUnsave).toEqual(['sol-cog-socks']);
  });

  it('computes unified lesson progress from unified lesson IDs without counting old legacy quiz IDs', () => {
    const progress = computeUnifiedProgress(
      UNIFIED_LESSONS,
      ['sol-comm-1', 'lesson-recognize-match-pairs'],
      [],
      ['sheet-bt01', 'study-tu-choi-xin-nghi']
    );
    expect(progress).toEqual({ learnedCount: 1, passedCount: 0 });
  });
});
