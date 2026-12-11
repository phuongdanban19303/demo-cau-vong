import butterflyImg from '@/assets/cards/shadow-wonderland/butterfly.png';
import dinoImg from '@/assets/cards/shadow-wonderland/dino.png';
import elephantImg from '@/assets/cards/shadow-wonderland/elephant.png';
import giraffeImg from '@/assets/cards/shadow-wonderland/giraffe.png';
import pandaImg from '@/assets/cards/shadow-wonderland/panda.png';
import rocketImg from '@/assets/cards/shadow-wonderland/rocket.png';
import unicornImg from '@/assets/cards/shadow-wonderland/unicorn.png';
import whaleImg from '@/assets/cards/shadow-wonderland/whale.png';
import type { ShadowItemDefinition } from '../types/kidGame.types';

export const SHADOW_WONDERLAND_ITEMS: ShadowItemDefinition[] = [
  {
    id: 'dino',
    name: 'Bạn khủng long',
    spokenMatch: 'Đúng rồi! Bạn khủng long xanh!',
    image: dinoImg,
    accentColor: '#bbf7d0',
  },
  {
    id: 'elephant',
    name: 'Bạn voi con',
    spokenMatch: 'Đúng rồi! Bạn voi con đáng yêu!',
    image: elephantImg,
    accentColor: '#bae6fd',
  },
  {
    id: 'giraffe',
    name: 'Bạn hươu cao cổ',
    spokenMatch: 'Đúng rồi! Bạn hươu cao cổ!',
    image: giraffeImg,
    accentColor: '#fef08a',
  },
  {
    id: 'unicorn',
    name: 'Bạn kỳ lân',
    spokenMatch: 'Đúng rồi! Bạn kỳ lân cầu vồng!',
    image: unicornImg,
    accentColor: '#f5d0fe',
  },
  {
    id: 'whale',
    name: 'Bạn cá voi',
    spokenMatch: 'Đúng rồi! Bạn cá voi xanh!',
    image: whaleImg,
    accentColor: '#bfdbfe',
  },
  {
    id: 'panda',
    name: 'Bạn gấu trúc',
    spokenMatch: 'Đúng rồi! Bạn gấu trúc tròn!',
    image: pandaImg,
    accentColor: '#e2e8f0',
  },
  {
    id: 'butterfly',
    name: 'Bạn bướm xinh',
    spokenMatch: 'Đúng rồi! Bạn bướm cầu vồng!',
    image: butterflyImg,
    accentColor: '#fbcfe8',
  },
  {
    id: 'rocket',
    name: 'Tên lửa sao',
    spokenMatch: 'Đúng rồi! Tên lửa bay lên trời!',
    image: rocketImg,
    accentColor: '#fed7aa',
  },
];

export const SHADOW_WONDERLAND_COVER_IMAGE = unicornImg;
