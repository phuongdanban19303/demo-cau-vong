import type { ChildAgeGroup } from '@/types/care';
import type {
  MagicSortDifficultyConfig,
  MagicSortSessionState,
  SortCategoryDefinition,
  SortCategoryId,
  SortObjectItem,
} from '../types/kidGame.types';
import { resolveMemoryAgeGroup, shuffleItems } from './memoryFlipEngine';

export const MAGIC_SORT_DIFFICULTY_BY_AGE: Record<ChildAgeGroup, MagicSortDifficultyConfig> = {
  '2-4': {
    ageGroup: '2-4',
    label: '2–4 tuổi',
    badge: 'Dễ · 2 giỏ · 4 món',
    basketCount: 2,
    totalItems: 4,
  },
  '4-6': {
    ageGroup: '4-6',
    label: '4–6 tuổi',
    badge: 'Vừa · 2 giỏ · 6 món',
    basketCount: 2,
    totalItems: 6,
  },
  '6-8': {
    ageGroup: '6-8',
    label: '6–8 tuổi',
    badge: 'Thử thách · 3 giỏ',
    basketCount: 3,
    totalItems: 9,
  },
};

export function getMagicSortDifficulty(ageGroup?: ChildAgeGroup): MagicSortDifficultyConfig {
  return MAGIC_SORT_DIFFICULTY_BY_AGE[resolveMemoryAgeGroup(ageGroup)];
}

export function createMagicSortSession(
  categories: readonly SortCategoryDefinition[],
  items: readonly SortObjectItem[],
  ageGroup?: ChildAgeGroup,
  rng: () => number = Math.random
): MagicSortSessionState {
  const difficulty = getMagicSortDifficulty(ageGroup);
  const chosenBaskets =
    difficulty.basketCount >= categories.length
      ? [...categories]
      : difficulty.ageGroup === '2-4'
        ? categories.slice(0, 2)
        : shuffleItems(categories, rng).slice(0, difficulty.basketCount);

  const itemsPerBasket = Math.max(1, Math.floor(difficulty.totalItems / chosenBaskets.length));
  const picked: SortObjectItem[] = [];

  for (const basket of chosenBaskets) {
    const matching = shuffleItems(
      items.filter((item) => item.categoryId === basket.id),
      rng
    );
    picked.push(...matching.slice(0, itemsPerBasket));
  }

  return {
    baskets: chosenBaskets,
    queue: shuffleItems(picked, rng).slice(0, difficulty.totalItems),
  };
}

export function isSortChoiceCorrect(item: SortObjectItem, basketId: SortCategoryId): boolean {
  return item.categoryId === basketId;
}
