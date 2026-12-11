import bearImg from '@/assets/cards/pattern-train/bear.png';
import foxImg from '@/assets/cards/pattern-train/fox.png';
import frogImg from '@/assets/cards/pattern-train/frog.png';
import koalaImg from '@/assets/cards/pattern-train/koala.png';
import owlImg from '@/assets/cards/pattern-train/owl.png';
import penguinImg from '@/assets/cards/pattern-train/penguin.png';
import type { PatternPassengerItem } from '../types/kidGame.types';

export const PATTERN_TRAIN_PASSENGERS: PatternPassengerItem[] = [
  {
    id: 'bear',
    name: 'Bạn gấu bông',
    spokenWin: 'Đúng rồi! Bạn gấu bông lên tàu! Tu tu xình xịch!',
    image: bearImg,
    carriageColor: '#fde68a',
  },
  {
    id: 'fox',
    name: 'Bạn cáo cam',
    spokenWin: 'Đúng rồi! Bạn cáo cam lên tàu! Tu tu xình xịch!',
    image: foxImg,
    carriageColor: '#fed7aa',
  },
  {
    id: 'koala',
    name: 'Bạn gấu túi',
    spokenWin: 'Đúng rồi! Bạn gấu túi lên tàu! Tu tu xình xịch!',
    image: koalaImg,
    carriageColor: '#e2e8f0',
  },
  {
    id: 'penguin',
    name: 'Bạn cánh cụt',
    spokenWin: 'Đúng rồi! Bạn chim cánh cụt lên tàu! Tu tu xình xịch!',
    image: penguinImg,
    carriageColor: '#bae6fd',
  },
  {
    id: 'frog',
    name: 'Bạn ếch xanh',
    spokenWin: 'Đúng rồi! Bạn ếch xanh lên tàu! Tu tu xình xịch!',
    image: frogImg,
    carriageColor: '#bbf7d0',
  },
  {
    id: 'owl',
    name: 'Bạn cú mèo',
    spokenWin: 'Đúng rồi! Bạn cú mèo lên tàu! Tu tu xình xịch!',
    image: owlImg,
    carriageColor: '#e9d5ff',
  },
];

export const PATTERN_TRAIN_COVER_IMAGE = foxImg;
