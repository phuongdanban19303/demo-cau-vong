import { useState } from 'react';
import { ArrowRight, Check, ShieldAlert, Sparkles } from 'lucide-react';
import { Button, CategoryIcon } from '@/components/ui';
import { DEMO_PRESETS, PROBLEM_DOMAINS } from '../data/problems.data';
import type { PriorityLevel, ProblemId, SelectedProblem } from '../types/problem.types';

export interface ProblemSelectorProps {
  selectedProblems: SelectedProblem[];
  onToggleProblem: (id: ProblemId) => void;
  onChangePriority: (id: ProblemId, priority: PriorityLevel) => void;
  onApplyPreset: (problemIds: ProblemId[]) => void;
  onNext: () => void;
}

const PRIORITY_LABELS: Record<PriorityLevel, string> = {
  mild: 'Nhẹ',
  moderate: 'Trung bình',
  high: 'Ưu tiên cao',
};

export function ProblemSelector({
  selectedProblems,
  onToggleProblem,
  onChangePriority,
  onApplyPreset,
  onNext,
}: ProblemSelectorProps) {
  const [validationError, setValidationError] = useState('');

  const handleContinue = () => {
    if (selectedProblems.length === 0) {
      setValidationError('Vui lòng chọn ít nhất 1 vấn đề để tiếp tục.');
      return;
    }
    setValidationError('');
    onNext();
  };

  return (
    <section
      aria-label="Nhận diện vấn đề của trẻ"
      style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}
    >
      <div className="section-header">
        <div>
          <h2>Bước 1: Con đang gặp khó khăn ở nhóm nào?</h2>
          <p>Chạm trực tiếp vào thẻ để chọn 1 hoặc nhiều vấn đề cần ưu tiên.</p>
        </div>
        <span className="inline-note" role="note">
          <ShieldAlert size={15} color="#0284c7" aria-hidden="true" />
          Hỗ trợ giáo dục tại nhà — <strong>không thay thế chẩn đoán y khoa</strong>
        </span>
      </div>

      <div className="bento-grid">
        {PROBLEM_DOMAINS.map((domain) => {
          const isSelected = selectedProblems.some((item) => item.id === domain.id);

          return (
            <button
              key={domain.id}
              type="button"
              aria-pressed={isSelected}
              className={`problem-card domain-${domain.id} ${isSelected ? 'problem-card--selected' : ''}`}
              onClick={() => {
                setValidationError('');
                onToggleProblem(domain.id);
              }}
            >
              <div className="problem-card__head">
                <div style={{ display: 'flex', gap: '0.65rem', alignItems: 'flex-start' }}>
                  <div className="problem-card__icon">
                    <CategoryIcon name={domain.id} size={20} />
                  </div>
                  <div>
                    <h3 style={{ fontSize: '0.96rem', fontWeight: 700, lineHeight: 1.3 }}>
                      {domain.title}
                    </h3>
                    <p
                      style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: 2 }}
                    >
                      {domain.parentBenefit}
                    </p>
                  </div>
                </div>
                <span className="problem-card__check" aria-hidden="true">
                  <Check size={14} strokeWidth={3} />
                </span>
              </div>

              <div className="chip-list">
                {domain.symptoms.map((symptom) => (
                  <span key={symptom} className="chip">
                    {symptom}
                  </span>
                ))}
              </div>
            </button>
          );
        })}

        <div className="preset-card">
          <div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem',
                fontWeight: 700,
                fontSize: '0.95rem',
                color: '#0369a1',
              }}
            >
              <Sparkles size={17} aria-hidden="true" />
              Hồ sơ Demo nhanh
            </div>
            <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: 2 }}>
              Chọn nhanh combo tình huống thường gặp để trải nghiệm trọn luồng.
            </p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
            {DEMO_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                className="preset-btn"
                onClick={() => {
                  setValidationError('');
                  onApplyPreset(preset.problemIds);
                }}
              >
                <span>
                  {preset.label}
                  <span
                    style={{
                      display: 'block',
                      fontSize: '0.72rem',
                      fontWeight: 500,
                      color: 'var(--text-secondary)',
                    }}
                  >
                    {preset.description}
                  </span>
                </span>
                <ArrowRight size={14} color="#0284c7" aria-hidden="true" />
              </button>
            ))}
          </div>
        </div>
      </div>

      {validationError ? <p className="error-text">{validationError}</p> : null}

      <div className="sticky-action-bar">
        <div className="selected-summary">
          <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
            Đã chọn ({selectedProblems.length}):
          </span>
          {selectedProblems.length === 0 ? (
            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
              Chưa chọn nhóm nào
            </span>
          ) : (
            selectedProblems.map((item) => {
              const domain = PROBLEM_DOMAINS.find((d) => d.id === item.id);
              return (
                <span key={item.id} className={`selected-tag domain-${item.id}`}>
                  <CategoryIcon name={item.id} size={13} />
                  {domain?.shortTitle}
                  <select
                    aria-label={`Mức độ ${domain?.shortTitle}`}
                    value={item.priority}
                    onChange={(e) => onChangePriority(item.id, e.target.value as PriorityLevel)}
                  >
                    {(Object.keys(PRIORITY_LABELS) as PriorityLevel[]).map((lvl) => (
                      <option key={lvl} value={lvl}>
                        {PRIORITY_LABELS[lvl]}
                      </option>
                    ))}
                  </select>
                </span>
              );
            })
          )}
        </div>

        <Button onClick={handleContinue}>
          Tiếp tục: Xem Học liệu ({selectedProblems.length})
          <ArrowRight size={16} aria-hidden="true" />
        </Button>
      </div>
    </section>
  );
}
