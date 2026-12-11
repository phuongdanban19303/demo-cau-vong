import { describe, expect, it } from 'vitest';
import type { SortCategoryDefinition, SortObjectItem } from '../types/kidGame.types';
import {
  createMagicSortSession,
  getMagicSortDifficulty,
  isSortChoiceCorrect,
} from './magicSortEngine';

const SAMPLE_CATEGORIES: SortCategoryDefinition[] = [
  {
    id: 'fruits',
    label: 'Trái cây',
    spokenName: 'giỏ Trái cây',
    accentColor: '#fecdd3',
    rimColor: '#fb7185',
    iconImage: '/apple.png',
  },
  {
    id: 'vehicles',
    label: 'Xe cộ',
    spokenName: 'giỏ Xe cộ',
    accentColor: '#bae6fd',
    rimColor: '#38bdf8',
    iconImage: '/car.png',
  },
  {
    id: 'school',
    label: 'Đồ dùng',
    spokenName: 'giỏ Đồ dùng',
    accentColor: '#ddd6fe',
    rimColor: '#a78bfa',
    iconImage: '/backpack.png',
  },
];

const SAMPLE_ITEMS: SortObjectItem[] = [
  {
    id: 'apple',
    categoryId: 'fruits',
    name: 'Quả táo',
    spokenSorted: 'Quả táo vào giỏ Trái cây!',
    image: '/apple.png',
    accentColor: '#fecdd3',
  },
  {
    id: 'banana',
    categoryId: 'fruits',
    name: 'Quả chuối',
    spokenSorted: 'Quả chuối vào giỏ Trái cây!',
    image: '/banana.png',
    accentColor: '#fef08a',
  },
  {
    id: 'strawberry',
    categoryId: 'fruits',
    name: 'Quả dâu tây',
    spokenSorted: 'Quả dâu tây vào giỏ Trái cây!',
    image: '/strawberry.png',
    accentColor: '#fbcfe8',
  },
  {
    id: 'car',
    categoryId: 'vehicles',
    name: 'Ô tô xanh',
    spokenSorted: 'Ô tô vào giỏ Xe cộ!',
    image: '/car.png',
    accentColor: '#bae6fd',
  },
  {
    id: 'plane',
    categoryId: 'vehicles',
    name: 'Máy bay',
    spokenSorted: 'Máy bay vào giỏ Xe cộ!',
    image: '/plane.png',
    accentColor: '#e0f2fe',
  },
  {
    id: 'boat',
    categoryId: 'vehicles',
    name: 'Thuyền buồm',
    spokenSorted: 'Thuyền buồm vào giỏ Xe cộ!',
    image: '/boat.png',
    accentColor: '#a7f3d0',
  },
  {
    id: 'backpack',
    categoryId: 'school',
    name: 'Ba lô xinh',
    spokenSorted: 'Ba lô vào giỏ Đồ dùng!',
    image: '/backpack.png',
    accentColor: '#d9f99d',
  },
  {
    id: 'book',
    categoryId: 'school',
    name: 'Quyển sách',
    spokenSorted: 'Quyển sách vào giỏ Đồ dùng!',
    image: '/book.png',
    accentColor: '#e9d5ff',
  },
  {
    id: 'crayon',
    categoryId: 'school',
    name: 'Bút màu',
    spokenSorted: 'Bút màu vào giỏ Đồ dùng!',
    image: '/crayon.png',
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

describe('magicSortEngine', () => {
  it('scales basket count and total items by child age group', () => {
    expect(getMagicSortDifficulty(undefined).ageGroup).toBe('4-6');

    const toddler = getMagicSortDifficulty('2-4');
    expect(toddler.basketCount).toBe(2);
    expect(toddler.totalItems).toBe(4);

    const preschool = getMagicSortDifficulty('4-6');
    expect(preschool.basketCount).toBe(2);
    expect(preschool.totalItems).toBe(6);

    const school = getMagicSortDifficulty('6-8');
    expect(school.basketCount).toBe(3);
    expect(school.totalItems).toBe(9);
  });

  it('builds balanced queues where every queued item belongs to an active basket', () => {
    for (const age of ['2-4', '4-6', '6-8'] as const) {
      const diff = getMagicSortDifficulty(age);
      const session = createMagicSortSession(
        SAMPLE_CATEGORIES,
        SAMPLE_ITEMS,
        age,
        createSeededRng(17)
      );

      expect(session.baskets).toHaveLength(diff.basketCount);
      expect(session.queue).toHaveLength(diff.totalItems);

      const basketIds = new Set(session.baskets.map((b) => b.id));
      for (const item of session.queue) {
        expect(basketIds.has(item.categoryId)).toBe(true);
        expect(isSortChoiceCorrect(item, item.categoryId)).toBe(true);
        const otherBasket = session.baskets.find((b) => b.id !== item.categoryId)!;
        expect(isSortChoiceCorrect(item, otherBasket.id)).toBe(false);
      }
    }
  });
});
