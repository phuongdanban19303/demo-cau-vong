import type { CategoryIconName } from '@/components/ui';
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

export const DOMAIN_ILLUSTRATIONS: Record<CategoryIconName, string> = {
  communication: communicationImg,
  repetitive: repetitiveImg,
  sensory: sensoryImg,
  'feeding-gi': feedingGiImg,
  'emotion-sleep': emotionSleepImg,
};
