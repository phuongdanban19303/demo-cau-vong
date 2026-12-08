import { useState } from 'react';
import { calculateChildAgeFromBirthDate, getAgeGroupLabel } from '@/features/auth';
import {
  ADULT_SUPPORT_OPTIONS,
  COMMUNICATION_LEVEL_OPTIONS,
  OBSERVATION_ANSWER_OPTIONS,
  OBSERVATION_QUESTIONS,
  PROBLEM_DOMAINS,
  VISUAL_SUPPORT_OPTIONS,
  deriveAssessmentSummary,
  getGoalDefinitionById,
  getSelectedCommunicationLevels,
  toggleCommunicationLevel,
} from '@/features/assessment';
import { Badge, Button, Card, DateDdMmYyyyInput, ImeInput } from '@/components/ui';
import type {
  AssessmentAnswerValue,
  AdultSupportPreference,
  CommunicationLevel,
  ProblemId,
  VisualSupportLevel,
} from '@/types/care';
import type {
  ExternalAssessmentInfo,
  JourneyReadinessInput,
  ProfileSection,
} from '@/types/parentJourney';
import {
  changeJourneyStage as _unused,
  confirmJourneySection,
  getCompanionSummaryFromCapabilities,
  updateCapabilitiesDraft,
  updateConcernsDraft,
  updateExternalAssessmentDraft,
  updateGoalsDraft,
  updateProfileAboutDraft,
} from '../services/journeyDraft';
import {
  areCapabilitiesComplete,
  getAvailableSkillGoalsForConcerns,
  hasOnlyReferenceConcerns,
  isSectionDataValid,
  isValidBirthYear,
  validateGoalsSelection,
} from '../services/journeyReadiness';

void _unused;

export interface ProfileSectionFormProps {
  section: ProfileSection;
  input: JourneyReadinessInput;
  onChange: (next: JourneyReadinessInput) => void;
  onAfterConfirm?: (section: ProfileSection) => void;
  onExploreMaterials?: (concerns: ProblemId[]) => void;
}

const QUESTIONS_PER_PAGE = 3;

