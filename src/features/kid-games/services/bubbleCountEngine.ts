import type { ChildAgeGroup, ChildGender } from '@/types/care';
import type {
  BubbleCountDifficultyConfig,
  BubbleCountItem,
  BubbleCountMode,
  BubbleCountRound,
} from '../types/kidGame.types';
import { resolveMemoryAgeGroup, shuffleItems } from './memoryFlipEngine';

export const BUBBLE_COUNT_DIFFICULTY_BY_AGE: Record<ChildAgeGroup, BubbleCountDifficultyConfig> = {
  '2-4': {
    ageGroup: '2-4',
    label: '2–4 tuổi',
    badge: 'Dễ · Đếm 1–3',
    totalRounds: 3,
    minCount: 1,
    maxCount: 3,
  },
  '4-6': {
    ageGroup: '4-6',
    label: '4–6 tuổi',
    badge: 'Vừa · Đếm 3–6',
    totalRounds: 4,
    minCount: 3,
    maxCount: 6,
  },
  '6-8': {
    ageGroup: '6-8',
    label: '6–8 tuổi',
    badge: 'Thử thách · Đếm & Gộp',
    totalRounds: 4,
    minCount: 5,
    maxCount: 9,
  },
};

const VIETNAMESE_NUMBERS: Record<number, string> = {
  1: 'Một',
  2: 'Hai',
  3: 'Ba',
  4: 'Bốn',
  5: 'Năm',
  6: 'Sáu',
  7: 'Bảy',
  8: 'Tám',
  9: 'Chín',
  10: 'Mười',
};

export function numberToVietnameseWord(value: number): string {
  return VIETNAMESE_NUMBERS[value] ?? String(value);
}

export function getBubbleCountDifficulty(ageGroup?: ChildAgeGroup): BubbleCountDifficultyConfig {
  return BUBBLE_COUNT_DIFFICULTY_BY_AGE[resolveMemoryAgeGroup(ageGroup)];
}

export function filterItemsForGender(
  items: readonly BubbleCountItem[],
  gender?: ChildGender
): BubbleCountItem[] {
  if (!gender) {
    return [...items];
  }
  const matched = items.filter((item) => item.genderPool === 'all' || item.genderPool === gender);
  return matched.length > 0 ? matched : [...items];
}

function buildNumberOptions(target: number, min: number, max: number, rng: () => number): number[] {
  const candidates: number[] = [];
  for (let n = Math.max(1, min - 1); n <= max + 2; n += 1) {
    if (n !== target) {
      candidates.push(n);
    }
  }
  // Prefer close distractors (target +/- 1, target +/- 2)
  const sorted = candidates.sort((a, b) => Math.abs(a - target) - Math.abs(b - target));
  const near = shuffleItems(sorted.slice(0, 4), rng).slice(0, 2);
  return shuffleItems([target, ...near], rng);
}

export function createBubbleCountRounds(
  items: readonly BubbleCountItem[],
  ageGroup?: ChildAgeGroup,
  gender?: ChildGender,
  rng: () => number = Math.random
): BubbleCountRound[] {
  const difficulty = getBubbleCountDifficulty(ageGroup);
  const pool = shuffleItems(filterItemsForGender(items, gender), rng);
  const countCandidates: number[] = [];
  for (let n = difficulty.minCount; n <= difficulty.maxCount; n += 1) {
    countCandidates.push(n);
  }
  const chosenCounts = shuffleItems(countCandidates, rng);

  const modesByAge: Record<ChildAgeGroup, readonly BubbleCountMode[]> = {
    '2-4': ['pop', 'pop', 'pop'],
    '4-6': ['pop', 'pick-number', 'pop', 'pick-number'],
    '6-8': ['pop', 'sum-groups', 'pop', 'sum-groups'],
  };
  const modes = modesByAge[difficulty.ageGroup];

  const rounds: BubbleCountRound[] = [];
  for (let i = 0; i < difficulty.totalRounds; i += 1) {
    const mode = modes[i % modes.length]!;
    const item = pool[i % pool.length]!;
    const targetCount = chosenCounts[i % chosenCounts.length]!;
    const bubbleCount = mode === 'pop' ? Math.min(10, targetCount + 2) : targetCount;

    let sumParts: [number, number] | undefined;
    if (mode === 'sum-groups') {
      const left = Math.max(2, Math.floor(targetCount / 2));
      const right = targetCount - left;
      sumParts = [left, right];
    }

    rounds.push({
      roundNumber: i + 1,
      mode,
      item,
      targetCount,
      bubbleCount,
      sumParts,
      numberOptions:
        mode === 'pop'
          ? []
          : buildNumberOptions(targetCount, difficulty.minCount, difficulty.maxCount, rng),
    });
  }

  return rounds;
}
