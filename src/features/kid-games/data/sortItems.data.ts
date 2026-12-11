import appleImg from '@/assets/cards/sort-items/apple.png';
import backpackImg from '@/assets/cards/sort-items/backpack.png';
import bananaImg from '@/assets/cards/sort-items/banana.png';
import boatImg from '@/assets/cards/sort-items/boat.png';
import bookImg from '@/assets/cards/sort-items/book.png';
import carImg from '@/assets/cards/sort-items/car.png';
import crayonImg from '@/assets/cards/sort-items/crayon.png';
import planeImg from '@/assets/cards/sort-items/plane.png';
import strawberryImg from '@/assets/cards/sort-items/strawberry.png';
import type { SortCategoryDefinition, SortObjectItem } from '../types/kidGame.types';

export const SORT_CATEGORIES: SortCategoryDefinition[] = [
  {
    id: 'fruits',
    label: 'Trái cây',
    spokenName: 'giỏ Trái cây',
    accentColor: '#ffe4e6',
    rimColor: '#fb7185',
    iconImage: appleImg,
  },
  {
    id: 'vehicles',
    label: 'Xe cộ',
    spokenName: 'giỏ Xe cộ',
    accentColor: '#e0f2fe',
    rimColor: '#38bdf8',
    iconImage: carImg,
  },
  {
    id: 'school',
    label: 'Đồ dùng',
    spokenName: 'giỏ Đồ dùng',
    accentColor: '#f3e8ff',
    rimColor: '#a78bfa',
    iconImage: backpackImg,
  },
];

export const SORT_OBJECT_ITEMS: SortObjectItem[] = [
  {
    id: 'apple',
    categoryId: 'fruits',
    name: 'Quả táo đỏ',
    spokenSorted: 'Đúng rồi! Quả táo vào giỏ Trái cây!',
    image: appleImg,
    accentColor: '#fecdd3',
  },
  {
    id: 'banana',
    categoryId: 'fruits',
    name: 'Quả chuối vàng',
    spokenSorted: 'Đúng rồi! Quả chuối vào giỏ Trái cây!',
    image: bananaImg,
    accentColor: '#fef08a',
  },
  {
    id: 'strawberry',
    categoryId: 'fruits',
    name: 'Quả dâu tây',
    spokenSorted: 'Đúng rồi! Quả dâu tây vào giỏ Trái cây!',
    image: strawberryImg,
    accentColor: '#fbcfe8',
  },
  {
    id: 'car',
    categoryId: 'vehicles',
    name: 'Ô tô xanh',
    spokenSorted: 'Đúng rồi! Ô tô vào giỏ Xe cộ!',
    image: carImg,
    accentColor: '#bae6fd',
  },
  {
    id: 'plane',
    categoryId: 'vehicles',
    name: 'Máy bay nhỏ',
    spokenSorted: 'Đúng rồi! Máy bay vào giỏ Xe cộ!',
    image: planeImg,
    accentColor: '#fef3c7',
  },
  {
    id: 'boat',
    categoryId: 'vehicles',
    name: 'Thuyền buồm',
    spokenSorted: 'Đúng rồi! Thuyền buồm vào giỏ Xe cộ!',
    image: boatImg,
    accentColor: '#a7f3d0',
  },
  {
    id: 'backpack',
    categoryId: 'school',
    name: 'Ba lô xinh',
    spokenSorted: 'Đúng rồi! Ba lô vào giỏ Đồ dùng!',
    image: backpackImg,
    accentColor: '#d9f99d',
  },
  {
    id: 'book',
    categoryId: 'school',
    name: 'Quyển sách hay',
    spokenSorted: 'Đúng rồi! Quyển sách vào giỏ Đồ dùng!',
    image: bookImg,
    accentColor: '#e9d5ff',
  },
  {
    id: 'crayon',
    categoryId: 'school',
    name: 'Bút màu cầu vồng',
    spokenSorted: 'Đúng rồi! Bút màu vào giỏ Đồ dùng!',
    image: crayonImg,
    accentColor: '#fed7aa',
  },
];

export const MAGIC_SORT_COVER_IMAGE = backpackImg;
