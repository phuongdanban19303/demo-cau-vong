import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CalendarClock,
  Check,
  CheckCircle2,
  Clock,
  Sparkles,
} from 'lucide-react';
import { PROBLEM_DOMAINS, type ProblemId } from '@/features/assessment';
import type { SlotTimeWindow } from '@/types/care';
import { Badge, Button, Card, CategoryIcon, PlayfulSticker } from '@/components/ui';
import {
  DEFAULT_SLOT_TIME_WINDOWS,
  getMatchedPresetRoadmaps,
  TIME_SLOTS,
} from '../data/roadmaps.data';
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

function buildInitialWindows(
  initial?: Partial<Record<TimeSlot, SlotTimeWindow>>
): Record<TimeSlot, SlotTimeWindow> {
  return {
    morning: initial?.morning ?? { ...DEFAULT_SLOT_TIME_WINDOWS.morning },
    noon: initial?.noon ?? { ...DEFAULT_SLOT_TIME_WINDOWS.noon },
    afternoon: initial?.afternoon ?? { ...DEFAULT_SLOT_TIME_WINDOWS.afternoon },
    evening: initial?.evening ?? { ...DEFAULT_SLOT_TIME_WINDOWS.evening },
  };
}

/**
 * 3-step guided setup:
 * 1) Parents check child's observed issues across all 7 research domains.
 * 2) Parents select free sessions (Sáng / Trưa / Chiều / Tối) and enter exact clock windows.
 * 3) Parents choose one curated 4-week Preset Roadmap matched from child's problems.
 */
