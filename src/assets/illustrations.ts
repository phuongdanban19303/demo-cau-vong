import type { CategoryIconName } from '@/components/ui';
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
import repetitiveImg from './illustrations/domain-repetitive.jpg';
import sensoryImg from './illustrations/domain-sensory.jpg';
import rainbowMascotImg from './illustrations/rainbow-mascot.jpg';

export const APP_ILLUSTRATIONS = {
  mascot: rainbowMascotImg,
  celebration: celebrationRainbowImg,
};

export const CARD_ILLUSTRATIONS = {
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
};
