import { useState } from 'react';
import { MotionConfig, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Baby,
  Calendar,
  CalendarCheck2,
  Check,
  CheckCircle2,
  Edit3,
  Sparkles,
  User,
} from 'lucide-react';
import {
  ADULT_SUPPORT_OPTIONS,
  COMMUNICATION_LEVEL_OPTIONS,
  PROBLEM_DOMAINS,
  VISUAL_SUPPORT_OPTIONS,
  getSelectedCommunicationLevels,
  toggleCommunicationLevel,
} from '@/features/assessment';
import {
  calculateChildAgeFromBirthDate,
  formatIsoDateForDisplay,
  getAgeGroupLabel,
} from '@/features/auth';
import {
  AnimatedSceneBanner,
  Badge,
  Button,
  Card,
  ChildGenderSelector,
  DateDdMmYyyyInput,
  ImeInput,
  Modal,
  ProgressBar,
  getChildGenderLabel,
} from '@/components/ui';
import type {
  AdultSupportPreference,
  AutismSupportLevel,
  ChildGender,
  ChildProfile,
  CommunicationLevel,
  ProblemId,
  TimeSlot,
  VisualSupportLevel,
} from '@/types/care';
import type { JourneyReadinessInput } from '@/types/parentJourney';
import {
  changeJourneyStage,
  updateCapabilitiesDraft,
  updateConcernsDraft,
  updateGoalsDraft,
  updateProfileAboutDraft,
} from '../services/journeyDraft';
import {
  areCapabilitiesComplete,
  getAvailableSkillGoalsForConcerns,
  isValidBirthYear,
  validateGoalsSelection,
} from '../services/journeyReadiness';

export interface ChildProfileEditorProps {
  initialInput: JourneyReadinessInput;
  isEditing?: boolean;
  onSave: (nextInput: JourneyReadinessInput) => void;
  onSaveIdentity?: (nextProfile: ChildProfile) => void;
  onBack?: () => void;
}

type WizardStep = 1 | 2 | 3 | 4 | 5;

const WIZARD_STEPS: ReadonlyArray<{ step: WizardStep; shortLabel: string }> = [
  { step: 1, shortLabel: 'Mức hỗ trợ' },
  { step: 2, shortLabel: 'Kỹ năng' },
  { step: 3, shortLabel: 'Giao tiếp' },
  { step: 4, shortLabel: 'Đồng hành' },
  { step: 5, shortLabel: 'Mục tiêu' },
];

const AUTISM_SUPPORT_LEVEL_OPTIONS: ReadonlyArray<{
  id: AutismSupportLevel;
  title: string;
  description: string;
}> = [
  {
    id: 'level-1',
    title: 'Mức 1 · Cần hỗ trợ nhẹ',
    description: 'Con tự lập nhiều việc, cần hỗ trợ thêm giao tiếp và chuyển tiếp.',
  },
  {
    id: 'level-2',
    title: 'Mức 2 · Cần hỗ trợ vừa',
    description: 'Con cần đồng hành thường xuyên trong giao tiếp, giác quan và sinh hoạt.',
  },
  {
    id: 'level-3',
    title: 'Mức 3 · Cần hỗ trợ nhiều',
    description: 'Con cần bố mẹ hỗ trợ sát từng bước trong sinh hoạt và an toàn.',
  },
];

const SLOT_OPTIONS: ReadonlyArray<{ id: TimeSlot; label: string }> = [
  { id: 'morning', label: 'Sáng' },
  { id: 'noon', label: 'Trưa' },
  { id: 'afternoon', label: 'Chiều' },
  { id: 'evening', label: 'Tối' },
];

function QuestionHeader({ step, title, done }: { step: WizardStep; title: string; done: boolean }) {
  return (
    <div className="profile-editor-q-head">
      <div className="profile-editor-q-head__top">
        <span className="profile-editor-q-step">Câu {step}/5</span>
        <span
          className={`profile-editor-q-status ${done ? 'is-done' : 'is-pending'}`}
          aria-live="polite"
        >
          {done ? (
            <>
              <CheckCircle2 size={14} aria-hidden="true" />
              <span>Đã chọn</span>
            </>
          ) : (
            <span>Chưa chọn</span>
          )}
        </span>
      </div>
      <h3 className="profile-editor-q-title">{title}</h3>
    </div>
  );
}

