import { CARD_ILLUSTRATIONS } from '@/assets/illustrations';
import type {
  NextActivityOption,
  RewardAppConfig,
  RewardAppDefinition,
  RewardAppId,
} from '../types/reward.types';

export const REWARD_APPS: RewardAppDefinition[] = [
  {
    id: 'cartoon',
    name: 'Xem hoạt hình',
    verbPhrase: 'xem hoạt hình',
    expiredMessage: 'Đã hết giờ xem hoạt hình rồi',
    image: CARD_ILLUSTRATIONS.appCartoon,
    alt: 'Ứng dụng Xem hoạt hình',
    accentClass: 'domain-emotion-sleep',
  },
  {
    id: 'music',
    name: 'Nghe nhạc',
    verbPhrase: 'nghe nhạc',
    expiredMessage: 'Đã hết giờ nghe nhạc rồi',
    image: CARD_ILLUSTRATIONS.appMusic,
    alt: 'Ứng dụng Nghe nhạc',
    accentClass: 'domain-feeding-gi',
  },
  {
    id: 'drawing',
    name: 'Vẽ tranh',
    verbPhrase: 'vẽ',
    expiredMessage: 'Đã hết giờ vẽ rồi',
    image: CARD_ILLUSTRATIONS.appDrawing,
    alt: 'Ứng dụng Vẽ tranh',
    accentClass: 'domain-sensory',
  },
];

export function getDefaultWarningMilestonesSeconds(durationMinutes: number): number[] {
  if (durationMinutes > 5) {
    return [300, 60];
  }
  if (durationMinutes >= 2) {
    return [60, 15];
  }
  if (durationMinutes === 1) {
    return [30, 10];
  }
  return [];
}

export function sanitizeWarningMilestones(milestones: number[], durationMinutes: number): number[] {
  const maxSeconds = durationMinutes * 60;
  const unique = Array.from(new Set(milestones)).filter(
    (sec) => Number.isInteger(sec) && sec > 0 && sec < maxSeconds
  );
  unique.sort((a, b) => b - a);
  return unique;
}

export const DEFAULT_REWARD_CONFIGS: Record<RewardAppId, RewardAppConfig> = {
  cartoon: {
    appId: 'cartoon',
    locked: true,
    starCost: 5,
    durationMinutes: 10,
    warningMilestonesSeconds: [300, 60],
    warningMode: 'visual-voice',
    nextActivity: 'child-home',
  },
  music: {
    appId: 'music',
    locked: true,
    starCost: 2,
    durationMinutes: 5,
    warningMilestonesSeconds: [60, 15],
    warningMode: 'visual-voice',
    nextActivity: 'child-home',
  },
  drawing: {
    appId: 'drawing',
    locked: true,
    starCost: 3,
    durationMinutes: 5,
    warningMilestonesSeconds: [60, 15],
    warningMode: 'visual-voice',
    nextActivity: 'view-drawing',
  },
};

export function getRewardAppById(appId: RewardAppId): RewardAppDefinition {
  return REWARD_APPS.find((item) => item.id === appId) ?? REWARD_APPS[0]!;
}

export function getNextActivityOptions(appId: RewardAppId): Array<{
  value: NextActivityOption;
  label: string;
  image: string;
}> {
  const options: Array<{ value: NextActivityOption; label: string; image: string }> = [
    { value: 'child-home', label: 'Về Góc của con', image: CARD_ILLUSTRATIONS.mascotWithBall },
    {
      value: 'pick-activity',
      label: 'Chọn hoạt động mới',
      image: CARD_ILLUSTRATIONS.mascotWithBall,
    },
  ];
  if (appId === 'drawing') {
    options.unshift({
      value: 'view-drawing',
      label: 'Xem tranh vừa vẽ',
      image: CARD_ILLUSTRATIONS.appDrawing,
    });
  }
  return options;
}

export function normalizeRewardConfigs(
  saved?: Partial<Record<RewardAppId, Partial<RewardAppConfig>>>
): Record<RewardAppId, RewardAppConfig> {
  const normalizeOne = (appId: RewardAppId): RewardAppConfig => {
    const base = DEFAULT_REWARD_CONFIGS[appId];
    const incoming = saved?.[appId];
    const durationMinutes =
      typeof incoming?.durationMinutes === 'number' && incoming.durationMinutes >= 1
        ? incoming.durationMinutes
        : base.durationMinutes;
    const rawMilestones = Array.isArray(incoming?.warningMilestonesSeconds)
      ? incoming.warningMilestonesSeconds
      : getDefaultWarningMilestonesSeconds(durationMinutes);

    return {
      appId,
      locked: typeof incoming?.locked === 'boolean' ? incoming.locked : base.locked,
      starCost:
        typeof incoming?.starCost === 'number' && incoming.starCost >= 1
          ? incoming.starCost
          : base.starCost,
      durationMinutes,
      warningMilestonesSeconds: sanitizeWarningMilestones(rawMilestones, durationMinutes),
      warningMode:
        incoming?.warningMode === 'visual' || incoming?.warningMode === 'visual-voice'
          ? incoming.warningMode
          : base.warningMode,
      nextActivity:
        incoming?.nextActivity === 'view-drawing' ||
        incoming?.nextActivity === 'child-home' ||
        incoming?.nextActivity === 'pick-activity'
          ? incoming.nextActivity
          : base.nextActivity,
    };
  };

  return {
    cartoon: normalizeOne('cartoon'),
    music: normalizeOne('music'),
    drawing: normalizeOne('drawing'),
  };
}
