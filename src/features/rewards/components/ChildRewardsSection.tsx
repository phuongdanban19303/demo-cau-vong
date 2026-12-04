import { useEffect, useRef, useState } from 'react';
import { Lock, Play, Sparkles, Unlock } from 'lucide-react';
import { Badge, Button, Modal, PlayfulSticker, ZdogIcon3D, useChildGender } from '@/components/ui';
import { REWARD_APPS, getRewardAppById } from '../data/rewards.data';
import { formatCountdownMmSs } from '../services/rewardRedemption';
import type { ActiveRewardGrant, RewardAppConfig, RewardAppId } from '../types/reward.types';

export interface ChildRewardsSectionProps {
  stars: number;
  configs: Record<RewardAppId, RewardAppConfig>;
  activeGrants: Partial<Record<RewardAppId, ActiveRewardGrant>>;
  onOpenApp: (appId: RewardAppId) => void;
  onRedeemApp: (
    appId: RewardAppId,
    complete: (result: { ok: boolean; neededStars?: number }) => void
  ) => void;
  onReturnToActivities?: () => void;
  onOpenQuickNeed?: () => void;
}

export function ChildRewardsSection({
  stars,
  configs,
  activeGrants,
  onOpenApp,
  onRedeemApp,
  onReturnToActivities,
  onOpenQuickNeed,
}: ChildRewardsSectionProps) {
  const activeGender = useChildGender();
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [pendingAppId, setPendingAppId] = useState<RewardAppId | null>(null);
  const [neededStarsError, setNeededStarsError] = useState<number | null>(null);
  const redeemingRef = useRef(false);

  useEffect(() => {
    const timer = window.setInterval(() => setNowMs(Date.now()), 250);
    const handleResume = () => setNowMs(Date.now());
    document.addEventListener('visibilitychange', handleResume);
    window.addEventListener('focus', handleResume);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', handleResume);
      window.removeEventListener('focus', handleResume);
    };
  }, []);

  const handleCardClick = (appId: RewardAppId) => {
    const now = Date.now();
    setNowMs(now);
    const config = configs[appId];
    const grant = activeGrants[appId];

    if (!config.locked || (grant && !grant.finishedEarly && grant.expiresAt > now)) {
      onOpenApp(appId);
      return;
    }

    setNeededStarsError(stars < config.starCost ? config.starCost - stars : null);
    setPendingAppId(appId);
  };

  const handleConfirmRedeem = () => {
    if (!pendingAppId || redeemingRef.current) {
      return;
    }
    redeemingRef.current = true;
    onRedeemApp(pendingAppId, (result) => {
      redeemingRef.current = false;
      if (!result.ok) {
        setNeededStarsError(result.neededStars ?? 1);
        return;
      }
      setPendingAppId(null);
      setNeededStarsError(null);
      onOpenApp(pendingAppId);
    });
  };

  const pendingApp = pendingAppId ? getRewardAppById(pendingAppId) : null;
  const pendingConfig = pendingAppId ? configs[pendingAppId] : null;
  const insufficientStars =
    neededStarsError !== null
      ? neededStarsError
      : pendingConfig && stars < pendingConfig.starCost
        ? pendingConfig.starCost - stars
        : null;

  return (
    <section aria-label="Giờ giải trí" className="child-rewards-section">
      <div className="child-rewards-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
          {activeGender ? (
            <ZdogIcon3D
              name={activeGender === 'boy' ? 'boy-superhero' : 'girl-princess'}
              size={30}
            />
          ) : (
            <Sparkles size={20} color="#d97706" aria-hidden="true" />
          )}
          <h3 style={{ fontSize: '1.15rem', fontWeight: 800 }}>Giờ giải trí</h3>
        </div>
        <Badge tone="warning">
          <PlayfulSticker name="star" size={16} />
          {stars} sao
        </Badge>
      </div>

      <div className="child-cards-grid">
        {REWARD_APPS.map((app) => {
          const config = configs[app.id];
          const grant = activeGrants[app.id];
          const isOpen = Boolean(grant && !grant.finishedEarly && grant.expiresAt > nowMs);
          const remainingText = grant ? formatCountdownMmSs(grant.expiresAt - nowMs) : '00:00';

          let statusLabel = `Đang khóa · ${config.starCost} sao · ${config.durationMinutes} phút`;
          if (!config.locked) {
            statusLabel = 'Mở tự do';
          } else if (isOpen) {
            statusLabel = `Chơi tiếp · Còn ${remainingText}`;
          }

          return (
            <button
              key={app.id}
              type="button"
              aria-label={app.name}
              className={`child-activity-card child-reward-card ${app.accentClass}`}
              onClick={() => handleCardClick(app.id)}
            >
              <img src={app.image} alt={app.alt} className="child-activity-card__img" />
              <span className="child-activity-card__title">{app.name}</span>
              <span
                className={`child-reward-status ${isOpen || !config.locked ? 'child-reward-status--open' : ''}`}
              >
                {!config.locked ? (
                  <Unlock size={13} aria-hidden="true" />
                ) : isOpen ? (
                  <Play size={13} aria-hidden="true" />
                ) : (
                  <Lock size={13} aria-hidden="true" />
                )}
                {statusLabel}
              </span>
              {config.locked && !isOpen ? (
                <span className="child-reward-subcue">Dùng sao để mở</span>
              ) : null}
            </button>
          );
        })}
      </div>

      <Modal
        isOpen={Boolean(pendingApp && pendingConfig)}
        title={pendingApp?.name ?? ''}
        onClose={() => {
          setPendingAppId(null);
          setNeededStarsError(null);
        }}
      >
        {pendingApp && pendingConfig ? (
          insufficientStars !== null && insufficientStars > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              <p style={{ fontSize: '1.05rem', fontWeight: 800, color: '#b45309' }}>
                Con cần thêm {insufficientStars} sao
              </p>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                Con hiện có {stars} sao. Hãy hoàn thành thêm hoạt động để tích đủ{' '}
                {pendingConfig.starCost} sao nhé!
              </p>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'flex-end',
                  gap: '0.6rem',
                  flexWrap: 'wrap',
                }}
              >
                {onOpenQuickNeed ? (
                  <Button
                    variant="secondary"
                    onClick={() => {
                      setPendingAppId(null);
                      setNeededStarsError(null);
                      onOpenQuickNeed();
                    }}
                  >
                    Con cần…
                  </Button>
                ) : null}
                <Button
                  onClick={() => {
                    setPendingAppId(null);
                    setNeededStarsError(null);
                    onReturnToActivities?.();
                  }}
                >
                  Về hoạt động
                </Button>
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
              <p style={{ fontSize: '1.08rem', fontWeight: 800 }}>
                Con dùng {pendingConfig.starCost} sao để {pendingApp.verbPhrase} trong{' '}
                {pendingConfig.durationMinutes} phút nhé?
              </p>
              <div className="reward-balance-preview">
                Con có {stars} sao → còn {stars - pendingConfig.starCost} sao
              </div>
              <div
                style={{
                  display: 'flex',
                  gap: '0.65rem',
                  justifyContent: 'flex-end',
                  flexWrap: 'wrap',
                }}
              >
                {onOpenQuickNeed ? (
                  <Button
                    variant="secondary"
                    onClick={() => {
                      setPendingAppId(null);
                      setNeededStarsError(null);
                      onOpenQuickNeed();
                    }}
                  >
                    Con cần…
                  </Button>
                ) : null}
                <Button
                  variant="secondary"
                  onClick={() => {
                    setPendingAppId(null);
                    setNeededStarsError(null);
                  }}
                >
                  Để sau
                </Button>
                <Button onClick={handleConfirmRedeem}>Đổi và mở</Button>
              </div>
            </div>
          )
        ) : null}
      </Modal>
    </section>
  );
}
