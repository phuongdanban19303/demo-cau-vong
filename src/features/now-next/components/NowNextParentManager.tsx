import { useEffect, useState } from 'react';
import { ArrowRight, Bell, CheckCircle2, Clock, Play, Volume2 } from 'lucide-react';
import type { ActivityDefinition } from '@/features/activities';
import {
  formatCountdownMmSs,
  formatMilestoneLabel,
  getDefaultWarningMilestonesSeconds,
  sanitizeWarningMilestones,
} from '@/features/rewards';
import { Badge, Button, Card } from '@/components/ui';
import {
  hasVietnameseSpeechVoice,
  playGentleTransitionChime,
  speakVietnamese,
  unlockSpeechAudio,
} from '@/utils/vietnameseSpeech';
import { NOW_NEXT_PRESETS, resolveNowNextImage } from '../data/nowNext.data';
import { useTransitionCountdown } from '../hooks/useTransitionCountdown';
import type { NowNextPlan } from '../types/nowNext.types';

export interface NowNextParentManagerProps {
  plan: NowNextPlan;
  activities: ActivityDefinition[];
  onChangePlan: (next: NowNextPlan) => void;
}

export function NowNextParentManager({
  plan,
  activities,
  onChangePlan,
}: NowNextParentManagerProps) {
  const [cueInput, setCueInput] = useState(plan.helpfulCueNote ?? '');
  const [hasViVoice, setHasViVoice] = useState(() => hasVietnameseSpeechVoice());
  const remainingMs = useTransitionCountdown(plan);
  const isExpired = remainingMs !== null && remainingMs <= 0;
  const isCountingDown = remainingMs !== null && remainingMs > 0;

  useEffect(() => {
    setCueInput(plan.helpfulCueNote ?? '');
  }, [plan.helpfulCueNote]);

  useEffect(() => {
    setHasViVoice(hasVietnameseSpeechVoice());
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return;
    }
    const synth = window.speechSynthesis;
    if (!synth || typeof synth.addEventListener !== 'function') {
      return;
    }
    const onVoicesChanged = () => setHasViVoice(hasVietnameseSpeechVoice());
    synth.addEventListener('voiceschanged', onVoicesChanged);
    return () => synth.removeEventListener('voiceschanged', onVoicesChanged);
  }, []);

  const handleApplyTvBathPreset = () => {
    unlockSpeechAudio();
    onChangePlan({
      ...plan,
      nowLabel: 'Xem tivi',
      nowImage: resolveNowNextImage('Xem tivi'),
      nextLabel: 'Đi tắm',
      nextImage: resolveNowNextImage('Đi tắm'),
      status: plan.status === 'transitioned' ? 'idle' : plan.status,
      lastUpdatedAt: new Date().toISOString(),
    });
  };

  const handleStartTimer = () => {
    if (!plan.nowLabel.trim() || !plan.nextLabel.trim()) {
      return;
    }
    unlockSpeechAudio();
    const minutes = Math.max(1, Math.min(30, plan.durationMinutes || 5));
    const now = Date.now();
    onChangePlan({
      ...plan,
      id: `now-next-${now}`,
      nowImage: plan.nowImage || resolveNowNextImage(plan.nowLabel),
      nextImage: plan.nextImage || resolveNowNextImage(plan.nextLabel),
      durationMinutes: minutes,
      warningMilestonesSeconds: sanitizeWarningMilestones(plan.warningMilestonesSeconds, minutes),
      startedAt: now,
      expiresAt: now + minutes * 60_000,
      shownMilestones: [],
      status: 'active',
      lastUpdatedAt: new Date().toISOString(),
    });
  };

  const handleExtendMinutes = (extraMinutes: number) => {
    if (!plan.nowLabel.trim() || !plan.nextLabel.trim()) {
      return;
    }
    unlockSpeechAudio();
    const now = Date.now();
    const baseMs = Math.max(now, plan.expiresAt ?? now);
    const nextExpiresAt = baseMs + extraMinutes * 60_000;
    const totalMinutes = Math.max(1, Math.round((nextExpiresAt - now) / 60_000));
    onChangePlan({
      ...plan,
      id: `now-next-ext-${now}`,
      durationMinutes: totalMinutes,
      warningMilestonesSeconds: getDefaultWarningMilestonesSeconds(totalMinutes),
      startedAt: now,
      expiresAt: nextExpiresAt,
      shownMilestones: [],
      status: 'active',
      lastUpdatedAt: new Date().toISOString(),
    });
  };

  const handleTransitionNow = () => {
    const targetLabel = plan.nextLabel.trim();
    if (!targetLabel || plan.status === 'transitioned') {
      return;
    }
    const targetImage = plan.nextImage || resolveNowNextImage(targetLabel);
    onChangePlan({
      ...plan,
      id: `now-next-done-${Date.now()}`,
      nowLabel: targetLabel,
      nowImage: targetImage,
      nextLabel: '',
      nextImage: '',
      startedAt: undefined,
      expiresAt: undefined,
      shownMilestones: [],
      status: 'transitioned',
      helpfulCueNote: cueInput.trim() || plan.helpfulCueNote,
      lastUpdatedAt: new Date().toISOString(),
    });
  };

  const handleTestReminderSound = () => {
    unlockSpeechAudio();
    playGentleTransitionChime('preview');
    const previewTarget = plan.nextLabel.trim() || 'Đánh răng';
    const previewMilestone =
      plan.warningMilestonesSeconds[plan.warningMilestonesSeconds.length - 1] ?? 15;
    const milestoneLabel = formatMilestoneLabel(previewMilestone);
    speakVietnamese(`Còn ${milestoneLabel} nữa mình chuyển sang ${previewTarget} nhé.`, {
      enabled: true,
      rate: 0.9,
      volume: 0.8,
      fallbackAudioTexts: [
        `Sắp đến giờ chuyển sang ${previewTarget} rồi nhé.`,
        `Còn ${milestoneLabel} nữa mình chuyển sang việc tiếp theo nhé.`,
        'Sắp đến giờ chuyển sang việc tiếp theo rồi nhé.',
      ],
    });
  };

  const combinedChoices = [
    ...NOW_NEXT_PRESETS.map((p) => ({ label: p.label, image: p.image })),
    ...activities.map((a) => ({ label: a.childTitle, image: a.childImage })),
  ];
  const activityChoices = combinedChoices.filter(
    (choice, index, arr) => arr.findIndex((other) => other.label === choice.label) === index
  );

  const milestoneOptions = getDefaultWarningMilestonesSeconds(plan.durationMinutes || 5);
  const canStart = Boolean(plan.nowLabel.trim() && plan.nextLabel.trim());
  const canTransition = Boolean(plan.nextLabel.trim()) && plan.status !== 'transitioned';

  return (
    <Card>
      <div className="progress-card-head">
        <div>
          <h3 style={{ fontSize: '1.02rem', fontWeight: 800 }}>
            <Clock size={18} color="#0284c7" aria-hidden="true" />
            Chuyển hoạt động ngoài đời: Bây giờ → Tiếp theo
          </h3>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
            Thiết lập cặp việc trực quan và đồng hồ báo trước để trẻ chủ động chuyển việc êm ái.
          </p>
        </div>
        <Button variant="secondary" onClick={handleApplyTvBathPreset}>
          Mẫu: Xem tivi → Đi tắm
        </Button>
      </div>

      {plan.status === 'child-requested-more' || plan.status === 'child-needs-help' ? (
        <div className="now-next-alert" role="note">
          <Badge tone="warning">
            {plan.status === 'child-requested-more'
              ? 'Con vừa bấm: Thêm một chút'
              : 'Con vừa bấm: Cần giúp'}
          </Badge>
          <span>
            Bố mẹ có thể gia hạn thêm giờ (cảnh báo cũ sẽ tự hủy) hoặc cùng con chuyển sang “
            {plan.nextLabel}”.
          </span>
        </div>
      ) : isExpired && plan.nextLabel.trim() ? (
        <div className="now-next-alert" role="status">
          <Badge tone="warning">Đã hết giờ đếm ngược</Badge>
          <span>
            Góc con đang báo “Đến giờ chuyển sang {plan.nextLabel}”. Bố mẹ có thể bấm{' '}
            <strong>Cùng con chuyển sang việc tiếp theo</strong> hoặc gia hạn thêm phút.
          </span>
        </div>
      ) : null}

      <div className="now-next-builder-grid">
        <div className="now-next-field-box now-next-field-box--now">
          <div className="now-next-field-box__head">
            <span className="now-next-role-pill now-next-role-pill--now">Bây giờ · Đang làm</span>
            {plan.nowLabel.trim() ? (
              <img
                src={plan.nowImage || resolveNowNextImage(plan.nowLabel)}
                alt=""
                className="now-next-field-thumb"
              />
            ) : null}
          </div>
          <label className="now-next-sublabel">
            <span>Chọn việc có sẵn</span>
            <select
              aria-label="Chọn nhanh việc Bây giờ"
              className="schedule-today-select"
              value={
                !plan.nowLabel.trim()
                  ? ''
                  : activityChoices.some((c) => c.label === plan.nowLabel)
                    ? plan.nowLabel
                    : '__custom__'
              }
              onChange={(e) => {
                const found = activityChoices.find((c) => c.label === e.target.value);
                if (found) {
                  onChangePlan({
                    ...plan,
                    nowLabel: found.label,
                    nowImage: found.image,
                    status: plan.status === 'transitioned' ? 'idle' : plan.status,
                    lastUpdatedAt: new Date().toISOString(),
                  });
                }
              }}
            >
              <option value="">-- Chọn việc --</option>
              {activityChoices.map((c) => (
                <option key={`now-${c.label}`} value={c.label}>
                  {c.label}
                </option>
              ))}
              <option value="__custom__">Tự nhập tên việc</option>
            </select>
          </label>
          <label className="now-next-sublabel">
            <span>Hoặc sửa tên hiển thị cho con</span>
            <input
              type="text"
              aria-label="Nhãn hoạt động Bây giờ"
              className="activity-note-input"
              placeholder="Ví dụ: Ăn cơm"
              value={plan.nowLabel}
              onChange={(e) =>
                onChangePlan({
                  ...plan,
                  nowLabel: e.target.value,
                  nowImage: e.target.value.trim() ? resolveNowNextImage(e.target.value) : '',
                  lastUpdatedAt: new Date().toISOString(),
                })
              }
            />
          </label>
        </div>

        <div className="now-next-arrow-col" aria-hidden="true">
          <ArrowRight size={22} color="#0284c7" />
        </div>

        <div className="now-next-field-box now-next-field-box--next">
          <div className="now-next-field-box__head">
            <span className="now-next-role-pill now-next-role-pill--next">
              Tiếp theo · Sắp chuyển
            </span>
            {plan.nextLabel.trim() ? (
              <img
                src={plan.nextImage || resolveNowNextImage(plan.nextLabel)}
                alt=""
                className="now-next-field-thumb"
              />
            ) : null}
          </div>
          <label className="now-next-sublabel">
            <span>Chọn việc tiếp theo (đổi được nếu kế hoạch thay đổi)</span>
            <select
              aria-label="Chọn nhanh việc Tiếp theo"
              className="schedule-today-select"
              value={
                !plan.nextLabel.trim()
                  ? ''
                  : activityChoices.some((c) => c.label === plan.nextLabel)
                    ? plan.nextLabel
                    : '__custom__'
              }
              onChange={(e) => {
                const found = activityChoices.find((c) => c.label === e.target.value);
                if (found) {
                  onChangePlan({
                    ...plan,
                    nextLabel: found.label,
                    nextImage: found.image,
                    status: plan.status === 'transitioned' ? 'idle' : plan.status,
                    lastUpdatedAt: new Date().toISOString(),
                  });
                }
              }}
            >
              <option value="">-- Chọn việc tiếp theo --</option>
              {activityChoices.map((c) => (
                <option key={`next-${c.label}`} value={c.label}>
                  {c.label}
                </option>
              ))}
              <option value="__custom__">Tự nhập tên việc</option>
            </select>
          </label>
          <label className="now-next-sublabel">
            <span>Hoặc sửa tên hiển thị cho con</span>
            <input
              type="text"
              aria-label="Nhãn hoạt động Tiếp theo"
              className="activity-note-input"
              placeholder="Ví dụ: Đánh răng"
              value={plan.nextLabel}
              onChange={(e) =>
                onChangePlan({
                  ...plan,
                  nextLabel: e.target.value,
                  nextImage: e.target.value.trim() ? resolveNowNextImage(e.target.value) : '',
                  status: plan.status === 'transitioned' ? 'idle' : plan.status,
                  lastUpdatedAt: new Date().toISOString(),
                })
              }
            />
          </label>
        </div>
      </div>

      <div className="now-next-settings-panel">
        <div className="now-next-setting-block now-next-setting-block--duration">
          <label className="reward-input-field">
            <span>Số phút đếm ngược</span>
            <input
              type="number"
              min={1}
              max={30}
              value={plan.durationMinutes}
              onChange={(e) => {
                const val = Math.max(1, Math.min(30, Number(e.target.value) || 1));
                onChangePlan({
                  ...plan,
                  durationMinutes: val,
                  warningMilestonesSeconds: getDefaultWarningMilestonesSeconds(val),
                  lastUpdatedAt: new Date().toISOString(),
                });
              }}
            />
          </label>
        </div>

        <div className="now-next-setting-block">
          <div className="now-next-setting-title">
            <Bell size={14} aria-hidden="true" />
            <span>Mốc nhắc trước khi hết giờ</span>
          </div>
          <p className="now-next-setting-hint">
            Tới mốc giây đã tích, màn hình con sẽ bật khung nhắc để con chuẩn bị chuyển việc.
          </p>
          <div
            className="abc-check-chips now-next-milestone-chips"
            role="group"
            aria-label="Mốc báo trước"
          >
            {milestoneOptions.map((sec) => {
              const checked = plan.warningMilestonesSeconds.includes(sec);
              return (
                <label
                  key={sec}
                  className={`abc-check-chip ${checked ? 'abc-check-chip--checked' : ''}`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => {
                      const nextMilestones = checked
                        ? plan.warningMilestonesSeconds.filter((m) => m !== sec)
                        : [...plan.warningMilestonesSeconds, sec].sort((a, b) => b - a);
                      onChangePlan({
                        ...plan,
                        warningMilestonesSeconds: nextMilestones,
                        lastUpdatedAt: new Date().toISOString(),
                      });
                    }}
                  />
                  <span>{sec} giây</span>
                </label>
              );
            })}
          </div>
        </div>

        <div className="now-next-setting-block">
          <div className="now-next-setting-row">
            <label className="reward-toggle-row">
              <input
                type="checkbox"
                checked={plan.voiceEnabled}
                onChange={(e) => {
                  if (e.target.checked) {
                    unlockSpeechAudio();
                  }
                  onChangePlan({
                    ...plan,
                    voiceEnabled: e.target.checked,
                    lastUpdatedAt: new Date().toISOString(),
                  });
                }}
              />
              <Volume2 size={16} aria-hidden="true" />
              <span>Báo trước bằng hình + giọng nói dịu nhẹ</span>
            </label>
            <Button variant="secondary" onClick={handleTestReminderSound}>
              <Volume2 size={14} aria-hidden="true" />
              Nghe thử
            </Button>
          </div>
          <p className="now-next-setting-hint">
            {hasViVoice
              ? 'Đã sẵn sàng giọng đọc tiếng Việt đầy đủ + chuông báo dịu nhẹ khi tới mốc.'
              : 'Đã có sẵn giọng đọc tiếng Việt MP3 cho các hoạt động phổ biến + chuông báo dịu nhẹ khi tới mốc.'}
          </p>
        </div>
      </div>

      <div className="now-next-actions-row">
        <Button onClick={handleStartTimer} disabled={!canStart}>
          <Play size={15} aria-hidden="true" />
          Bắt đầu hẹn giờ Bây giờ → Tiếp theo
        </Button>
        <Button variant="secondary" onClick={() => handleExtendMinutes(2)} disabled={!canStart}>
          Gia hạn +2 phút
        </Button>
        <Button variant="secondary" onClick={() => handleExtendMinutes(5)} disabled={!canStart}>
          Gia hạn +5 phút
        </Button>
      </div>

      <div className="now-next-cue-row">
        <label className="activity-log-field" style={{ flex: 1 }}>
          <span className="activity-log-field__label">Cách báo nào đã giúp lần này?</span>
          <input
            type="text"
            className="activity-note-input"
            value={cueInput}
            onChange={(e) => setCueInput(e.target.value)}
            placeholder="Ví dụ: Chỉ thẻ Đi tắm trước 1 phút và cho thêm 2 phút"
          />
        </label>
        <Button variant="secondary" onClick={handleTransitionNow} disabled={!canTransition}>
          <CheckCircle2 size={15} aria-hidden="true" />
          Cùng con chuyển sang việc tiếp theo
        </Button>
      </div>

      <div className="now-next-preview-strip">
        <div className="now-next-preview-pill">
          <span className="now-next-preview-label">Góc của con đang hiện:</span>
          {plan.status === 'transitioned' && plan.nowLabel.trim() ? (
            <strong>{plan.nowLabel}</strong>
          ) : plan.nowLabel.trim() && plan.nextLabel.trim() ? (
            <>
              <strong>{plan.nowLabel}</strong>
              <ArrowRight size={14} aria-hidden="true" />
              <strong>{plan.nextLabel}</strong>
            </>
          ) : (
            <span style={{ color: 'var(--text-secondary)' }}>Chưa chọn đủ 2 việc</span>
          )}
          {plan.status === 'transitioned' ? (
            <Badge tone="success">Đã chuyển sang “{plan.nowLabel}”</Badge>
          ) : isExpired ? (
            <Badge tone="warning">Đã hết giờ — Đến lúc chuyển việc</Badge>
          ) : isCountingDown ? (
            <Badge tone="info">Đang đếm ngược · Còn {formatCountdownMmSs(remainingMs)}</Badge>
          ) : (
            <Badge tone="neutral">Chưa hẹn giờ</Badge>
          )}
        </div>
        <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
          {plan.status === 'transitioned'
            ? 'Muốn hẹn cặp việc mới, hãy chọn việc Tiếp theo rồi bấm “Bắt đầu hẹn giờ”.'
            : isExpired
              ? 'Góc con đang hiển thị trạng thái đến giờ chuyển việc.'
              : 'Khi bấm “Bắt đầu hẹn giờ”, thẻ lớn sẽ hiện ngay ở đầu Góc của con.'}
        </span>
      </div>

      {plan.helpfulCueNote ? (
        <p style={{ fontSize: '0.82rem', color: '#047857', fontWeight: 700, marginTop: '0.5rem' }}>
          Ghi chú hữu ích đã lưu: {plan.helpfulCueNote}
        </p>
      ) : null}
    </Card>
  );
}
