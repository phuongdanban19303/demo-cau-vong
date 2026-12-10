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
  URINATION_COLOR_OPTIONS,
  URINATION_KNOW_SOURCE_OPTIONS,
  URINATION_METHOD_OPTIONS,
  URINATION_STATUS_OPTIONS,
  URINATION_SUPPORT_OPTIONS,
  URINATION_WET_CLOTHES_OPTIONS,
  getUrinationDetailFieldOrder,
  getUrinationReference,
  parseHoursMinutesInput,
  type UrinationDetailFieldKey,
} from '@/features/family-records/services/checkInForms';
import { MEAL_LOCATION_OPTIONS } from '@/features/family-records/services/mealCheckIn';
import type {
  MealLocation,
  UrinationColor,
  UrinationKnowSource,
  UrinationMethod,
  UrinationStatus,
  UrinationSupport,
} from '@/features/family-records/types/familyRecords.types';

export interface UrinationFormDraft {
  status: UrinationStatus | null;
  hoursText: string;
  minutesText: string;
  knowSource?: UrinationKnowSource;
  knowSourceOther: string;
  observedTime: string;
  method?: UrinationMethod;
  methodOther: string;
  support?: UrinationSupport;
  supportOther: string;
  wetClothes?: boolean;
  urineColor?: UrinationColor;
  bedwetting?: boolean;
  location?: MealLocation;
  locationOther: string;
  note: string;
}

