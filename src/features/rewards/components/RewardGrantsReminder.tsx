import { useEffect, useRef, useState } from 'react';
import { Bell, X } from 'lucide-react';
import { playGentleTransitionChime, speakVietnamese } from '@/utils/vietnameseSpeech';
import { getRewardAppById } from '../data/rewards.data';
import { buildPreExpiryMessage, pickUnshownCrossedMilestone } from '../services/rewardRedemption';
import type { ActiveRewardGrant, RewardAppConfig, RewardAppId } from '../types/reward.types';

export interface RewardGrantsReminderProps {
  activeGrants: Partial<Record<RewardAppId, ActiveRewardGrant>>;
  configs: Record<RewardAppId, RewardAppConfig>;
  excludeAppId?: RewardAppId | null;
  muted?: boolean;
  onMarkWarningShown: (appId: RewardAppId, redemptionId: string, milestoneSec: number) => void;
}

interface BackgroundRewardBanner {
  id: string;
  message: string;
  isFinal: boolean;
}

/**
 * Keeps entertainment countdown reminders and voice alerts active even when
 * the child exits an entertainment app back to Child Home or another screen.
 */
export function RewardGrantsReminder({
  activeGrants,
  configs,
  excludeAppId = null,
  muted = false,
  onMarkWarningShown,
}: RewardGrantsReminderProps) {
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [banner, setBanner] = useState<BackgroundRewardBanner | null>(null);
  const announcedExpiredIdsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    const hasPendingGrant = Object.entries(activeGrants).some(
      ([appId, grant]) => appId !== excludeAppId && grant && !grant.finishedEarly
    );
    if (!hasPendingGrant) {
      return;
    }
    const timer = window.setInterval(() => setNowMs(Date.now()), 250);
    return () => window.clearInterval(timer);
  }, [activeGrants, excludeAppId]);

  useEffect(() => {
    for (const [key, grant] of Object.entries(activeGrants)) {
      const appId = key as RewardAppId;
      if (appId === excludeAppId || !grant || grant.finishedEarly) {
        continue;
      }
      const app = getRewardAppById(appId);
      const config = configs[appId];
      if (!config.locked) {
        continue;
      }
      const warningMode = grant.warningMode ?? config.warningMode;
      const remainingMs = grant.expiresAt - nowMs;

      if (remainingMs <= 0) {
        const ageSinceExpiry = nowMs - grant.expiresAt;
        if (ageSinceExpiry <= 8_000 && !announcedExpiredIdsRef.current.has(grant.redemptionId)) {
          announcedExpiredIdsRef.current.add(grant.redemptionId);
          setBanner({
            id: `${grant.redemptionId}-expired`,
            message: app.expiredMessage,
            isFinal: true,
          });
          if (warningMode === 'visual-voice' && !muted) {
            playGentleTransitionChime('expired');
            speakVietnamese(app.expiredMessage, {
              enabled: true,
              rate: 0.9,
              volume: 0.75,
              queue: true,
            });
          }
        }
        continue;
      }

      const crossed = pickUnshownCrossedMilestone(
        grant.warningMilestonesSeconds,
        grant.shownWarningMilestones,
        remainingMs
      );
      if (!crossed) {
        continue;
      }

      onMarkWarningShown(appId, grant.redemptionId, crossed.milestone);
      const liveMessage = buildPreExpiryMessage(
        appId,
        Math.ceil(remainingMs / 1000),
        crossed.isFinal,
        grant.nextActivity
      );
      const spokenMessage = buildPreExpiryMessage(
        appId,
        crossed.milestone,
        crossed.isFinal,
        grant.nextActivity
      );
      const fallbackFinal = buildPreExpiryMessage(
        appId,
        crossed.milestone,
        true,
        grant.nextActivity
      );
      setBanner({
        id: `${grant.redemptionId}-${crossed.milestone}`,
        message: liveMessage,
        isFinal: crossed.isFinal,
      });
      if (warningMode === 'visual-voice' && !muted) {
        playGentleTransitionChime(crossed.isFinal ? 'expired' : 'warning');
        speakVietnamese(spokenMessage, {
          enabled: true,
          rate: 0.9,
          volume: 0.75,
          fallbackAudioTexts: [fallbackFinal],
          queue: true,
        });
      }
    }
  }, [activeGrants, configs, excludeAppId, nowMs, onMarkWarningShown, muted]);

  if (!banner) {
    return null;
  }

  return (
    <div
      role="status"
      aria-label={banner.message}
      className={`pre-expiry-banner no-print ${banner.isFinal ? 'pre-expiry-banner--final' : ''}`}
      style={{ marginTop: '0.75rem' }}
    >
      <Bell size={17} aria-hidden="true" style={{ flexShrink: 0 }} />
      <span style={{ flex: 1, fontWeight: 700 }}>{banner.message}</span>
      <button
        type="button"
        aria-label="Đóng thông báo nhắc giờ giải trí"
        onClick={() => setBanner(null)}
        style={{
          background: 'transparent',
          border: 'none',
          cursor: 'pointer',
          color: 'inherit',
          display: 'inline-flex',
          alignItems: 'center',
          padding: '0.2rem',
        }}
      >
        <X size={15} aria-hidden="true" />
      </button>
    </div>
  );
}
