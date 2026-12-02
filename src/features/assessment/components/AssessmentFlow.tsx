import { useState, type ReactNode } from 'react';
import { ArrowLeft, ArrowRight, Check, ShieldAlert, UserRound } from 'lucide-react';
import { Badge, Button, Card, ImeInput } from '@/components/ui';
import type {
  AssessmentAnswerValue,
  AssessmentSnapshot,
  ChildCapabilities,
  ChildProfile,
  GoalDefinition,
  GoalSelection,
  OnboardingState,
  ProblemId,
  TimeSlot,
} from '@/types/care';
import {
  ADULT_SUPPORT_OPTIONS,
  COMMUNICATION_LEVEL_OPTIONS,
  OBSERVATION_ANSWER_OPTIONS,
  OBSERVATION_QUESTIONS,
  VISUAL_SUPPORT_OPTIONS,
  deriveAssessmentSummary,
} from '../data/assessmentQuestions.data';
import { GOAL_DEFINITIONS, getRecommendationsForAssessment } from '../data/recommendations.data';
import { AssessmentResultView } from './AssessmentResultView';

export interface AssessmentCompletionPayload {
  childProfile: ChildProfile;
  snapshot: AssessmentSnapshot;
  selectedGoals: GoalSelection[];
  selectedProblemIds: ProblemId[];
  goalDefinitions: GoalDefinition[];
}

export interface AssessmentFlowProps {
  mode?: 'initial' | 'reassess';
  onboardingState: OnboardingState;
  onUpdateOnboarding: (next: OnboardingState) => void;
  onComplete: (payload: AssessmentCompletionPayload) => void;
  onCancelReassess?: () => void;
  renderScheduleStep?: (context: {
    selectedGoals: GoalDefinition[];
    preferredSlots: TimeSlot[];
    onBack: () => void;
    onConfirmSchedule: () => void;
  }) => ReactNode;
}

const SLOT_OPTIONS: Array<{ value: TimeSlot; label: string }> = [
  { value: 'morning', label: 'Buổi sáng' },
  { value: 'afternoon', label: 'Buổi chiều' },
  { value: 'evening', label: 'Buổi tối' },
];

