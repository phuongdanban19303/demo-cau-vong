import { useState } from 'react';
import { Check } from 'lucide-react';
import { PROBLEM_DOMAINS, type ProblemId } from '@/features/assessment';
import { Button, Card, ImeInput } from '@/components/ui';
import type { BehaviorObservation, BehaviorObservationStatus } from '@/types/care';

export interface BehaviorObservationFormProps {
  embedded?: boolean;
  onSave: (observation: BehaviorObservation) => void;
  onCancel?: () => void;
}

const STATUS_OPTIONS: Array<{ value: BehaviorObservationStatus; label: string }> = [
  { value: 'observed', label: 'Có xuất hiện' },
  { value: 'observed-absent', label: 'Đã quan sát nhưng không xuất hiện' },
  { value: 'not-observed', label: 'Chưa quan sát' },
];

export function BehaviorObservationForm({
  embedded = false,
  onSave,
  onCancel,
}: BehaviorObservationFormProps) {
  const [problemId, setProblemId] = useState<ProblemId>('communication');
  const [status, setStatus] = useState<BehaviorObservationStatus>('observed');
  const [observationScope, setObservationScope] = useState('');
  const [contextNote, setContextNote] = useState('');
  const [countStr, setCountStr] = useState('');
  const [durationStr, setDurationStr] = useState('');
  const [dailyImpactNote, setDailyImpactNote] = useState('');
  const [error, setError] = useState('');

  const handleSave = () => {
    if (!observationScope.trim() || !contextNote.trim()) {
      setError('Hãy ghi ngắn điều quan sát được và thời điểm/phạm vi quan sát.');
      return;
    }

    const parsedCount = countStr.trim() ? Number(countStr.trim()) : undefined;
    const parsedDuration = durationStr.trim() ? Number(durationStr.trim()) : undefined;
    if (
      (parsedCount !== undefined && (!Number.isInteger(parsedCount) || parsedCount < 0)) ||
      (parsedDuration !== undefined && (!Number.isInteger(parsedDuration) || parsedDuration < 0))
    ) {
      setError('Số lần và số phút phải là số nguyên không âm.');
      return;
    }

    const now = new Date();
    const dateKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

    onSave({
      id: `obs-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      problemId,
      status,
      observedAt: now.toISOString(),
      dateKey,
      observationScope: observationScope.trim(),
      contextNote: contextNote.trim(),
      count: parsedCount,
      durationMinutes: parsedDuration,
      dailyImpactNote: dailyImpactNote.trim() ? dailyImpactNote.trim() : undefined,
    });
  };

  const formContent = (
    <div className="obs-form-stack" aria-label="Ghi nhận dấu hiệu ngắn">
      {!embedded ? (
        <h3 style={{ fontSize: '1.02rem', fontWeight: 800 }}>Ghi nhận dấu hiệu &amp; bối cảnh</h3>
      ) : null}
      <p className="obs-form-hint">
        Chỉ mô tả điều quan sát được và bối cảnh thực tế; không gán nhãn hay suy đoán nguyên nhân.
      </p>

      <label className="activity-log-field">
        <span className="activity-log-field__label">Nhóm dấu hiệu</span>
        <select
          className="activity-note-input obs-form-input"
          value={problemId}
          onChange={(e) => setProblemId(e.target.value as ProblemId)}
        >
          {PROBLEM_DOMAINS.map((domain) => (
            <option key={domain.id} value={domain.id}>
              {domain.shortTitle}
            </option>
          ))}
        </select>
      </label>

      <div className="activity-log-field">
        <span className="activity-log-field__label">Trạng thái quan sát</span>
        <div className="obs-status-group" role="group" aria-label="Trạng thái quan sát">
          {STATUS_OPTIONS.map((opt) => {
            const active = status === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                aria-pressed={active}
                className={`obs-status-option ${active ? 'obs-status-option--active' : ''}`}
                onClick={() => setStatus(opt.value)}
              >
                <span>{opt.label}</span>
                {active ? <Check size={14} aria-hidden="true" /> : null}
              </button>
            );
          })}
        </div>
      </div>

      <label className="activity-log-field">
        <span className="activity-log-field__label">Thời điểm &amp; phạm vi quan sát</span>
        <ImeInput
          type="text"
          className="activity-note-input obs-form-input"
          placeholder="Ví dụ: Buổi sáng khi ăn, ở nhà"
          value={observationScope}
          onValueChange={(nextValue) => {
            setObservationScope(nextValue);
            setError('');
          }}
        />
      </label>

      <label className="activity-log-field">
        <span className="activity-log-field__label">Điều quan sát được</span>
        <ImeInput
          type="text"
          className="activity-note-input obs-form-input"
          placeholder="Ví dụ: Bịt tai khi nghe tiếng máy xay"
          value={contextNote}
          onValueChange={(nextValue) => {
            setContextNote(nextValue);
            setError('');
          }}
        />
      </label>

      <div className="obs-counts-grid">
        <label className="activity-log-field">
          <span className="activity-log-field__label">Số lần (tùy chọn)</span>
          <input
            type="number"
            min={0}
            step={1}
            className="activity-note-input obs-form-input"
            placeholder="Ví dụ: 2"
            value={countStr}
            onChange={(e) => setCountStr(e.target.value)}
          />
        </label>
        <label className="activity-log-field">
          <span className="activity-log-field__label">Số phút (tùy chọn)</span>
          <input
            type="number"
            min={0}
            step={1}
            className="activity-note-input obs-form-input"
            placeholder="Ví dụ: 5"
            value={durationStr}
            onChange={(e) => setDurationStr(e.target.value)}
          />
        </label>
      </div>

      <label className="activity-log-field">
        <span className="activity-log-field__label">Ảnh hưởng sinh hoạt (tùy chọn)</span>
        <ImeInput
          type="text"
          className="activity-note-input obs-form-input"
          placeholder="Ví dụ: Ngừng chơi khoảng 2 phút rồi bình tĩnh lại"
          value={dailyImpactNote}
          onValueChange={(nextValue) => setDailyImpactNote(nextValue)}
        />
      </label>

      {error ? (
        <p className="error-text" role="alert">
          {error}
        </p>
      ) : null}

      <div className="obs-form-actions">
        {onCancel ? (
          <Button variant="secondary" onClick={onCancel}>
            Đóng
          </Button>
        ) : null}
        <Button onClick={handleSave} className="obs-form-submit-btn">
          <Check size={16} aria-hidden="true" />
          Lưu quan sát
        </Button>
      </div>
    </div>
  );

  if (embedded) {
    return formContent;
  }

  return <Card>{formContent}</Card>;
}
