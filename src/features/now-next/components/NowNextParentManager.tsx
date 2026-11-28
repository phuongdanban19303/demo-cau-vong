import { useState } from 'react';
import { ArrowRight, CheckCircle2, Clock, Play, Volume2 } from 'lucide-react';
import type { ActivityDefinition } from '@/features/activities';
import { getDefaultWarningMilestonesSeconds } from '@/features/rewards';
import { Badge, Button, Card } from '@/components/ui';
import { NOW_NEXT_PRESETS, resolveNowNextImage } from '../data/nowNext.data';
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

  const handleApplyTvBathPreset = () => {
    onChangePlan({
      ...plan,
      nowLabel: 'Xem tivi',
      nowImage: resolveNowNextImage('Xem tivi'),
      nextLabel: 'Đi tắm',
      nextImage: resolveNowNextImage('Đi tắm'),
      lastUpdatedAt: new Date().toISOString(),
    });
  };

  const handleStartTimer = () => {
    if (!plan.nowLabel.trim() || !plan.nextLabel.trim()) {
      return;
    }
    const minutes = Math.max(1, Math.min(30, plan.durationMinutes || 5));
    const now = Date.now();
    onChangePlan({
      ...plan,
      id: `now-next-${now}`,
      durationMinutes: minutes,
      warningMilestonesSeconds: plan.warningMilestonesSeconds,
      startedAt: now,
      expiresAt: now + minutes * 60_000,
      shownMilestones: [],
      status: 'active',
      lastUpdatedAt: new Date().toISOString(),
    });
  };

  const handleExtendMinutes = (extraMinutes: number) => {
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
    onChangePlan({
      ...plan,
      id: `now-next-done-${Date.now()}`,
      nowLabel: plan.nextLabel,
      nowImage: plan.nextImage,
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

  const combinedChoices = [
    ...NOW_NEXT_PRESETS.map((p) => ({ label: p.label, image: p.image })),
    ...activities.map((a) => ({ label: a.childTitle, image: a.childImage })),
  ];
  const activityChoices = combinedChoices.filter(
    (choice, index, arr) => arr.findIndex((other) => other.label === choice.label) === index
  );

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
      ) : null}

      <div className="now-next-builder-grid">
        <div className="now-next-field-box">
          <strong>Bây giờ</strong>
          <select
            aria-label="Chọn nhanh việc Bây giờ"
            className="schedule-today-select"
            value={
              activityChoices.some((c) => c.label === plan.nowLabel) ? plan.nowLabel : '__custom__'
            }
            onChange={(e) => {
              const found = activityChoices.find((c) => c.label === e.target.value);
              if (found) {
                onChangePlan({
                  ...plan,
                  nowLabel: found.label,
                  nowImage: found.image,
                  lastUpdatedAt: new Date().toISOString(),
                });
              }
            }}
          >
            {activityChoices.map((c) => (
              <option key={`now-${c.label}`} value={c.label}>
                {c.label}
              </option>
            ))}
            <option value="__custom__">Tự nhập tên việc</option>
          </select>
          <input
            type="text"
            aria-label="Nhãn hoạt động Bây giờ"
            className="activity-note-input"
            value={plan.nowLabel}
            onChange={(e) =>
              onChangePlan({
                ...plan,
                nowLabel: e.target.value,
                nowImage: resolveNowNextImage(e.target.value),
                lastUpdatedAt: new Date().toISOString(),
              })
            }
          />
        </div>

        <div className="now-next-arrow-col" aria-hidden="true">
          <ArrowRight size={22} color="#0284c7" />
        </div>

        <div className="now-next-field-box">
          <strong>Tiếp theo (đổi được khi kế hoạch thay đổi)</strong>
          <select
            aria-label="Chọn nhanh việc Tiếp theo"
            className="schedule-today-select"
            value={
              activityChoices.some((c) => c.label === plan.nextLabel)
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
                  lastUpdatedAt: new Date().toISOString(),
                });
              }
            }}
          >
            {activityChoices.map((c) => (
              <option key={`next-${c.label}`} value={c.label}>
                {c.label}
              </option>
            ))}
            <option value="__custom__">Tự nhập tên việc</option>
          </select>
          <input
            type="text"
            aria-label="Nhãn hoạt động Tiếp theo"
            className="activity-note-input"
            value={plan.nextLabel}
            onChange={(e) =>
              onChangePlan({
                ...plan,
                nextLabel: e.target.value,
                nextImage: resolveNowNextImage(e.target.value),
                lastUpdatedAt: new Date().toISOString(),
              })
            }
          />
        </div>
      </div>

      <div className="now-next-controls-row">
        <label className="reward-input-field">
          Số phút đếm ngược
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

        <div className="abc-check-chips" role="group" aria-label="Mốc báo trước">
          {getDefaultWarningMilestonesSeconds(plan.durationMinutes || 5).map((sec) => {
            const checked = plan.warningMilestonesSeconds.includes(sec);
            return (
              <label key={sec} className="abc-check-chip">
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
                {sec} giây
              </label>
            );
          })}
        </div>

        <label className="reward-toggle-row">
          <input
            type="checkbox"
            checked={plan.voiceEnabled}
            onChange={(e) =>
              onChangePlan({
                ...plan,
                voiceEnabled: e.target.checked,
                lastUpdatedAt: new Date().toISOString(),
              })
            }
          />
          <Volume2 size={16} aria-hidden="true" />
          Báo trước bằng hình + giọng nói dịu nhẹ
        </label>
      </div>

      <div className="now-next-actions-row">
        <Button
          onClick={handleStartTimer}
          disabled={!plan.nowLabel.trim() || !plan.nextLabel.trim()}
        >
          <Play size={15} aria-hidden="true" />
          Bắt đầu hẹn giờ Bây giờ → Tiếp theo
        </Button>
        <Button variant="secondary" onClick={() => handleExtendMinutes(2)}>
          Gia hạn +2 phút
        </Button>
        <Button variant="secondary" onClick={() => handleExtendMinutes(5)}>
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
        <Button variant="secondary" onClick={handleTransitionNow}>
          <CheckCircle2 size={15} aria-hidden="true" />
          Cùng con chuyển sang việc tiếp theo
        </Button>
      </div>

      <div className="now-next-preview-strip">
        <div className="now-next-preview-pill">
          <span className="now-next-preview-label">Góc của con đang hiện:</span>
          <strong>{plan.nowLabel}</strong>
          <ArrowRight size={14} aria-hidden="true" />
          <strong>{plan.nextLabel}</strong>
          <Badge tone={plan.status === 'active' ? 'info' : 'neutral'}>
            {plan.status === 'active'
              ? `Đang đếm ngược ${plan.durationMinutes}p`
              : plan.status === 'transitioned'
                ? 'Đã chuyển việc'
                : 'Chưa hẹn giờ'}
          </Badge>
        </div>
        <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
          Khi bấm “Bắt đầu hẹn giờ”, thẻ lớn sẽ hiện ngay ở đầu Góc của con.
        </span>
      </div>

      {plan.helpfulCueNote ? (
        <p style={{ fontSize: '0.82rem', color: '#047857', fontWeight: 700 }}>
          Ghi chú hữu ích đã lưu: {plan.helpfulCueNote}
        </p>
      ) : null}
    </Card>
  );
}
