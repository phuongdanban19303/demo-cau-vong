import astroBotImg from '@/assets/cards/rainbow-maze/astro-bot.png';
import bushObstacleImg from '@/assets/cards/rainbow-maze/bush-obstacle.png';
import cloudFairyImg from '@/assets/cards/rainbow-maze/cloud-fairy.png';
import goldenKeyImg from '@/assets/cards/rainbow-maze/golden-key.png';
import starCastleImg from '@/assets/cards/rainbow-maze/star-castle.png';
import type { MazeThemeAssets } from '../types/kidGame.types';

export const RAINBOW_MAZE_ASSETS: MazeThemeAssets = {
  boyHeroImage: astroBotImg,
  boyHeroName: 'Bạn Robot Nhí',
  girlHeroImage: cloudFairyImg,
  girlHeroName: 'Bạn Tiên Mây',
  goalImage: starCastleImg,
  keyImage: goldenKeyImg,
  obstacleImage: bushObstacleImg,
};

export const RAINBOW_MAZE_COVER_DEFAULT = starCastleImg;
export const RAINBOW_MAZE_COVER_BOY = astroBotImg;
export const RAINBOW_MAZE_COVER_GIRL = cloudFairyImg;
