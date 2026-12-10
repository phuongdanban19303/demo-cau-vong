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
import topicExpressiveSpeechImg from './cards/topic-expressive-speech.svg';
import topicReceptiveLanguageImg from './cards/topic-receptive-language.svg';
import topicVisualCognitionImg from './cards/topic-visual-cognition.svg';
import celebrationRainbowImg from './illustrations/celebration-rainbow.jpg';
import communicationImg from './illustrations/domain-communication.jpg';
import emotionSleepImg from './illustrations/domain-emotion-sleep.jpg';
import feedingGiImg from './illustrations/domain-feeding-gi.jpg';
import loudForceImg from './illustrations/domain-loud-force.jpg';
import repetitiveImg from './illustrations/domain-repetitive.jpg';
import selfInjuryImg from './illustrations/domain-self-injury.jpg';
import sensoryImg from './illustrations/domain-sensory.jpg';
import heroRainbow2dImg from './illustrations/hero-rainbow-2d.jpg';
import autismVideoCoverImg from './illustrations/hieu-dung-ve-pho-tu-ky-video-cover.png';
import checkIn3dCommunicationImg from './illustrations/checkin-3d/communication.webp';
import checkIn3dFoodImg from './illustrations/checkin-3d/food.webp';
import checkIn3dMoodImg from './illustrations/checkin-3d/mood.webp';
import checkIn3dSleepImg from './illustrations/checkin-3d/sleep.webp';
import checkIn3dToiletingImg from './illustrations/checkin-3d/toileting.webp';
import journeyObserve2dImg from './illustrations/journey-observe-2d.jpg';
import journeyProgress2dImg from './illustrations/journey-progress-2d.jpg';
import journeySchedule2dImg from './illustrations/journey-schedule-2d.jpg';
import journeyVideo2dImg from './illustrations/journey-video-2d.jpg';
import onboardingSlide01Img from './illustrations/onboarding-cau-vong-v1/01-hieu-pho-tu-ky.png';
import onboardingSlide02Img from '@/assets/illustrations/onboarding-cau-vong-v2/02-chuyen-gia-y-te.png';
import onboardingSlide03Img from './illustrations/onboarding-cau-vong-v1/03-tien-bo-cua-con.png';
import onboardingSlide04Img from './illustrations/onboarding-cau-vong-v1/04-lich-tap-va-hoc-lieu.png';
import rainbowMascotImg from './illustrations/rainbow-mascot.jpg';

export interface OnboardingSlideAsset {
  id: string;
  src: string;
  title: string;
  alt: string;
}

export const ONBOARDING_SLIDES: readonly OnboardingSlideAsset[] = [
  {
    id: 'slide-1',
    src: onboardingSlide01Img,
    title: 'Hiểu con từ hôm nay',
    alt: 'Hiểu con từ hôm nay. Khám phá phổ tự kỷ, tôn trọng nét riêng. Mẹ và các bé giao tiếp, vẽ và chơi theo những cách khác nhau.',
  },
  {
    id: 'slide-2',
    src: onboardingSlide02Img,
    title: 'Chuyên gia y tế đồng hành',
    alt: 'Chuyên gia y tế đồng hành. Lắng nghe, thấu hiểu và đồng hành cùng con. Ba chuyên gia y tế minh họa trò chuyện cùng mẹ và bé.',
  },
  {
    id: 'slide-3',
    src: onboardingSlide03Img,
    title: 'Mỗi bước nhỏ đều quý',
    alt: 'Mỗi bước nhỏ đều quý. Ghi lại kỹ năng mới, trân trọng nỗ lực. Mẹ cùng bé ghi nhận các hoạt động vào sổ tiến bộ.',
  },
  {
    id: 'slide-4',
    src: onboardingSlide04Img,
    title: 'Lịch rõ ràng, học dễ dàng',
    alt: 'Lịch rõ ràng, học dễ dàng. Lịch tập và học liệu trong một nơi. Lịch bằng hình ảnh, video, sách tranh và thẻ học bên cạnh mẹ và bé.',
  },
];

export const APP_ILLUSTRATIONS = {
  mascot: rainbowMascotImg,
  celebration: celebrationRainbowImg,
};

export const HOME_ILLUSTRATIONS = {
  hero: heroRainbow2dImg,
  autismVideoCover: autismVideoCoverImg,
  observe: journeyObserve2dImg,
  video: journeyVideo2dImg,
  schedule: journeySchedule2dImg,
  progress: journeyProgress2dImg,
};

export const CHECKIN_3D_ILLUSTRATIONS = {
  food: checkIn3dFoodImg,
  sleep: checkIn3dSleepImg,
  toileting: checkIn3dToiletingImg,
  mood: checkIn3dMoodImg,
  communication: checkIn3dCommunicationImg,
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
  topicVisualCognition: topicVisualCognitionImg,
  topicReceptiveLanguage: topicReceptiveLanguageImg,
  topicExpressiveSpeech: topicExpressiveSpeechImg,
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
