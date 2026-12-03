import { useState } from 'react';
import { ArrowLeft, ArrowRight, Check, CheckCircle2, Sparkles } from 'lucide-react';
import { PROBLEM_DOMAINS, type ProblemId } from '@/features/assessment';
import type { SlotTimeWindow } from '@/types/care';
import { Badge, Button, Card, CategoryIcon } from '@/components/ui';
import { getMatchedPresetRoadmaps } from '../data/roadmaps.data';
import type { TimeSlot } from '../types/roadmap.types';

export interface TrainingSetupResult {
  symptoms: string[];
  preferredSlots: TimeSlot[];
  slotTimeWindows: Partial<Record<TimeSlot, SlotTimeWindow>>;
  presetId: string;
}

export interface TrainingSetupWizardProps {
  childName?: string;
  initialSymptoms?: string[];
  initialPreferredSlots?: TimeSlot[];
  initialSlotTimeWindows?: Partial<Record<TimeSlot, SlotTimeWindow>>;
  initialProblemHints?: ProblemId[];
  initialPresetId?: string;
  onCancel?: () => void;
  onComplete: (result: TrainingSetupResult) => void;
}

const FLEXIBLE_SLOTS: TimeSlot[] = ['morning', 'noon', 'afternoon', 'evening'];

/**
 * 2-step guided setup:
 * 1) Parents check child's observed issues across all 7 research domains.
 * 2) Parents choose one curated 4-week Preset Roadmap matched from child's problems (flexible anytime).
 */
