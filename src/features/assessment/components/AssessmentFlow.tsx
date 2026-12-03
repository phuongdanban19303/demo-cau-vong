import { useState, type ReactNode } from 'react';
import { ArrowRight, UserRound } from 'lucide-react';
import { Badge, Button, Card, ImeInput } from '@/components/ui';
import type {
  AssessmentSnapshot,
  ChildProfile,
  GoalDefinition,
  GoalSelection,
  OnboardingState,
  ProblemId,
  TimeSlot,
} from '@/types/care';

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

const MIN_BIRTH_YEAR = 2010;
const MAX_BIRTH_YEAR = 2026;

/**
 * Streamlined 2-field child registration form (Name & Birth Year, optional for quick demo entry)
 * that enters directly into the video learning library without upfront survey forms.
 */
export function AssessmentFlow({
  mode = 'initial',
  onboardingState,
  onUpdateOnboarding,
  onComplete,
  onCancelReassess,
}: AssessmentFlowProps) {
  const [validationError, setValidationError] = useState('');
  const { profileDraft, draftAnswers, draftCapabilities, draftObservedSymptoms } = onboardingState;

  const updateProfile = (patch: Partial<ChildProfile>) => {
    setValidationError('');
    onUpdateOnboarding({
      ...onboardingState,
      profileDraft: {
        ...profileDraft,
        ...patch,
      },
      updatedAt: new Date().toISOString(),
    });
  };

  const handleSubmit = () => {
    const year = profileDraft.birthYear;
    if (
      year !== undefined &&
      (!Number.isInteger(year) || year < MIN_BIRTH_YEAR || year > MAX_BIRTH_YEAR)
    ) {
      setValidationError(`Năm sinh nên nằm trong khoảng ${MIN_BIRTH_YEAR}–${MAX_BIRTH_YEAR}.`);
      return;
    }

    const finalProfile: ChildProfile = {
      name: profileDraft.name.trim(),
      birthYear: year,
      companionName: profileDraft.companionName?.trim() || 'Bố mẹ',
      preferredSlots:
        profileDraft.preferredSlots.length > 0 ? profileDraft.preferredSlots : ['morning'],
      favoriteNote: profileDraft.favoriteNote,
    };

    const nowIso = new Date().toISOString();
    const snapshot: AssessmentSnapshot = {
      id: `snap-${Date.now()}`,
      questionSetVersion: 2,
      createdAt: nowIso,
      childProfile: finalProfile,
      answers: draftAnswers,
      capabilities: draftCapabilities,
      selectedProblemIds: [],
      observedSymptoms: draftObservedSymptoms,
    };

    onComplete({
      childProfile: finalProfile,
      snapshot,
      selectedGoals: [],
      selectedProblemIds: [],
      goalDefinitions: [],
    });
  };

  return (
    <section aria-label="Thông tin của bé" className="mobile-stack">
      <Card>
        <div className="progress-card-head">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <UserRound size={20} color="#0284c7" aria-hidden="true" />
            <h2 style={{ fontSize: '1.15rem', fontWeight: 800 }}>
              {mode === 'reassess' ? 'Cập nhật thông tin của bé' : 'Thông tin ban đầu của bé'}
            </h2>
          </div>
          <Badge tone="info">Chỉ 2 thông tin</Badge>
        </div>
        <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
          Điền tên và năm sinh hoặc bỏ trống để vào xem ngay.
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

        <label className="activity-log-field">
          <span className="activity-log-field__label">Năm sinh</span>
          <input
            type="number"
            min={MIN_BIRTH_YEAR}
            max={MAX_BIRTH_YEAR}
            className="activity-note-input"
            placeholder="Ví dụ: 2022"
            value={profileDraft.birthYear ?? ''}
            onChange={(e) => {
              const raw = e.target.value.trim();
              updateProfile({ birthYear: raw ? Number(raw) : undefined });
            }}
          />
        </label>

        {validationError ? (
          <p className="error-text" role="alert">
            {validationError}
          </p>
        ) : null}

        <div className="step-footer">
          {onCancelReassess ? (
            <Button variant="secondary" onClick={onCancelReassess}>
              Quay lại
            </Button>
          ) : null}
          <Button onClick={handleSubmit}>
            Vào app ngay
            <ArrowRight size={16} aria-hidden="true" />
          </Button>
        </div>
      </Card>
    </section>
  );
}
