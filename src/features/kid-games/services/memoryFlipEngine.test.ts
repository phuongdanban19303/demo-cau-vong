import { describe, expect, it } from 'vitest';
import type { MemoryCharacterItem } from '../types/kidGame.types';
import {
  canFlipMemoryCard,
  createMemoryDeck,
  evaluateMemorySelection,
  getMemoryDifficulty,
  resolveMemoryAgeGroup,
} from './memoryFlipEngine';

const SAMPLE_CHARACTERS: MemoryCharacterItem[] = [
  {
    id: 'pig',
    name: 'Bạn heo hồng',
    spokenMatch: 'Đúng rồi! Hai bạn heo hồng!',
    image: '/pig.png',
    accentColor: '#fbcfe8',
  },
  {
    id: 'cat',
    name: 'Bạn mèo cam',
    spokenMatch: 'Đúng rồi! Hai bạn mèo cam!',
    image: '/cat.png',
    accentColor: '#fed7aa',
  },
  {
    id: 'dog',
    name: 'Bạn cún vàng',
    spokenMatch: 'Đúng rồi! Hai bạn cún vàng!',
    image: '/dog.png',
    accentColor: '#fde68a',
  },
  {
    id: 'chick',
    name: 'Bạn gà con',
    spokenMatch: 'Đúng rồi! Hai bạn gà con!',
    image: '/chick.png',
    accentColor: '#fef08a',
  },
  {
    id: 'cow',
    name: 'Bạn bò sữa',
    spokenMatch: 'Đúng rồi! Hai bạn bò sữa!',
    image: '/cow.png',
    accentColor: '#e2e8f0',
  },
  {
    id: 'duck',
    name: 'Bạn vịt trắng',
    spokenMatch: 'Đúng rồi! Hai bạn vịt trắng!',
    image: '/duck.png',
    accentColor: '#bae6fd',
  },
  {
    id: 'rabbit',
    name: 'Bạn thỏ bông',
    spokenMatch: 'Đúng rồi! Hai bạn thỏ bông!',
    image: '/rabbit.png',
    accentColor: '#e9d5ff',
  },
  {
    id: 'sheep',
    name: 'Bạn cừu trắng',
    spokenMatch: 'Đúng rồi! Hai bạn cừu trắng!',
    image: '/sheep.png',
    accentColor: '#dcfce7',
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

describe('memoryFlipEngine', () => {
  it('resolves age groups to appropriate card counts, columns, and toddler peek duration', () => {
    expect(resolveMemoryAgeGroup(undefined)).toBe('4-6');

    const toddler = getMemoryDifficulty('2-4');
    expect(toddler.pairCount).toBe(2);
    expect(toddler.columns).toBe(2);
    expect(toddler.peekDurationMs).toBe(2000);

    const preschool = getMemoryDifficulty('4-6');
    expect(preschool.pairCount).toBe(4);
    expect(preschool.columns).toBe(4);
    expect(preschool.peekDurationMs).toBe(0);

    const school = getMemoryDifficulty('6-8');
    expect(school.pairCount).toBe(6);
    expect(school.columns).toBe(4);
    expect(school.peekDurationMs).toBe(0);
  });

  it('builds a shuffled deck with exact duplicate pairs and unique instanceIds', () => {
    const deck = createMemoryDeck(SAMPLE_CHARACTERS, 4, createSeededRng(42));
    expect(deck).toHaveLength(8);

    const instanceIds = new Set(deck.map((c) => c.instanceId));
    expect(instanceIds.size).toBe(8);

    const pairCounts = new Map<string, number>();
    for (const card of deck) {
      expect(card.isMatched).toBe(false);
      pairCounts.set(card.pairKey, (pairCounts.get(card.pairKey) ?? 0) + 1);
    }
    expect(pairCounts.size).toBe(4);
    for (const count of pairCounts.values()) {
      expect(count).toBe(2);
    }
  });

  it('prevents flipping already-flipped, matched, peeking, or locked cards', () => {
    const deck = createMemoryDeck(SAMPLE_CHARACTERS, 2, createSeededRng(7));
    const first = deck[0]!;
    const second = deck[1]!;

    expect(canFlipMemoryCard(first, [], false, false)).toBe(true);
    expect(canFlipMemoryCard(first, [], false, true)).toBe(false);
    expect(canFlipMemoryCard(first, [], true, false)).toBe(false);
    expect(canFlipMemoryCard(first, [first.instanceId], false, false)).toBe(false);
    expect(canFlipMemoryCard({ ...first, isMatched: true }, [], false, false)).toBe(false);
    expect(canFlipMemoryCard(deck[2]!, [first.instanceId, second.instanceId], false, false)).toBe(
      false
    );
  });

  it('evaluates matching and mismatching pairs and detects full board completion', () => {
    const deck = createMemoryDeck(SAMPLE_CHARACTERS, 2, createSeededRng(11));
    const firstKey = deck[0]!.pairKey;
    const pairA = deck.filter((c) => c.pairKey === firstKey);
    const pairB = deck.filter((c) => c.pairKey !== firstKey);

    expect(evaluateMemorySelection(deck, [pairA[0]!.instanceId]).status).toBe('incomplete');

    const mismatch = evaluateMemorySelection(deck, [pairA[0]!.instanceId, pairB[0]!.instanceId]);
    expect(mismatch.status).toBe('mismatch');

    const firstMatch = evaluateMemorySelection(deck, [pairA[0]!.instanceId, pairA[1]!.instanceId]);
    expect(firstMatch.status).toBe('match');
    if (firstMatch.status === 'match') {
      expect(firstMatch.allMatched).toBe(false);
      const secondMatch = evaluateMemorySelection(firstMatch.nextDeck, [
        pairB[0]!.instanceId,
        pairB[1]!.instanceId,
      ]);
      expect(secondMatch.status).toBe('match');
      if (secondMatch.status === 'match') {
        expect(secondMatch.allMatched).toBe(true);
      }
    }
  });
});
