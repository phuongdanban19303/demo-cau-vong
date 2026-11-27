import {
  getRewardAppById,
  normalizeRewardConfigs,
  sanitizeWarningMilestones,
} from '../data/rewards.data';
import type {
  ActiveRewardGrant,
  NextActivityOption,
  RewardAppConfig,
  RewardAppId,
  RewardRedemptionRecord,
  StarTransaction,
} from '../types/reward.types';

export interface RewardsPersistedShape {
  stars: number;
  rewardConfigs?: Record<RewardAppId, RewardAppConfig>;
  activeRewardGrants?: Partial<Record<RewardAppId, ActiveRewardGrant>>;
  rewardRedemptions?: RewardRedemptionRecord[];
  starTransactions?: StarTransaction[];
}

export interface RedeemResult {
  ok: boolean;
  reason?: 'insufficient-stars';
  neededStars?: number;
  alreadyActive?: boolean;
  starsBefore: number;
  starsAfter: number;
  grant?: ActiveRewardGrant;
  nextState?: RewardsPersistedShape;
}

export function formatCountdownMmSs(remainingMs: number): string {
  if (remainingMs <= 0) {
    return '00:00';
  }
  const totalSeconds = Math.ceil(remainingMs / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export function formatMilestoneLabel(seconds: number): string {
  if (seconds >= 60 && seconds % 60 === 0) {
    return `${seconds / 60} phút`;
  }
  return `${seconds} giây`;
}

export function formatMilestonesList(milestones: number[]): string {
  if (milestones.length === 0) {
    return 'Không có mốc nhắc phù hợp';
  }
  return milestones.map(formatMilestoneLabel).join(', ');
}

export function buildPreExpiryMessage(
  appId: RewardAppId,
  milestoneSec: number,
  isFinal: boolean,
  nextActivity: NextActivityOption
): string {
  if (!isFinal) {
    const timeText = formatMilestoneLabel(milestoneSec);
    if (appId === 'drawing') {
      return `Còn ${timeText} để vẽ nhé`;
    }
    if (appId === 'music') {
      return `Còn ${timeText} để nghe nhạc nhé`;
    }
    return `Còn ${timeText} để xem hoạt hình nhé`;
  }

  if (appId === 'drawing') {
    if (nextActivity === 'view-drawing') {
      return 'Con vẽ nốt nhé. Tranh của con sẽ được giữ lại';
    }
    if (nextActivity === 'pick-activity') {
      return 'Con vẽ nốt nhé. Sau đó mình chọn hoạt động mới';
    }
    return 'Con vẽ nốt nhé. Sau đó mình về Góc của con';
  }

  if (appId === 'music') {
    if (nextActivity === 'pick-activity') {
      return 'Sắp hết giờ nghe nhạc. Sau đó mình chọn hoạt động mới';
    }
    return 'Sắp hết giờ nghe nhạc. Sau đó mình về Góc của con';
  }

  if (nextActivity === 'pick-activity') {
    return 'Sắp hết giờ xem hoạt hình. Sau đó mình chọn hoạt động mới';
  }
  return 'Sắp hết giờ xem hoạt hình. Sau đó mình về Góc của con';
}

export interface CrossedMilestoneCheck {
  milestone: number;
  isFinal: boolean;
  newlyConsumed: number[];
}

export function pickUnshownCrossedMilestone(
  milestonesDesc: number[],
  shownMilestones: number[],
  remainingMs: number
): CrossedMilestoneCheck | null {
  if (remainingMs <= 0 || milestonesDesc.length === 0) {
    return null;
  }
  const remainingSeconds = Math.ceil(remainingMs / 1000);
  const crossed = milestonesDesc.filter((sec) => remainingSeconds <= sec);
  if (crossed.length === 0) {
    return null;
  }

  // Pick the most urgent (lowest seconds) crossed milestone.
  const lowestCrossed = crossed[crossed.length - 1]!;
  if (shownMilestones.includes(lowestCrossed)) {
    return null;
  }

  const finalMilestone = milestonesDesc[milestonesDesc.length - 1]!;
  return {
    milestone: lowestCrossed,
    isFinal: lowestCrossed === finalMilestone,
    newlyConsumed: crossed.filter((sec) => !shownMilestones.includes(sec)),
  };
}

export function isPositiveInteger(value: number): boolean {
  return Number.isInteger(value) && value >= 1;
}

export function summarizeRewardConfig(appName: string, config: RewardAppConfig): string {
  if (!config.locked) {
    return `${appName} đang mở tự do, con không cần dùng sao`;
  }
  return `Mỗi lần mở ${appName}, con dùng ${config.starCost} sao và được chơi ${config.durationMinutes} phút`;
}

export function applyRewardRedemptionToState<T extends RewardsPersistedShape>(
  currentState: T,
  appId: RewardAppId,
  nowMs: number = Date.now()
): RedeemResult & { state: T } {
  const configs = normalizeRewardConfigs(currentState.rewardConfigs);
  const config = configs[appId];
  const app = getRewardAppById(appId);
  const grants = { ...(currentState.activeRewardGrants ?? {}) };
  const existingGrant = grants[appId];
  const currentStars = typeof currentState.stars === 'number' ? currentState.stars : 0;

  if (existingGrant && !existingGrant.finishedEarly && existingGrant.expiresAt > nowMs) {
    return {
      ok: true,
      alreadyActive: true,
      starsBefore: currentStars,
      starsAfter: currentStars,
      grant: existingGrant,
      state: currentState,
    };
  }

  if (!config.locked) {
    return {
      ok: true,
      alreadyActive: true,
      starsBefore: currentStars,
      starsAfter: currentStars,
      state: currentState,
    };
  }

  if (currentStars < config.starCost) {
    return {
      ok: false,
      reason: 'insufficient-stars',
      neededStars: config.starCost - currentStars,
      starsBefore: currentStars,
      starsAfter: currentStars,
      state: currentState,
    };
  }

  const redemptionId = `red-${nowMs}-${Math.random().toString(36).slice(2, 7)}`;
  const expiresAt = nowMs + config.durationMinutes * 60_000;
  const grant: ActiveRewardGrant = {
    appId,
    redemptionId,
    grantedAt: nowMs,
    expiresAt,
    starCost: config.starCost,
    durationMinutes: config.durationMinutes,
    warningMilestonesSeconds: sanitizeWarningMilestones(
      config.warningMilestonesSeconds,
      config.durationMinutes
    ),
    warningMode: config.warningMode,
    nextActivity: config.nextActivity,
    shownWarningMilestones: [],
  };

  const redemptionRecord: RewardRedemptionRecord = {
    id: redemptionId,
    appId,
    appName: app.name,
    starCost: config.starCost,
    durationMinutes: config.durationMinutes,
    grantedAt: nowMs,
    expiresAt,
  };

  const tx: StarTransaction = {
    id: `tx-${redemptionId}`,
    kind: 'reward',
    delta: -config.starCost,
    label: `Đổi ${app.name} (${config.durationMinutes} phút)`,
    createdAt: new Date(nowMs).toISOString(),
  };

  const nextStars = currentStars - config.starCost;
  const nextState: T = {
    ...currentState,
    stars: nextStars,
    rewardConfigs: configs,
    activeRewardGrants: {
      ...grants,
      [appId]: grant,
    },
    rewardRedemptions: [redemptionRecord, ...(currentState.rewardRedemptions ?? [])],
    starTransactions: [tx, ...(currentState.starTransactions ?? [])],
  };

  return {
    ok: true,
    alreadyActive: false,
    starsBefore: currentStars,
    starsAfter: nextStars,
    grant,
    nextState,
    state: nextState,
  };
}

export function redeemRewardAtomically(
  storageKey: string,
  appId: RewardAppId,
  nowMs: number = Date.now(),
  fallbackState?: RewardsPersistedShape
): RedeemResult {
  let latest: RewardsPersistedShape = fallbackState ?? { stars: 0 };
  try {
    const raw = localStorage.getItem(storageKey);
    if (raw) {
      latest = JSON.parse(raw) as RewardsPersistedShape;
    }
  } catch {
    // Use fallback if storage read fails.
  }

  const outcome = applyRewardRedemptionToState(latest, appId, nowMs);
  if (outcome.ok && !outcome.alreadyActive) {
    try {
      localStorage.setItem(storageKey, JSON.stringify(outcome.state));
    } catch {
      // Ignore quota errors in restricted environments.
    }
  }

  return {
    ok: outcome.ok,
    reason: outcome.reason,
    neededStars: outcome.neededStars,
    alreadyActive: outcome.alreadyActive,
    starsBefore: outcome.starsBefore,
    starsAfter: outcome.starsAfter,
    grant: outcome.grant,
    nextState: outcome.state,
  };
}
