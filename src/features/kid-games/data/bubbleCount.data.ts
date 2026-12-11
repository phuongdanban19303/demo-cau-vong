import broccoliImg from '@/assets/cards/bubble-count/broccoli.png';
import carrotImg from '@/assets/cards/bubble-count/carrot.png';
import cornImg from '@/assets/cards/bubble-count/corn.png';
import princessImg from '@/assets/cards/bubble-count/princess.png';
import shieldImg from '@/assets/cards/bubble-count/shield.png';
import superheroImg from '@/assets/cards/bubble-count/superhero.png';
import wandImg from '@/assets/cards/bubble-count/wand.png';
import type { BubbleCountItem } from '../types/kidGame.types';

export const BUBBLE_COUNT_ITEMS: BubbleCountItem[] = [
  {
    id: 'carrot',
    name: 'Cà rốt',
    unitName: 'củ cà rốt',
    image: carrotImg,
    accentColor: '#fed7aa',
    genderPool: 'all',
  },
  {
    id: 'broccoli',
    name: 'Bông cải xanh',
    unitName: 'bông cải xanh',
    image: broccoliImg,
    accentColor: '#bbf7d0',
    genderPool: 'all',
  },
  {
    id: 'corn',
    name: 'Bắp ngô',
    unitName: 'bắp ngô vàng',
    image: cornImg,
    accentColor: '#fef08a',
    genderPool: 'all',
  },
  {
    id: 'superhero',
    name: 'Siêu nhân nhí',
    unitName: 'bạn siêu nhân nhí',
    image: superheroImg,
    accentColor: '#bae6fd',
    genderPool: 'boy',
  },
  {
    id: 'shield',
    name: 'Khiên sao',
    unitName: 'chiếc khiên sao',
    image: shieldImg,
    accentColor: '#bfdbfe',
    genderPool: 'boy',
  },
  {
    id: 'princess',
    name: 'Công chúa nhí',
    unitName: 'bạn công chúa nhí',
    image: princessImg,
    accentColor: '#fbcfe8',
    genderPool: 'girl',
  },
  {
    id: 'wand',
    name: 'Đũa phép sao',
    unitName: 'cây đũa phép sao',
    image: wandImg,
    accentColor: '#f5d0fe',
    genderPool: 'girl',
  },
];

export const BUBBLE_COUNT_COVER_DEFAULT = carrotImg;
export const BUBBLE_COUNT_COVER_BOY = superheroImg;
export const BUBBLE_COUNT_COVER_GIRL = princessImg;
