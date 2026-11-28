import { CARD_ILLUSTRATIONS, DOMAIN_ILLUSTRATIONS } from '@/assets/illustrations';
import type { NowNextPlan, NowNextPresetItem } from '../types/nowNext.types';

export const NOW_NEXT_PRESETS: NowNextPresetItem[] = [
  { id: 'watch-tv', label: 'Xem tivi', image: CARD_ILLUSTRATIONS.appCartoon },
  { id: 'bath', label: 'Đi tắm', image: CARD_ILLUSTRATIONS.washWet },
  { id: 'eat', label: 'Ăn cơm', image: DOMAIN_ILLUSTRATIONS['feeding-gi'] },
  { id: 'brush-teeth', label: 'Đánh răng', image: CARD_ILLUSTRATIONS.washClean },
  { id: 'tidy-toys', label: 'Cất đồ chơi', image: CARD_ILLUSTRATIONS.tidyShelf },
  { id: 'play-ball', label: 'Chơi bóng', image: CARD_ILLUSTRATIONS.ball },
  { id: 'sleep', label: 'Đi ngủ', image: DOMAIN_ILLUSTRATIONS['emotion-sleep'] },
];

export function resolveNowNextImage(label: string): string {
  const normalized = label.trim().toLowerCase();
  const matched = NOW_NEXT_PRESETS.find((item) => item.label.toLowerCase() === normalized);
  return matched ? matched.image : DOMAIN_ILLUSTRATIONS.repetitive;
}

export function createDefaultNowNextPlan(): NowNextPlan {
  return {
    id: 'now-next-initial',
    nowLabel: '',
    nowImage: '',
    nextLabel: '',
    nextImage: '',
    durationMinutes: 5,
    warningMilestonesSeconds: [60, 15],
    voiceEnabled: false,
    shownMilestones: [],
    status: 'idle',
    lastUpdatedAt: new Date().toISOString(),
  };
}

export function hasScheduledTransition(plan: NowNextPlan): boolean {
  return plan.expiresAt !== undefined && plan.status !== 'idle' && plan.status !== 'transitioned';
}
