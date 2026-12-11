import { describe, expect, it } from 'vitest';
import type { CareGiftItem, EmotionFaceItem, EmotionScenarioItem } from '../types/kidGame.types';
import { createEmotionMirrorRounds, getEmotionMirrorDifficulty } from './emotionMirrorEngine';

const FACES: EmotionFaceItem[] = [
  { id: 'happy', label: 'Vui vẻ', image: '/happy.png', accentColor: '#fef08a' },
  { id: 'sad', label: 'Buồn bã', image: '/sad.png', accentColor: '#bae6fd' },
  { id: 'surprised', label: 'Ngạc nhiên', image: '/surprised.png', accentColor: '#f5d0fe' },
  { id: 'worried', label: 'Lo lắng', image: '/worried.png', accentColor: '#d1fae5' },
];

const GIFTS: CareGiftItem[] = [
  {
    id: 'hug',
    label: 'Ôm ấm áp',
    spokenComfort: 'Ôm bạn thật ấm!',
    image: '/hug.png',
    accentColor: '#fecdd3',
  },
  {
    id: 'balloon',
    label: 'Tặng bóng bay',
    spokenComfort: 'Tặng bạn bóng bay cầu vồng!',
    image: '/balloon.png',
    accentColor: '#fef08a',
  },
  {
    id: 'lamp',
    label: 'Bật đèn sao',
    spokenComfort: 'Bật đèn sao ấm áp cho bạn!',
    image: '/lamp.png',
    accentColor: '#e9d5ff',
  },
  {
    id: 'tissue',
    label: 'Đưa khăn mềm',
    spokenComfort: 'Lau nhẹ má cho bạn nhé!',
    image: '/tissue.png',
    accentColor: '#bae6fd',
  },
];

const SCENARIOS: EmotionScenarioItem[] = [
  {
    id: 's1',
    storyPrompt: 'Bạn được tặng bóng bay cầu vồng!',
    emotionId: 'happy',
    bestGiftId: 'balloon',
    spokenEmotionPraise: 'Đúng rồi! Bạn đang rất vui!',
  },
  {
    id: 's2',
    storyPrompt: 'Bạn vừa làm rơi que kem rồi.',
    emotionId: 'sad',
    bestGiftId: 'tissue',
    spokenEmotionPraise: 'Đúng rồi! Bạn đang hơi buồn.',
  },
  {
    id: 's3',
    storyPrompt: 'Mở hộp quà có pháo sao bay ra!',
    emotionId: 'surprised',
    bestGiftId: 'balloon',
    spokenEmotionPraise: 'Đúng rồi! Bạn đang ngạc nhiên!',
  },
  {
    id: 's4',
    storyPrompt: 'Trời tối có tiếng sấm nhỏ ngoài cửa.',
    emotionId: 'worried',
    bestGiftId: 'lamp',
    spokenEmotionPraise: 'Đúng rồi! Bạn đang hơi lo lắng.',
  },
  {
    id: 's5',
    storyPrompt: 'Bạn lắp xong lâu đài thật đẹp!',
    emotionId: 'happy',
    bestGiftId: 'hug',
    spokenEmotionPraise: 'Đúng rồi! Bạn vui lắm!',
  },
  {
    id: 's6',
    storyPrompt: 'Bạn nhớ bố mẹ một chút.',
    emotionId: 'sad',
    bestGiftId: 'hug',
    spokenEmotionPraise: 'Đúng rồi! Bạn đang hơi buồn.',
  },
];

function createSeededRng(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

describe('emotionMirrorEngine', () => {
  it('scales rounds, allowed emotions, option count, and care step by age group', () => {
    expect(getEmotionMirrorDifficulty(undefined).ageGroup).toBe('4-6');

    const toddler = getEmotionMirrorDifficulty('2-4');
    expect(toddler.totalRounds).toBe(3);
    expect(toddler.optionCount).toBe(2);
    expect(toddler.includeCareStep).toBe(false);
    expect(toddler.allowedEmotions).toEqual(['happy', 'sad']);

    const preschool = getEmotionMirrorDifficulty('4-6');
    expect(preschool.totalRounds).toBe(4);
    expect(preschool.optionCount).toBe(3);
    expect(preschool.includeCareStep).toBe(false);

    const school = getEmotionMirrorDifficulty('6-8');
    expect(school.totalRounds).toBe(4);
    expect(school.optionCount).toBe(3);
    expect(school.includeCareStep).toBe(true);
  });

  it('builds valid rounds with matching emotion face and care gift options', () => {
    for (const age of ['2-4', '4-6', '6-8'] as const) {
      const diff = getEmotionMirrorDifficulty(age);
      const rounds = createEmotionMirrorRounds(FACES, GIFTS, SCENARIOS, age, createSeededRng(19));
      expect(rounds).toHaveLength(diff.totalRounds);

      for (const r of rounds) {
        expect(diff.allowedEmotions).toContain(r.scenario.emotionId);
        expect(r.face.id).toBe(r.scenario.emotionId);
        expect(r.emotionOptions).toHaveLength(diff.optionCount);
        expect(r.emotionOptions.some((opt) => opt.id === r.scenario.emotionId)).toBe(true);

        if (diff.includeCareStep) {
          expect(r.giftOptions).toHaveLength(3);
          expect(r.giftOptions.some((g) => g.id === r.scenario.bestGiftId)).toBe(true);
        } else {
          expect(r.giftOptions).toHaveLength(0);
        }
      }
    }
  });
});
