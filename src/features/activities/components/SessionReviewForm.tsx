import { useEffect, useRef, useState } from 'react';
import { Check } from 'lucide-react';
import { Button, Card } from '@/components/ui';
import type { SessionMeasurement, StepMeasurementEntry, StepMeasurementStatus } from '@/types/care';
import { calculateMeasurement, isNonNegativeInteger } from '../services/sessionMeasurement';

export interface SessionReviewFormProps {
  mode: 'counts' | 'steps';
  unitLabel: string;
  initialMeasurement?: SessionMeasurement;
  initialSteps?: StepMeasurementEntry[];
  initialStoppedEarly?: boolean;
  hideActions?: boolean;
  onChange?: (measurement: SessionMeasurement | null, hasInvalidInput: boolean) => void;
  onSubmit: (measurement: SessionMeasurement) => void;
  onCancel?: () => void;
}

const STEP_STATUS_OPTIONS: Array<{ value: StepMeasurementStatus; label: string }> = [
  { value: 'independent', label: 'Tự làm' },
  { value: 'supported', label: 'Có hỗ trợ' },
  { value: 'not-yet', label: 'Chưa đạt' },
  { value: 'unobserved', label: 'Chưa quan sát' },
];

export function SessionReviewForm({
  mode,
  unitLabel,
  initialMeasurement,
  initialSteps = [],
  initialStoppedEarly = false,
  hideActions = false,
  onChange,
  onSubmit,
  onCancel,
}: SessionReviewFormProps) {
  const initialCounts = initialMeasurement?.mode === 'counts' ? initialMeasurement : undefined;
  const [indStr, setIndStr] = useState(
    initialCounts !== undefined ? String(initialCounts.independent) : ''
  );
  const [supStr, setSupStr] = useState(
    initialCounts !== undefined ? String(initialCounts.supported) : ''
  );
  const [notYetStr, setNotYetStr] = useState(
    initialCounts !== undefined ? String(initialCounts.notYet) : ''
  );
  const [unobservedStr, setUnobservedStr] = useState(
    initialCounts?.unobservedCount !== undefined ? String(initialCounts.unobservedCount) : ''
  );
  const [steps, setSteps] = useState<StepMeasurementEntry[]>(() => {
    if (initialMeasurement?.mode === 'steps') {
      return initialMeasurement.steps;
    }
    return initialSteps;
  });
  const [stoppedEarly, setStoppedEarly] = useState(
    Boolean(initialMeasurement?.stoppedEarly ?? initialStoppedEarly)
  );
  const [error, setError] = useState('');

  const parseOptionalInt = (raw: string, fallbackZero: boolean): number | null => {
    const trimmed = raw.trim();
    if (trimmed === '') {
      return fallbackZero ? 0 : null;
    }
    const num = Number(trimmed);
    return isNonNegativeInteger(num) ? num : null;
  };

  const hasAnyCountsInput =
    indStr.trim() !== '' ||
    supStr.trim() !== '' ||
    notYetStr.trim() !== '' ||
    unobservedStr.trim() !== '';

  const buildCurrentMeasurement = (): SessionMeasurement | null => {
    if (mode === 'counts') {
      if (!hasAnyCountsInput) {
        return null;
      }
      const independent = parseOptionalInt(indStr, true);
      const supported = parseOptionalInt(supStr, true);
      const notYet = parseOptionalInt(notYetStr, true);
      const unobserved = parseOptionalInt(unobservedStr, true);
      if (independent === null || supported === null || notYet === null || unobserved === null) {
        return null;
      }
      return {
        mode: 'counts',
        unitLabel,
        independent,
        supported,
        notYet,
        unobservedCount: unobserved > 0 ? unobserved : undefined,
        stoppedEarly,
        source: 'parent-confirmed',
      };
    }

    return {
      mode: 'steps',
      unitLabel,
      steps,
      stoppedEarly,
      source: 'parent-confirmed',
    };
  };

  const previewMeasurement = buildCurrentMeasurement();
  const hasInvalidCountsInput =
    mode === 'counts' && hasAnyCountsInput && previewMeasurement === null;
  const previewSummary = previewMeasurement ? calculateMeasurement(previewMeasurement) : null;
  const lastEmittedKeyRef = useRef<string | null>(null);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  useEffect(() => {
    const serialized = JSON.stringify({ m: previewMeasurement, err: hasInvalidCountsInput });
    if (lastEmittedKeyRef.current === serialized) {
      return;
    }
    lastEmittedKeyRef.current = serialized;
    onChangeRef.current?.(previewMeasurement, hasInvalidCountsInput);
  }, [hasInvalidCountsInput, previewMeasurement]);

  const handleSave = () => {
    const built = buildCurrentMeasurement();
    if (!built) {
      setError('Vui lòng nhập số nguyên không âm hợp lệ (không nhận số âm, số lẻ hoặc chữ).');
      return;
    }
    setError('');
    onSubmit(built);
  };

  const stepValue = (raw: string, delta: number, setter: (next: string) => void) => {
    const parsed = raw.trim() === '' ? 0 : Number(raw.trim());
    const base = Number.isInteger(parsed) && parsed >= 0 ? parsed : 0;
    const next = Math.max(0, base + delta);
    setter(String(next));
    setError('');
  };

  const countFields = [
    {
      key: 'ind',
      label: 'Con tự làm',
      hint: 'Không cần nhắc',
      tone: 'ind',
      value: indStr,
      setter: setIndStr,
    },
    {
      key: 'sup',
      label: 'Đạt có hỗ trợ',
      hint: 'Gợi ý / chỉ tay',
      tone: 'sup',
      value: supStr,
      setter: setSupStr,
    },
    {
      key: 'notyet',
      label: 'Chưa đạt',
      hint: 'Chưa làm được',
      tone: 'notyet',
      value: notYetStr,
      setter: setNotYetStr,
    },
    {
      key: 'unobs',
      label: 'Chưa quan sát',
      hint: 'Không tính vào %',
      tone: 'unobs',
      value: unobservedStr,
      setter: setUnobservedStr,
    },
  ] as const;

  const content = (
    <div className="eval-form-body">
      <div className="eval-form-head">
        <h3 style={{ fontSize: '0.98rem', fontWeight: 800 }}>Kết quả thực hành ({unitLabel})</h3>
        <p className="eval-form-hint">
          Đếm số {unitLabel} con làm trong buổi. Tỉ lệ % chỉ tính trên các {unitLabel} đã quan sát
          (không tính ô &quot;Chưa quan sát&quot;).
        </p>
      </div>

      {mode === 'counts' ? (
        <div className="eval-stepper-grid">
          {countFields.map((field) => (
            <div key={field.key} className={`eval-stepper-tile eval-stepper-tile--${field.tone}`}>
              <label className="eval-stepper-label" htmlFor={`eval-count-${field.key}`}>
                <span>{field.label}</span>
                <small>{field.hint}</small>
              </label>
              <div className="eval-stepper-controls">
                <button
                  type="button"
                  className="eval-stepper-btn"
                  aria-label={`Giảm 1 ${unitLabel}`}
                  onClick={() => stepValue(field.value, -1, field.setter)}
                >
                  −
                </button>
                <input
                  id={`eval-count-${field.key}`}
                  type="number"
                  min={0}
                  step={1}
                  inputMode="numeric"
                  aria-label={field.label}
                  className="eval-stepper-input"
                  placeholder="0"
                  value={field.value}
                  onChange={(e) => {
                    field.setter(e.target.value);
                    setError('');
                  }}
                />
                <button
                  type="button"
                  className="eval-stepper-btn"
                  aria-label={`Tăng 1 ${unitLabel}`}
                  onClick={() => stepValue(field.value, 1, field.setter)}
                >
                  +
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="mobile-stack">
          {steps.map((step) => (
            <div key={step.id} className="activity-log-field">
              <span className="activity-log-field__label">{step.label}</span>
              <div className="pill-group" role="group" aria-label={step.label}>
                {STEP_STATUS_OPTIONS.map((opt) => {
                  const active = step.status === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      aria-label={`${step.label}: ${opt.label}`}
                      aria-pressed={active}
                      className={`pill-btn ${active ? 'pill-btn--active' : ''}`}
                      onClick={() =>
                        setSteps((prev) =>
                          prev.map((item) =>
                            item.id === step.id ? { ...item, status: opt.value } : item
                          )
                        )
                      }
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      <label className="eval-early-toggle">
        <input
          type="checkbox"
          checked={stoppedEarly}
          onChange={(e) => setStoppedEarly(e.target.checked)}
        />
        <span>Dừng sớm giữa buổi (giữ phần đã ghi, không tính các phần chưa thử)</span>
      </label>

      {previewSummary ? (
        <div className="eval-preview-card" role="status">
          {!previewSummary.hasEnoughData ? (
            <strong>Chưa đủ dữ liệu (0 {unitLabel} hợp lệ được quan sát)</strong>
          ) : (
            <>
              <div className="eval-progress-track" aria-hidden="true">
                <div
                  className="eval-progress-seg eval-progress-seg--ind"
                  style={{ width: `${previewSummary.independentRate ?? 0}%` }}
                />
                <div
                  className="eval-progress-seg eval-progress-seg--sup"
                  style={{
                    width: `${Math.max(
                      0,
                      (previewSummary.achievedWithSupportRate ?? 0) -
                        (previewSummary.independentRate ?? 0)
                    )}%`,
                  }}
                />
              </div>
              <div className="eval-preview-metrics">
                <strong>
                  Tự làm: {previewSummary.independentRate}% ({previewSummary.independentCount}/
                  {previewSummary.validCount} {unitLabel})
                </strong>
                <strong>
                  Đạt gồm hỗ trợ: {previewSummary.achievedWithSupportRate}% (
                  {previewSummary.independentCount + previewSummary.supportedCount}/
                  {previewSummary.validCount} {unitLabel})
                </strong>
              </div>
              <span className="eval-preview-formula">
                Tính trên {previewSummary.validCount} {unitLabel} đã quan sát (
                {previewSummary.independentCount} tự làm + {previewSummary.supportedCount} hỗ trợ +{' '}
                {previewSummary.notYetCount} chưa đạt)
                {previewSummary.unobservedCount > 0
                  ? ` · ${previewSummary.unobservedCount} ${unitLabel} chưa quan sát không tính vào mẫu số`
                  : ''}
                .
              </span>
              {previewSummary.isPartial ? (
                <span className="eval-preview-formula">
                  Dữ liệu một phần (có {previewSummary.unobservedCount} {unitLabel} chưa quan sát)
                </span>
              ) : null}
            </>
          )}
        </div>
      ) : null}

      {error ? (
        <p className="error-text" role="alert">
          {error}
        </p>
      ) : null}

      {!hideActions ? (
        <div className="mobile-card-actions">
          {onCancel ? (
            <Button variant="secondary" onClick={onCancel}>
              Hủy
            </Button>
          ) : null}
          <Button onClick={handleSave}>
            <Check size={16} aria-hidden="true" />
            Lưu kết quả đo
          </Button>
        </div>
      ) : null}
    </div>
  );

  return hideActions ? content : <Card>{content}</Card>;
}
