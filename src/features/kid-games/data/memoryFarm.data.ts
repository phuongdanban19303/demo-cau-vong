import catImg from '@/assets/cards/memory-farm/cat.jpg';
import chickImg from '@/assets/cards/memory-farm/chick.jpg';
import cowImg from '@/assets/cards/memory-farm/cow.jpg';
import dogImg from '@/assets/cards/memory-farm/dog.jpg';
import duckImg from '@/assets/cards/memory-farm/duck.jpg';
import pigImg from '@/assets/cards/memory-farm/pig.jpg';
import rabbitImg from '@/assets/cards/memory-farm/rabbit.jpg';
import sheepImg from '@/assets/cards/memory-farm/sheep.jpg';
import type { MemoryCharacterItem } from '../types/kidGame.types';

export const MEMORY_FARM_CHARACTERS: MemoryCharacterItem[] = [
  {
    id: 'pig',
    name: 'Bạn heo hồng',
    spokenMatch: 'Đúng rồi! Hai bạn heo hồng!',
    image: pigImg,
    accentColor: '#fbcfe8',
  },
  {
    id: 'cat',
    name: 'Bạn mèo cam',
    spokenMatch: 'Đúng rồi! Hai bạn mèo cam!',
    image: catImg,
    accentColor: '#fed7aa',
  },
  {
    id: 'dog',
    name: 'Bạn cún vàng',
    spokenMatch: 'Đúng rồi! Hai bạn cún vàng!',
    image: dogImg,
    accentColor: '#fde68a',
  },
  {
    id: 'chick',
    name: 'Bạn gà con',
    spokenMatch: 'Đúng rồi! Hai bạn gà con!',
    image: chickImg,
    accentColor: '#fef08a',
  },
  {
    id: 'cow',
    name: 'Bạn bò sữa',
    spokenMatch: 'Đúng rồi! Hai bạn bò sữa!',
    image: cowImg,
    accentColor: '#e2e8f0',
  },
  {
    id: 'duck',
    name: 'Bạn vịt trắng',
    spokenMatch: 'Đúng rồi! Hai bạn vịt trắng!',
    image: duckImg,
    accentColor: '#bae6fd',
  },
  {
    id: 'rabbit',
    name: 'Bạn thỏ bông',
    spokenMatch: 'Đúng rồi! Hai bạn thỏ bông!',
    image: rabbitImg,
    accentColor: '#e9d5ff',
  },
  {
    id: 'sheep',
    name: 'Bạn cừu trắng',
    spokenMatch: 'Đúng rồi! Hai bạn cừu trắng!',
    image: sheepImg,
    accentColor: '#dcfce7',
  },
];

export const MEMORY_FARM_COVER_IMAGE = pigImg;
