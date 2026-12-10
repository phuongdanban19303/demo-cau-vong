import { useId, type FormEvent } from 'react';
import { MotionConfig } from 'framer-motion';
import { Check } from 'lucide-react';
import { ImeInput } from '@/components/ui';
import {
  CheckInChoiceField,
  CheckInDetailsAccordion,
  CheckInFormFooter,
  CheckInOutOfRangeView,
  CheckInReferenceAccordion,
} from '@/features/family-records/components/CheckInFormParts';
import styles from '@/features/family-records/components/DailyCheckInCard.module.css';
import type { CheckInAgeContext } from '@/features/family-records/services/checkInAge';
import {
  COMMUNICATION_ACTIVITY_OPTIONS,
  COMMUNICATION_ENVIRONMENT_OPTIONS,
  COMMUNICATION_INITIATION_OPTIONS,
  COMMUNICATION_LEVEL_OPTIONS,
  COMMUNICATION_PARTNER_OPTIONS,
  getCommunicationReference,
} from '@/features/family-records/services/checkInForms';
import type {
  CommunicationActivityContext,
  CommunicationEnvironment,
  CommunicationInitiation,
  CommunicationLevel,
  CommunicationPartner,
} from '@/features/family-records/types/familyRecords.types';

export interface CommunicationFormDraft {
  level: CommunicationLevel | null;
  initiation: CommunicationInitiation | null;
  utterance: string;
  activityContext?: CommunicationActivityContext;
  activityContextOther: string;
  environment?: CommunicationEnvironment;
  environmentOther: string;
  partner?: CommunicationPartner;
  partnerOther: string;
  note: string;
}

