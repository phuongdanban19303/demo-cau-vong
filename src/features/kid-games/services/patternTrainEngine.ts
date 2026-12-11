import type { ChildAgeGroup } from '@/types/care';
import type {
  PatternPassengerItem,
  PatternRuleKind,
  PatternTrainDifficultyConfig,
  PatternTrainRound,
} from '../types/kidGame.types';
import { resolveMemoryAgeGroup, shuffleItems } from './memoryFlipEngine';

export const PATTERN_TRAIN_DIFFICULTY_BY_AGE: Record<ChildAgeGroup, PatternTrainDifficultyConfig> =
  {
    '2-4': {
      ageGroup: '2-4',
      label: '2–4 tuổi',
      badge: 'Dễ · 4 toa tàu',
      totalRounds: 3,
      optionCount: 2,
      carriageCount: 4,
      rules: ['ABAB'],
    },
    '4-6': {
      ageGroup: '4-6',
      label: '4–6 tuổi',
      badge: 'Vừa · 6 toa tàu',
      totalRounds: 3,
      optionCount: 3,
      carriageCount: 6,
      rules: ['AABAAB', 'ABCABC', 'AABAAB'],
    },
    '6-8': {
      ageGroup: '6-8',
      label: '6–8 tuổi',
      badge: 'Thử thách · 4 chuyến',
      totalRounds: 4,
      optionCount: 3,
      carriageCount: 6,
      rules: ['ABBABB', 'AABBAA', 'ABCABC', 'AABAAB'],
    },
  };

export function getPatternTrainDifficulty(ageGroup?: ChildAgeGroup): PatternTrainDifficultyConfig {
  return PATTERN_TRAIN_DIFFICULTY_BY_AGE[resolveMemoryAgeGroup(ageGroup)];
}

function buildPatternSequence(
  rule: PatternRuleKind,
  a: PatternPassengerItem,
  b: PatternPassengerItem,
  c: PatternPassengerItem
): PatternPassengerItem[] {
  switch (rule) {
    case 'ABAB':
      return [a, b, a, b];
    case 'AABAAB':
      return [a, a, b, a, a, b];
    case 'ABCABC':
      return [a, b, c, a, b, c];
    case 'ABBABB':
      return [a, b, b, a, b, b];
    case 'AABBAA':
      return [a, a, b, b, a, a];
  }
}

export function createPatternTrainRounds(
  passengers: readonly PatternPassengerItem[],
  ageGroup?: ChildAgeGroup,
  rng: () => number = Math.random
): PatternTrainRound[] {
  const difficulty = getPatternTrainDifficulty(ageGroup);
  const rounds: PatternTrainRound[] = [];

  for (let i = 0; i < difficulty.totalRounds; i += 1) {
    const rule = difficulty.rules[i % difficulty.rules.length]!;
    const shuffled = shuffleItems(passengers, rng);
    const a = shuffled[0]!;
    const b = shuffled[1] ?? a;
    const c = shuffled[2] ?? b;

    const fullSequence = buildPatternSequence(rule, a, b, c);
    const visibleCarriages = fullSequence.slice(0, fullSequence.length - 1);
    const answer = fullSequence[fullSequence.length - 1]!;

    // Pick unique distractor options prioritizing characters already visible in the train
    const distractorCandidates = [
      ...new Map(
        [...visibleCarriages, ...shuffled]
          .filter((item) => item.id !== answer.id)
          .map((item) => [item.id, item] as const)
      ).values(),
    ];

    const distractors = distractorCandidates.slice(0, Math.max(1, difficulty.optionCount - 1));
    const options = shuffleItems([answer, ...distractors], rng);

    rounds.push({
      roundNumber: i + 1,
      rule,
      visibleCarriages,
      answer,
      options,
    });
  }

  return rounds;
}

export function isPatternAnswerCorrect(round: PatternTrainRound, passengerId: string): boolean {
  return round.answer.id === passengerId;
}