export function ProfileSectionForm({
  section,
  input,
  onChange,
  onAfterConfirm,
  onExploreMaterials,
}: ProfileSectionFormProps) {
  const [questionPage, setQuestionPage] = useState(0);
  const [showObservations, setShowObservations] = useState(input.journey.stage === 'exploring');
  const [useExternalForm, setUseExternalForm] = useState(
    input.journey.stage === 'assessed' || Boolean(input.journey.externalAssessment)
  );

  const { journey, onboarding } = input;
  const profile = onboarding.profileDraft;
  const isConfirmed = journey.confirmedSections.includes(section);
  const isValid = isSectionDataValid(section, input);

  const confirmSection = (stepNum: number) => {
    const nextJourney = confirmJourneySection(journey, section);
    onChange({
      ...input,
      journey: nextJourney,
    });
    onAfterConfirm?.(section);
    return stepNum;
  };

  if (section === 'about') {
    const birthYearInvalid =
      profile.birthYear !== undefined && !isValidBirthYear(profile.birthYear);
    const birthDateAge = profile.birthDate
      ? calculateChildAgeFromBirthDate(profile.birthDate)
      : null;
    const ageGroupLabel = getAgeGroupLabel(birthDateAge?.ageGroup ?? profile.ageGroup);

    return (
      <section aria-label="Phần 1: Về gia đình và bé" className="understand-section-form">
        <Card>
          <div className="understand-section-form__head">
            <h3>Phần 1: Về gia đình và bé</h3>
            {isConfirmed && isValid ? <Badge tone="success">Đã xác nhận</Badge> : null}
          </div>
          <div className="settings-profile-grid">
            <label className="activity-log-field">
              <span className="activity-log-field__label">Tên gọi của con</span>
              <ImeInput
                type="text"
                className="activity-note-input"
                placeholder="Ví dụ: Bé Bông (không bắt buộc)"
                value={profile.name}
                onValueChange={(nextName) =>
                  onChange(updateProfileAboutDraft(input, { ...profile, name: nextName }))
                }
              />
            </label>

            <label className="activity-log-field">
              <span className="activity-log-field__label">Ngày sinh của bé</span>
              <DateDdMmYyyyInput
                value={profile.birthDate ?? ''}
                onValueChange={(nextBirthDate) => {
                  if (!nextBirthDate) {
                    onChange(
                      updateProfileAboutDraft(input, {
                        ...profile,
                        birthDate: undefined,
                        ageGroup: undefined,
                      })
                    );
                    return;
                  }
                  const computed = calculateChildAgeFromBirthDate(nextBirthDate);
                  onChange(
                    updateProfileAboutDraft(input, {
                      ...profile,
                      birthDate: nextBirthDate,
                      birthYear: computed.birthYear ?? profile.birthYear,
                      birthMonth: computed.birthMonth ?? profile.birthMonth,
                      ageGroup: computed.ageGroup ?? undefined,
                    })
                  );
                }}
              />
            </label>

            <label className="activity-log-field">
              <span className="activity-log-field__label">Năm sinh của bé</span>
              <input
                type="number"
                className="activity-note-input"
                placeholder="Ví dụ: 2022"
                min={new Date().getFullYear() - 18}
                max={new Date().getFullYear()}
                value={profile.birthYear ?? ''}
                onChange={(e) => {
                  const raw = e.target.value.trim();
                  const parsed = raw === '' ? undefined : Number(raw);
                  onChange(
                    updateProfileAboutDraft(input, {
                      ...profile,
                      birthYear:
                        parsed !== undefined && Number.isFinite(parsed) ? parsed : undefined,
                    })
                  );
                }}
              />
            </label>

            <label className="activity-log-field">
              <span className="activity-log-field__label">Người đồng hành chính</span>
              <ImeInput
                type="text"
                className="activity-note-input"
                placeholder="Bố mẹ / Ông bà..."
                value={profile.companionName}
                onValueChange={(nextCompanion) =>
                  onChange(
                    updateProfileAboutDraft(input, { ...profile, companionName: nextCompanion })
                  )
                }
              />
            </label>
          </div>

          {birthDateAge?.valid && (birthDateAge.ageLabel || ageGroupLabel) ? (
            <div className="mobile-age-classification is-supported" role="status">
              <div className="mobile-age-classification__row">
                <span>Độ tuổi của bé:</span>
                <strong>{birthDateAge.ageLabel}</strong>
              </div>
              {ageGroupLabel ? (
                <div className="mobile-age-classification__row">
                  <span>Nhóm phân loại:</span>
                  <Badge tone="info">{ageGroupLabel}</Badge>
                </div>
              ) : null}
            </div>
          ) : ageGroupLabel ? (
            <div className="mobile-age-classification is-supported" role="status">
              <div className="mobile-age-classification__row">
                <span>Nhóm phân loại:</span>
                <Badge tone="info">{ageGroupLabel}</Badge>
              </div>
            </div>
          ) : null}

          {birthYearInvalid ? (
            <p className="inline-field-error" role="alert">
              Năm sinh không hợp lệ (chỉ nhập năm từ {new Date().getFullYear() - 18} đến{' '}
              {new Date().getFullYear()}).
            </p>
          ) : null}

          {journey.stage === null ? (
            <p className="understand-hint">
              Hãy chọn tình huống hiện tại ở phía trên để xác nhận phần này.
            </p>
          ) : null}

          <div className="understand-section-form__actions">
            <Button disabled={!isValid} onClick={() => confirmSection(1)}>
              Xác nhận phần 1
            </Button>
          </div>
        </Card>
      </section>
    );
  }

  if (section === 'concerns') {
    const selectedSet = new Set(journey.concernIds);
    const onlyReference = hasOnlyReferenceConcerns(journey.concernIds);
    const totalPages = Math.ceil(OBSERVATION_QUESTIONS.length / QUESTIONS_PER_PAGE);
    const clampedPage = Math.min(questionPage, Math.max(0, totalPages - 1));
    const pageQuestions = OBSERVATION_QUESTIONS.slice(
      clampedPage * QUESTIONS_PER_PAGE,
      (clampedPage + 1) * QUESTIONS_PER_PAGE
    );

    const toggleDomain = (id: ProblemId) => {
      const next = selectedSet.has(id)
        ? journey.concernIds.filter((item) => item !== id)
        : [...journey.concernIds, id];
      onChange(updateConcernsDraft(input, next));
    };

    const setObservationAnswer = (questionId: string, answer: AssessmentAnswerValue) => {
      const nextAnswers = { ...onboarding.draftAnswers, [questionId]: answer };
      const summary = deriveAssessmentSummary(nextAnswers);
      const mergedConcerns = Array.from(
        new Set([...journey.concernIds, ...summary.selectedProblemIds])
      );
      const nextInput = updateConcernsDraft(
        {
          ...input,
          onboarding: {
            ...onboarding,
            draftAnswers: nextAnswers,
            draftObservedSymptoms: summary.observedSymptoms,
            updatedAt: new Date().toISOString(),
          },
        },
        mergedConcerns
      );
      onChange(nextInput);
    };

    return (
      <section aria-label="Phần 2: Điều đang quan tâm" className="understand-section-form">
        <Card>
          <div className="understand-section-form__head">
            <h3>Phần 2: Điều đang quan tâm</h3>
            {isConfirmed && isValid ? <Badge tone="success">Đã xác nhận</Badge> : null}
          </div>

          <p className="understand-hint">
            Chọn các nhóm biểu hiện bố mẹ muốn hiểu thêm hoặc luyện tập tại nhà.
          </p>

          <div className="concern-chip-grid">
            {PROBLEM_DOMAINS.map((domain) => {
              const active = selectedSet.has(domain.id);
              return (
                <button
                  key={domain.id}
                  type="button"
                  aria-pressed={active}
                  className={`pill-btn ${active ? 'pill-btn--active' : ''}`}
                  onClick={() => toggleDomain(domain.id)}
                >
                  {domain.shortTitle}
                </button>
              );
            })}
          </div>

          {onlyReference ? (
            <div className="understand-notice-box" role="status">
              <p>
                Nhóm hành vi này hiện có tài liệu tham khảo và hỗ trợ an toàn cho bố mẹ, chưa có bộ
                bài tự luyện 4 tuần tự động. Bố mẹ có thể chọn thêm nhóm kỹ năng (Giao tiếp, Rập
                khuôn, Giác quan, Ăn uống, Cảm xúc-Giấc ngủ) hoặc xem học liệu ngay.
              </p>
              {onExploreMaterials ? (
                <Button variant="secondary" onClick={() => onExploreMaterials(journey.concernIds)}>
                  Xem học liệu nhóm này
                </Button>
              ) : null}
            </div>
          ) : null}

          <div className="understand-subtoggle">
            <Button variant="secondary" onClick={() => setShowObservations((prev) => !prev)}>
              {showObservations ? 'Thu gọn câu hỏi quan sát' : 'Ghi nhận thêm biểu hiện tại nhà'}
            </Button>
          </div>

          {showObservations ? (
            <div className="understand-questions-box">
              <div className="understand-questions-box__head">
                <strong>
                  Quan sát ngắn ({clampedPage + 1}/{totalPages})
                </strong>
                <div className="understand-questions-box__pager">
                  <Button
                    variant="secondary"
                    disabled={clampedPage === 0}
                    onClick={() => setQuestionPage((p) => Math.max(0, p - 1))}
                  >
                    Trước
                  </Button>
                  <Button
                    variant="secondary"
                    disabled={clampedPage >= totalPages - 1}
                    onClick={() => setQuestionPage((p) => Math.min(totalPages - 1, p + 1))}
                  >
                    Tiếp theo
                  </Button>
                </div>
              </div>
              {pageQuestions.map((q) => {
                const picked = onboarding.draftAnswers[q.id];
                return (
                  <div key={q.id} className="understand-question-item">
                    <p className="understand-question-item__prompt">{q.prompt}</p>
                    <div className="understand-question-item__opts">
                      {OBSERVATION_ANSWER_OPTIONS.map((opt) => (
                        <button
                          key={opt.value}
                          type="button"
                          aria-pressed={picked === opt.value}
                          className={`pill-btn pill-btn--sm ${
                            picked === opt.value ? 'pill-btn--active' : ''
                          }`}
                          onClick={() => setObservationAnswer(q.id, opt.value)}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : null}

          <div className="understand-section-form__actions">
            <Button disabled={!isValid} onClick={() => confirmSection(2)}>
              Xác nhận phần 2
            </Button>
          </div>
        </Card>
      </section>
    );
  }

  if (section === 'capabilities') {
    const caps = onboarding.draftCapabilities;
    const complete = areCapabilitiesComplete(caps);
    const companionSummary = getCompanionSummaryFromCapabilities(caps);

    const selectedCommLevels = getSelectedCommunicationLevels(caps);

    const setCommunication = (communicationLevel: CommunicationLevel) =>
      onChange(updateCapabilitiesDraft(input, toggleCommunicationLevel(caps, communicationLevel)));
    const setVisual = (visualSupport: VisualSupportLevel) =>
      onChange(updateCapabilitiesDraft(input, { ...caps, visualSupport }));
    const setAdult = (adultSupport: AdultSupportPreference) =>
      onChange(updateCapabilitiesDraft(input, { ...caps, adultSupport }));

    return (
      <section aria-label="Phần 3: Khả năng hiện tại" className="understand-section-form">
        <Card>
          <div className="understand-section-form__head">
            <h3>Phần 3: Khả năng hiện tại</h3>
            {isConfirmed && isValid ? <Badge tone="success">Đã xác nhận</Badge> : null}
          </div>

          <div className="understand-cap-group">
            <span className="activity-log-field__label">
              1. Cách con giao tiếp hiện nay (có thể chọn nhiều)
            </span>
            <div className="understand-cap-options">
              {COMMUNICATION_LEVEL_OPTIONS.map((opt) => {
                const active =
                  opt.value === 'unknown'
                    ? selectedCommLevels.length === 0
                    : selectedCommLevels.includes(opt.value);
                return (
                  <button
                    key={opt.value}
                    type="button"
                    aria-pressed={active}
                    className={`pill-btn pill-btn--sm ${active ? 'pill-btn--active' : ''}`}
                    onClick={() => setCommunication(opt.value)}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="understand-cap-group">
            <span className="activity-log-field__label">2. Mức hỗ trợ hình ảnh phù hợp</span>
            <div className="understand-cap-options">
              {VISUAL_SUPPORT_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  aria-pressed={caps.visualSupport === opt.value}
                  className={`pill-btn pill-btn--sm ${
                    caps.visualSupport === opt.value ? 'pill-btn--active' : ''
                  }`}
                  onClick={() => setVisual(opt.value)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="understand-cap-group">
            <span className="activity-log-field__label">3. Mức bố mẹ ngồi cùng hỗ trợ</span>
            <div className="understand-cap-options">
              {ADULT_SUPPORT_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  aria-pressed={caps.adultSupport === opt.value}
                  className={`pill-btn pill-btn--sm ${
                    caps.adultSupport === opt.value ? 'pill-btn--active' : ''
                  }`}
                  onClick={() => setAdult(opt.value)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {companionSummary.length > 0 ? (
            <div className="understand-summary-pills">
              {companionSummary.map((item) => (
                <Badge key={item.label} tone="info">
                  {item.label}: {item.value}
                </Badge>
              ))}
            </div>
          ) : null}

          {!complete ? (
            <p className="understand-hint" role="status">
              Chọn mức cụ thể thay cho Chưa rõ để xác nhận phần này khi muốn tạo lộ trình.
            </p>
          ) : null}

          <div className="understand-section-form__actions">
            <Button disabled={!complete} onClick={() => confirmSection(3)}>
              Xác nhận phần 3
            </Button>
          </div>
        </Card>
      </section>
    );
  }

  // section === 'goals'
  const availableGoals = getAvailableSkillGoalsForConcerns(journey.concernIds);
  const pickedGoals = onboarding.draftSelectedGoalIds;
  const pickedSet = new Set(pickedGoals);
  const goalCheck = validateGoalsSelection(pickedGoals, journey.concernIds);
  const ext = journey.externalAssessment ?? {
    provider: '',
    date: '',
    summary: '',
    unmappedGoalNote: '',
  };

  const toggleGoal = (goalId: string) => {
    if (pickedSet.has(goalId)) {
      onChange(
        updateGoalsDraft(
          input,
          pickedGoals.filter((id) => id !== goalId)
        )
      );
      return;
    }
    if (pickedGoals.length >= 2) {
      onChange(updateGoalsDraft(input, [pickedGoals[1]!, goalId]));
      return;
    }
    onChange(updateGoalsDraft(input, [...pickedGoals, goalId]));
  };

  const updateExternal = (patch: Partial<ExternalAssessmentInfo>) => {
    const merged: ExternalAssessmentInfo = {
      provider: (patch.provider ?? ext.provider ?? '').slice(0, 120),
      date: (patch.date ?? ext.date ?? '').slice(0, 40),
      summary: (patch.summary ?? ext.summary ?? '').slice(0, 2000),
      unmappedGoalNote: (patch.unmappedGoalNote ?? ext.unmappedGoalNote ?? '').slice(0, 200),
    };
    onChange(updateExternalAssessmentDraft(input, merged));
  };

  const hasUnmappedNote = Boolean(ext.unmappedGoalNote?.trim());

  return (
    <section aria-label="Phần 4: Mục tiêu ưu tiên" className="understand-section-form">
      <Card>
        <div className="understand-section-form__head">
          <h3>Phần 4: Mục tiêu ưu tiên</h3>
          {isConfirmed && isValid ? <Badge tone="success">Đã xác nhận</Badge> : null}
        </div>

        {journey.stage === 'assessed' || useExternalForm ? (
          <div className="understand-external-card">
            <div className="understand-external-card__head">
              <strong>Dùng thông tin đã có</strong>
              <Badge tone="info">Phụ huynh cung cấp</Badge>
            </div>
            <p className="understand-hint">
              Thông tin này do phụ huynh tự ghi tóm tắt để đồng hành ở nhà (không tải tài liệu hay
              chẩn đoán tự động).
            </p>
            <label className="activity-log-field">
              <span className="activity-log-field__label">Cơ sở / chuyên gia đánh giá</span>
              <ImeInput
                type="text"
                className="activity-note-input"
                placeholder="Ví dụ: Bệnh viện Nhi • 10/2026"
                value={ext.provider ?? ''}
                onValueChange={(provider) => updateExternal({ provider })}
              />
            </label>

            <label className="activity-log-field">
              <span className="activity-log-field__label">
                Tóm tắt đánh giá từ chuyên gia (tối đa 2000 ký tự)
              </span>
              <textarea
                className="activity-note-input"
                rows={3}
                maxLength={2000}
                placeholder="Ghi ngắn điểm mạnh, điều cần hỗ trợ hoặc lưu ý từ chuyên gia..."
                value={ext.summary}
                onChange={(e) => updateExternal({ summary: e.target.value })}
              />
            </label>

            <label className="activity-log-field">
              <span className="activity-log-field__label">Mục tiêu ngoài danh mục (nếu có)</span>
              <ImeInput
                type="text"
                className="activity-note-input"
                placeholder="Ví dụ: Ngồi học nhóm ở lớp"
                value={ext.unmappedGoalNote ?? ''}
                onValueChange={(unmappedGoalNote) => updateExternal({ unmappedGoalNote })}
              />
            </label>
          </div>
        ) : (
          <div className="understand-subtoggle">
            <Button variant="secondary" onClick={() => setUseExternalForm(true)}>
              Ghi chú thêm thông tin đánh giá đã có
            </Button>
          </div>
        )}

        {hasUnmappedNote && !goalCheck.valid ? (
          <p className="understand-notice-box" role="status">
            Mục tiêu ghi chú thêm chưa nằm trong danh mục bài tập tự động — hãy chọn thêm 1–2 mục
            tiêu kỹ năng gợi ý bên dưới để tạo lịch 4 tuần.
          </p>
        ) : null}

        {availableGoals.length === 0 ? (
          <p className="understand-hint">
            Hãy chọn ít nhất 1 nhóm kỹ năng ở Phần 2 (Giao tiếp, Rập khuôn, Giác quan, Ăn uống, Cảm
            xúc-Giấc ngủ) để hiện mục tiêu bài tập phù hợp.
          </p>
        ) : (
          <div className="understand-goals-list">
            <p className="activity-log-field__label">Chọn 1–2 mục tiêu ưu tiên cho 4 tuần:</p>
            {availableGoals.map((goal) => {
              const selected = pickedSet.has(goal.id);
              const def = getGoalDefinitionById(goal.id);
              return (
                <button
                  key={goal.id}
                  type="button"
                  aria-pressed={selected}
                  className={`understand-goal-card ${
                    selected ? 'understand-goal-card--selected' : ''
                  }`}
                  onClick={() => toggleGoal(goal.id)}
                >
                  <strong>{goal.title}</strong>
                  {def ? (
                    <span>
                      {def.difficultyLabel} · {def.observableBehavior}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
        )}

        <div className="understand-section-form__actions">
          <Button disabled={!isValid} onClick={() => confirmSection(4)}>
            Xác nhận phần 4
          </Button>
        </div>
      </Card>
    </section>
  );
}