export function TrainingSetupWizard({
  childName,
  initialSymptoms = [],
  initialPreferredSlots,
  initialProblemHints = [],
  initialPresetId,
  onCancel,
  onComplete,
}: TrainingSetupWizardProps) {
  const [step, setStep] = useState<'symptoms' | 'presets'>('symptoms');
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>(initialSymptoms);
  const [error, setError] = useState('');

  const flexiblePreferredSlots =
    initialPreferredSlots && initialPreferredSlots.length > 0
      ? initialPreferredSlots
      : FLEXIBLE_SLOTS;

  const childDisplay = childName?.trim() || 'con';

  const matchedProblemIds: ProblemId[] = Array.from(
    new Set([
      ...PROBLEM_DOMAINS.filter((domain) =>
        domain.symptoms.some((symptom) => selectedSymptoms.includes(symptom))
      ).map((domain) => domain.id),
      ...(selectedSymptoms.length === 0 ? initialProblemHints : []),
    ])
  );

  const presetCandidates = getMatchedPresetRoadmaps(matchedProblemIds);
  const recommendedPresetId = initialPresetId ?? presetCandidates[0]?.id ?? 'preset-custom-matched';

  const toggleSymptom = (symptom: string) => {
    setError('');
    setSelectedSymptoms((prev) =>
      prev.includes(symptom) ? prev.filter((item) => item !== symptom) : [...prev, symptom]
    );
  };

  if (step === 'symptoms') {
    return (
      <section aria-label="Thiết lập luyện tập" className="mobile-stack">
        <Card className="training-setup-card">
          <div className="progress-card-head">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
              <CheckCircle2 size={18} color="#0284c7" aria-hidden="true" />
              <h2 style={{ fontSize: '1.08rem', fontWeight: 800 }}>
                Bước 1/2: Chọn vấn đề {childDisplay} đang gặp
              </h2>
            </div>
            <Badge tone="info">Đã chọn {selectedSymptoms.length}</Badge>
          </div>
          <p className="training-setup__hint">
            Chạm chọn các biểu hiện cần cải thiện — gia đình có thể chơi và học linh hoạt bất cứ lúc
            nào trong ngày.
          </p>

          <div className="training-symptom-groups">
            {PROBLEM_DOMAINS.map((domain) => (
              <div key={domain.id} className={`training-symptom-group domain-${domain.id}`}>
                <div className="training-symptom-group__head">
                  <CategoryIcon name={domain.id} size={15} />
                  <strong>{domain.shortTitle}</strong>
                </div>
                <div className="pill-group" role="group" aria-label={domain.shortTitle}>
                  {domain.symptoms.map((symptom) => {
                    const active = selectedSymptoms.includes(symptom);
                    return (
                      <button
                        key={symptom}
                        type="button"
                        aria-pressed={active}
                        className={`pill-btn pill-btn--sm ${active ? 'pill-btn--active' : ''}`}
                        onClick={() => toggleSymptom(symptom)}
                      >
                        {symptom}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {error ? (
            <p className="error-text" role="alert">
              {error}
            </p>
          ) : null}

          <div className="step-footer">
            {onCancel ? (
              <Button variant="secondary" onClick={onCancel}>
                Hủy
              </Button>
            ) : null}
            <Button
              onClick={() => {
                if (selectedSymptoms.length === 0) {
                  setError('Hãy chạm chọn ít nhất 1 biểu hiện của bé để gợi ý lộ trình có sẵn.');
                  return;
                }
                setError('');
                setStep('presets');
              }}
            >
              Tiếp theo: Chọn lộ trình có sẵn
              <ArrowRight size={16} aria-hidden="true" />
            </Button>
          </div>
        </Card>
      </section>
    );
  }

  return (
    <section aria-label="Thiết lập luyện tập" className="mobile-stack">
      <Card className="training-setup-card">
        <div className="progress-card-head">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
            <Sparkles size={18} color="#0284c7" aria-hidden="true" />
            <h2 style={{ fontSize: '1.08rem', fontWeight: 800 }}>
              Bước 2/2: Chọn lộ trình có sẵn cho {childDisplay}
            </h2>
          </div>
          <Badge tone="success">Chơi học mọi lúc</Badge>
        </div>

        <p className="training-setup__hint">
          Các lộ trình dưới đây được sắp theo vấn đề của bé — bố mẹ có thể cùng con chơi học bất cứ
          lúc nào trong ngày.
        </p>

        <div className="training-preset-list" role="list" aria-label="Danh sách lộ trình có sẵn">
          {presetCandidates.map((preset, index) => {
            const isTopMatch =
              preset.id === recommendedPresetId ||
              (index === 0 && preset.targetProblems.some((id) => matchedProblemIds.includes(id)));
            const overlapDomains = preset.targetProblems.filter((id) =>
              matchedProblemIds.includes(id)
            );
            return (
              <article
                key={preset.id}
                role="listitem"
                className={`training-preset-card ${isTopMatch ? 'training-preset-card--recommended' : ''}`}
              >
                <div className="training-preset-card__head">
                  <div className="training-preset-card__badges">
                    <Badge tone={isTopMatch ? 'success' : 'info'}>
                      {isTopMatch ? 'Phù hợp nhất với bé' : preset.highlightCountText}
                    </Badge>
                    <Badge tone="neutral">{preset.durationLabel}</Badge>
                  </div>
                  <strong className="training-preset-card__title">{preset.title}</strong>
                  <p className="training-preset-card__sub">{preset.subtitle}</p>
                  {overlapDomains.length > 0 ? (
                    <div className="training-preset-card__domains">
                      {overlapDomains.slice(0, 4).map((pid) => {
                        const d = PROBLEM_DOMAINS.find((item) => item.id === pid);
                        return d ? (
                          <Badge key={pid} tone="neutral">
                            <CategoryIcon name={pid} size={11} />
                            {d.shortTitle}
                          </Badge>
                        ) : null;
                      })}
                    </div>
                  ) : null}
                </div>
                <Button
                  className="training-preset-card__btn"
                  onClick={() =>
                    onComplete({
                      symptoms: selectedSymptoms,
                      preferredSlots: flexiblePreferredSlots,
                      slotTimeWindows: {},
                      presetId: preset.id,
                    })
                  }
                >
                  <Check size={15} aria-hidden="true" />
                  Áp dụng lộ trình này
                </Button>
              </article>
            );
          })}
        </div>

        <div className="step-footer">
          <Button variant="secondary" onClick={() => setStep('symptoms')}>
            <ArrowLeft size={16} aria-hidden="true" />
            Quay lại chọn biểu hiện
          </Button>
        </div>
      </Card>
    </section>
  );
}
