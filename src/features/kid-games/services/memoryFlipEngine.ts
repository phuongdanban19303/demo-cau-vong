import type { ChildAgeGroup } from '@/types/care';
import type {
  MemoryCharacterItem,
  MemoryDeckCard,
  MemoryDifficultyConfig,
} from '../types/kidGame.types';

export const MEMORY_AGE_ORDER: readonly ChildAgeGroup[] = ['2-4', '4-6', '6-8'];

export const MEMORY_DIFFICULTY_BY_AGE: Record<ChildAgeGroup, MemoryDifficultyConfig> = {
  '2-4': {
    ageGroup: '2-4',
    label: '2–4 tuổi',
    badge: 'Dễ · 4 thẻ',
    pairCount: 2,
    columns: 2,
    peekDurationMs: 2000,
  },
  '4-6': {
    ageGroup: '4-6',
    label: '4–6 tuổi',
    badge: 'Vừa · 8 thẻ',
    pairCount: 4,
    columns: 4,
    peekDurationMs: 0,
  },
  '6-8': {
    ageGroup: '6-8',
    label: '6–8 tuổi',
    badge: 'Thử thách · 12 thẻ',
    pairCount: 6,
    columns: 4,
    peekDurationMs: 0,
  },
};

export type MemorySelectionOutcome =
  | { status: 'incomplete' }
  | {
      status: 'match';
      pairKey: string;
      character: MemoryCharacterItem;
      nextDeck: MemoryDeckCard[];
      allMatched: boolean;
    }
  | { status: 'mismatch'; cardIds: [string, string] };

export function resolveMemoryAgeGroup(ageGroup?: ChildAgeGroup): ChildAgeGroup {
  if (ageGroup && ageGroup in MEMORY_DIFFICULTY_BY_AGE) {
    return ageGroup;
  }
  return '4-6';
}

export function getMemoryDifficulty(ageGroup?: ChildAgeGroup): MemoryDifficultyConfig {
  return MEMORY_DIFFICULTY_BY_AGE[resolveMemoryAgeGroup(ageGroup)];
}

export function shuffleItems<T>(items: readonly T[], rng: () => number = Math.random): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    const current = copy[i]!;
    copy[i] = copy[j]!;
    copy[j] = current;
  }
  return copy;
}

export function createMemoryDeck(
  characters: readonly MemoryCharacterItem[],
  pairCount: number,
  rng: () => number = Math.random
): MemoryDeckCard[] {
  const safePairCount = Math.max(1, Math.min(pairCount, characters.length));
  const selected = shuffleItems(characters, rng).slice(0, safePairCount);

  const pairs: MemoryDeckCard[] = [];
  for (const character of selected) {
    pairs.push(
      {
        instanceId: `${character.id}-a`,
        pairKey: character.id,
        character,
        isMatched: false,
      },
      {
        instanceId: `${character.id}-b`,
        pairKey: character.id,
        character,
        isMatched: false,
      }
    );
  }

  return shuffleItems(pairs, rng);
}

export function canFlipMemoryCard(
  card: MemoryDeckCard,
  flippedIds: readonly string[],
  isLocked: boolean,
  isPeeking: boolean
): boolean {
  if (isPeeking || isLocked || card.isMatched) {
    return false;
  }
  if (flippedIds.length >= 2 || flippedIds.includes(card.instanceId)) {
    return false;
  }
  return true;
}

export function evaluateMemorySelection(
  deck: readonly MemoryDeckCard[],
  flippedIds: readonly string[]
): MemorySelectionOutcome {
  if (flippedIds.length !== 2) {
    return { status: 'incomplete' };
  }

  const [firstId, secondId] = flippedIds;
  const firstCard = deck.find((card) => card.instanceId === firstId);
  const secondCard = deck.find((card) => card.instanceId === secondId);

  if (!firstCard || !secondCard) {
    return { status: 'incomplete' };
  }

  if (firstCard.pairKey === secondCard.pairKey) {
    const nextDeck = deck.map((card) =>
      card.pairKey === firstCard.pairKey ? { ...card, isMatched: true } : card
    );
    return {
      status: 'match',
      pairKey: firstCard.pairKey,
      character: firstCard.character,
      nextDeck,
      allMatched: nextDeck.every((card) => card.isMatched),
    };
  }

  return {
    status: 'mismatch',
    cardIds: [firstCard.instanceId, secondCard.instanceId],
  };
}
