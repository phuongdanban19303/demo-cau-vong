import { useState } from 'react';
import { ArrowLeft, Baby, CalendarCheck2, CheckCircle2, Sparkles } from 'lucide-react';
import {
  ADULT_SUPPORT_OPTIONS,
  COMMUNICATION_LEVEL_OPTIONS,
  PROBLEM_DOMAINS,
  VISUAL_SUPPORT_OPTIONS,
} from '@/features/assessment';
import { calculateChildAgeFromBirthDate, getAgeGroupLabel } from '@/features/auth';
import { Badge, Button, Card, ImeInput } from '@/components/ui';
import type {
  AdultSupportPreference,
  AutismSupportLevel,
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
  onBack?: () => void;
}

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

export function ChildProfileEditor({
  initialInput,
  isEditing = false,
  onSave,
  onBack,
}: ChildProfileEditorProps) {
  const [draft, setDraft] = useState<JourneyReadinessInput>(initialInput);

  const profile = draft.onboarding.profileDraft;
  const { journey, onboarding } = draft;

  const ageSummary = profile.birthDate ? calculateChildAgeFromBirthDate(profile.birthDate) : null;
  const ageGroupLabel = getAgeGroupLabel(ageSummary?.ageGroup ?? profile.ageGroup);

  const availableGoals = getAvailableSkillGoalsForConcerns(journey.concernIds);
  const goalCheck = validateGoalsSelection(onboarding.draftSelectedGoalIds, journey.concernIds);

  const hasValidIdentity =
    profile.name.trim().length > 0 &&
    ((ageSummary?.valid && ageSummary.isSupportedAge) || isValidBirthYear(profile.birthYear));
  const q1Done = Boolean(profile.autismSupportLevel);
  const q2Done = journey.concernIds.length > 0;
  const q3Done = onboarding.draftCapabilities.communicationLevel !== 'unknown';
  const q4Done =
    onboarding.draftCapabilities.visualSupport !== 'unknown' &&
    onboarding.draftCapabilities.adultSupport !== 'unknown';
  const q5Done = goalCheck.valid && profile.preferredSlots.length > 0;

  const answeredCount = [q1Done, q2Done, q3Done, q4Done, q5Done].filter(Boolean).length;
  const canSave = hasValidIdentity && q1Done && q2Done && q3Done && q4Done && q5Done;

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
    <section
      className="mobile-stack profile-editor-page"
      aria-label="Tạo và chỉnh sửa hồ sơ cho con"
    >
      <Card className="profile-editor-hero">
        <div className="profile-editor-hero__top">
          {onBack ? (
            <Button variant="secondary" className="profile-editor-back-btn" onClick={onBack}>
              <ArrowLeft size={16} aria-hidden="true" />
              Quay lại
            </Button>
          ) : null}
          <Badge tone={canSave ? 'success' : 'info'}>
            <Sparkles size={13} aria-hidden="true" />
            {answeredCount}/5 câu hỏi
          </Badge>
        </div>
        <h2>{isEditing ? 'Chỉnh sửa hồ sơ cho con' : 'Hoàn tất hồ sơ cho con'}</h2>
        <p>
          Thông tin đăng ký đã được điền sẵn. Trả lời nhanh 5 câu hỏi ngắn để mở{' '}
          <strong>Góc Học Tập</strong> phù hợp nhất cho bé.
        </p>
      </Card>

      {/* Thông tin đã cấu hình khi đăng ký */}
      <Card className="profile-editor-card">
        <div className="profile-editor-card__head">
          <Baby size={18} color="#0284c7" aria-hidden="true" />
          <h3>Thông tin bé & gia đình</h3>
        </div>
        <div className="settings-profile-grid">
          <label className="activity-log-field">
            <span className="activity-log-field__label">Tên gọi của bé</span>
            <ImeInput
              type="text"
              className="activity-note-input"
              value={profile.name}
              onValueChange={(nextName) =>
                setDraft((prev) =>
                  updateProfileAboutDraft(prev, { ...prev.onboarding.profileDraft, name: nextName })
                )
              }
            />
          </label>

          <label className="activity-log-field">
            <span className="activity-log-field__label">Ngày sinh của bé</span>
            <input
              type="date"
              className="activity-note-input"
              value={profile.birthDate ?? ''}
              onChange={(e) => {
                const nextBirthDate = e.target.value;
                const computed = nextBirthDate
                  ? calculateChildAgeFromBirthDate(nextBirthDate)
                  : null;
                setDraft((prev) =>
                  updateProfileAboutDraft(prev, {
                    ...prev.onboarding.profileDraft,
                    birthDate: nextBirthDate || undefined,
                    birthYear: computed?.birthYear ?? prev.onboarding.profileDraft.birthYear,
                    birthMonth: computed?.birthMonth ?? prev.onboarding.profileDraft.birthMonth,
                    ageGroup: computed?.ageGroup ?? undefined,
                  })
                );
              }}
            />
          </label>

          <label className="activity-log-field">
            <span className="activity-log-field__label">Người đồng hành</span>
            <ImeInput
              type="text"
              className="activity-note-input"
              value={profile.companionName}
              onValueChange={(nextCompanion) =>
                setDraft((prev) =>
                  updateProfileAboutDraft(prev, {
                    ...prev.onboarding.profileDraft,
                    companionName: nextCompanion,
                  })
                )
              }
            />
          </label>
        </div>

        {ageSummary?.valid || ageGroupLabel ? (
          <div className="mobile-age-classification is-supported" role="status">
            {ageSummary?.valid ? (
              <div className="mobile-age-classification__row">
                <span>Tuổi của bé:</span>
                <strong>{ageSummary.ageLabel}</strong>
              </div>
            ) : null}
            {ageGroupLabel ? (
              <div className="mobile-age-classification__row">
                <span>Nhóm phân loại:</span>
                <Badge tone="info">{ageGroupLabel}</Badge>
              </div>
            ) : null}
          </div>
        ) : null}
      </Card>

      {/* Câu 1: Mức độ cần hỗ trợ hiện tại của con */}
      <Card className="profile-editor-card">
        <div className="profile-editor-q-head">
          <span className="profile-editor-q-step">Câu 1/5</span>
          <h3>Mức độ cần hỗ trợ hiện tại của con?</h3>
          {q1Done ? <CheckCircle2 size={16} color="#10b981" aria-hidden="true" /> : null}
        </div>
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

      {/* Câu 2: Điều bố mẹ muốn ưu tiên hỗ trợ nhất */}
      <Card className="profile-editor-card">
        <div className="profile-editor-q-head">
          <span className="profile-editor-q-step">Câu 2/5</span>
          <h3>Nhóm kỹ năng bố mẹ muốn ưu tiên hỗ trợ nhất?</h3>
          {q2Done ? <CheckCircle2 size={16} color="#10b981" aria-hidden="true" /> : null}
        </div>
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

      {/* Câu 3: Mức độ giao tiếp */}
      <Card className="profile-editor-card">
        <div className="profile-editor-q-head">
          <span className="profile-editor-q-step">Câu 3/5</span>
          <h3>Cách con giao tiếp hiện nay?</h3>
          {q3Done ? <CheckCircle2 size={16} color="#10b981" aria-hidden="true" /> : null}
        </div>
        <div className="profile-editor-pills">
          {COMMUNICATION_LEVEL_OPTIONS.filter((opt) => opt.value !== 'unknown').map((opt) => {
            const active = onboarding.draftCapabilities.communicationLevel === opt.value;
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
                      communicationLevel: opt.value as CommunicationLevel,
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

      {/* Câu 4: Mức hỗ trợ hình ảnh & đồng hành */}
      <Card className="profile-editor-card">
        <div className="profile-editor-q-head">
          <span className="profile-editor-q-step">Câu 4/5</span>
          <h3>Mức hỗ trợ hình ảnh & đồng hành phù hợp?</h3>
          {q4Done ? <CheckCircle2 size={16} color="#10b981" aria-hidden="true" /> : null}
        </div>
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

        <p className="understand-hint" style={{ marginTop: '0.4rem' }}>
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

      {/* Câu 5: Mục tiêu ưu tiên & khung giờ */}
      <Card className="profile-editor-card">
        <div className="profile-editor-q-head">
          <span className="profile-editor-q-step">Câu 5/5</span>
          <h3>Mục tiêu ưu tiên (1–2 mục) & khung giờ tập?</h3>
          {q5Done ? <CheckCircle2 size={16} color="#10b981" aria-hidden="true" /> : null}
        </div>

        {availableGoals.length === 0 ? (
          <p className="understand-hint">
            Hãy chọn ít nhất 1 nhóm kỹ năng ở Câu 2 (như Giao tiếp, Hành vi lặp lại, Giác quan hoặc
            Cảm xúc) để chọn mục tiêu luyện tập.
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

        <p className="understand-hint" style={{ marginTop: '0.45rem' }}>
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

      <Card className="profile-editor-save-bar">
        {!canSave ? (
          <p className="understand-hint">
            {!hasValidIdentity
              ? 'Kiểm tra lại tên và ngày sinh của bé (2–8 tuổi).'
              : !areCapabilitiesComplete(onboarding.draftCapabilities) || !q1Done || !q2Done
                ? 'Chọn đủ Câu 1–4 để tiếp tục.'
                : 'Chọn 1–2 mục tiêu kỹ năng ở Câu 5 để lưu hồ sơ.'}
          </p>
        ) : null}
        <Button disabled={!canSave} className="mobile-auth-submit-btn" onClick={handleSave}>
          <CalendarCheck2 size={17} aria-hidden="true" />
          {isEditing ? 'Lưu thay đổi hồ sơ' : 'Lưu hồ sơ & Mở Góc Học Tập'}
        </Button>
      </Card>
    </section>
  );
}
