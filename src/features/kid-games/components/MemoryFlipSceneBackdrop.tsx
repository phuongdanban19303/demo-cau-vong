import { motion, useReducedMotion } from 'framer-motion';
import catImg from '@/assets/cards/memory-farm/cat.jpg';
import chickImg from '@/assets/cards/memory-farm/chick.jpg';
import cowImg from '@/assets/cards/memory-farm/cow.jpg';
import dogImg from '@/assets/cards/memory-farm/dog.jpg';
import duckImg from '@/assets/cards/memory-farm/duck.jpg';
import pigImg from '@/assets/cards/memory-farm/pig.jpg';
import rabbitImg from '@/assets/cards/memory-farm/rabbit.jpg';
import sheepImg from '@/assets/cards/memory-farm/sheep.jpg';
import bearImg from '@/assets/cards/pattern-train/bear.png';
import foxImg from '@/assets/cards/pattern-train/fox.png';
import frogImg from '@/assets/cards/pattern-train/frog.png';
import koalaImg from '@/assets/cards/pattern-train/koala.png';
import owlImg from '@/assets/cards/pattern-train/owl.png';
import penguinImg from '@/assets/cards/pattern-train/penguin.png';
import butterflyImg from '@/assets/cards/shadow-wonderland/butterfly.png';
import dinoImg from '@/assets/cards/shadow-wonderland/dino.png';
import elephantImg from '@/assets/cards/shadow-wonderland/elephant.png';
import pandaImg from '@/assets/cards/shadow-wonderland/panda.png';
import rocketImg from '@/assets/cards/shadow-wonderland/rocket.png';
import unicornImg from '@/assets/cards/shadow-wonderland/unicorn.png';
import whaleImg from '@/assets/cards/shadow-wonderland/whale.png';
import broccoliImg from '@/assets/cards/bubble-count/broccoli.png';
import carrotImg from '@/assets/cards/bubble-count/carrot.png';
import cornImg from '@/assets/cards/bubble-count/corn.png';
import princessImg from '@/assets/cards/bubble-count/princess.png';
import shieldImg from '@/assets/cards/bubble-count/shield.png';
import superheroImg from '@/assets/cards/bubble-count/superhero.png';
import wandImg from '@/assets/cards/bubble-count/wand.png';
import giftBalloonImg from '@/assets/cards/emotions/gift-balloon.png';
import giftHugImg from '@/assets/cards/emotions/gift-hug.png';
import giftLampImg from '@/assets/cards/emotions/gift-lamp.png';
import happyEmotionImg from '@/assets/cards/emotions/happy.png';
import surprisedEmotionImg from '@/assets/cards/emotions/surprised.png';
import astroBotImg from '@/assets/cards/rainbow-maze/astro-bot.png';
import cloudFairyImg from '@/assets/cards/rainbow-maze/cloud-fairy.png';
import goldenKeyImg from '@/assets/cards/rainbow-maze/golden-key.png';
import starCastleImg from '@/assets/cards/rainbow-maze/star-castle.png';
import appleImg from '@/assets/cards/sort-items/apple.png';
import backpackImg from '@/assets/cards/sort-items/backpack.png';
import boatImg from '@/assets/cards/sort-items/boat.png';
import bookImg from '@/assets/cards/sort-items/book.png';
import carImg from '@/assets/cards/sort-items/car.png';
import planeImg from '@/assets/cards/sort-items/plane.png';
import strawberryImg from '@/assets/cards/sort-items/strawberry.png';
import bubbleBackdropBoyImg from '@/assets/illustrations/bubble-backdrop-boy.jpg';
import bubbleBackdropGirlImg from '@/assets/illustrations/bubble-backdrop-girl.jpg';
import emotionBackdropBoyImg from '@/assets/illustrations/emotion-backdrop-boy.jpg';
import emotionBackdropGirlImg from '@/assets/illustrations/emotion-backdrop-girl.jpg';
import mazeBackdropBoyImg from '@/assets/illustrations/maze-backdrop-boy.jpg';
import mazeBackdropGirlImg from '@/assets/illustrations/maze-backdrop-girl.jpg';
import memoryBackdropBoyImg from '@/assets/illustrations/memory-backdrop-boy.jpg';
import memoryBackdropGirlImg from '@/assets/illustrations/memory-backdrop-girl.jpg';
import memoryFarmBackdropImg from '@/assets/illustrations/memory-farm-backdrop.jpg';
import shadowBackdropBoyImg from '@/assets/illustrations/shadow-backdrop-boy.jpg';
import shadowBackdropGirlImg from '@/assets/illustrations/shadow-backdrop-girl.jpg';
import sortBackdropBoyImg from '@/assets/illustrations/sort-backdrop-boy.jpg';
import sortBackdropGirlImg from '@/assets/illustrations/sort-backdrop-girl.jpg';
import trainBackdropBoyImg from '@/assets/illustrations/train-backdrop-boy.jpg';
import trainBackdropGirlImg from '@/assets/illustrations/train-backdrop-girl.jpg';
import { ZdogIcon3D, useChildGender, type ZdogIconName } from '@/components/ui';
import type { ChildGender } from '@/types/care';
import type { KidGameKind } from '../types/kidGame.types';