export function UrinationCheckInForm({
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
  draft: UrinationFormDraft;
  ageContext: CheckInAgeContext;
  isSaving: boolean;
  saveFailed: boolean;
  maxNoteLength: number;
  defaultDetailsOpen?: boolean;
  submitLabel?: string;
  onChange: (next: UrinationFormDraft) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onRetry: () => void;
  onClose: () => void;
}) {
  const hoursId = useId();
  const minutesId = useId();
  const observedTimeId = useId();
  const noteInputId = useId();

  if (ageContext.status === 'out-of-range') {
    return (
      <CheckInOutOfRangeView
        icon="checkin-urination"
        categoryLabel="Đi tiểu"
        message="Ghi nhận đi tiểu dành cho trẻ 2–8 tuổi."
        onClose={onClose}
      />
    );
  }

  const parsedDuration = parseHoursMinutesInput(draft.hoursText, draft.minutesText);
  const needsDuration = draft.status === 'not_urinated';
  const canSubmit = Boolean(
    draft.status && (!needsDuration || (parsedDuration !== null && parsedDuration > 0))
  );
  const fieldOrder = getUrinationDetailFieldOrder(ageContext);
  const reference = getUrinationReference(ageContext);

  const update = (patch: Partial<UrinationFormDraft>) => {
    onChange({ ...draft, ...patch });
  };

  const renderDetailField = (key: UrinationDetailFieldKey) => {
    switch (key) {
      case 'knowSource':
        return (
          <CheckInChoiceField
            key={key}
            label="Cách biết"
            testId="urination-detail-field"
            fieldKey={key}
            options={URINATION_KNOW_SOURCE_OPTIONS}
            value={draft.knowSource}
            otherValue={draft.knowSourceOther}
            otherPlaceholder="Ví dụ: Cô giáo nhắn tin, thấy vũng nước..."
            disabled={isSaving}
            onSelect={(knowSource) => update({ knowSource })}
            onOtherChange={(knowSourceOther) => update({ knowSourceOther })}
          />
        );

      case 'urineColor':
        return (
          <div
            key={key}
            className={styles.detailField}
            data-testid="urination-detail-field"
            data-field={key}
          >
            <span className={styles.detailLabel}>Màu nước tiểu</span>
            <div className={styles.chipRow} role="group" aria-label="Màu nước tiểu">
              {URINATION_COLOR_OPTIONS.map((opt) => {
                const selected = draft.urineColor === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    className={styles.choiceChip}
                    aria-pressed={selected}
                    disabled={isSaving}
                    onClick={() => update({ urineColor: selected ? undefined : opt.value })}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        );

      case 'method':
        return (
          <CheckInChoiceField
            key={key}
            label="Bỉm / Bô / Bồn cầu"
            testId="urination-detail-field"
            fieldKey={key}
            options={URINATION_METHOD_OPTIONS}
            value={draft.method}
            otherValue={draft.methodOther}
            otherPlaceholder="Ví dụ: Bô du lịch, chậu..."
            disabled={isSaving}
            onSelect={(method) => update({ method })}
            onOtherChange={(methodOther) => update({ methodOther })}
          />
        );

      case 'support':
        return (
          <CheckInChoiceField
            key={key}
            label="Con báo / Được nhắc / Có hỗ trợ"
            testId="urination-detail-field"
            fieldKey={key}
            options={URINATION_SUPPORT_OPTIONS}
            value={draft.support}
            otherValue={draft.supportOther}
            otherPlaceholder="Ví dụ: Nhắc bằng hẹn giờ..."
            disabled={isSaving}
            onSelect={(support) => update({ support })}
            onOtherChange={(supportOther) => update({ supportOther })}
          />
        );

      case 'wetClothes':
        return (
          <div
            key={key}
            className={styles.detailField}
            data-testid="urination-detail-field"
            data-field={key}
          >
            <span className={styles.detailLabel}>Ướt quần</span>
            <div className={styles.chipRow} role="group" aria-label="Ướt quần">
              {URINATION_WET_CLOTHES_OPTIONS.map((opt) => {
                const selected = draft.wetClothes === opt.value;
                return (
                  <button
                    key={String(opt.value)}
                    type="button"
                    className={styles.choiceChip}
                    aria-pressed={selected}
                    disabled={isSaving}
                    onClick={() => update({ wetClothes: selected ? undefined : opt.value })}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        );

      case 'bedwetting':
        return (
          <div
            key={key}
            className={styles.detailField}
            data-testid="urination-detail-field"
            data-field={key}
          >
            <span className={styles.detailLabel}>Đái dầm ban đêm</span>
            <div className={styles.chipRow} role="group" aria-label="Đái dầm ban đêm">
              {URINATION_WET_CLOTHES_OPTIONS.map((opt) => {
                const selected = draft.bedwetting === opt.value;
                return (
                  <button
                    key={String(opt.value)}
                    type="button"
                    className={styles.choiceChip}
                    aria-pressed={selected}
                    disabled={isSaving}
                    onClick={() => update({ bedwetting: selected ? undefined : opt.value })}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        );

      case 'observedTime':
        return (
          <div
            key={key}
            className={styles.detailField}
            data-testid="urination-detail-field"
            data-field={key}
          >
            <label className={styles.detailLabel} htmlFor={observedTimeId}>
              Giờ quan sát
            </label>
            <input
              id={observedTimeId}
              type="time"
              aria-label="Giờ quan sát"
              className={styles.timeInput}
              value={draft.observedTime}
              onChange={(e) => update({ observedTime: e.target.value })}
              disabled={isSaving}
            />
          </div>
        );

      case 'location':
        return (
          <CheckInChoiceField
            key={key}
            label="Địa điểm"
            testId="urination-detail-field"
            fieldKey={key}
            options={MEAL_LOCATION_OPTIONS}
            value={draft.location}
            otherValue={draft.locationOther}
            otherPlaceholder="Ví dụ: Công viên, nhà bà..."
            disabled={isSaving}
            onSelect={(location) => update({ location })}
            onOtherChange={(locationOther) => update({ locationOther })}
          />
        );

      case 'note':
        return (
          <div
            key={key}
            className={styles.noteField}
            data-testid="urination-detail-field"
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
              placeholder="Ví dụ: Con tự đi tiểu buổi sáng, nước tiểu vàng nhạt..."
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
            <legend>Quan sát đi tiểu</legend>
            <div className={styles.options}>
              {URINATION_STATUS_OPTIONS.map((opt) => {
                const selected = draft.status === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    className={styles.segmentButton}
                    data-category="urination"
                    aria-pressed={selected}
                    onClick={() => update({ status: opt.value })}
                  >
                    {selected ? <Check size={14} strokeWidth={3} aria-hidden="true" /> : null}
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          {needsDuration ? (
            <fieldset className={styles.observations} disabled={isSaving}>
              <legend>Đã theo dõi trong bao lâu</legend>
              <div className={styles.durationRow}>
                <label className={styles.durationInputGroup} htmlFor={hoursId}>
                  <input
                    id={hoursId}
                    type="number"
                    min={0}
                    max={24}
                    step={1}
                    inputMode="numeric"
                    aria-label="Giờ theo dõi"
                    className={styles.durationInput}
                    value={draft.hoursText}
                    onChange={(e) => update({ hoursText: e.target.value })}
                  />
                  <span>giờ</span>
                </label>
                <label className={styles.durationInputGroup} htmlFor={minutesId}>
                  <input
                    id={minutesId}
                    type="number"
                    min={0}
                    max={59}
                    step={1}
                    inputMode="numeric"
                    aria-label="Phút theo dõi"
                    className={styles.durationInput}
                    value={draft.minutesText}
                    onChange={(e) => update({ minutesText: e.target.value })}
                  />
                  <span>phút</span>
                </label>
              </div>
            </fieldset>
          ) : null}

          <CheckInDetailsAccordion defaultOpen={defaultDetailsOpen}>
            {fieldOrder.map((key) => renderDetailField(key))}
          </CheckInDetailsAccordion>

          <CheckInReferenceAccordion reference={reference} />
        </div>

        <CheckInFormFooter
          category="urination"
          canSubmit={canSubmit}
          validationHint={
            needsDuration
              ? 'Nhập thời gian đã theo dõi lớn hơn 0 phút (tối đa 1.440 phút).'
              : 'Chọn một trạng thái đi tiểu để lưu.'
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