export function AssessmentFlow({
  mode = 'initial',
  onboardingState,
  onUpdateOnboarding,
  onComplete,
  onCancelReassess,
  renderScheduleStep,
}: AssessmentFlowProps) {
  const [validationError, setValidationError] = useState('');

  const {
    step,
    profileDraft,
    draftAnswers,
    draftCapabilities,
    draftObservedSymptoms,
    draftSelectedGoalIds,
  } = onboardingState;

  const patchOnboarding = (patch: Partial<OnboardingState>) => {
    setValidationError('');
    onUpdateOnboarding({
      ...onboardingState,
      ...patch,
      updatedAt: new Date().toISOString(),
    });
  };

  const updateProfile = (patch: Partial<ChildProfile>) => {
    patchOnboarding({
      profileDraft: {
        ...profileDraft,
        ...patch,
      },
    });
  };

  const toggleSlot = (slot: TimeSlot) => {
    const exists = profileDraft.preferredSlots.includes(slot);
    const nextSlots = exists
      ? profileDraft.preferredSlots.filter((s) => s !== slot)
      : [...profileDraft.preferredSlots, slot];
    updateProfile({ preferredSlots: nextSlots });
  };

  const setAnswer = (questionId: string, symptomTag: string, value: AssessmentAnswerValue) => {
    const nextAnswers = { ...draftAnswers, [questionId]: value };
    const derived = deriveAssessmentSummary(nextAnswers);
    const nextSymptoms =
      value === 'often' || value === 'sometimes'
        ? Array.from(new Set([...derived.observedSymptoms, symptomTag]))
        : derived.observedSymptoms;
    patchOnboarding({
      draftAnswers: nextAnswers,
      draftObservedSymptoms: nextSymptoms,
    });
  };

  const updateCapabilities = (patch: Partial<ChildCapabilities>) => {
    patchOnboarding({
      draftCapabilities: {
        ...draftCapabilities,
        ...patch,
      },
    });
  };

  const derived = deriveAssessmentSummary(draftAnswers);
  const matches = getRecommendationsForAssessment({
    selectedProblemIds: derived.selectedProblemIds,
    observedSymptoms:
      draftObservedSymptoms.length > 0 ? draftObservedSymptoms : derived.observedSymptoms,
    capabilities: draftCapabilities,
  });

  const handleToggleGoal = (goal: GoalDefinition) => {
    if (goal.category !== 'skill') {
      return;
    }
    const exists = draftSelectedGoalIds.includes(goal.id);
    if (exists) {
      patchOnboarding({
        draftSelectedGoalIds: draftSelectedGoalIds.filter((id) => id !== goal.id),
      });
      return;
    }
    patchOnboarding({
      draftSelectedGoalIds: [...draftSelectedGoalIds, goal.id],
    });
  };

  const handlePromotePriority = (goal: GoalDefinition, replaceSlotIndex?: 0 | 1) => {
    if (goal.category !== 'skill') {
      return;
    }
    if (replaceSlotIndex !== undefined && draftSelectedGoalIds.length >= 2) {
      const priorityIds = draftSelectedGoalIds.slice(0, 2);
      const replacedId = priorityIds[replaceSlotIndex];
      const nextPriority = [...priorityIds];
      nextPriority[replaceSlotIndex] = goal.id;
      const restIds = draftSelectedGoalIds.filter(
        (id) => !nextPriority.includes(id) && id !== replacedId
      );
      patchOnboarding({
        draftSelectedGoalIds: replacedId
          ? [...nextPriority, replacedId, ...restIds]
          : [...nextPriority, ...restIds],
      });
      return;
    }
    patchOnboarding({
      draftSelectedGoalIds: [goal.id, ...draftSelectedGoalIds.filter((id) => id !== goal.id)],
    });
  };

  const chosenGoalDefs = draftSelectedGoalIds
    .map((id) => GOAL_DEFINITIONS.find((g) => g.id === id))
    .filter((item): item is GoalDefinition => Boolean(item));
  const priorityGoalDefs = chosenGoalDefs.slice(0, 2);

  const finalizeCompletion = () => {
    const nowIso = new Date().toISOString();
    const snapshotId = `snap-${Date.now()}`;
    const snapshot: AssessmentSnapshot = {
      id: snapshotId,
      questionSetVersion: 1,
      createdAt: nowIso,
      childProfile: profileDraft,
      answers: draftAnswers,
      capabilities: draftCapabilities,
      selectedProblemIds: derived.selectedProblemIds,
      observedSymptoms: derived.observedSymptoms,
    };

    const selectedGoals: GoalSelection[] = chosenGoalDefs.map((goal, index) => ({
      goalId: goal.id,
      version: goal.version,
      problemId: goal.problemId,
      selectedAt: nowIso,
      sourceSnapshotId: snapshotId,
      sourceSymptoms: derived.observedSymptoms.filter((s) => goal.sourceSymptoms.includes(s)),
      usualSupportCondition: goal.usualSupportCondition,
      difficultyLabel: goal.difficultyLabel,
      isPriority: index < 2,
    }));

    onComplete({
      childProfile: profileDraft,
      snapshot,
      selectedGoals,
      selectedProblemIds:
        derived.selectedProblemIds.length > 0
          ? derived.selectedProblemIds
          : Array.from(new Set(chosenGoalDefs.map((g) => g.problemId))),
      goalDefinitions: priorityGoalDefs,
    });
  };

  if (step === 'profile') {
    return (
      <section aria-label="Thông tin ban đầu của bé" className="mobile-stack">
        <Card>
          <div className="progress-card-head">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <UserRound size={20} color="#0284c7" aria-hidden="true" />
              <h2 style={{ fontSize: '1.15rem', fontWeight: 800 }}>
                {mode === 'reassess'
                  ? 'Cập nhật thông tin trước khi đánh giá lại'
                  : 'Bước 1: Thông tin ban đầu của bé'}
              </h2>
            </div>
            <Badge tone="info">Lưu nháp tự động</Badge>
          </div>
          <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)' }}>
            Dữ liệu chỉ lưu cục bộ trên thiết bị của gia đình để điều chỉnh ngôn ngữ, hình ảnh và
            khung giờ phù hợp với độ tuổi của con.
          </p>

          <label className="activity-log-field">
            <span className="activity-log-field__label">Tên gọi của con</span>
            <ImeInput
              type="text"
              className="activity-note-input"
              placeholder="Ví dụ: Bé Bông, Bi..."
              value={profileDraft.name}
              onValueChange={(nextName) => updateProfile({ name: nextName })}
            />
          </label>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
              gap: '0.65rem',
            }}
          >
            <label className="activity-log-field">
              <span className="activity-log-field__label">Tháng sinh (1–12)</span>
              <input
                type="number"
                min={1}
                max={12}
                className="activity-note-input"
                placeholder="Ví dụ: 5"
                value={profileDraft.birthMonth ?? ''}
                onChange={(e) => {
                  const val = e.target.value ? Number(e.target.value) : undefined;
                  updateProfile({ birthMonth: val });
                }}
              />
            </label>

            <label className="activity-log-field">
              <span className="activity-log-field__label">Năm sinh</span>
              <input
                type="number"
                min={2010}
                max={2026}
                className="activity-note-input"
                placeholder="Ví dụ: 2022"
                value={profileDraft.birthYear ?? ''}
                onChange={(e) => {
                  const val = e.target.value ? Number(e.target.value) : undefined;
                  updateProfile({ birthYear: val });
                }}
              />
            </label>
          </div>

          <label className="activity-log-field">
            <span className="activity-log-field__label">Người đồng hành chính</span>
            <ImeInput
              type="text"
              className="activity-note-input"
              placeholder="Ví dụ: Mẹ, Bố, Bố mẹ"
              value={profileDraft.companionName}
              onValueChange={(nextCompanion) => updateProfile({ companionName: nextCompanion })}
            />
          </label>

          <div className="activity-log-field">
            <span className="activity-log-field__label">Khung giờ thuận tiện tập cùng con</span>
            <div className="pill-group" role="group" aria-label="Chọn khung giờ thuận tiện">
              {SLOT_OPTIONS.map((opt) => {
                const active = profileDraft.preferredSlots.includes(opt.value);
                return (
                  <button
                    key={opt.value}
                    type="button"
                    aria-pressed={active}
                    className={`pill-btn ${active ? 'pill-btn--active' : ''}`}
                    onClick={() => toggleSlot(opt.value)}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {validationError ? (
            <p className="error-text" role="alert">
              {validationError}
            </p>
          ) : null}

          <div className="step-footer">
            {onCancelReassess ? (
              <Button variant="secondary" onClick={onCancelReassess}>
                Quay lại Tiến bộ
              </Button>
            ) : null}
            <Button
              onClick={() => {
                if (profileDraft.preferredSlots.length === 0) {
                  setValidationError('Hãy chọn ít nhất 1 khung giờ thuận tiện cho gia đình.');
                  return;
                }
                patchOnboarding({ step: 'assessment' });
              }}
            >
              Tiếp tục: Đánh giá quan sát
              <ArrowRight size={16} aria-hidden="true" />
            </Button>
          </div>
        </Card>
      </section>
    );
  }

  if (step === 'assessment') {
    return (
      <section aria-label="Đánh giá dấu hiệu và khả năng hiện tại" className="mobile-stack">
        <Card>
          <div className="progress-card-head">
            <h2 style={{ fontSize: '1.15rem', fontWeight: 800 }}>
              {profileDraft.name.trim()
                ? `Quan sát hiện tại của ${profileDraft.name.trim()}`
                : 'Quan sát dấu hiệu & khả năng hiện tại'}
            </h2>
            <Badge tone="info">Bước 2</Badge>
          </div>

          <div className="inline-note" role="note">
            <ShieldAlert size={16} color="#0284c7" aria-hidden="true" />
            <span>
              Hỗ trợ quan sát tại nhà — <strong>không thay thế chẩn đoán y khoa</strong> và không tự
              đánh giá mức độ bệnh. Bố mẹ có thể chọn <strong>Chưa quan sát</strong> hoặc{' '}
              <strong>Chưa rõ</strong> bất cứ mục nào.
            </span>
          </div>
        </Card>

        {OBSERVATION_QUESTIONS.map((q) => {
          const current = draftAnswers[q.id];
          return (
            <Card key={q.id}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                <strong style={{ fontSize: '1rem' }}>{q.prompt}</strong>
                <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>{q.hint}</p>
                <div className="pill-group" role="group" aria-label={q.symptomTag}>
                  {OBSERVATION_ANSWER_OPTIONS.map((opt) => {
                    const active = current === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        aria-label={`${q.symptomTag}: ${opt.label}`}
                        aria-pressed={active}
                        className={`pill-btn ${active ? 'pill-btn--active' : ''}`}
                        onClick={() => setAnswer(q.id, q.symptomTag, opt.value)}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </Card>
          );
        })}

        <Card>
          <h3 style={{ fontSize: '1.05rem', fontWeight: 800 }}>
            Khả năng hiện tại để điều chỉnh bài phù hợp
          </h3>

          <div className="activity-log-field">
            <span className="activity-log-field__label">Cách con giao tiếp thường ngày</span>
            <div className="pill-group" role="group" aria-label="Cách con giao tiếp">
              {COMMUNICATION_LEVEL_OPTIONS.map((opt) => {
                const active = draftCapabilities.communicationLevel === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    aria-pressed={active}
                    className={`pill-btn ${active ? 'pill-btn--active' : ''}`}
                    onClick={() => updateCapabilities({ communicationLevel: opt.value })}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="activity-log-field">
            <span className="activity-log-field__label">Hỗ trợ hình ảnh &amp; thao tác</span>
            <div className="pill-group" role="group" aria-label="Hỗ trợ hình ảnh">
              {VISUAL_SUPPORT_OPTIONS.map((opt) => {
                const active = draftCapabilities.visualSupport === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    aria-pressed={active}
                    className={`pill-btn ${active ? 'pill-btn--active' : ''}`}
                    onClick={() => updateCapabilities({ visualSupport: opt.value })}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="activity-log-field">
            <span className="activity-log-field__label">Mức cần bố mẹ đồng hành</span>
            <div className="pill-group" role="group" aria-label="Mức bố mẹ đồng hành">
              {ADULT_SUPPORT_OPTIONS.map((opt) => {
                const active = draftCapabilities.adultSupport === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    aria-pressed={active}
                    className={`pill-btn ${active ? 'pill-btn--active' : ''}`}
                    onClick={() => updateCapabilities({ adultSupport: opt.value })}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        </Card>

        {validationError ? (
          <p className="error-text" role="alert">
            {validationError}
          </p>
        ) : null}

        <div className="step-footer">
          <Button variant="secondary" onClick={() => patchOnboarding({ step: 'profile' })}>
            <ArrowLeft size={16} aria-hidden="true" />
            Quay lại thông tin
          </Button>
          <Button
            onClick={() => {
              if (Object.keys(draftAnswers).length === 0) {
                setValidationError(
                  'Hãy chọn ít nhất 1 câu trả lời quan sát (có thể chọn Chưa rõ).'
                );
                return;
              }
              patchOnboarding({ step: 'results' });
            }}
          >
            Xem kết quả &amp; mục tiêu gợi ý
            <ArrowRight size={16} aria-hidden="true" />
          </Button>
        </div>
      </section>
    );
  }

  if (step === 'results') {
    return (
      <AssessmentResultView
        matches={matches}
        selectedGoalIds={draftSelectedGoalIds}
        validationMessage={validationError}
        onToggleGoal={handleToggleGoal}
        onPromotePriority={handlePromotePriority}
        onBack={() => patchOnboarding({ step: 'assessment' })}
        onNext={() => {
          if (
            draftSelectedGoalIds.length === 0 &&
            matches.some((m) => m.goal.category === 'skill')
          ) {
            setValidationError('Hãy chọn 1–2 mục tiêu kỹ năng ưu tiên để gợi ý lịch phù hợp.');
            return;
          }
          patchOnboarding({ step: 'schedule' });
        }}
      />
    );
  }

  if (step === 'schedule' && renderScheduleStep) {
    return (
      <>
        {renderScheduleStep({
          selectedGoals: priorityGoalDefs,
          preferredSlots: profileDraft.preferredSlots,
          onBack: () => patchOnboarding({ step: 'results' }),
          onConfirmSchedule: finalizeCompletion,
        })}
      </>
    );
  }

  return (
    <Card>
      <h2 style={{ fontSize: '1.1rem', fontWeight: 800 }}>Sẵn sàng bắt đầu hành trình</h2>
      <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)' }}>
        Hồ sơ và mục tiêu ưu tiên đã sẵn sàng.
      </p>
      <div className="step-footer">
        <Button variant="secondary" onClick={() => patchOnboarding({ step: 'results' })}>
          Quay lại mục tiêu
        </Button>
        <Button onClick={finalizeCompletion}>
          <Check size={16} aria-hidden="true" />
          Hoàn tất thiết lập
        </Button>
      </div>
    </Card>
  );
}
