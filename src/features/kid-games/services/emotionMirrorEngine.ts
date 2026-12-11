import type { ChildAgeGroup } from '@/types/care';
import type {
  CareGiftItem,
  EmotionDifficultyConfig,
  EmotionFaceItem,
  EmotionMirrorRound,
  EmotionScenarioItem,
} from '../types/kidGame.types';
import { resolveMemoryAgeGroup, shuffleItems } from './memoryFlipEngine';

export const EMOTION_MIRROR_DIFFICULTY_BY_AGE: Record<ChildAgeGroup, EmotionDifficultyConfig> = {
  '2-4': {
    ageGroup: '2-4',
    label: '2–4 tuổi',
    badge: 'Dễ · Vui & Buồn',
    totalRounds: 3,
    optionCount: 2,
    includeCareStep: false,
    allowedEmotions: ['happy', 'sad'],
  },
  '4-6': {
    ageGroup: '4-6',
    label: '4–6 tuổi',
    badge: 'Vừa · 4 cảm xúc',
    totalRounds: 4,
    optionCount: 3,
    includeCareStep: false,
    allowedEmotions: ['happy', 'sad', 'surprised', 'worried'],
  },
  '6-8': {
    ageGroup: '6-8',
    label: '6–8 tuổi',
    badge: 'Thử thách · Cảm xúc & An ủi',
    totalRounds: 4,
    optionCount: 3,
    includeCareStep: true,
    allowedEmotions: ['happy', 'sad', 'surprised', 'worried'],
  },
};

export function getEmotionMirrorDifficulty(ageGroup?: ChildAgeGroup): EmotionDifficultyConfig {
  return EMOTION_MIRROR_DIFFICULTY_BY_AGE[resolveMemoryAgeGroup(ageGroup)];
}

export function createEmotionMirrorRounds(
  faces: readonly EmotionFaceItem[],
  gifts: readonly CareGiftItem[],
  scenarios: readonly EmotionScenarioItem[],
  ageGroup?: ChildAgeGroup,
  rng: () => number = Math.random
): EmotionMirrorRound[] {
  const diff = getEmotionMirrorDifficulty(ageGroup);
  const allowedSet = new Set(diff.allowedEmotions);
  const eligibleScenarios = shuffleItems(
    scenarios.filter((s) => allowedSet.has(s.emotionId)),
    rng
  );
  const allowedFaces = faces.filter((f) => allowedSet.has(f.id));

  const rounds: EmotionMirrorRound[] = [];
  for (let i = 0; i < diff.totalRounds; i += 1) {
    const scenario = eligibleScenarios[i % eligibleScenarios.length]!;
    const face = faces.find((f) => f.id === scenario.emotionId) ?? faces[0]!;

    const distractors = shuffleItems(
      allowedFaces.filter((f) => f.id !== face.id),
      rng
    ).slice(0, Math.max(1, diff.optionCount - 1));
    const emotionOptions = shuffleItems([face, ...distractors], rng);

    let giftOptions: CareGiftItem[] = [];
    if (diff.includeCareStep) {
      const bestGift = gifts.find((g) => g.id === scenario.bestGiftId) ?? gifts[0]!;
      const otherGifts = shuffleItems(
        gifts.filter((g) => g.id !== bestGift.id),
        rng
      ).slice(0, 2);
      giftOptions = shuffleItems([bestGift, ...otherGifts], rng);
    }

    rounds.push({
      roundNumber: i + 1,
      scenario,
      face,
      emotionOptions,
      giftOptions,
    });
  }

  return rounds;
}
