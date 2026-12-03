import type { CategoryIconName } from '@/components/ui';
import greetingWave from './cards/greeting-wave.svg';
import greetingSay from './cards/greeting-say.svg';
import sortBall from './cards/sort-ball.svg';
import sortCar from './cards/sort-car.svg';
import hideToy from './cards/hide-toy.svg';
import findToy from './cards/find-toy.svg';
import pinchPiece from './cards/pinch-piece.svg';
import dropPiece from './cards/drop-piece.svg';
import throwBall from './cards/throw-ball.svg';
import washWet from './cards/wash-wet.svg';
import washSoap from './cards/wash-soap.svg';
import washDry from './cards/wash-dry.svg';
import washClean from './cards/wash-clean.svg';
import tidyCollect from './cards/tidy-collect.svg';
import tidyShelf from './cards/tidy-shelf.svg';
import peekabooChild from './cards/peekaboo-child.svg';
import towerChild from './cards/tower-child.svg';
import peekabooParent from './cards/peekaboo-parent.svg';
import towerParent from './cards/tower-parent.svg';
import appCartoonImg from './cards/app-cartoon.svg';
import appDrawingImg from './cards/app-drawing.svg';
import appMusicImg from './cards/app-music.svg';
import ballRollEyeLevelImg from './cards/ball-roll-eyelevel.svg';
import mascotWithBallImg from './cards/mascot-with-ball.svg';
import parentChildPlayImg from './cards/parent-child-play.svg';
import shoesDoneNeatImg from './cards/shoes-done-neat.svg';
import shoesRackImg from './cards/shoes-step-3-rack.svg';
import shoesPairImg from './cards/shoes-step-2-pair.svg';
import shoesTakeOffImg from './cards/shoes-step-1-takeoff.svg';
import sockBlueStripeImg from './cards/sock-blue-stripe.svg';
import sockYellowDotImg from './cards/sock-yellow-dot.svg';
import stickerPeelImg from './cards/sticker-peel.svg';
import stickerPlaceImg from './cards/sticker-place.svg';
import toyBallImg from './cards/toy-ball.svg';
import toyCarImg from './cards/toy-car.svg';
import turnChildImg from './cards/turn-child.svg';
import turnParentImg from './cards/turn-parent.svg';
import celebrationRainbowImg from './illustrations/celebration-rainbow.jpg';
import communicationImg from './illustrations/domain-communication.jpg';
import emotionSleepImg from './illustrations/domain-emotion-sleep.jpg';
import feedingGiImg from './illustrations/domain-feeding-gi.jpg';
import loudForceImg from './illustrations/domain-loud-force.jpg';
import repetitiveImg from './illustrations/domain-repetitive.jpg';
import selfInjuryImg from './illustrations/domain-self-injury.jpg';
import sensoryImg from './illustrations/domain-sensory.jpg';
import heroRainbow2dImg from './illustrations/hero-rainbow-2d.jpg';
import journeyObserve2dImg from './illustrations/journey-observe-2d.jpg';
import journeyProgress2dImg from './illustrations/journey-progress-2d.jpg';
import journeySchedule2dImg from './illustrations/journey-schedule-2d.jpg';
import journeyVideo2dImg from './illustrations/journey-video-2d.jpg';
import rainbowMascotImg from './illustrations/rainbow-mascot.jpg';

export const APP_ILLUSTRATIONS = {
  mascot: rainbowMascotImg,
  celebration: celebrationRainbowImg,
};

export const HOME_ILLUSTRATIONS = {
  hero: heroRainbow2dImg,
  observe: journeyObserve2dImg,
  video: journeyVideo2dImg,
  schedule: journeySchedule2dImg,
  progress: journeyProgress2dImg,
};

export const CARD_ILLUSTRATIONS = {
  greetingWave,
  greetingSay,
  sortBall,
  sortCar,
  hideToy,
  findToy,
  pinchPiece,
  dropPiece,
  throwBall,
  washWet,
  washSoap,
  washDry,
  washClean,
  tidyCollect,
  tidyShelf,
  peekabooChild,
  towerChild,
  peekabooParent,
  towerParent,
  ball: toyBallImg,
  car: toyCarImg,
  sockBlueStripe: sockBlueStripeImg,
  sockYellowDot: sockYellowDotImg,
  stickerPeel: stickerPeelImg,
  stickerPlace: stickerPlaceImg,
  ballRollEyeLevel: ballRollEyeLevelImg,
  shoesTakeOff: shoesTakeOffImg,
  shoesPair: shoesPairImg,
  shoesRack: shoesRackImg,
  shoesDoneNeat: shoesDoneNeatImg,
  turnChild: turnChildImg,
  turnParent: turnParentImg,
  mascotWithBall: mascotWithBallImg,
  parentChildPlay: parentChildPlayImg,
  appCartoon: appCartoonImg,
  appMusic: appMusicImg,
  appDrawing: appDrawingImg,
};

export const DOMAIN_ILLUSTRATIONS: Record<CategoryIconName, string> = {
  communication: communicationImg,
  repetitive: repetitiveImg,
  sensory: sensoryImg,
  'feeding-gi': feedingGiImg,
  'emotion-sleep': emotionSleepImg,
  'loud-force': loudForceImg,
  'self-injury': selfInjuryImg,
};