export interface MemoryFlipSceneBackdropProps {
  gender?: ChildGender;
  gameKind?: KidGameKind;
}

interface FloatingBubbleSpec {
  id: string;
  left: string;
  size: number;
  duration: number;
  delay: number;
  driftX: number;
}

interface LivingCritterSpec {
  id: string;
  image: string;
  positionClass: string;
  delay: number;
  rotateRange: [number, number, number];
}

interface WorldThemeConfig {
  worldId: string;
  backdrop: string;
  skyHeroLeft: ZdogIconName;
  skyHeroRight: ZdogIconName;
  critters: readonly LivingCritterSpec[];
}

const FLOATING_BUBBLES: readonly FloatingBubbleSpec[] = [
  { id: 'b-1', left: '8%', size: 32, duration: 11, delay: 0, driftX: 16 },
  { id: 'b-2', left: '19%', size: 22, duration: 9.5, delay: 2.1, driftX: -12 },
  { id: 'b-3', left: '33%', size: 40, duration: 13.5, delay: 4.2, driftX: 18 },
  { id: 'b-4', left: '51%', size: 26, duration: 10.5, delay: 1.3, driftX: -14 },
  { id: 'b-5', left: '68%', size: 36, duration: 12.2, delay: 3.4, driftX: 15 },
  { id: 'b-6', left: '82%', size: 24, duration: 9.8, delay: 0.7, driftX: -16 },
  { id: 'b-7', left: '91%', size: 30, duration: 11.8, delay: 5.1, driftX: -10 },
];

