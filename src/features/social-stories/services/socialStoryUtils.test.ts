import { describe, expect, it } from 'vitest';
import type { SocialStory } from '../types/socialStory.types';
import { filterSocialStories, formatStoryText, markSocialStoryCompleted } from './socialStoryUtils';

const MOCK_STORIES: SocialStory[] = [
  {
    id: 'haircut',
    title: 'Khi con đi cắt tóc',
    shortSummary: 'Làm quen ghế xoay và tiếng tông-đơ êm.',
    category: 'sensory',
    categoryLabel: 'Giác quan',
    durationLabel: '2 phút',
    coverImage: '/mock-haircut.webp',
    accentTone: 'mint',
    parentPrepTip: 'Đọc trước khi đi cắt tóc 15 phút.',
    pages: [],
  },
  {
    id: 'bedtime',
    title: 'Đến giờ đi ngủ',
    shortSummary: 'Cất đồ chơi, đánh răng và lên giường êm.',
    category: 'routine',
    categoryLabel: 'Sinh hoạt',
    durationLabel: '2 phút',
    coverImage: '/mock-bedtime.webp',
    accentTone: 'lavender',
    parentPrepTip: 'Đọc lúc đèn phòng đã dịu.',
    pages: [],
  },
  {
    id: 'wait-turn',
    title: 'Chờ đến lượt chơi',
    shortSummary: 'Đếm chậm 1-2-3 khi chờ bạn trượt xong.',
    category: 'social',
    categoryLabel: 'Xã hội',
    durationLabel: '2 phút',
    coverImage: '/mock-wait.webp',
    accentTone: 'peach',
    parentPrepTip: 'Đọc trước khi ra sân chơi.',
    pages: [],
  },
];

describe('socialStoryUtils', () => {
  it('replaces {childName} with trimmed child name or defaults to Con', () => {
    expect(formatStoryText('Hôm nay {childName} ngồi ghế xoay thật êm.', '  Minh Khang  ')).toBe(
      'Hôm nay Minh Khang ngồi ghế xoay thật êm.'
    );
    expect(formatStoryText('{childName} hít thở nhẹ nhàng cùng bố mẹ.', '')).toBe(
      'Con hít thở nhẹ nhàng cùng bố mẹ.'
    );
    expect(formatStoryText('{childName} làm rất tốt!', undefined)).toBe('Con làm rất tốt!');
  });

  it('filters stories by category and returns all when filter is all', () => {
    expect(filterSocialStories(MOCK_STORIES, 'all')).toHaveLength(3);
    expect(filterSocialStories(MOCK_STORIES, 'sensory').map((s) => s.id)).toEqual(['haircut']);
    expect(filterSocialStories(MOCK_STORIES, 'routine').map((s) => s.id)).toEqual(['bedtime']);
    expect(filterSocialStories(MOCK_STORIES, 'social').map((s) => s.id)).toEqual(['wait-turn']);
  });

  it('marks story completed without duplicating existing ids', () => {
    expect(markSocialStoryCompleted([], 'haircut')).toEqual(['haircut']);
    expect(markSocialStoryCompleted(['haircut'], 'haircut')).toEqual(['haircut']);
    expect(markSocialStoryCompleted(['haircut'], 'bedtime')).toEqual(['haircut', 'bedtime']);
  });
});
