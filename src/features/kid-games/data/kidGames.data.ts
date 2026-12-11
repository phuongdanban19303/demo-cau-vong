import type { KidGameDefinition } from '../types/kidGame.types';
import { BUBBLE_COUNT_COVER_DEFAULT, BUBBLE_COUNT_ITEMS } from './bubbleCount.data';
import {
  EMOTION_CARE_GIFTS,
  EMOTION_FACES,
  EMOTION_MIRROR_COVER_IMAGE,
  EMOTION_SCENARIOS,
} from './emotions.data';
import { MEMORY_FARM_CHARACTERS, MEMORY_FARM_COVER_IMAGE } from './memoryFarm.data';
import { PATTERN_TRAIN_COVER_IMAGE, PATTERN_TRAIN_PASSENGERS } from './patternTrain.data';
import { RAINBOW_MAZE_ASSETS, RAINBOW_MAZE_COVER_DEFAULT } from './rainbowMaze.data';
import { SHADOW_WONDERLAND_COVER_IMAGE, SHADOW_WONDERLAND_ITEMS } from './shadowWonderland.data';
import { MAGIC_SORT_COVER_IMAGE, SORT_CATEGORIES, SORT_OBJECT_ITEMS } from './sortItems.data';

export const MEMORY_FARM_GAME_ID = 'kid-memory-farm-3d';
export const SHADOW_MATCH_GAME_ID = 'kid-shadow-match-3d';
export const PATTERN_TRAIN_GAME_ID = 'kid-pattern-train-3d';
export const MAGIC_SORT_GAME_ID = 'kid-magic-sort-3d';
export const BUBBLE_COUNT_GAME_ID = 'kid-bubble-count-3d';
export const RAINBOW_MAZE_GAME_ID = 'kid-rainbow-maze-3d';
export const EMOTION_MIRROR_GAME_ID = 'kid-emotion-mirror-3d';

export const KID_GAMES: KidGameDefinition[] = [
  {
    id: MEMORY_FARM_GAME_ID,
    kind: 'memory-flip',
    title: 'Lật thẻ nông trại 3D',
    subtitle: 'Tìm cặp bạn nhỏ giống nhau',
    badgeLabel: 'Trí nhớ 3D',
    toneClass: 'gamification-card--farm',
    coverImage: MEMORY_FARM_COVER_IMAGE,
    starsPerWin: 3,
    characters: MEMORY_FARM_CHARACTERS,
  },
  {
    id: SHADOW_MATCH_GAME_ID,
    kind: 'shadow-match',
    title: 'Ghép bóng thần kỳ 3D',
    subtitle: 'Tìm đúng chiếc bóng cho bạn nhỏ',
    badgeLabel: 'Không gian 3D',
    toneClass: 'gamification-card--shadow',
    coverImage: SHADOW_WONDERLAND_COVER_IMAGE,
    starsPerWin: 3,
    items: SHADOW_WONDERLAND_ITEMS,
  },
  {
    id: PATTERN_TRAIN_GAME_ID,
    kind: 'pattern-train',
    title: 'Đoàn tàu quy luật 3D',
    subtitle: 'Chọn bạn nhỏ đúng quy luật lên tàu',
    badgeLabel: 'Tư duy logic 3D',
    toneClass: 'gamification-card--train',
    coverImage: PATTERN_TRAIN_COVER_IMAGE,
    starsPerWin: 3,
    passengers: PATTERN_TRAIN_PASSENGERS,
  },
  {
    id: MAGIC_SORT_GAME_ID,
    kind: 'magic-sort',
    title: 'Giỏ phân loại 3D',
    subtitle: 'Xếp đồ vật vào đúng chiếc giỏ',
    badgeLabel: 'Phân loại 3D',
    toneClass: 'gamification-card--sort',
    coverImage: MAGIC_SORT_COVER_IMAGE,
    starsPerWin: 3,
    categories: SORT_CATEGORIES,
    items: SORT_OBJECT_ITEMS,
  },
  {
    id: BUBBLE_COUNT_GAME_ID,
    kind: 'bubble-count',
    title: 'Bong bóng đếm số 3D',
    subtitle: 'Chạm nổ bong bóng đếm số vui tai',
    badgeLabel: 'Số học 3D',
    toneClass: 'gamification-card--bubble',
    coverImage: BUBBLE_COUNT_COVER_DEFAULT,
    starsPerWin: 3,
    items: BUBBLE_COUNT_ITEMS,
  },
  {
    id: RAINBOW_MAZE_GAME_ID,
    kind: 'rainbow-maze',
    title: 'Mê cung cầu vồng 3D',
    subtitle: 'Tìm đường về ngôi nhà sao lấp lánh',
    badgeLabel: 'Tìm đường 3D',
    toneClass: 'gamification-card--maze',
    coverImage: RAINBOW_MAZE_COVER_DEFAULT,
    starsPerWin: 3,
    assets: RAINBOW_MAZE_ASSETS,
  },
  {
    id: EMOTION_MIRROR_GAME_ID,
    kind: 'emotion-mirror',
    title: 'Gương cảm xúc 3D',
    subtitle: 'Nhận biết cảm xúc và quan tâm bạn nhỏ',
    badgeLabel: 'Cảm xúc 3D',
    toneClass: 'gamification-card--emotion',
    coverImage: EMOTION_MIRROR_COVER_IMAGE,
    starsPerWin: 3,
    faces: EMOTION_FACES,
    gifts: EMOTION_CARE_GIFTS,
    scenarios: EMOTION_SCENARIOS,
  },
];

export function getKidGameById(id: string): KidGameDefinition | undefined {
  return KID_GAMES.find((game) => game.id === id);
}