const GAME_WORLD_THEMES: Record<KidGameKind, Record<'boy' | 'girl' | 'farm', WorldThemeConfig>> = {
  'memory-flip': {
    boy: {
      worldId: 'memory-flip-boy',
      backdrop: memoryBackdropBoyImg,
      skyHeroLeft: 'boy-superhero',
      skyHeroRight: 'boy-rocket',
      critters: [
        {
          id: 'boy-dog',
          image: dogImg,
          positionClass: 'memory-critter--left',
          delay: 0,
          rotateRange: [-5, 4, -5],
        },
        {
          id: 'boy-chick',
          image: chickImg,
          positionClass: 'memory-critter--center',
          delay: 0.9,
          rotateRange: [4, -4, 4],
        },
        {
          id: 'boy-pig',
          image: pigImg,
          positionClass: 'memory-critter--right',
          delay: 1.7,
          rotateRange: [-4, 5, -4],
        },
      ],
    },
    girl: {
      worldId: 'memory-flip-girl',
      backdrop: memoryBackdropGirlImg,
      skyHeroLeft: 'girl-elsa',
      skyHeroRight: 'girl-unicorn',
      critters: [
        {
          id: 'girl-rabbit',
          image: rabbitImg,
          positionClass: 'memory-critter--left',
          delay: 0,
          rotateRange: [-4, 5, -4],
        },
        {
          id: 'girl-cat',
          image: catImg,
          positionClass: 'memory-critter--center',
          delay: 0.8,
          rotateRange: [5, -4, 5],
        },
        {
          id: 'girl-sheep',
          image: sheepImg,
          positionClass: 'memory-critter--right',
          delay: 1.5,
          rotateRange: [-5, 4, -5],
        },
      ],
    },
    farm: {
      worldId: 'memory-flip-farm',
      backdrop: memoryFarmBackdropImg,
      skyHeroLeft: 'boy-dino',
      skyHeroRight: 'girl-unicorn',
      critters: [
        {
          id: 'farm-pig',
          image: pigImg,
          positionClass: 'memory-critter--left',
          delay: 0,
          rotateRange: [-4, 4, -4],
        },
        {
          id: 'farm-cow',
          image: cowImg,
          positionClass: 'memory-critter--center',
          delay: 0.9,
          rotateRange: [4, -4, 4],
        },
        {
          id: 'farm-duck',
          image: duckImg,
          positionClass: 'memory-critter--right',
          delay: 1.6,
          rotateRange: [-5, 4, -5],
        },
      ],
    },
  },
  'shadow-match': {
    boy: {
      worldId: 'shadow-match-boy',
      backdrop: shadowBackdropBoyImg,
      skyHeroLeft: 'boy-dino',
      skyHeroRight: 'boy-rocket',
      critters: [
        {
          id: 'shadow-boy-dino',
          image: dinoImg,
          positionClass: 'memory-critter--left',
          delay: 0,
          rotateRange: [-5, 4, -5],
        },
        {
          id: 'shadow-boy-rocket',
          image: rocketImg,
          positionClass: 'memory-critter--center',
          delay: 0.8,
          rotateRange: [4, -4, 4],
        },
        {
          id: 'shadow-boy-whale',
          image: whaleImg,
          positionClass: 'memory-critter--right',
          delay: 1.5,
          rotateRange: [-4, 5, -4],
        },
      ],
    },
    girl: {
      worldId: 'shadow-match-girl',
      backdrop: shadowBackdropGirlImg,
      skyHeroLeft: 'girl-unicorn',
      skyHeroRight: 'girl-elsa',
      critters: [
        {
          id: 'shadow-girl-unicorn',
          image: unicornImg,
          positionClass: 'memory-critter--left',
          delay: 0,
          rotateRange: [-4, 5, -4],
        },
        {
          id: 'shadow-girl-butterfly',
          image: butterflyImg,
          positionClass: 'memory-critter--center',
          delay: 0.85,
          rotateRange: [5, -5, 5],
        },
        {
          id: 'shadow-girl-panda',
          image: pandaImg,
          positionClass: 'memory-critter--right',
          delay: 1.6,
          rotateRange: [-4, 4, -4],
        },
      ],
    },
    farm: {
      worldId: 'shadow-match-farm',
      backdrop: shadowBackdropBoyImg,
      skyHeroLeft: 'boy-dino',
      skyHeroRight: 'girl-unicorn',
      critters: [
        {
          id: 'shadow-farm-elephant',
          image: elephantImg,
          positionClass: 'memory-critter--left',
          delay: 0,
          rotateRange: [-4, 4, -4],
        },
        {
          id: 'shadow-farm-unicorn',
          image: unicornImg,
          positionClass: 'memory-critter--center',
          delay: 0.9,
          rotateRange: [4, -4, 4],
        },
        {
          id: 'shadow-farm-dino',
          image: dinoImg,
          positionClass: 'memory-critter--right',
          delay: 1.5,
          rotateRange: [-5, 4, -5],
        },
      ],
    },
  },
  'pattern-train': {
    boy: {
      worldId: 'pattern-train-boy',
      backdrop: trainBackdropBoyImg,
      skyHeroLeft: 'boy-superhero',
      skyHeroRight: 'boy-dino',
      critters: [
        {
          id: 'train-boy-bear',
          image: bearImg,
          positionClass: 'memory-critter--left',
          delay: 0,
          rotateRange: [-4, 5, -4],
        },
        {
          id: 'train-boy-fox',
          image: foxImg,
          positionClass: 'memory-critter--center',
          delay: 0.85,
          rotateRange: [5, -4, 5],
        },
        {
          id: 'train-boy-penguin',
          image: penguinImg,
          positionClass: 'memory-critter--right',
          delay: 1.6,
          rotateRange: [-4, 4, -4],
        },
      ],
    },
    girl: {
      worldId: 'pattern-train-girl',
      backdrop: trainBackdropGirlImg,
      skyHeroLeft: 'girl-unicorn',
      skyHeroRight: 'girl-elsa',
      critters: [
        {
          id: 'train-girl-koala',
          image: koalaImg,
          positionClass: 'memory-critter--left',
          delay: 0,
          rotateRange: [-4, 5, -4],
        },
        {
          id: 'train-girl-owl',
          image: owlImg,
          positionClass: 'memory-critter--center',
          delay: 0.9,
          rotateRange: [4, -5, 4],
        },
        {
          id: 'train-girl-frog',
          image: frogImg,
          positionClass: 'memory-critter--right',
          delay: 1.5,
          rotateRange: [-5, 4, -5],
        },
      ],
    },
    farm: {
      worldId: 'pattern-train-farm',
      backdrop: trainBackdropBoyImg,
      skyHeroLeft: 'boy-rocket',
      skyHeroRight: 'girl-unicorn',
      critters: [
        {
          id: 'train-farm-bear',
          image: bearImg,
          positionClass: 'memory-critter--left',
          delay: 0,
          rotateRange: [-4, 4, -4],
        },
        {
          id: 'train-farm-fox',
          image: foxImg,
          positionClass: 'memory-critter--center',
          delay: 0.85,
          rotateRange: [4, -4, 4],
        },
        {
          id: 'train-farm-owl',
          image: owlImg,
          positionClass: 'memory-critter--right',
          delay: 1.5,
          rotateRange: [-5, 4, -5],
        },
      ],
    },
  },
  'magic-sort': {
    boy: {
      worldId: 'magic-sort-boy',
      backdrop: sortBackdropBoyImg,
      skyHeroLeft: 'boy-rocket',
      skyHeroRight: 'boy-superhero',
      critters: [
        {
          id: 'sort-boy-car',
          image: carImg,
          positionClass: 'memory-critter--left',
          delay: 0,
          rotateRange: [-4, 5, -4],
        },
        {
          id: 'sort-boy-plane',
          image: planeImg,
          positionClass: 'memory-critter--center',
          delay: 0.85,
          rotateRange: [5, -4, 5],
        },
        {
          id: 'sort-boy-backpack',
          image: backpackImg,
          positionClass: 'memory-critter--right',
          delay: 1.6,
          rotateRange: [-4, 4, -4],
        },
      ],
    },
    girl: {
      worldId: 'magic-sort-girl',
      backdrop: sortBackdropGirlImg,
      skyHeroLeft: 'girl-elsa',
      skyHeroRight: 'girl-unicorn',
      critters: [
        {
          id: 'sort-girl-strawberry',
          image: strawberryImg,
          positionClass: 'memory-critter--left',
          delay: 0,
          rotateRange: [-4, 5, -4],
        },
        {
          id: 'sort-girl-book',
          image: bookImg,
          positionClass: 'memory-critter--center',
          delay: 0.9,
          rotateRange: [4, -5, 4],
        },
        {
          id: 'sort-girl-boat',
          image: boatImg,
          positionClass: 'memory-critter--right',
          delay: 1.5,
          rotateRange: [-5, 4, -5],
        },
      ],
    },
    farm: {
      worldId: 'magic-sort-farm',
      backdrop: sortBackdropBoyImg,
      skyHeroLeft: 'boy-rocket',
      skyHeroRight: 'girl-unicorn',
      critters: [
        {
          id: 'sort-farm-apple',
          image: appleImg,
          positionClass: 'memory-critter--left',
          delay: 0,
          rotateRange: [-4, 4, -4],
        },
        {
          id: 'sort-farm-car',
          image: carImg,
          positionClass: 'memory-critter--center',
          delay: 0.85,
          rotateRange: [4, -4, 4],
        },
        {
          id: 'sort-farm-backpack',
          image: backpackImg,
          positionClass: 'memory-critter--right',
          delay: 1.5,
          rotateRange: [-5, 4, -5],
        },
      ],
    },
  },
  'bubble-count': {
    boy: {
      worldId: 'bubble-count-boy',
      backdrop: bubbleBackdropBoyImg,
      skyHeroLeft: 'boy-superhero',
      skyHeroRight: 'boy-rocket',
      critters: [
        {
          id: 'bubble-boy-hero',
          image: superheroImg,
          positionClass: 'memory-critter--left',
          delay: 0,
          rotateRange: [-4, 5, -4],
        },
        {
          id: 'bubble-boy-carrot',
          image: carrotImg,
          positionClass: 'memory-critter--center',
          delay: 0.85,
          rotateRange: [5, -4, 5],
        },
        {
          id: 'bubble-boy-shield',
          image: shieldImg,
          positionClass: 'memory-critter--right',
          delay: 1.6,
          rotateRange: [-4, 4, -4],
        },
      ],
    },
    girl: {
      worldId: 'bubble-count-girl',
      backdrop: bubbleBackdropGirlImg,
      skyHeroLeft: 'girl-elsa',
      skyHeroRight: 'girl-unicorn',
      critters: [
        {
          id: 'bubble-girl-princess',
          image: princessImg,
          positionClass: 'memory-critter--left',
          delay: 0,
          rotateRange: [-4, 5, -4],
        },
        {
          id: 'bubble-girl-wand',
          image: wandImg,
          positionClass: 'memory-critter--center',
          delay: 0.9,
          rotateRange: [4, -5, 4],
        },
        {
          id: 'bubble-girl-corn',
          image: cornImg,
          positionClass: 'memory-critter--right',
          delay: 1.5,
          rotateRange: [-5, 4, -5],
        },
      ],
    },
    farm: {
      worldId: 'bubble-count-farm',
      backdrop: bubbleBackdropBoyImg,
      skyHeroLeft: 'boy-rocket',
      skyHeroRight: 'girl-unicorn',
      critters: [
        {
          id: 'bubble-farm-carrot',
          image: carrotImg,
          positionClass: 'memory-critter--left',
          delay: 0,
          rotateRange: [-4, 4, -4],
        },
        {
          id: 'bubble-farm-broccoli',
          image: broccoliImg,
          positionClass: 'memory-critter--center',
          delay: 0.85,
          rotateRange: [4, -4, 4],
        },
        {
          id: 'bubble-farm-corn',
          image: cornImg,
          positionClass: 'memory-critter--right',
          delay: 1.5,
          rotateRange: [-5, 4, -5],
        },
      ],
    },
  },
  'rainbow-maze': {
    boy: {
      worldId: 'rainbow-maze-boy',
      backdrop: mazeBackdropBoyImg,
      skyHeroLeft: 'boy-rocket',
      skyHeroRight: 'boy-superhero',
      critters: [
        {
          id: 'maze-boy-bot',
          image: astroBotImg,
          positionClass: 'memory-critter--left',
          delay: 0,
          rotateRange: [-4, 5, -4],
        },
        {
          id: 'maze-boy-key',
          image: goldenKeyImg,
          positionClass: 'memory-critter--center',
          delay: 0.85,
          rotateRange: [5, -4, 5],
        },
        {
          id: 'maze-boy-house',
          image: starCastleImg,
          positionClass: 'memory-critter--right',
          delay: 1.55,
          rotateRange: [-3, 3, -3],
        },
      ],
    },
    girl: {
      worldId: 'rainbow-maze-girl',
      backdrop: mazeBackdropGirlImg,
      skyHeroLeft: 'girl-unicorn',
      skyHeroRight: 'girl-elsa',
      critters: [
        {
          id: 'maze-girl-fairy',
          image: cloudFairyImg,
          positionClass: 'memory-critter--left',
          delay: 0,
          rotateRange: [-4, 5, -4],
        },
        {
          id: 'maze-girl-key',
          image: goldenKeyImg,
          positionClass: 'memory-critter--center',
          delay: 0.9,
          rotateRange: [4, -5, 4],
        },
        {
          id: 'maze-girl-house',
          image: starCastleImg,
          positionClass: 'memory-critter--right',
          delay: 1.5,
          rotateRange: [-3, 3, -3],
        },
      ],
    },
    farm: {
      worldId: 'rainbow-maze-farm',
      backdrop: mazeBackdropBoyImg,
      skyHeroLeft: 'boy-rocket',
      skyHeroRight: 'girl-unicorn',
      critters: [
        {
          id: 'maze-farm-bot',
          image: astroBotImg,
          positionClass: 'memory-critter--left',
          delay: 0,
          rotateRange: [-4, 4, -4],
        },
        {
          id: 'maze-farm-house',
          image: starCastleImg,
          positionClass: 'memory-critter--center',
          delay: 0.85,
          rotateRange: [3, -3, 3],
        },
        {
          id: 'maze-farm-fairy',
          image: cloudFairyImg,
          positionClass: 'memory-critter--right',
          delay: 1.5,
          rotateRange: [-4, 4, -4],
        },
      ],
    },
  },
  'emotion-mirror': {
    boy: {
      worldId: 'emotion-mirror-boy',
      backdrop: emotionBackdropBoyImg,
      skyHeroLeft: 'boy-superhero',
      skyHeroRight: 'boy-dino',
      critters: [
        {
          id: 'emotion-boy-happy',
          image: happyEmotionImg,
          positionClass: 'memory-critter--left',
          delay: 0,
          rotateRange: [-4, 4, -4],
        },
        {
          id: 'emotion-boy-lamp',
          image: giftLampImg,
          positionClass: 'memory-critter--center',
          delay: 0.9,
          rotateRange: [4, -4, 4],
        },
        {
          id: 'emotion-boy-balloon',
          image: giftBalloonImg,
          positionClass: 'memory-critter--right',
          delay: 1.5,
          rotateRange: [-4, 5, -4],
        },
      ],
    },
    girl: {
      worldId: 'emotion-mirror-girl',
      backdrop: emotionBackdropGirlImg,
      skyHeroLeft: 'girl-elsa',
      skyHeroRight: 'girl-unicorn',
      critters: [
        {
          id: 'emotion-girl-happy',
          image: happyEmotionImg,
          positionClass: 'memory-critter--left',
          delay: 0,
          rotateRange: [-4, 5, -4],
        },
        {
          id: 'emotion-girl-hug',
          image: giftHugImg,
          positionClass: 'memory-critter--center',
          delay: 0.85,
          rotateRange: [4, -4, 4],
        },
        {
          id: 'emotion-girl-surprised',
          image: surprisedEmotionImg,
          positionClass: 'memory-critter--right',
          delay: 1.55,
          rotateRange: [-4, 4, -4],
        },
      ],
    },
    farm: {
      worldId: 'emotion-mirror-farm',
      backdrop: emotionBackdropBoyImg,
      skyHeroLeft: 'boy-rocket',
      skyHeroRight: 'girl-unicorn',
      critters: [
        {
          id: 'emotion-farm-happy',
          image: happyEmotionImg,
          positionClass: 'memory-critter--left',
          delay: 0,
          rotateRange: [-4, 4, -4],
        },
        {
          id: 'emotion-farm-hug',
          image: giftHugImg,
          positionClass: 'memory-critter--center',
          delay: 0.85,
          rotateRange: [4, -4, 4],
        },
        {
          id: 'emotion-farm-balloon',
          image: giftBalloonImg,
          positionClass: 'memory-critter--right',
          delay: 1.5,
          rotateRange: [-4, 4, -4],
        },
      ],
    },
  },
};

