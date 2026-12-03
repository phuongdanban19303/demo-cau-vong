import { useState } from 'react';
import { ArrowLeft, ArrowRight, Check, CheckCircle2, Sparkles } from 'lucide-react';
import { MotionConfig, motion } from 'framer-motion';
import { PROBLEM_DOMAINS, type ProblemId } from '@/features/assessment';
import type { SlotTimeWindow } from '@/types/care';
import {
  AnimatedSceneBanner,
  Badge,
  Button,
  Card,
  CategoryIcon,
  ProgressBar,
} from '@/components/ui';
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
const DOMAIN_COUNT = PROBLEM_DOMAINS.length;
const TOTAL_STEPS = DOMAIN_COUNT + 1;

const DOMAIN_SHORT_TAB_LABELS: Record<ProblemId, string> = {
  communication: 'Giao tiếp',
  repetitive: 'Lặp lại',
  sensory: 'Giác quan',
  'feeding-gi': 'Ăn uống',
  'emotion-sleep': 'Giấc ngủ',
  'loud-force': 'Mạnh tay',
  'self-injury': 'Tự đau',
};

/**
 * Step-by-step symptom & preset setup wizard matching ChildProfileEditor UX:
 * - Compact hero with progress bar and 8-pill stepper (7 domains + Preset roadmap)
 * - 1 domain card per screen with QuestionHeader and quick jump to recommendations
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
  const [activeStep, setActiveStep] = useState<number>(1);
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>(initialSymptoms);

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
    setSelectedSymptoms((prev) =>
      prev.includes(symptom) ? prev.filter((item) => item !== symptom) : [...prev, symptom]
    );
  };

  const activeDomain = activeStep <= DOMAIN_COUNT ? PROBLEM_DOMAINS[activeStep - 1] : undefined;
  const activeDomainSelectedCount = activeDomain
    ? activeDomain.symptoms.filter((s) => selectedSymptoms.includes(s)).length
    : 0;

  return (
    <MotionConfig reducedMotion="user">
      <section aria-label="Thiết lập luyện tập" className="mobile-stack profile-editor-page">
        <Card className="profile-editor-hero profile-editor-hero--compact">
          <div className="profile-editor-hero__top">
            {onCancel ? (
              <Button variant="secondary" className="profile-editor-back-btn" onClick={onCancel}>
                <ArrowLeft size={16} aria-hidden="true" />
                Quay lại
              </Button>
            ) : (
              <span className="profile-editor-hero__kicker">Thiết lập lộ trình</span>
            )}
            <Badge tone={selectedSymptoms.length > 0 ? 'success' : 'info'}>
              <Sparkles size={13} aria-hidden="true" />
              Đã chọn {selectedSymptoms.length} dấu hiệu
            </Badge>
          </div>

          <div className="profile-editor-hero__lead">
            <div className="profile-editor-hero__copy">
              <h2>Chọn dấu hiệu &amp; lộ trình cho {childDisplay}</h2>
              <p className="profile-editor-hero__sub">
                Chạm từng nhóm ngắn để gợi ý lộ trình chơi học linh hoạt mỗi ngày.
              </p>
            </div>
            <AnimatedSceneBanner scene="wizard" compact />
          </div>

          <ProgressBar
            value={activeStep}
            max={TOTAL_STEPS}
            label={
              activeStep <= DOMAIN_COUNT
                ? `Nhóm ${activeStep} / ${DOMAIN_COUNT}`
                : 'Bước cuối: Chọn lộ trình'
            }
          />

          <div
            className="training-stepper-bar"
            role="tablist"
            aria-label="Các bước chọn dấu hiệu và lộ trình"
          >
            {PROBLEM_DOMAINS.map((domain, idx) => {
              const stepNum = idx + 1;
              const isCurrent = activeStep === stepNum;
              const isDone = domain.symptoms.some((s) => selectedSymptoms.includes(s));
              return (
                <button
                  key={domain.id}
                  type="button"
                  role="tab"
                  aria-selected={isCurrent}
                  className={`profile-stepper-pill ${isCurrent ? 'is-active' : ''} ${
                    isDone ? 'is-done' : ''
                  }`}
                  onClick={() => setActiveStep(stepNum)}
                >
                  <span className="profile-stepper-pill__num">
                    {isDone ? <Check size={12} aria-hidden="true" /> : stepNum}
                  </span>
                  <span className="profile-stepper-pill__label">
                    {DOMAIN_SHORT_TAB_LABELS[domain.id]}
                  </span>
                </button>
              );
            })}

            <button
              type="button"
              role="tab"
              aria-selected={activeStep === TOTAL_STEPS}
              className={`profile-stepper-pill ${activeStep === TOTAL_STEPS ? 'is-active' : ''} ${
                selectedSymptoms.length > 0 ? 'is-done' : ''
              }`}
              onClick={() => setActiveStep(TOTAL_STEPS)}
            >
              <span className="profile-stepper-pill__num">
                {selectedSymptoms.length > 0 ? <Check size={12} aria-hidden="true" /> : TOTAL_STEPS}
              </span>
              <span className="profile-stepper-pill__label">Lộ trình</span>
            </button>
          </div>
        </Card>

        <motion.div
          key={activeStep}
          initial={{ opacity: 0, x: 14 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
        >
          {activeDomain ? (
            <Card className={`profile-editor-card domain-${activeDomain.id}`}>
              <div className="profile-editor-q-head">
                <div className="profile-editor-q-head__top">
                  <span className="profile-editor-q-badge">
                    Nhóm {activeStep}/{DOMAIN_COUNT}
                  </span>
                  <span
                    className={`profile-editor-q-status ${
                      activeDomainSelectedCount > 0 ? 'is-done' : 'is-pending'
                    }`}
                  >
                    {activeDomainSelectedCount > 0 ? (
                      <>
                        <CheckCircle2 size={14} aria-hidden="true" />
                        <span>Đã chọn ({activeDomainSelectedCount})</span>
                      </>
                    ) : (
                      <span>Tùy chọn</span>
                    )}
                  </span>
                </div>
                <h3 className="profile-editor-q-title training-step-title">
                  <CategoryIcon name={activeDomain.id} size={17} />
                  <span>{activeDomain.shortTitle}</span>
                </h3>
              </div>

              <p className="training-setup__hint">
                Chọn biểu hiện {childDisplay} đang gặp (có thể bỏ qua nếu không có):
              </p>

              <div
                className="profile-editor-pills"
                role="group"
                aria-label={activeDomain.shortTitle}
              >
                {activeDomain.symptoms.map((symptom) => {
                  const active = selectedSymptoms.includes(symptom);
                  return (
                    <button
                      key={symptom}
                      type="button"
                      aria-pressed={active}
                      className={`pill-btn ${active ? 'pill-btn--active' : ''}`}
                      onClick={() => toggleSymptom(symptom)}
                    >
                      {symptom}
                    </button>
                  );
                })}
              </div>
            </Card>
          ) : (
            <Card className="profile-editor-card">
              <div className="profile-editor-q-head">
                <div className="profile-editor-q-head__top">
                  <span className="profile-editor-q-badge">
                    Bước {TOTAL_STEPS}/{TOTAL_STEPS}
                  </span>
                  <span
                    className={`profile-editor-q-status ${
                      selectedSymptoms.length > 0 ? 'is-done' : 'is-pending'
                    }`}
                  >
                    {selectedSymptoms.length > 0 ? (
                      <>
                        <CheckCircle2 size={14} aria-hidden="true" />
                        <span>Sẵn sàng ({selectedSymptoms.length} dấu hiệu)</span>
                      </>
                    ) : (
                      <span>Chưa chọn dấu hiệu</span>
                    )}
                  </span>
                </div>
                <h3 className="profile-editor-q-title">Chọn lộ trình có sẵn cho {childDisplay}</h3>
              </div>

              {selectedSymptoms.length === 0 ? (
                <div className="mobile-empty-box">
                  <p className="training-setup__hint">
                    Hãy chạm chọn ít nhất 1 biểu hiện ở các nhóm trên để hệ thống gợi ý lộ trình phù
                    hợp nhất.
                  </p>
                  <Button variant="secondary" onClick={() => setActiveStep(1)}>
                    Quay lại chọn dấu hiệu
                  </Button>
                </div>
              ) : (
                <>
                  <p className="training-setup__hint">
                    Các lộ trình được xếp theo dấu hiệu đã chọn — gia đình chơi học linh hoạt mọi
                    lúc trong ngày.
                  </p>
                  <div
                    className="training-preset-list"
                    role="list"
                    aria-label="Danh sách lộ trình có sẵn"
                  >
                    {presetCandidates.map((preset, index) => {
                      const isTopMatch =
                        preset.id === recommendedPresetId ||
                        (index === 0 &&
                          preset.targetProblems.some((id) => matchedProblemIds.includes(id)));
                      const overlapDomains = preset.targetProblems.filter((id) =>
                        matchedProblemIds.includes(id)
                      );
                      return (
                        <article
                          key={preset.id}
                          role="listitem"
                          className={`training-preset-card ${
                            isTopMatch ? 'training-preset-card--recommended' : ''
                          }`}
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
                </>
              )}
            </Card>
          )}
        </motion.div>

        <Card className="profile-editor-save-bar">
          <div className="profile-wizard-actions">
            {activeStep > 1 ? (
              <Button variant="secondary" onClick={() => setActiveStep((prev) => prev - 1)}>
                <ArrowLeft size={15} aria-hidden="true" />
                Bước trước
              </Button>
            ) : null}

            {activeStep < TOTAL_STEPS ? (
              <Button
                className="profile-wizard-next-btn"
                onClick={() => setActiveStep((prev) => prev + 1)}
              >
                Tiếp theo
                <ArrowRight size={15} aria-hidden="true" />
              </Button>
            ) : null}
          </div>

          {activeStep < TOTAL_STEPS && selectedSymptoms.length > 0 ? (
            <Button
              variant="secondary"
              className="settings-card__cta"
              onClick={() => setActiveStep(TOTAL_STEPS)}
            >
              <Sparkles size={15} aria-hidden="true" />
              Xem lộ trình gợi ý ({selectedSymptoms.length})
            </Button>
          ) : null}
        </Card>
      </section>
    </MotionConfig>
  );
}
