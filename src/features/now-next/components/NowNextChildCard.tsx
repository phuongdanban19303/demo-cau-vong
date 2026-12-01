import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Bell, CheckCircle2, Clock, HandHelping, Volume2 } from 'lucide-react';
import {
  formatCountdownMmSs,
  formatMilestoneLabel,
  pickUnshownCrossedMilestone,
} from '@/features/rewards';
import { Badge, Button, Card } from '@/components/ui';
import {
  playGentleTransitionChime,
  speakVietnamese,
  stopVietnameseSpeech,
  unlockSpeechAudio,
} from '@/utils/vietnameseSpeech';
import { resolveNowNextImage } from '../data/nowNext.data';
import { useTransitionCountdown } from '../hooks/useTransitionCountdown';
import type { NowNextPlan } from '../types/nowNext.types';

export interface NowNextChildCardProps {
  plan: NowNextPlan;
  onUpdatePlan: (next: NowNextPlan) => void;
  muted?: boolean;
}

export function NowNextChildCard({ plan, onUpdatePlan, muted = false }: NowNextChildCardProps) {
  const remainingMs = useTransitionCountdown(plan);
  const [activeWarningSec, setActiveWarningSec] = useState<number | null>(null);
  const shownRef = useRef<number[]>(plan.shownMilestones);
  const expiredAnnouncedIdRef = useRef<string | null>(null);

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
    if (remainingMs === null || isExpired) {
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
    if (plan.voiceEnabled && !muted) {
      playGentleTransitionChime('warning');
      const milestoneLabel = formatMilestoneLabel(crossed.milestone);
      speakVietnamese(`Còn ${milestoneLabel} nữa mình chuyển sang ${plan.nextLabel} nhé.`, {
        enabled: true,
        rate: 0.9,
        volume: 0.75,
        fallbackAudioTexts: [
          `Sắp đến giờ chuyển sang ${plan.nextLabel} rồi nhé.`,
          `Còn ${milestoneLabel} nữa mình chuyển sang việc tiếp theo nhé.`,
          'Sắp đến giờ chuyển sang việc tiếp theo rồi nhé.',
        ],
        queue: true,
      });
    }
    onUpdatePlan({
      ...plan,
      shownMilestones: nextShown,
    });
  }, [isExpired, onUpdatePlan, plan, remainingMs, muted]);

  useEffect(() => {
    if (!isExpired || !plan.nextLabel.trim()) {
      return;
    }
    if (expiredAnnouncedIdRef.current === plan.id) {
      return;
    }
    expiredAnnouncedIdRef.current = plan.id;
    if (plan.voiceEnabled && !muted) {
      playGentleTransitionChime('expired');
      speakVietnamese(`Đến giờ chuyển sang ${plan.nextLabel} rồi nhé.`, {
        enabled: true,
        rate: 0.9,
        volume: 0.75,
        fallbackAudioTexts: ['Đến giờ chuyển sang việc tiếp theo rồi nhé.'],
        queue: true,
      });
    }
  }, [isExpired, plan.id, plan.nextLabel, plan.voiceEnabled, muted]);

  useEffect(() => () => stopVietnameseSpeech(), []);

  if (plan.status === 'transitioned') {
    const cleanNowLabel = plan.nowLabel.trim();
    if (!cleanNowLabel) {
      return null;
    }
    const resolvedImage = plan.nowImage || resolveNowNextImage(cleanNowLabel);
    return (
      <section aria-label="Bây giờ và Tiếp theo" className="now-next-child-section">
        <Card>
          <div className="now-next-transitioned-card">
            <div className="now-next-transitioned-head">
              <h3 style={{ fontSize: '1.1rem', fontWeight: 800 }}>Con đã chuyển sang</h3>
              <Badge tone="success">
                <CheckCircle2 size={14} aria-hidden="true" />
                Đã chuyển việc
              </Badge>
            </div>
            <div className="now-next-transitioned-body">
              <img src={resolvedImage} alt={cleanNowLabel} className="now-next-tile__img" />
              <div>
                <strong className="now-next-transitioned-title">{cleanNowLabel}</strong>
                <p
                  style={{
                    fontSize: '0.84rem',
                    color: 'var(--text-secondary)',
                    marginTop: '0.2rem',
                  }}
                >
                  Hoan hô con đã chuyển sang hoạt động mới rất êm ái!
                </p>
              </div>
            </div>
          </div>
        </Card>
      </section>
    );
  }
  if (remainingMs === null) return null;

  const liveSeconds = Math.max(0, Math.ceil(remainingMs / 1000));
  const reminderSpeechText = isExpired
    ? `Đến giờ chuyển sang ${plan.nextLabel} rồi nhé.`
    : `Còn ${formatMilestoneLabel(liveSeconds)} nữa mình chuyển sang ${plan.nextLabel} nhé.`;

  const handlePlayReminderCue = () => {
    if (muted) return;
    unlockSpeechAudio();
    playGentleTransitionChime(isExpired ? 'expired' : 'warning');
    const fallbackAudioTexts = isExpired
      ? ['Đến giờ chuyển sang việc tiếp theo rồi nhé.']
      : [
          `Sắp đến giờ chuyển sang ${plan.nextLabel} rồi nhé.`,
          'Sắp đến giờ chuyển sang việc tiếp theo rồi nhé.',
        ];
    speakVietnamese(reminderSpeechText, {
      enabled: true,
      rate: 0.9,
      volume: 0.8,
      fallbackAudioTexts,
    });
  };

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

        {isExpired ? (
          <div role="status" className="pre-expiry-banner pre-expiry-banner--ready">
            <div className="now-next-banner-content">
              <Bell size={17} aria-hidden="true" />
              <span>Đến giờ chuyển sang {plan.nextLabel} rồi nhé.</span>
            </div>
            <Button variant="secondary" onClick={handlePlayReminderCue} disabled={muted}>
              <Volume2 size={14} aria-hidden="true" />
              Nghe nhắc nhở
            </Button>
          </div>
        ) : activeWarningSec !== null ? (
          <div role="status" className="pre-expiry-banner">
            <div className="now-next-banner-content">
              <Bell size={17} aria-hidden="true" />
              <span>
                Còn {formatMilestoneLabel(liveSeconds)} nữa mình chuyển sang {plan.nextLabel} nhé.
              </span>
            </div>
            <Button variant="secondary" onClick={handlePlayReminderCue} disabled={muted}>
              <Volume2 size={14} aria-hidden="true" />
              Nghe nhắc nhở
            </Button>
          </div>
        ) : null}

        <div className="now-next-cards-pair">
          <div className="now-next-tile now-next-tile--now">
            <span className="now-next-tile__tag">Bây giờ</span>
            <img
              src={plan.nowImage || resolveNowNextImage(plan.nowLabel)}
              alt={plan.nowLabel}
              className="now-next-tile__img"
            />
            <strong className="now-next-tile__title">{plan.nowLabel}</strong>
          </div>

          <div className="now-next-tile__arrow" aria-hidden="true">
            <ArrowRight size={24} color="#0284c7" />
          </div>

          <div
            className={`now-next-tile now-next-tile--next ${
              isExpired ? 'now-next-tile--ready' : ''
            }`}
          >
            <span className="now-next-tile__tag">Tiếp theo</span>
            <img
              src={plan.nextImage || resolveNowNextImage(plan.nextLabel)}
              alt={plan.nextLabel}
              className="now-next-tile__img"
            />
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