export function MemoryFlipSceneBackdrop({
  gender,
  gameKind = 'memory-flip',
}: MemoryFlipSceneBackdropProps) {
  const activeGender = useChildGender(gender);
  const prefersReducedMotion = useReducedMotion();
  const themeKey: 'boy' | 'girl' | 'farm' =
    activeGender === 'boy' ? 'boy' : activeGender === 'girl' ? 'girl' : 'farm';
  const theme = GAME_WORLD_THEMES[gameKind][themeKey];

  return (
    <div
      className={`memory-stage-backdrop memory-stage-backdrop--${themeKey}`}
      data-testid="memory-stage-backdrop"
      data-scene-theme={themeKey}
      data-scene-world={theme.worldId}
      aria-hidden="true"
    >
      <img src={theme.backdrop} alt="" className="memory-stage-backdrop__img" draggable={false} />
      <div className="memory-stage-backdrop__glow" />
      <div className="memory-stage-rainbow-aurora" />

      {/* Gently drifting sunlit clouds */}
      <span className="memory-stage-cloud memory-stage-cloud--1" />
      <span className="memory-stage-cloud memory-stage-cloud--2" />

      {/* 3D Floating Hero Companions */}
      <motion.div
        className="memory-sky-companion memory-sky-companion--left"
        animate={
          prefersReducedMotion ? undefined : { y: [0, -12, 0], x: [0, 6, 0], rotate: [-4, 4, -4] }
        }
        transition={{ duration: 5.8, repeat: Infinity, ease: 'easeInOut' }}
      >
        <ZdogIcon3D name={theme.skyHeroLeft} size={58} />
      </motion.div>

      <motion.div
        className="memory-sky-companion memory-sky-companion--right"
        animate={
          prefersReducedMotion ? undefined : { y: [0, -14, 0], x: [0, -8, 0], rotate: [4, -4, 4] }
        }
        transition={{ duration: 6.4, delay: 0.7, repeat: Infinity, ease: 'easeInOut' }}
      >
        <ZdogIcon3D name={theme.skyHeroRight} size={56} />
      </motion.div>

      {/* Iridescent 3D Soap Bubbles floating gently upward */}
      {!prefersReducedMotion ? (
        <div className="memory-bubbles-layer">
          {FLOATING_BUBBLES.map((bubble) => (
            <motion.span
              key={bubble.id}
              className="memory-bubble-3d"
              style={{
                left: bubble.left,
                width: bubble.size,
                height: bubble.size,
              }}
              initial={{ y: '108vh', x: 0, opacity: 0, scale: 0.75 }}
              animate={{
                y: '-12vh',
                x: [0, bubble.driftX, -bubble.driftX * 0.6, bubble.driftX * 0.5, 0],
                opacity: [0, 0.85, 0.85, 0.65, 0],
                scale: [0.75, 1, 1.06, 0.96, 0.85],
              }}
              transition={{
                duration: bubble.duration,
                delay: bubble.delay,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            />
          ))}
        </div>
      ) : null}

      {/* Twinkling pastel stardust sparkles */}
      <span className="memory-stage-float-star memory-stage-float-star--1" />
      <span className="memory-stage-float-star memory-stage-float-star--2" />
      <span className="memory-stage-float-star memory-stage-float-star--3" />
      <span className="memory-stage-float-star memory-stage-float-star--4" />
      <span className="memory-stage-float-star memory-stage-float-star--5" />

      {/* Living 3D Clay Critters bobbing happily along the bottom meadow */}
      <div className="memory-meadow-critters">
        {theme.critters.map((critter) => (
          <motion.div
            key={critter.id}
            className={`memory-critter-orb ${critter.positionClass}`}
            animate={
              prefersReducedMotion
                ? undefined
                : {
                    y: [0, -10, 0],
                    rotate: critter.rotateRange,
                    scale: [1, 1.04, 1],
                  }
            }
            transition={{
              duration: 4.4,
              delay: critter.delay,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          >
            <img src={critter.image} alt="" className="memory-critter-orb__img" draggable={false} />
          </motion.div>
        ))}
      </div>
    </div>
  );
}
