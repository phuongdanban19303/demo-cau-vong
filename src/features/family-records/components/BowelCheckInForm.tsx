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
import { BristolStoolIllustration } from '@/features/family-records/components/CheckInVisualIcons';
import styles from '@/features/family-records/components/DailyCheckInCard.module.css';
import type { CheckInAgeContext } from '@/features/family-records/services/checkInAge';
import {
  BOWEL_BRISTOL_OPTIONS,
  BOWEL_STATUS_OPTIONS,
  URINATION_METHOD_OPTIONS,
  URINATION_WET_CLOTHES_OPTIONS,
  getBowelReference,
} from '@/features/family-records/services/checkInForms';
import { MEAL_LOCATION_OPTIONS } from '@/features/family-records/services/mealCheckIn';
import type {
  BowelBristolGroup,
  BowelStatus,
  MealLocation,
  UrinationMethod,
} from '@/features/family-records/types/familyRecords.types';

export interface BowelFormDraft {
  status: BowelStatus | null;
  bristolGroup?: BowelBristolGroup;
  painOrStraining?: boolean;
  withholding?: boolean;
  soiling?: boolean;
  method?: UrinationMethod;
  methodOther: string;
  location?: MealLocation;
  locationOther: string;
  note: string;
}

export function BowelCheckInForm({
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
  draft: BowelFormDraft;
  ageContext: CheckInAgeContext;
  isSaving: boolean;
  saveFailed: boolean;
  maxNoteLength: number;
  defaultDetailsOpen?: boolean;
  submitLabel?: string;
  onChange: (next: BowelFormDraft) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onRetry: () => void;
  onClose: () => void;
}) {
  const noteInputId = useId();

  if (ageContext.status === 'out-of-range') {
    return (
      <CheckInOutOfRangeView
        icon="checkin-bowel"
        categoryLabel="Đi tiêu"
        message="Ghi nhận đi tiêu dành cho trẻ 2–8 tuổi."
        onClose={onClose}
      />
    );
  }

  const canSubmit = Boolean(draft.status);
  const reference = getBowelReference();

  const update = (patch: Partial<BowelFormDraft>) => {
    onChange({ ...draft, ...patch });
  };

  return (
    <MotionConfig reducedMotion="user">
      <form className={styles.form} onSubmit={onSubmit} aria-busy={isSaving}>
        <div className={styles.formScrollArea}>
          <fieldset className={styles.observations} disabled={isSaving}>
            <legend>Quan sát đi tiêu</legend>
            <div className={styles.options}>
              {BOWEL_STATUS_OPTIONS.map((opt) => {
                const selected = draft.status === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    className={styles.segmentButton}
                    data-category="bowel"
                    aria-pressed={selected}
                    onClick={() =>
                      update({
                        status: opt.value,
                        bristolGroup: opt.value === 'passed' ? draft.bristolGroup : undefined,
                      })
                    }
                  >
                    {selected ? <Check size={14} strokeWidth={3} aria-hidden="true" /> : null}
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          {draft.status === 'passed' ? (
            <fieldset className={styles.observations} disabled={isSaving}>
              <legend>Thang phân Bristol (tùy chọn)</legend>
              <div className={styles.bristolGrid} role="group" aria-label="Thang phân Bristol">
                {BOWEL_BRISTOL_OPTIONS.map((opt) => {
                  const selected = draft.bristolGroup === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      className={styles.bristolButton}
                      data-bristol={opt.value}
                      aria-pressed={selected}
                      onClick={() => update({ bristolGroup: selected ? undefined : opt.value })}
                    >
                      <BristolStoolIllustration group={opt.value} />
                      <span className={styles.bristolCopy}>
                        <strong>{opt.label}</strong>
                        <small>{opt.subtitle}</small>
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
          ) : null}

          <CheckInDetailsAccordion defaultOpen={defaultDetailsOpen}>
            <div className={styles.detailField} data-testid="bowel-detail-field" data-field="pain">
              <span className={styles.detailLabel}>Đau hoặc rặn khó (Rome IV)</span>
              <div className={styles.chipRow} role="group" aria-label="Đau hoặc rặn khó">
                {URINATION_WET_CLOTHES_OPTIONS.map((opt) => {
                  const selected = draft.painOrStraining === opt.value;
                  return (
                    <button
                      key={String(opt.value)}
                      type="button"
                      className={styles.choiceChip}
                      aria-pressed={selected}
                      disabled={isSaving}
                      onClick={() => update({ painOrStraining: selected ? undefined : opt.value })}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div
              className={styles.detailField}
              data-testid="bowel-detail-field"
              data-field="withholding"
            >
              <span className={styles.detailLabel}>Nín nhịn / tránh đi vệ sinh</span>
              <div className={styles.chipRow} role="group" aria-label="Nín nhịn">
                {URINATION_WET_CLOTHES_OPTIONS.map((opt) => {
                  const selected = draft.withholding === opt.value;
                  return (
                    <button
                      key={String(opt.value)}
                      type="button"
                      className={styles.choiceChip}
                      aria-pressed={selected}
                      disabled={isSaving}
                      onClick={() => update({ withholding: selected ? undefined : opt.value })}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div
              className={styles.detailField}
              data-testid="bowel-detail-field"
              data-field="soiling"
            >
              <span className={styles.detailLabel}>Són phân ra quần</span>
              <div className={styles.chipRow} role="group" aria-label="Són phân ra quần">
                {URINATION_WET_CLOTHES_OPTIONS.map((opt) => {
                  const selected = draft.soiling === opt.value;
                  return (
                    <button
                      key={String(opt.value)}
                      type="button"
                      className={styles.choiceChip}
                      aria-pressed={selected}
                      disabled={isSaving}
                      onClick={() => update({ soiling: selected ? undefined : opt.value })}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <CheckInChoiceField
              label="Bỉm / Bô / Bồn cầu"
              testId="bowel-detail-field"
              fieldKey="method"
              options={URINATION_METHOD_OPTIONS}
              value={draft.method}
              otherValue={draft.methodOther}
              otherPlaceholder="Ví dụ: Ghế kê chân bồn cầu..."
              disabled={isSaving}
              onSelect={(method) => update({ method })}
              onOtherChange={(methodOther) => update({ methodOther })}
            />

            <CheckInChoiceField
              label="Địa điểm"
              testId="bowel-detail-field"
              fieldKey="location"
              options={MEAL_LOCATION_OPTIONS}
              value={draft.location}
              otherValue={draft.locationOther}
              otherPlaceholder="Ví dụ: Nhà ông bà..."
              disabled={isSaving}
              onSelect={(location) => update({ location })}
              onOtherChange={(locationOther) => update({ locationOther })}
            />

            <div className={styles.noteField} data-testid="bowel-detail-field" data-field="note">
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
                placeholder="Ví dụ: Đi sau bữa trưa 20 phút, kê ghế dưới chân..."
                disabled={isSaving}
              />
            </div>
          </CheckInDetailsAccordion>

          <CheckInReferenceAccordion reference={reference} />
        </div>

        <CheckInFormFooter
          category="bowel"
          canSubmit={canSubmit}
          validationHint="Chọn một trạng thái đi tiêu để lưu."
          isSaving={isSaving}
          saveFailed={saveFailed}
          submitLabel={submitLabel}
          onRetry={onRetry}
        />
      </form>
    </MotionConfig>
  );
}
