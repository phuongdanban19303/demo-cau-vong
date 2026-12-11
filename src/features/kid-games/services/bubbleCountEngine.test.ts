import { describe, expect, it } from 'vitest';
import type { BubbleCountItem } from '../types/kidGame.types';
import {
  createBubbleCountRounds,
  filterItemsForGender,
  getBubbleCountDifficulty,
  numberToVietnameseWord,
} from './bubbleCountEngine';

const SAMPLE_ITEMS: BubbleCountItem[] = [
  {
    id: 'carrot',
    name: 'Cà rốt',
    unitName: 'củ cà rốt',
    image: '/carrot.png',
    accentColor: '#fed7aa',
    genderPool: 'all',
  },
  {
    id: 'broccoli',
    name: 'Bông cải xanh',
    unitName: 'bông cải xanh',
    image: '/broccoli.png',
    accentColor: '#bbf7d0',
    genderPool: 'all',
  },
  {
    id: 'corn',
    name: 'Bắp ngô',
    unitName: 'bắp ngô',
    image: '/corn.png',
    accentColor: '#fef08a',
    genderPool: 'all',
  },
  {
    id: 'superhero',
    name: 'Siêu nhân nhí',
    unitName: 'siêu nhân nhí',
    image: '/superhero.png',
    accentColor: '#bae6fd',
    genderPool: 'boy',
  },
  {
    id: 'shield',
    name: 'Khiên sao',
    unitName: 'chiếc khiên sao',
    image: '/shield.png',
    accentColor: '#bfdbfe',
    genderPool: 'boy',
  },
  {
    id: 'princess',
    name: 'Công chúa nhí',
    unitName: 'công chúa nhí',
    image: '/princess.png',
    accentColor: '#fbcfe8',
    genderPool: 'girl',
  },
  {
    id: 'wand',
    name: 'Đũa phép sao',
    unitName: 'cây đũa phép',
    image: '/wand.png',
    accentColor: '#f5d0fe',
    genderPool: 'girl',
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

describe('bubbleCountEngine', () => {
  it('filters items by child gender (veggies + hero for boy, veggies + princess for girl)', () => {
    const boyItems = filterItemsForGender(SAMPLE_ITEMS, 'boy');
    expect(boyItems.some((i) => i.id === 'superhero')).toBe(true);
    expect(boyItems.some((i) => i.id === 'princess')).toBe(false);

    const girlItems = filterItemsForGender(SAMPLE_ITEMS, 'girl');
    expect(girlItems.some((i) => i.id === 'princess')).toBe(true);
    expect(girlItems.some((i) => i.id === 'superhero')).toBe(false);

    expect(filterItemsForGender(SAMPLE_ITEMS, undefined)).toHaveLength(SAMPLE_ITEMS.length);
  });

  it('scales round count, mode, and counting range by child age group', () => {
    expect(getBubbleCountDifficulty(undefined).ageGroup).toBe('4-6');

    const toddlerRounds = createBubbleCountRounds(SAMPLE_ITEMS, '2-4', 'boy', createSeededRng(17));
    expect(toddlerRounds).toHaveLength(3);
    for (const r of toddlerRounds) {
      expect(r.mode).toBe('pop');
      expect(r.targetCount).toBeGreaterThanOrEqual(1);
      expect(r.targetCount).toBeLessThanOrEqual(3);
      expect(r.bubbleCount).toBeGreaterThanOrEqual(r.targetCount);
    }

    const preschoolRounds = createBubbleCountRounds(
      SAMPLE_ITEMS,
      '4-6',
      'girl',
      createSeededRng(23)
    );
    expect(preschoolRounds).toHaveLength(4);
    expect(preschoolRounds.filter((r) => r.mode === 'pop')).toHaveLength(2);
    expect(preschoolRounds.filter((r) => r.mode === 'pick-number')).toHaveLength(2);
    for (const r of preschoolRounds) {
      expect(r.targetCount).toBeGreaterThanOrEqual(3);
      expect(r.targetCount).toBeLessThanOrEqual(6);
      if (r.mode === 'pick-number') {
        expect(r.numberOptions).toHaveLength(3);
        expect(new Set(r.numberOptions).size).toBe(3);
        expect(r.numberOptions).toContain(r.targetCount);
      }
    }

    const schoolRounds = createBubbleCountRounds(SAMPLE_ITEMS, '6-8', 'boy', createSeededRng(31));
    expect(schoolRounds).toHaveLength(4);
    expect(schoolRounds.filter((r) => r.mode === 'pop')).toHaveLength(2);
    expect(schoolRounds.filter((r) => r.mode === 'sum-groups')).toHaveLength(2);
    for (const r of schoolRounds) {
      expect(r.targetCount).toBeGreaterThanOrEqual(5);
      expect(r.targetCount).toBeLessThanOrEqual(9);
      if (r.mode === 'sum-groups') {
        expect(r.sumParts).toBeDefined();
        expect(r.sumParts![0] + r.sumParts![1]).toBe(r.targetCount);
        expect(r.numberOptions).toContain(r.targetCount);
      }
    }
  });

  it('converts numbers 1..10 into crisp Vietnamese spoken counting words', () => {
    expect(numberToVietnameseWord(1)).toBe('Một');
    expect(numberToVietnameseWord(5)).toBe('Năm');
    expect(numberToVietnameseWord(9)).toBe('Chín');
  });
});
