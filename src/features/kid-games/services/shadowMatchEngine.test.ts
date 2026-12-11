import { describe, expect, it } from 'vitest';
import type { ShadowItemDefinition } from '../types/kidGame.types';
import { applyShadowMatch, createShadowGameRounds, getShadowDifficulty } from './shadowMatchEngine';

const SAMPLE_ITEMS: ShadowItemDefinition[] = [
  {
    id: 'dino',
    name: 'Bạn khủng long',
    spokenMatch: 'Đúng rồi! Bạn khủng long!',
    image: '/dino.png',
    accentColor: '#bbf7d0',
  },
  {
    id: 'elephant',
    name: 'Bạn voi con',
    spokenMatch: 'Đúng rồi! Bạn voi con!',
    image: '/elephant.png',
    accentColor: '#bae6fd',
  },
  {
    id: 'giraffe',
    name: 'Bạn hươu cao cổ',
    spokenMatch: 'Đúng rồi! Bạn hươu cao cổ!',
    image: '/giraffe.png',
    accentColor: '#fef08a',
  },
  {
    id: 'unicorn',
    name: 'Bạn kỳ lân',
    spokenMatch: 'Đúng rồi! Bạn kỳ lân!',
    image: '/unicorn.png',
    accentColor: '#f5d0fe',
  },
  {
    id: 'whale',
    name: 'Bạn cá voi',
    spokenMatch: 'Đúng rồi! Bạn cá voi!',
    image: '/whale.png',
    accentColor: '#bfdbfe',
  },
  {
    id: 'panda',
    name: 'Bạn gấu trúc',
    spokenMatch: 'Đúng rồi! Bạn gấu trúc!',
    image: '/panda.png',
    accentColor: '#e2e8f0',
  },
  {
    id: 'butterfly',
    name: 'Bạn bướm xinh',
    spokenMatch: 'Đúng rồi! Bạn bướm xinh!',
    image: '/butterfly.png',
    accentColor: '#fbcfe8',
  },
  {
    id: 'rocket',
    name: 'Tên lửa sao',
    spokenMatch: 'Đúng rồi! Tên lửa sao!',
    image: '/rocket.png',
    accentColor: '#fed7aa',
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

describe('shadowMatchEngine', () => {
  it('scales items per round, total rounds, and tilt angle by child age group', () => {
    expect(getShadowDifficulty(undefined).ageGroup).toBe('4-6');

    const toddler = getShadowDifficulty('2-4');
    expect(toddler.itemsPerRound).toBe(2);
    expect(toddler.totalRounds).toBe(2);
    expect(toddler.maxShadowTiltDeg).toBe(0);

    const preschool = getShadowDifficulty('4-6');
    expect(preschool.itemsPerRound).toBe(3);
    expect(preschool.totalRounds).toBe(2);
    expect(preschool.maxShadowTiltDeg).toBe(0);

    const school = getShadowDifficulty('6-8');
    expect(school.itemsPerRound).toBe(4);
    expect(school.totalRounds).toBe(2);
    expect(school.maxShadowTiltDeg).toBeGreaterThan(0);
  });

  it('builds 2 distinct non-overlapping rounds for every age level with matching piece sets', () => {
    const rounds = createShadowGameRounds(SAMPLE_ITEMS, '6-8', createSeededRng(29));
    expect(rounds).toHaveLength(2);
    expect(rounds[0]!.slots).toHaveLength(4);
    expect(rounds[1]!.slots).toHaveLength(4);

    const round1Ids = new Set(rounds[0]!.slots.map((s) => s.id));
    const round2Ids = new Set(rounds[1]!.slots.map((s) => s.id));
    for (const id of round1Ids) {
      expect(round2Ids.has(id)).toBe(false);
    }

    // Pieces in each round contain the exact same items as the slots
    expect(new Set(rounds[0]!.pieces.map((p) => p.id))).toEqual(round1Ids);
    expect(new Set(rounds[1]!.pieces.map((p) => p.id))).toEqual(round2Ids);
  });

  it('matches pieces to shadows, ignores mismatches, and signals round completion', () => {
    const [round] = createShadowGameRounds(SAMPLE_ITEMS, '2-4', createSeededRng(17));
    const firstSlot = round!.slots[0]!;
    const secondSlot = round!.slots[1]!;

    const wrong = applyShadowMatch(round!, firstSlot.id, secondSlot.id);
    expect(wrong.matched).toBe(false);
    expect(wrong.roundCompleted).toBe(false);

    const firstHit = applyShadowMatch(round!, firstSlot.id, firstSlot.id);
    expect(firstHit.matched).toBe(true);
    expect(firstHit.roundCompleted).toBe(false);
    expect(firstHit.nextRound.slots.find((s) => s.id === firstSlot.id)?.isMatched).toBe(true);

    // Matching the same slot twice is a no-op
    const duplicateHit = applyShadowMatch(firstHit.nextRound, firstSlot.id, firstSlot.id);
    expect(duplicateHit.matched).toBe(false);

    const finalHit = applyShadowMatch(firstHit.nextRound, secondSlot.id, secondSlot.id);
    expect(finalHit.matched).toBe(true);
    expect(finalHit.roundCompleted).toBe(true);
  });
});
