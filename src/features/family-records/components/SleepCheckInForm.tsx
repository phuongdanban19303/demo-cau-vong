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
  SLEEP_ONSET_LATENCY_OPTIONS,
  SLEEP_QUALITY_OPTIONS,
  SLEEP_RECORD_TYPE_OPTIONS,
  SLEEP_RED_FLAG_OPTIONS,
  SLEEP_SCREEN_FREE_OPTIONS,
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
  SleepOnsetLatency,
  SleepQuality,
  SleepRecordType,
  SleepRedFlag,
  SleepSupport,
} from '@/features/family-records/types/familyRecords.types';

export interface SleepFormDraft {
  recordType: SleepRecordType | null;
  quality: SleepQuality | null;
  sleepOnsetLatency?: SleepOnsetLatency;
  screenFreeBeforeBed?: boolean;
  redFlagSigns: SleepRedFlag[];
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

  const toggleRedFlag = (flag: SleepRedFlag) => {
    const exists = draft.redFlagSigns.includes(flag);
    update({
      redFlagSigns: exists
        ? draft.redFlagSigns.filter((item) => item !== flag)
        : [...draft.redFlagSigns, flag],
    });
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

      case 'onsetLatency':
        return (
          <div
            key={key}
            className={styles.detailField}
            data-testid="sleep-detail-field"
            data-field={key}
          >
            <span className={styles.detailLabel}>Thời gian vào giấc (AAN 2020)</span>
            <div className={styles.chipRow} role="group" aria-label="Thời gian vào giấc">
              {SLEEP_ONSET_LATENCY_OPTIONS.map((opt) => {
                const selected = draft.sleepOnsetLatency === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    className={styles.choiceChip}
                    aria-pressed={selected}
                    disabled={isSaving}
                    onClick={() => update({ sleepOnsetLatency: selected ? undefined : opt.value })}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        );

      case 'screenFree':
        return (
          <div
            key={key}
            className={styles.detailField}
            data-testid="sleep-detail-field"
            data-field={key}
          >
            <span className={styles.detailLabel}>Ngắt màn hình ≥60 phút trước ngủ</span>
            <div className={styles.chipRow} role="group" aria-label="Ngắt màn hình trước ngủ">
              {SLEEP_SCREEN_FREE_OPTIONS.map((opt) => {
                const selected = draft.screenFreeBeforeBed === opt.value;
                return (
                  <button
                    key={String(opt.value)}
                    type="button"
                    className={styles.choiceChip}
                    aria-pressed={selected}
                    disabled={isSaving}
                    onClick={() =>
                      update({ screenFreeBeforeBed: selected ? undefined : opt.value })
                    }
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        );

      case 'redFlags':
        return (
          <div
            key={key}
            className={styles.detailField}
            data-testid="sleep-detail-field"
            data-field={key}
          >
            <span className={styles.detailLabel}>Biểu hiện khi ngủ cần lưu ý</span>
            <div className={styles.chipRow} role="group" aria-label="Biểu hiện khi ngủ cần lưu ý">
              {SLEEP_RED_FLAG_OPTIONS.map((opt) => {
                const selected = draft.redFlagSigns.includes(opt.value);
                return (
                  <button
                    key={opt.value}
                    type="button"
                    className={styles.choiceChip}
                    aria-pressed={selected}
                    disabled={isSaving}
                    onClick={() => toggleRedFlag(opt.value)}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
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
                      className={`${styles.segmentButton} ${
                        opt.value === 'unknown' ? styles.amountButtonFull : ''
                      }`}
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
