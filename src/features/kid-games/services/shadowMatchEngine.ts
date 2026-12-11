import type { ChildAgeGroup } from '@/types/care';
import type {
  ShadowDifficultyConfig,
  ShadowItemDefinition,
  ShadowRoundState,
  ShadowSlot,
} from '../types/kidGame.types';
import { resolveMemoryAgeGroup, shuffleItems } from './memoryFlipEngine';

export const SHADOW_DIFFICULTY_BY_AGE: Record<ChildAgeGroup, ShadowDifficultyConfig> = {
  '2-4': {
    ageGroup: '2-4',
    label: '2–4 tuổi',
    badge: 'Dễ · 2 bóng/lượt',
    itemsPerRound: 2,
    totalRounds: 2,
    maxShadowTiltDeg: 0,
  },
  '4-6': {
    ageGroup: '4-6',
    label: '4–6 tuổi',
    badge: 'Vừa · 3 bóng/lượt',
    itemsPerRound: 3,
    totalRounds: 2,
    maxShadowTiltDeg: 0,
  },
  '6-8': {
    ageGroup: '6-8',
    label: '6–8 tuổi',
    badge: 'Thử thách · 4 bóng/lượt',
    itemsPerRound: 4,
    totalRounds: 2,
    maxShadowTiltDeg: 14,
  },
};

export interface ShadowMatchOutcome {
  matched: boolean;
  item?: ShadowItemDefinition;
  nextRound: ShadowRoundState;
  roundCompleted: boolean;
}

export function getShadowDifficulty(ageGroup?: ChildAgeGroup): ShadowDifficultyConfig {
  return SHADOW_DIFFICULTY_BY_AGE[resolveMemoryAgeGroup(ageGroup)];
}

export function createShadowGameRounds(
  items: readonly ShadowItemDefinition[],
  ageGroup?: ChildAgeGroup,
  rng: () => number = Math.random
): ShadowRoundState[] {
  const difficulty = getShadowDifficulty(ageGroup);
  const shuffledPool = shuffleItems(items, rng);
  const rounds: ShadowRoundState[] = [];

  for (let roundIdx = 0; roundIdx < difficulty.totalRounds; roundIdx += 1) {
    const start = roundIdx * difficulty.itemsPerRound;
    const roundItems = shuffledPool.slice(start, start + difficulty.itemsPerRound);
    const chosen =
      roundItems.length === difficulty.itemsPerRound
        ? roundItems
        : shuffleItems(items, rng).slice(0, difficulty.itemsPerRound);

    const slots: ShadowSlot[] = chosen.map((item, idx) => {
      const tiltDeg =
        difficulty.maxShadowTiltDeg > 0
          ? idx % 2 === 0
            ? -difficulty.maxShadowTiltDeg
            : difficulty.maxShadowTiltDeg
          : 0;
      return {
        id: item.id,
        item,
        tiltDeg,
        isMatched: false,
      };
    });

    // Shuffle piece tray so it isn't always in identical column order as shadows
    let pieces = shuffleItems(chosen, rng);
    if (pieces.length > 1 && pieces.every((piece, index) => piece.id === slots[index]?.id)) {
      pieces = [...pieces.slice(1), pieces[0]!];
    }

    rounds.push({
      roundNumber: roundIdx + 1,
      slots,
      pieces,
    });
  }

  return rounds;
}

export function applyShadowMatch(
  round: ShadowRoundState,
  slotId: string,
  pieceId: string
): ShadowMatchOutcome {
  const targetSlot = round.slots.find((slot) => slot.id === slotId);
  if (!targetSlot || targetSlot.isMatched || targetSlot.id !== pieceId) {
    return {
      matched: false,
      nextRound: round,
      roundCompleted: false,
    };
  }

  const nextSlots = round.slots.map((slot) =>
    slot.id === slotId ? { ...slot, isMatched: true } : slot
  );
  const nextRound: ShadowRoundState = {
    ...round,
    slots: nextSlots,
  };

  return {
    matched: true,
    item: targetSlot.item,
    nextRound,
    roundCompleted: nextSlots.every((slot) => slot.isMatched),
  };
}
