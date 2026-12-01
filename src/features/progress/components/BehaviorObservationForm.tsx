import { useState } from 'react';
import { Check } from 'lucide-react';
import { PROBLEM_DOMAINS, type ProblemId } from '@/features/assessment';
import { Button, Card } from '@/components/ui';
import type { BehaviorObservation, BehaviorObservationStatus } from '@/types/care';

export interface BehaviorObservationFormProps {
  onSave: (observation: BehaviorObservation) => void;
  onCancel?: () => void;
}

const STATUS_OPTIONS: Array<{ value: BehaviorObservationStatus; label: string }> = [
  { value: 'observed', label: 'Có xuất hiện' },
  { value: 'observed-absent', label: 'Đã quan sát nhưng không xuất hiện' },
  { value: 'not-observed', label: 'Chưa quan sát' },
];

export function BehaviorObservationForm({ onSave, onCancel }: BehaviorObservationFormProps) {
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
      setError('Số lần và thời lượng phải là số nguyên không âm.');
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

  return (
    <Card>
      <div className="mobile-stack" aria-label="Ghi nhận dấu hiệu ngắn">
        <h3 style={{ fontSize: '1.05rem', fontWeight: 800 }}>Ghi nhận dấu hiệu &amp; bối cảnh</h3>
        <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
          Chỉ mô tả điều quan sát được và bối cảnh thực tế; không gán nhãn hay suy đoán nguyên nhân.
        </p>

        <label className="activity-log-field">
          <span className="activity-log-field__label">Nhóm dấu hiệu</span>
          <select
            className="activity-note-input"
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
          <div className="pill-group" role="group" aria-label="Trạng thái quan sát">
            {STATUS_OPTIONS.map((opt) => {
              const active = status === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  aria-pressed={active}
                  className={`pill-btn ${active ? 'pill-btn--active' : ''}`}
                  onClick={() => setStatus(opt.value)}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        <label className="activity-log-field">
          <span className="activity-log-field__label">Thời điểm &amp; phạm vi quan sát</span>
          <input
            type="text"
            className="activity-note-input"
            placeholder="Ví dụ: Buổi sáng khi ăn, ở nhà"
            value={observationScope}
            onChange={(e) => {
              setObservationScope(e.target.value);
              setError('');
            }}
          />
        </label>

        <label className="activity-log-field">
          <span className="activity-log-field__label">Điều quan sát được</span>
          <input
            type="text"
            className="activity-note-input"
            placeholder="Ví dụ: Bịt tai khi nghe tiếng máy xay"
            value={contextNote}
            onChange={(e) => {
              setContextNote(e.target.value);
              setError('');
            }}
          />
        </label>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
            gap: '0.6rem',
          }}
        >
          <label className="activity-log-field">
            <span className="activity-log-field__label">Số lần (tùy chọn)</span>
            <input
              type="number"
              min={0}
              step={1}
              className="activity-note-input"
              value={countStr}
              onChange={(e) => setCountStr(e.target.value)}
            />
          </label>
          <label className="activity-log-field">
            <span className="activity-log-field__label">Thời lượng phút (tùy chọn)</span>
            <input
              type="number"
              min={0}
              step={1}
              className="activity-note-input"
              value={durationStr}
              onChange={(e) => setDurationStr(e.target.value)}
            />
          </label>
        </div>

        <label className="activity-log-field">
          <span className="activity-log-field__label">Ảnh hưởng sinh hoạt (tùy chọn)</span>
          <input
            type="text"
            className="activity-note-input"
            placeholder="Ví dụ: Ngừng chơi khoảng 2 phút rồi bình tĩnh lại"
            value={dailyImpactNote}
            onChange={(e) => setDailyImpactNote(e.target.value)}
          />
        </label>

        {error ? (
          <p className="error-text" role="alert">
            {error}
          </p>
        ) : null}

        <div className="mobile-card-actions">
          {onCancel ? (
            <Button variant="secondary" onClick={onCancel}>
              Đóng
            </Button>
          ) : null}
          <Button onClick={handleSave}>
            <Check size={16} aria-hidden="true" />
            Lưu quan sát
          </Button>
        </div>
      </div>
    </Card>
  );
}