export function ChildProfileEditor({
  initialInput,
  isEditing = false,
  onSave,
  onSaveIdentity,
  onBack,
}: ChildProfileEditorProps) {
  const [draft, setDraft] = useState<JourneyReadinessInput>(initialInput);
  const [activeStep, setActiveStep] = useState<WizardStep>(1);
  const [identityModalOpen, setIdentityModalOpen] = useState(false);
  const [identityDraft, setIdentityDraft] = useState<{
    name: string;
    birthDate: string;
    companionName: string;
    gender?: ChildGender;
  }>({
    name: initialInput.onboarding.profileDraft.name,
    birthDate: initialInput.onboarding.profileDraft.birthDate ?? '',
    companionName: initialInput.onboarding.profileDraft.companionName,
    gender: initialInput.onboarding.profileDraft.gender,
  });
  const [identityError, setIdentityError] = useState<string | null>(null);

  const profile = draft.onboarding.profileDraft;
  const { journey, onboarding } = draft;

  const ageSummary = profile.birthDate ? calculateChildAgeFromBirthDate(profile.birthDate) : null;
  const ageGroupLabel = getAgeGroupLabel(ageSummary?.ageGroup ?? profile.ageGroup);
  const genderLabel = getChildGenderLabel(profile.gender);

  const modalAgeSummary = identityDraft.birthDate
    ? calculateChildAgeFromBirthDate(identityDraft.birthDate)
    : null;

  const availableGoals = getAvailableSkillGoalsForConcerns(journey.concernIds);
  const goalCheck = validateGoalsSelection(onboarding.draftSelectedGoalIds, journey.concernIds);

  const hasValidIdentity =
    profile.name.trim().length > 0 &&
    ((ageSummary?.valid && ageSummary.isSupportedAge) || isValidBirthYear(profile.birthYear));
  const selectedCommLevels = getSelectedCommunicationLevels(onboarding.draftCapabilities);
  const q1Done = Boolean(profile.autismSupportLevel);
  const q2Done = journey.concernIds.length > 0;
  const q3Done = selectedCommLevels.length > 0;
  const q4Done =
    onboarding.draftCapabilities.visualSupport !== 'unknown' &&
    onboarding.draftCapabilities.adultSupport !== 'unknown';
  const q5Done = goalCheck.valid && profile.preferredSlots.length > 0;

  const stepCompletion: Record<WizardStep, boolean> = {
    1: q1Done,
    2: q2Done,
    3: q3Done,
    4: q4Done,
    5: q5Done,
  };

  const answeredCount = [q1Done, q2Done, q3Done, q4Done, q5Done].filter(Boolean).length;
  const canSave = hasValidIdentity && q1Done && q2Done && q3Done && q4Done && q5Done;
  const canProceedCurrentStep = stepCompletion[activeStep] && hasValidIdentity;

  const openIdentityModal = () => {
    setIdentityDraft({
      name: profile.name,
      birthDate: profile.birthDate ?? '',
      companionName: profile.companionName,
      gender: profile.gender,
    });
    setIdentityError(null);
    setIdentityModalOpen(true);
  };

  const handleSaveIdentityModal = () => {
    const trimmedName = identityDraft.name.trim();
    if (!trimmedName) {
      setIdentityError('Vui lòng nhập tên gọi của bé.');
      return;
    }
    const nextBirthDate = identityDraft.birthDate.trim();
    const baseProfile = draft.onboarding.profileDraft;
    let nextProfile: ChildProfile;
    if (nextBirthDate) {
      const checked = calculateChildAgeFromBirthDate(nextBirthDate);
      if (!checked.valid || !checked.isSupportedAge) {
        setIdentityError(checked.error ?? 'Ngày sinh của bé cần nằm trong độ tuổi 2–8.');
        return;
      }
      nextProfile = {
        ...baseProfile,
        name: trimmedName,
        gender: identityDraft.gender,
        birthDate: nextBirthDate,
        birthYear: checked.birthYear,
        birthMonth: checked.birthMonth,
        ageGroup: checked.ageGroup ?? undefined,
        companionName: identityDraft.companionName.trim() || 'Bố mẹ',
      };
    } else if (isValidBirthYear(profile.birthYear)) {
      nextProfile = {
        ...baseProfile,
        name: trimmedName,
        gender: identityDraft.gender,
        companionName: identityDraft.companionName.trim() || 'Bố mẹ',
      };
    } else {
      setIdentityError('Vui lòng chọn ngày sinh của bé.');
      return;
    }

    const nextDraft = updateProfileAboutDraft(draft, nextProfile);
    setDraft(nextDraft);
    onSaveIdentity?.(nextDraft.onboarding.profileDraft);
    setIdentityModalOpen(false);
  };

  const selectSupportLevel = (level: AutismSupportLevel) => {
    setDraft((prev) => {
      const withStage = changeJourneyStage(prev, 'assessed');
      return updateProfileAboutDraft(withStage, {
        ...withStage.onboarding.profileDraft,
        autismSupportLevel: level,
      });
    });
  };

  const toggleConcern = (id: ProblemId) => {
    const exists = journey.concernIds.includes(id);
    const nextConcerns = exists
      ? journey.concernIds.filter((item) => item !== id)
      : [...journey.concernIds, id];
    setDraft((prev) => updateConcernsDraft(prev, nextConcerns));
  };

  const toggleGoal = (goalId: string) => {
    const selected = onboarding.draftSelectedGoalIds;
    const exists = selected.includes(goalId);
    let nextIds: string[];
    if (exists) {
      nextIds = selected.filter((id) => id !== goalId);
    } else if (selected.length >= 2) {
      nextIds = [selected[1]!, goalId];
    } else {
      nextIds = [...selected, goalId];
    }
    setDraft((prev) => updateGoalsDraft(prev, nextIds));
  };

  const toggleSlot = (slot: TimeSlot) => {
    const current = profile.preferredSlots;
    const exists = current.includes(slot);
    const nextSlots = exists ? current.filter((item) => item !== slot) : [...current, slot];
    setDraft((prev) =>
      updateProfileAboutDraft(prev, {
        ...prev.onboarding.profileDraft,
        preferredSlots: nextSlots.length > 0 ? nextSlots : [slot],
      })
    );
  };

  const handleSave = () => {
    if (!canSave) {
      return;
    }
    const completedInput: JourneyReadinessInput = {
      ...draft,
      journey: {
        ...draft.journey,
        stage: draft.journey.stage ?? 'assessed',
        confirmedSections: ['about', 'concerns', 'capabilities', 'goals'],
      },
      onboarding: {
        ...draft.onboarding,
        completed: true,
        step: 'completed',
        updatedAt: new Date().toISOString(),
      },
    };
    onSave(completedInput);
  };

  return (
    <MotionConfig reducedMotion="user">
      <section
        className="mobile-stack profile-editor-page"
        aria-label="Tạo và chỉnh sửa hồ sơ cho con"
      >
        {/* Header + thanh tiến độ 5 bước */}
        <Card className="profile-editor-hero profile-editor-hero--compact">
          <div className="profile-editor-hero__top">
            {onBack ? (
              <Button variant="secondary" className="profile-editor-back-btn" onClick={onBack}>
                <ArrowLeft size={16} aria-hidden="true" />
                Quay lại
              </Button>
            ) : (
              <span className="profile-editor-hero__kicker">Thiết lập nhanh</span>
            )}
            <Badge tone={canSave ? 'success' : 'info'}>
              <Sparkles size={13} aria-hidden="true" />
              {answeredCount}/5 câu hỏi
            </Badge>
          </div>

          <div className="profile-editor-hero__lead">
            <div className="profile-editor-hero__copy">
              <h2>{isEditing ? 'Chỉnh sửa hồ sơ cho con' : 'Hoàn tất hồ sơ cho con'}</h2>
              <p className="profile-editor-hero__sub">
                Trả lời nhanh từng bước (1 phút) để mở <strong>Góc Học Tập</strong> phù hợp cho bé.
              </p>
            </div>
            <AnimatedSceneBanner scene="profile" compact />
          </div>

          <ProgressBar value={activeStep} max={5} label={`Bước ${activeStep} / 5`} />

          <div className="profile-stepper-bar" role="tablist" aria-label="5 bước hồ sơ con">
            {WIZARD_STEPS.map((item) => {
              const isCurrent = activeStep === item.step;
              const isDone = stepCompletion[item.step];
              return (
                <button
                  key={item.step}
                  type="button"
                  role="tab"
                  aria-selected={isCurrent}
                  className={`profile-stepper-pill ${isCurrent ? 'is-active' : ''} ${
                    isDone ? 'is-done' : ''
                  }`}
                  onClick={() => setActiveStep(item.step)}
                >
                  <span className="profile-stepper-pill__num">
                    {isDone ? <Check size={12} aria-hidden="true" /> : item.step}
                  </span>
                  <span className="profile-stepper-pill__label">{item.shortLabel}</span>
                </button>
              );
            })}
          </div>
        </Card>

        {/* Dải thông tin bé gọn — bấm Chỉnh sửa mở modal popup bay lên */}
        <Card className="profile-editor-card profile-identity-card">
          <div className="profile-identity-compact">
            <div className="profile-identity-compact__info">
              <span className="profile-identity-compact__icon" aria-hidden="true">
                <Baby size={18} />
              </span>
              <div className="profile-identity-compact__text">
                <strong>
                  {profile.name.trim() || 'Chưa có tên gọi của bé'}
                  {ageSummary?.valid && ageSummary.ageLabel ? ` · ${ageSummary.ageLabel}` : ''}
                </strong>
                <span>
                  {profile.birthDate ? `${formatIsoDateForDisplay(profile.birthDate)} · ` : ''}
                  Đồng hành: {profile.companionName || 'Bố mẹ'}
                </span>
                <div className="profile-identity-compact__badges">
                  {genderLabel ? <Badge tone="neutral">{genderLabel}</Badge> : null}
                  {ageGroupLabel ? <Badge tone="info">{ageGroupLabel}</Badge> : null}
                </div>
              </div>
            </div>
            <Button
              variant="secondary"
              className="profile-identity-toggle-btn"
              aria-label="Chỉnh sửa thông tin bé"
              onClick={openIdentityModal}
            >
              <Edit3 size={14} aria-hidden="true" />
              Chỉnh sửa
            </Button>
          </div>
        </Card>

        {/* Chỉ hiển thị 1 bước câu hỏi tại một thời điểm */}
        <motion.div
          key={activeStep}
          initial={{ opacity: 0, x: 14 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
        >
          {activeStep === 1 ? (
            <Card className="profile-editor-card">
              <QuestionHeader step={1} title="Mức độ cần hỗ trợ hiện tại của con?" done={q1Done} />
              <div className="profile-editor-chip-grid">
                {AUTISM_SUPPORT_LEVEL_OPTIONS.map((option) => {
                  const active = profile.autismSupportLevel === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      aria-pressed={active}
                      className={`profile-editor-option-card ${active ? 'is-selected' : ''}`}
                      onClick={() => selectSupportLevel(option.id)}
                    >
                      <strong>{option.title}</strong>
                      <span>{option.description}</span>
                    </button>
                  );
                })}
              </div>
            </Card>
          ) : null}

          {activeStep === 2 ? (
            <Card className="profile-editor-card">
              <QuestionHeader
                step={2}
                title="Nhóm kỹ năng bố mẹ muốn ưu tiên hỗ trợ nhất?"
                done={q2Done}
              />
              <div className="profile-editor-pills">
                {PROBLEM_DOMAINS.map((domain) => {
                  const active = journey.concernIds.includes(domain.id);
                  return (
                    <button
                      key={domain.id}
                      type="button"
                      aria-pressed={active}
                      className={`pill-btn ${active ? 'pill-btn--active' : ''}`}
                      onClick={() => toggleConcern(domain.id)}
                    >
                      {domain.shortTitle}
                    </button>
                  );
                })}
              </div>
            </Card>
          ) : null}

          {activeStep === 3 ? (
            <Card className="profile-editor-card">
              <QuestionHeader step={3} title="Cách con giao tiếp hiện nay?" done={q3Done} />
              <p className="understand-hint">Có thể chọn nhiều mức phù hợp với con:</p>
              <div
                className="profile-editor-pills"
                role="group"
                aria-label="Cách con giao tiếp hiện nay"
              >
                {COMMUNICATION_LEVEL_OPTIONS.filter((opt) => opt.value !== 'unknown').map((opt) => {
                  const active = selectedCommLevels.includes(opt.value);
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      aria-pressed={active}
                      className={`pill-btn ${active ? 'pill-btn--active' : ''}`}
                      onClick={() =>
                        setDraft((prev) =>
                          updateCapabilitiesDraft(
                            prev,
                            toggleCommunicationLevel(
                              prev.onboarding.draftCapabilities,
                              opt.value as CommunicationLevel
                            )
                          )
                        )
                      }
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </Card>
          ) : null}

          {activeStep === 4 ? (
            <Card className="profile-editor-card">
              <QuestionHeader
                step={4}
                title="Mức hỗ trợ hình ảnh & đồng hành phù hợp?"
                done={q4Done}
              />
              <p className="understand-hint">Hình ảnh phù hợp với con:</p>
              <div className="profile-editor-pills">
                {VISUAL_SUPPORT_OPTIONS.filter((opt) => opt.value !== 'unknown').map((opt) => {
                  const active = onboarding.draftCapabilities.visualSupport === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      aria-pressed={active}
                      className={`pill-btn ${active ? 'pill-btn--active' : ''}`}
                      onClick={() =>
                        setDraft((prev) =>
                          updateCapabilitiesDraft(prev, {
                            ...prev.onboarding.draftCapabilities,
                            visualSupport: opt.value as VisualSupportLevel,
                          })
                        )
                      }
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>

              <p className="understand-hint" style={{ marginTop: '0.35rem' }}>
                Mức đồng hành của bố mẹ:
              </p>
              <div className="profile-editor-pills">
                {ADULT_SUPPORT_OPTIONS.filter((opt) => opt.value !== 'unknown').map((opt) => {
                  const active = onboarding.draftCapabilities.adultSupport === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      aria-pressed={active}
                      className={`pill-btn ${active ? 'pill-btn--active' : ''}`}
                      onClick={() =>
                        setDraft((prev) =>
                          updateCapabilitiesDraft(prev, {
                            ...prev.onboarding.draftCapabilities,
                            adultSupport: opt.value as AdultSupportPreference,
                          })
                        )
                      }
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </Card>
          ) : null}

          {activeStep === 5 ? (
            <Card className="profile-editor-card">
              <QuestionHeader
                step={5}
                title="Mục tiêu ưu tiên (1–2 mục) & khung giờ tập?"
                done={q5Done}
              />

              {availableGoals.length === 0 ? (
                <p className="understand-hint">
                  Hãy quay lại Câu 2 chọn ít nhất 1 nhóm kỹ năng (Giao tiếp, Hành vi lặp lại, Giác
                  quan hoặc Cảm xúc) để chọn mục tiêu luyện tập.
                </p>
              ) : (
                <div className="profile-editor-chip-grid">
                  {availableGoals.map((goal) => {
                    const active = onboarding.draftSelectedGoalIds.includes(goal.id);
                    return (
                      <button
                        key={goal.id}
                        type="button"
                        aria-pressed={active}
                        className={`profile-editor-option-card ${active ? 'is-selected' : ''}`}
                        onClick={() => toggleGoal(goal.id)}
                      >
                        <strong>{goal.title}</strong>
                        <span>{goal.difficultyLabel}</span>
                      </button>
                    );
                  })}
                </div>
              )}

              <p className="understand-hint" style={{ marginTop: '0.35rem' }}>
                Khung giờ thuận tiện trong ngày:
              </p>
              <div className="profile-editor-pills">
                {SLOT_OPTIONS.map((slot) => {
                  const active = profile.preferredSlots.includes(slot.id);
                  return (
                    <button
                      key={slot.id}
                      type="button"
                      aria-pressed={active}
                      className={`pill-btn ${active ? 'pill-btn--active' : ''}`}
                      onClick={() => toggleSlot(slot.id)}
                    >
                      {slot.label}
                    </button>
                  );
                })}
              </div>
            </Card>
          ) : null}
        </motion.div>

        {/* Thanh điều hướng bước & nút Lưu */}
        <Card className="profile-editor-save-bar">
          {!hasValidIdentity ? (
            <p className="understand-hint">
              Bấm Chỉnh sửa ở thẻ thông tin bé phía trên để điền tên và ngày sinh (2–8 tuổi).
            </p>
          ) : activeStep < 5 && !stepCompletion[activeStep] ? (
            <p className="understand-hint">Chọn câu trả lời bên trên để sang bước tiếp theo.</p>
          ) : activeStep === 5 && !canSave ? (
            <p className="understand-hint">
              {!areCapabilitiesComplete(onboarding.draftCapabilities) || !q1Done || !q2Done
                ? 'Hoàn tất đủ Câu 1–4 ở thanh bước phía trên trước khi lưu.'
                : 'Chọn 1–2 mục tiêu kỹ năng và khung giờ tập ở Câu 5 để lưu hồ sơ.'}
            </p>
          ) : null}

          <div className="profile-wizard-actions">
            {activeStep > 1 ? (
              <Button
                variant="secondary"
                onClick={() => setActiveStep((prev) => (prev - 1) as WizardStep)}
              >
                <ArrowLeft size={15} aria-hidden="true" />
                Bước trước
              </Button>
            ) : null}

            {activeStep < 5 ? (
              <Button
                disabled={!canProceedCurrentStep}
                className="profile-wizard-next-btn"
                onClick={() => setActiveStep((prev) => (prev + 1) as WizardStep)}
              >
                Tiếp theo
                <ArrowRight size={15} aria-hidden="true" />
              </Button>
            ) : (
              <Button disabled={!canSave} className="profile-wizard-next-btn" onClick={handleSave}>
                <CalendarCheck2 size={16} aria-hidden="true" />
                {isEditing ? 'Lưu thay đổi hồ sơ' : 'Lưu hồ sơ & Mở Góc Học Tập'}
              </Button>
            )}
          </div>

          {isEditing && canSave && activeStep < 5 ? (
            <Button variant="secondary" className="settings-card__cta" onClick={handleSave}>
              <CalendarCheck2 size={15} aria-hidden="true" />
              Lưu thay đổi hồ sơ
            </Button>
          ) : null}
        </Card>

        {/* Modal popup bay lên giữa màn hình để chỉnh sửa thông tin bé */}
        <Modal
          isOpen={identityModalOpen}
          variant="center"
          className="profile-identity-modal"
          title="Chỉnh sửa thông tin bé"
          onClose={() => setIdentityModalOpen(false)}
        >
          <div className="profile-identity-modal__body">
            <label className="activity-log-field">
              <span className="activity-log-field__label">
                <Baby size={14} aria-hidden="true" /> Tên gọi của bé
              </span>
              <ImeInput
                type="text"
                className="activity-note-input"
                placeholder="Ví dụ: Bé Bí"
                value={identityDraft.name}
                onValueChange={(nextName) => {
                  setIdentityError(null);
                  setIdentityDraft((prev) => ({ ...prev, name: nextName }));
                }}
              />
            </label>

            <div className="activity-log-field">
              <span className="activity-log-field__label">
                <Sparkles size={14} aria-hidden="true" /> Giới tính của bé
              </span>
              <ChildGenderSelector
                compact
                value={identityDraft.gender}
                onChange={(nextGender) => {
                  setIdentityError(null);
                  setIdentityDraft((prev) => ({ ...prev, gender: nextGender }));
                }}
              />
            </div>

            <label className="activity-log-field">
              <span className="activity-log-field__label">
                <Calendar size={14} aria-hidden="true" /> Ngày sinh của bé
              </span>
              <DateDdMmYyyyInput
                value={identityDraft.birthDate}
                onValueChange={(nextIso) => {
                  setIdentityError(null);
                  setIdentityDraft((prev) => ({ ...prev, birthDate: nextIso }));
                }}
              />
            </label>

            <label className="activity-log-field">
              <span className="activity-log-field__label">
                <User size={14} aria-hidden="true" /> Người đồng hành
              </span>
              <ImeInput
                type="text"
                className="activity-note-input"
                placeholder="Ví dụ: Bố Trung"
                value={identityDraft.companionName}
                onValueChange={(nextCompanion) => {
                  setIdentityError(null);
                  setIdentityDraft((prev) => ({ ...prev, companionName: nextCompanion }));
                }}
              />
            </label>

            {modalAgeSummary?.valid ? (
              <div
                className={`mobile-age-classification ${
                  modalAgeSummary.isSupportedAge ? 'is-supported' : 'is-unsupported'
                }`}
                role="status"
              >
                <div className="mobile-age-classification__row">
                  <span>Tuổi của bé:</span>
                  <strong>{modalAgeSummary.ageLabel}</strong>
                </div>
                {modalAgeSummary.ageGroupLabel ? (
                  <div className="mobile-age-classification__row">
                    <span>Nhóm phân loại:</span>
                    <Badge tone="info">{modalAgeSummary.ageGroupLabel}</Badge>
                  </div>
                ) : !modalAgeSummary.isSupportedAge && modalAgeSummary.error ? (
                  <p className="inline-field-error">{modalAgeSummary.error}</p>
                ) : null}
              </div>
            ) : null}

            {identityError ? (
              <p className="inline-field-error" role="alert">
                {identityError}
              </p>
            ) : null}

            <div className="settings-confirm-actions">
              <Button variant="secondary" onClick={() => setIdentityModalOpen(false)}>
                Hủy
              </Button>
              <Button onClick={handleSaveIdentityModal}>Cập nhật</Button>
            </div>
          </div>
        </Modal>
      </section>
    </MotionConfig>
  );
}