export function CommunicationCheckInForm({
  draft,
  ageContext,
  isSaving,
  saveFailed,
  maxNoteLength,
  defaultDetailsOpen = false,
  submitLabel = 'Lưu ghi nhận',
  onChange,
  onSubmit,
  onRetry,
  onClose,
}: {
  draft: CommunicationFormDraft;
  ageContext: CheckInAgeContext;
  isSaving: boolean;
  saveFailed: boolean;
  maxNoteLength: number;
  defaultDetailsOpen?: boolean;
  submitLabel?: string;
  onChange: (next: CommunicationFormDraft) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onRetry: () => void;
  onClose: () => void;
}) {
  const utteranceId = useId();
  const noteInputId = useId();

  if (ageContext.status === 'out-of-range') {
    return (
      <CheckInOutOfRangeView
        icon="checkin-mood"
        categoryLabel="Giao tiếp"
        message="Ghi nhận giao tiếp dành cho trẻ 2–8 tuổi."
        onClose={onClose}
      />
    );
  }

  const isNoAttempt = draft.level === 'no_attempt';
  const canSubmit = Boolean(draft.level && (isNoAttempt || draft.initiation));
  const reference = getCommunicationReference();

  const update = (patch: Partial<CommunicationFormDraft>) => {
    onChange({ ...draft, ...patch });
  };

  return (
    <MotionConfig reducedMotion="user">
      <form className={styles.form} onSubmit={onSubmit} aria-busy={isSaving}>
        <div className={styles.formScrollArea}>
          <fieldset className={styles.observations} disabled={isSaving}>
            <legend>Mức biểu đạt (4 bậc ngôn ngữ)</legend>
            <div className={styles.commLevelList} role="group" aria-label="Mức biểu đạt">
              {COMMUNICATION_LEVEL_OPTIONS.map((opt) => {
                const selected = draft.level === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    className={styles.commLevelButton}
                    aria-pressed={selected}
                    onClick={() =>
                      update({
                        level: opt.value,
                        initiation:
                          opt.value === 'no_attempt'
                            ? 'unknown'
                            : (draft.initiation ?? 'spontaneous'),
                      })
                    }
                  >
                    <span className={styles.commTierPill}>{opt.tierBadge}</span>
                    <span className={styles.commLevelCopy}>
                      <strong>{opt.label}</strong>
                      <small>{opt.example}</small>
                    </span>
                    <span className={styles.optionCheck} aria-hidden="true">
                      {selected ? (
                        <span className={styles.optionCheckFill}>
                          <Check size={13} strokeWidth={3} />
                        </span>
                      ) : null}
                    </span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          {!isNoAttempt ? (
            <fieldset className={styles.observations} disabled={isSaving}>
              <legend>Tính chủ động</legend>
              <div className={styles.threeColGrid}>
                {COMMUNICATION_INITIATION_OPTIONS.map((opt) => {
                  const selected = draft.initiation === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      className={styles.segmentButton}
                      data-category="communication"
                      aria-pressed={selected}
                      onClick={() => update({ initiation: opt.value })}
                    >
                      {selected ? <Check size={14} strokeWidth={3} aria-hidden="true" /> : null}
                      <span>{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </fieldset>
          ) : null}

          <CheckInDetailsAccordion defaultOpen={defaultDetailsOpen}>
            <div
              className={styles.detailField}
              data-testid="comm-detail-field"
              data-field="utterance"
            >
              <label className={styles.detailLabel} htmlFor={utteranceId}>
                Từ, cụm từ hoặc cử chỉ con dùng
              </label>
              <ImeInput
                id={utteranceId}
                className={styles.noteInput}
                value={draft.utterance}
                onValueChange={(utterance) => update({ utterance })}
                maxLength={120}
                placeholder='Ví dụ: "ăn cơm", "mẹ bế", chỉ tay xin bóng...'
                disabled={isSaving}
              />
            </div>

            <CheckInChoiceField
              label="Ngữ cảnh sinh hoạt"
              testId="comm-detail-field"
              fieldKey="activityContext"
              options={COMMUNICATION_ACTIVITY_OPTIONS}
              value={draft.activityContext}
              otherValue={draft.activityContextOther}
              otherPlaceholder="Ví dụ: Lúc đi dạo, xem sách..."
              disabled={isSaving}
              onSelect={(activityContext) => update({ activityContext })}
              onOtherChange={(activityContextOther) => update({ activityContextOther })}
            />

            <CheckInChoiceField
              label="Môi trường khái quát hóa"
              testId="comm-detail-field"
              fieldKey="environment"
              options={COMMUNICATION_ENVIRONMENT_OPTIONS}
              value={draft.environment}
              otherValue={draft.environmentOther}
              otherPlaceholder="Ví dụ: Nhà ông bà, công viên..."
              disabled={isSaving}
              onSelect={(environment) => update({ environment })}
              onOtherChange={(environmentOther) => update({ environmentOther })}
            />

            <CheckInChoiceField
              label="Giao tiếp cùng ai"
              testId="comm-detail-field"
              fieldKey="partner"
              options={COMMUNICATION_PARTNER_OPTIONS}
              value={draft.partner}
              otherValue={draft.partnerOther}
              otherPlaceholder="Ví dụ: Anh trai, bác hàng xóm..."
              disabled={isSaving}
              onSelect={(partner) => update({ partner })}
              onOtherChange={(partnerOther) => update({ partnerOther })}
            />

            <div className={styles.noteField} data-testid="comm-detail-field" data-field="note">
              <div className={styles.noteHeader}>
                <label className={styles.noteLabel} htmlFor={noteInputId}>
                  Ghi chú (tùy chọn)
                </label>
                <span className={styles.noteCounter}>
                  {draft.note.length}/{maxNoteLength}
                </span>
              </div>
              <ImeInput
                id={noteInputId}
                className={styles.noteInput}
                value={draft.note}
                onValueChange={(note) => update({ note })}
                maxLength={maxNoteLength}
                placeholder="Ví dụ: Con nhìn mắt mẹ và tự nói khi đói..."
                disabled={isSaving}
              />
            </div>
          </CheckInDetailsAccordion>

          <CheckInReferenceAccordion reference={reference} />
        </div>

        <CheckInFormFooter
          category="communication"
          canSubmit={canSubmit}
          validationHint="Chọn mức biểu đạt và tính chủ động để lưu."
          isSaving={isSaving}
          saveFailed={saveFailed}
          submitLabel={submitLabel}
          onRetry={onRetry}
        />
      </form>
    </MotionConfig>
  );
}
