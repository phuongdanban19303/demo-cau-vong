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
  SLEEP_DAYTIME_STATE_OPTIONS,
  SLEEP_QUALITY_OPTIONS,
  SLEEP_RECORD_TYPE_OPTIONS,
  SLEEP_SUPPORT_OPTIONS,
  getSleepDetailFieldOrder,
  getSleepReference,
  parseHoursMinutesInput,
  type SleepDetailFieldKey,
} from '@/features/family-records/services/checkInForms';
import { MEAL_LOCATION_OPTIONS } from '@/features/family-records/services/mealCheckIn';
import type {
  MealLocation,
  SleepDaytimeState,
  SleepQuality,
  SleepRecordType,
  SleepSupport,
} from '@/features/family-records/types/familyRecords.types';

export interface SleepFormDraft {
  recordType: SleepRecordType | null;
  quality: SleepQuality | null;
  hoursText: string;
  minutesText: string;
  durationUnknown: boolean;
  sleepStartTime: string;
  wakeEndTime: string;
  sleepSupport?: SleepSupport;
  sleepSupportOther: string;
  location?: MealLocation;
  locationOther: string;
  daytimeState?: SleepDaytimeState;
  daytimeStateOther: string;
  note: string;
}

export function SleepCheckInForm({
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
  draft: SleepFormDraft;
  ageContext: CheckInAgeContext;
  isSaving: boolean;
  saveFailed: boolean;
  maxNoteLength: number;
  defaultDetailsOpen?: boolean;
  submitLabel?: string;
  onChange: (next: SleepFormDraft) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onRetry: () => void;
  onClose: () => void;
}) {
  const totalHoursId = useId();
  const totalMinutesId = useId();
  const detailHoursId = useId();
  const detailMinutesId = useId();
  const startTimeId = useId();
  const endTimeId = useId();
  const noteInputId = useId();

  if (ageContext.status === 'out-of-range') {
    return (
      <CheckInOutOfRangeView
        icon="checkin-sleep"
        categoryLabel="Giấc ngủ"
        message="Ghi nhận giấc ngủ dành cho trẻ 2–8 tuổi."
        onClose={onClose}
      />
    );
  }

  const parsedDuration = parseHoursMinutesInput(draft.hoursText, draft.minutesText);
  const isTotalMode = draft.recordType === 'daily_total';
  const hasValidTotal =
    isTotalMode && (draft.durationUnknown || (parsedDuration !== null && parsedDuration > 0));
  const hasValidSingle =
    (draft.recordType === 'night' || draft.recordType === 'nap') &&
    Boolean(draft.quality) &&
    (parsedDuration === null || parsedDuration > 0);
  const canSubmit = isTotalMode ? hasValidTotal : hasValidSingle;

  const fieldOrder = getSleepDetailFieldOrder(ageContext, draft.recordType);
  const reference = getSleepReference(ageContext);

  const update = (patch: Partial<SleepFormDraft>) => {
    onChange({ ...draft, ...patch });
  };

  const renderDetailField = (key: SleepDetailFieldKey) => {
    switch (key) {
      case 'sleepSupport':
        return (
          <CheckInChoiceField
            key={key}
            label="Cách hỗ trợ vào giấc"
            testId="sleep-detail-field"
            fieldKey={key}
            options={SLEEP_SUPPORT_OPTIONS}
            value={draft.sleepSupport}
            otherValue={draft.sleepSupportOther}
            otherPlaceholder="Ví dụ: Đung đưa võng, ôm gối..."
            disabled={isSaving}
            onSelect={(sleepSupport) => update({ sleepSupport })}
            onOtherChange={(sleepSupportOther) => update({ sleepSupportOther })}
          />
        );

      case 'duration':
        return (
          <div
            key={key}
            className={styles.detailField}
            data-testid="sleep-detail-field"
            data-field={key}
          >
            <span className={styles.detailLabel}>Thời lượng thực ngủ</span>
            <div className={styles.durationRow}>
              <label className={styles.durationInputGroup} htmlFor={detailHoursId}>
                <input
                  id={detailHoursId}
                  type="number"
                  min={0}
                  max={24}
                  step={1}
                  inputMode="numeric"
                  aria-label="Giờ thực ngủ"
                  className={styles.durationInput}
                  value={draft.hoursText}
                  onChange={(e) => update({ hoursText: e.target.value, durationUnknown: false })}
                  disabled={isSaving}
                />
                <span>giờ</span>
              </label>
              <label className={styles.durationInputGroup} htmlFor={detailMinutesId}>
                <input
                  id={detailMinutesId}
                  type="number"
                  min={0}
                  max={59}
                  step={1}
                  inputMode="numeric"
                  aria-label="Phút thực ngủ"
                  className={styles.durationInput}
                  value={draft.minutesText}
                  onChange={(e) => update({ minutesText: e.target.value, durationUnknown: false })}
                  disabled={isSaving}
                />
                <span>phút</span>
              </label>
            </div>
          </div>
        );

      case 'scheduleTimes':
        return (
          <div
            key={key}
            className={styles.detailField}
            data-testid="sleep-detail-field"
            data-field={key}
          >
            <span className={styles.detailLabel}>Giờ ngủ / Giờ thức</span>
            <div className={styles.durationRow}>
              <label className={styles.timeInputGroup} htmlFor={startTimeId}>
                <span>Giờ ngủ</span>
                <input
                  id={startTimeId}
                  type="time"
                  aria-label="Giờ ngủ"
                  className={styles.timeInput}
                  value={draft.sleepStartTime}
                  onChange={(e) => update({ sleepStartTime: e.target.value })}
                  disabled={isSaving}
                />
              </label>
              <label className={styles.timeInputGroup} htmlFor={endTimeId}>
                <span>Giờ thức</span>
                <input
                  id={endTimeId}
                  type="time"
                  aria-label="Giờ thức"
                  className={styles.timeInput}
                  value={draft.wakeEndTime}
                  onChange={(e) => update({ wakeEndTime: e.target.value })}
                  disabled={isSaving}
                />
              </label>
            </div>
          </div>
        );

      case 'location':
        return (
          <CheckInChoiceField
            key={key}
            label="Nơi ngủ"
            testId="sleep-detail-field"
            fieldKey={key}
            options={MEAL_LOCATION_OPTIONS}
            value={draft.location}
            otherValue={draft.locationOther}
            otherPlaceholder="Ví dụ: Trên xe, nhà ông bà..."
            disabled={isSaving}
            onSelect={(location) => update({ location })}
            onOtherChange={(locationOther) => update({ locationOther })}
          />
        );

      case 'daytimeState':
        return (
          <CheckInChoiceField
            key={key}
            label="Hôm sau con thấy thế nào"
            testId="sleep-detail-field"
            fieldKey={key}
            options={SLEEP_DAYTIME_STATE_OPTIONS}
            value={draft.daytimeState}
            otherValue={draft.daytimeStateOther}
            otherPlaceholder="Ví dụ: Quấy nhẹ buổi sáng..."
            disabled={isSaving}
            onSelect={(daytimeState) => update({ daytimeState })}
            onOtherChange={(daytimeStateOther) => update({ daytimeStateOther })}
          />
        );

      case 'note':
        return (
          <div
            key={key}
            className={styles.noteField}
            data-testid="sleep-detail-field"
            data-field={key}
          >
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
              placeholder="Ví dụ: Con nghe nhạc nhẹ rồi ngủ lúc 21:00..."
              disabled={isSaving}
            />
          </div>
        );
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <form className={styles.form} onSubmit={onSubmit} aria-busy={isSaving}>
        <div className={styles.formScrollArea}>
          <fieldset className={styles.observations} disabled={isSaving}>
            <legend>Loại ghi nhận</legend>
            <div className={styles.threeColGrid}>
              {SLEEP_RECORD_TYPE_OPTIONS.map((opt) => {
                const selected = draft.recordType === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    className={styles.segmentButton}
                    data-category="sleep"
                    aria-pressed={selected}
                    onClick={() =>
                      update({
                        recordType: opt.value,
                        durationUnknown:
                          opt.value === 'daily_total' ? draft.durationUnknown : false,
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

          {isTotalMode ? (
            <fieldset className={styles.observations} disabled={isSaving}>
              <legend>Tổng thời gian thực ngủ</legend>
              <div className={styles.durationRow}>
                <label className={styles.durationInputGroup} htmlFor={totalHoursId}>
                  <input
                    id={totalHoursId}
                    type="number"
                    min={0}
                    max={24}
                    step={1}
                    inputMode="numeric"
                    aria-label="Giờ ngủ"
                    className={styles.durationInput}
                    value={draft.hoursText}
                    onChange={(e) => update({ hoursText: e.target.value, durationUnknown: false })}
                  />
                  <span>giờ</span>
                </label>
                <label className={styles.durationInputGroup} htmlFor={totalMinutesId}>
                  <input
                    id={totalMinutesId}
                    type="number"
                    min={0}
                    max={59}
                    step={1}
                    inputMode="numeric"
                    aria-label="Phút ngủ"
                    className={styles.durationInput}
                    value={draft.minutesText}
                    onChange={(e) =>
                      update({ minutesText: e.target.value, durationUnknown: false })
                    }
                  />
                  <span>phút</span>
                </label>
                <button
                  type="button"
                  className={styles.choiceChip}
                  aria-pressed={draft.durationUnknown}
                  onClick={() =>
                    update({
                      durationUnknown: !draft.durationUnknown,
                      hoursText: !draft.durationUnknown ? '' : draft.hoursText,
                      minutesText: !draft.durationUnknown ? '' : draft.minutesText,
                    })
                  }
                >
                  Chưa rõ
                </button>
              </div>
            </fieldset>
          ) : (
            <fieldset className={styles.observations} disabled={isSaving}>
              <legend>Tình hình giấc ngủ</legend>
              <div className={styles.twoColGrid}>
                {SLEEP_QUALITY_OPTIONS.map((opt) => {
                  const selected = draft.quality === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      className={styles.segmentButton}
                      data-category="sleep"
                      aria-pressed={selected}
                      onClick={() => update({ quality: opt.value })}
                    >
                      {selected ? <Check size={14} strokeWidth={3} aria-hidden="true" /> : null}
                      <span>{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </fieldset>
          )}

          <CheckInDetailsAccordion defaultOpen={defaultDetailsOpen}>
            {fieldOrder.map((key) => renderDetailField(key))}
          </CheckInDetailsAccordion>

          <CheckInReferenceAccordion reference={reference} />
        </div>

        <CheckInFormFooter
          category="sleep"
          canSubmit={canSubmit}
          validationHint={
            isTotalMode
              ? 'Nhập tổng thời gian thực ngủ (1–1.440 phút) hoặc chọn Chưa rõ.'
              : 'Chọn loại ghi nhận và tình hình giấc ngủ để lưu.'
          }
          isSaving={isSaving}
          saveFailed={saveFailed}
          submitLabel={submitLabel}
          onRetry={onRetry}
        />
      </form>
    </MotionConfig>
  );
}
