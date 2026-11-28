import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Bell, Clock, HandHelping } from 'lucide-react';
import { formatCountdownMmSs, pickUnshownCrossedMilestone } from '@/features/rewards';
import { Badge, Button, Card } from '@/components/ui';
import { speakVietnamese, stopVietnameseSpeech } from '@/utils/vietnameseSpeech';
import { useTransitionCountdown } from '../hooks/useTransitionCountdown';
import type { NowNextPlan } from '../types/nowNext.types';

export interface NowNextChildCardProps {
  plan: NowNextPlan;
  onUpdatePlan: (next: NowNextPlan) => void;
}

export function NowNextChildCard({ plan, onUpdatePlan }: NowNextChildCardProps) {
  const remainingMs = useTransitionCountdown(plan);
  const [activeWarningSec, setActiveWarningSec] = useState<number | null>(null);
  const shownRef = useRef<number[]>(plan.shownMilestones);

  useEffect(() => {
    shownRef.current = plan.shownMilestones;
    if (plan.shownMilestones.length === 0) {
      setActiveWarningSec(null);
    }
  }, [plan.id, plan.expiresAt, plan.shownMilestones]);

  const totalMs =
    plan.startedAt && plan.expiresAt
      ? Math.max(1, plan.expiresAt - plan.startedAt)
      : Math.max(60_000, plan.durationMinutes * 60_000);
  const isExpired = remainingMs !== null && remainingMs <= 0;

  useEffect(() => {
    if (plan.status !== 'active' || remainingMs === null || isExpired) {
      return;
    }
    const crossed = pickUnshownCrossedMilestone(
      plan.warningMilestonesSeconds,
      shownRef.current,
      remainingMs
    );
    if (!crossed) {
      return;
    }
    const nextShown = Array.from(new Set([...shownRef.current, ...crossed.newlyConsumed]));
    shownRef.current = nextShown;
    setActiveWarningSec(crossed.milestone);
    if (plan.voiceEnabled) {
      const secs = Math.max(1, Math.ceil(remainingMs / 1000));
      speakVietnamese(`Còn ${secs} giây nữa mình chuyển sang ${plan.nextLabel} nhé.`, {
        enabled: true,
        rate: 0.9,
        volume: 0.7,
      });
    }
    onUpdatePlan({
      ...plan,
      shownMilestones: nextShown,
    });
  }, [isExpired, onUpdatePlan, plan, remainingMs]);

  useEffect(() => () => stopVietnameseSpeech(), []);

  if (plan.status === 'transitioned') {
    return (
      <section aria-label="Bây giờ và Tiếp theo" className="now-next-child-section">
        <Card>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 800 }}>Con đã chuyển sang</h3>
          <div
            style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginTop: '0.5rem' }}
          >
            <img src={plan.nowImage} alt="" className="now-next-tile__img" />
            <strong>{plan.nowLabel}</strong>
          </div>
        </Card>
      </section>
    );
  }
  if (remainingMs === null) return null;

  const liveSeconds = Math.max(0, Math.ceil(remainingMs / 1000));

  return (
    <section aria-label="Bây giờ và Tiếp theo" className="now-next-child-section">
      <Card>
        <div className="kid-games-header">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '0.5rem',
            }}
          >
            <h3 style={{ fontSize: '1.1rem', fontWeight: 800 }}>Lịch chuyển việc của con</h3>
            <Badge tone={isExpired ? 'warning' : 'info'}>
              <Clock size={14} aria-hidden="true" />
              {isExpired ? 'Đến giờ chuyển việc rồi' : `Còn ${formatCountdownMmSs(remainingMs)}`}
            </Badge>
          </div>
        </div>

        <div
          className="reward-timer-track"
          role="progressbar"
          aria-label="Thời gian chuyển hoạt động"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round((remainingMs / totalMs) * 100)}
        >
          <div
            className="reward-timer-fill"
            style={{ width: `${Math.min(100, (remainingMs / totalMs) * 100)}%` }}
          />
        </div>

        {plan.status === 'active' && activeWarningSec !== null && !isExpired ? (
          <div role="status" className="pre-expiry-banner">
            <Bell size={17} aria-hidden="true" />
            <span>
              Còn {liveSeconds} giây nữa mình chuyển sang {plan.nextLabel} nhé.
            </span>
          </div>
        ) : null}

        <div className="now-next-cards-pair">
          <div className="now-next-tile now-next-tile--now">
            <span className="now-next-tile__tag">Bây giờ</span>
            <img src={plan.nowImage} alt={plan.nowLabel} className="now-next-tile__img" />
            <strong className="now-next-tile__title">{plan.nowLabel}</strong>
          </div>

          <div className="now-next-tile__arrow" aria-hidden="true">
            <ArrowRight size={24} color="#0284c7" />
          </div>

          <div className="now-next-tile now-next-tile--next">
            <span className="now-next-tile__tag">Tiếp theo</span>
            <img src={plan.nextImage} alt={plan.nextLabel} className="now-next-tile__img" />
            <strong className="now-next-tile__title">{plan.nextLabel}</strong>
          </div>
        </div>

        <div className="now-next-child-actions">
          <Button
            variant="secondary"
            onClick={() =>
              onUpdatePlan({
                ...plan,
                status: 'child-requested-more',
                lastUpdatedAt: new Date().toISOString(),
              })
            }
          >
            <Clock size={15} aria-hidden="true" />
            Thêm một chút
          </Button>
          <Button
            variant="secondary"
            onClick={() =>
              onUpdatePlan({
                ...plan,
                status: 'child-needs-help',
                lastUpdatedAt: new Date().toISOString(),
              })
            }
          >
            <HandHelping size={15} aria-hidden="true" />
            Cần giúp
          </Button>
        </div>

        {plan.status === 'child-requested-more' ? (
          <p className="now-next-child-feedback">
            Con vừa xin thêm một chút thời gian. Bố mẹ xem đồng hồ và thống nhất cùng con nhé.
          </p>
        ) : plan.status === 'child-needs-help' ? (
          <p className="now-next-child-feedback">
            Con cần người lớn hỗ trợ chuyển sang {plan.nextLabel}.
          </p>
        ) : null}
      </Card>
    </section>
  );
}