export function TrainingSetupWizard({
  childName,
  initialSymptoms = [],
  initialPreferredSlots = ['evening'],
  initialSlotTimeWindows,
  initialProblemHints = [],
  initialPresetId,
  onCancel,
  onComplete,
}: TrainingSetupWizardProps) {
  const [step, setStep] = useState<'symptoms' | 'slots' | 'presets'>('symptoms');
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>(initialSymptoms);
  const [preferredSlots, setPreferredSlots] = useState<TimeSlot[]>(
    initialPreferredSlots.length > 0 ? initialPreferredSlots : ['evening']
  );
  const [slotWindows, setSlotWindows] = useState<Record<TimeSlot, SlotTimeWindow>>(() =>
    buildInitialWindows(initialSlotTimeWindows)
  );
  const [error, setError] = useState('');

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

  const toggleSlot = (slot: TimeSlot) => {
    setError('');
    setPreferredSlots((prev) =>
      prev.includes(slot) ? prev.filter((item) => item !== slot) : [...prev, slot]
    );
  };

  const updateSlotTime = (slot: TimeSlot, field: 'start' | 'end', value: string) => {
    setError('');
    setSlotWindows((prev) => ({
      ...prev,
      [slot]: {
        ...prev[slot],
        [field]: value,
      },
    }));
  };

  if (step === 'symptoms') {
    return (
      <section aria-label="Thiết lập luyện tập" className="mobile-stack">
        <Card className="training-setup-card">
          <div className="progress-card-head">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
              <CheckCircle2 size={18} color="#0284c7" aria-hidden="true" />
              <h2 style={{ fontSize: '1.08rem', fontWeight: 800 }}>
                Bước 1/3: Chọn vấn đề {childDisplay} đang gặp
              </h2>
            </div>
            <Badge tone="info">Đã chọn {selectedSymptoms.length}</Badge>
          </div>
          <p className="training-setup__hint">
            Chạm chọn các biểu hiện cần cải thiện (kể cả ăn uống, giấc ngủ, ồn ào hay tự làm đau).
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
                setStep('slots');
              }}
            >
              Tiếp theo: Chọn giờ rảnh
              <ArrowRight size={16} aria-hidden="true" />
            </Button>
          </div>
        </Card>
      </section>
    );
  }

  if (step === 'slots') {
    return (
      <section aria-label="Thiết lập luyện tập" className="mobile-stack">
        <Card className="training-setup-card">
          <div className="progress-card-head">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
              <CalendarClock size={18} color="#0284c7" aria-hidden="true" />
              <h2 style={{ fontSize: '1.08rem', fontWeight: 800 }}>
                Bước 2/3: Điền khung giờ rảnh chơi cùng {childDisplay}
              </h2>
            </div>
            <Badge tone="info">Chỉ cho bài hẹn giờ</Badge>
          </div>

          <div className="inline-note" role="note">
            <Clock size={16} color="#0284c7" aria-hidden="true" />
            <span>
              Khung giờ rảnh chỉ áp dụng cho bài cần hẹn giờ chơi cùng con. Các việc sinh hoạt (bữa
              ăn, góc yên tĩnh) được xếp <strong>linh hoạt cả ngày</strong>.
            </span>
          </div>

          <div className="training-slot-rows" role="group" aria-label="Chọn khung giờ rảnh">
            {TIME_SLOTS.map((slot) => {
              const active = preferredSlots.includes(slot.key);
              const win = slotWindows[slot.key];
              return (
                <div
                  key={slot.key}
                  className={`training-slot-row ${active ? 'training-slot-row--active' : ''}`}
                >
                  <button
                    type="button"
                    aria-pressed={active}
                    className={`pill-btn training-slot-pill ${active ? 'pill-btn--active' : ''}`}
                    onClick={() => toggleSlot(slot.key)}
                  >
                    <PlayfulSticker name={slot.key} size={22} />
                    <span>Buổi {slot.label}</span>
                  </button>

                  {active ? (
                    <div className="training-time-range">
                      <label className="training-time-field">
                        <span>Từ</span>
                        <input
                          type="time"
                          aria-label={`Giờ bắt đầu Buổi ${slot.label}`}
                          value={win.start}
                          onChange={(e) => updateSlotTime(slot.key, 'start', e.target.value)}
                        />
                      </label>
                      <label className="training-time-field">
                        <span>Đến</span>
                        <input
                          type="time"
                          aria-label={`Giờ kết thúc Buổi ${slot.label}`}
                          value={win.end}
                          onChange={(e) => updateSlotTime(slot.key, 'end', e.target.value)}
                        />
                      </label>
                    </div>
                  ) : (
                    <span className="training-slot-off-hint">Chạm để chọn giờ rảnh</span>
                  )}
                </div>
              );
            })}
          </div>

          {error ? (
            <p className="error-text" role="alert">
              {error}
            </p>
          ) : null}

          <div className="step-footer">
            <Button
              variant="secondary"
              onClick={() => {
                setError('');
                setStep('symptoms');
              }}
            >
              <ArrowLeft size={16} aria-hidden="true" />
              Quay lại chọn biểu hiện
            </Button>
            <Button
              onClick={() => {
                if (preferredSlots.length === 0) {
                  setError('Hãy chọn ít nhất 1 buổi rảnh (Sáng, Trưa, Chiều hoặc Tối).');
                  return;
                }
                for (const s of preferredSlots) {
                  const win = slotWindows[s];
                  if (!win.start || !win.end || win.start >= win.end) {
                    const meta = TIME_SLOTS.find((item) => item.key === s);
                    setError(`Giờ kết thúc của Buổi ${meta?.label ?? s} cần muộn hơn giờ bắt đầu.`);
                    return;
                  }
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

  const chosenWindows: Partial<Record<TimeSlot, SlotTimeWindow>> = {};
  for (const s of preferredSlots) {
    chosenWindows[s] = { ...slotWindows[s] };
  }

  return (
    <section aria-label="Thiết lập luyện tập" className="mobile-stack">
      <Card className="training-setup-card">
        <div className="progress-card-head">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
            <Sparkles size={18} color="#0284c7" aria-hidden="true" />
            <h2 style={{ fontSize: '1.08rem', fontWeight: 800 }}>
              Bước 3/3: Chọn lộ trình có sẵn cho {childDisplay}
            </h2>
          </div>
          <Badge tone="success">Lộ trình chuẩn hóa</Badge>
        </div>

        <p className="training-setup__hint">
          Các lộ trình có sẵn bên dưới đã được sắp theo vấn đề của bé — bố mẹ chỉ cần chạm chọn lộ
          trình phù hợp, sau đó có thể chỉnh giờ tập hoặc xóa từng bài.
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
                      preferredSlots,
                      slotTimeWindows: chosenWindows,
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
          <Button variant="secondary" onClick={() => setStep('slots')}>
            <ArrowLeft size={16} aria-hidden="true" />
            Quay lại chỉnh giờ rảnh
          </Button>
        </div>
      </Card>
    </section>
  );
}
