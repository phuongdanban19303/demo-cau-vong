import { useId, type FormEvent } from 'react';
import { MotionConfig } from 'framer-motion';
import { Check } from 'lucide-react';
import { ImeInput } from '@/components/ui';
import {
  CheckInChoiceField,
  CheckInDetailsAccordion,
  CheckInFormFooter,
  CheckInOtherTextInput,
  CheckInOutOfRangeView,
  CheckInReferenceAccordion,
} from '@/features/family-records/components/CheckInFormParts';
import { MoodZoneFace } from '@/features/family-records/components/CheckInVisualIcons';
import styles from '@/features/family-records/components/DailyCheckInCard.module.css';
import type { CheckInAgeContext } from '@/features/family-records/services/checkInAge';
import {
  MOOD_CALMING_TAG_OPTIONS,
  MOOD_CONTEXT_OPTIONS,
  MOOD_EMOTION_OPTIONS,
  MOOD_RECOVERY_SPEED_OPTIONS,
  MOOD_SOURCE_OPTIONS,
  MOOD_TRIGGER_TAG_OPTIONS,
  getMoodDetailFieldOrder,
  getMoodReference,
  type MoodDetailFieldKey,
} from '@/features/family-records/services/checkInForms';
import type {
  MoodCalmingTag,
  MoodContextLocation,
  MoodEmotion,
  MoodRecoverySpeed,
  MoodSource,
  MoodTriggerTag,
} from '@/features/family-records/types/familyRecords.types';

export interface MoodFormDraft {
  emotion: MoodEmotion | null;
  source?: MoodSource;
  sourceOther: string;
  triggerTags: MoodTriggerTag[];
  calmingTags: MoodCalmingTag[];
  recoverySpeed?: MoodRecoverySpeed;
  situation: string;
  childSignal: string;
  calmingHelp: string;
  context?: MoodContextLocation;
  contextOther: string;
  note: string;
}

export function MoodCheckInForm({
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
  draft: MoodFormDraft;
  ageContext: CheckInAgeContext;
  isSaving: boolean;
  saveFailed: boolean;
  maxNoteLength: number;
  defaultDetailsOpen?: boolean;
  submitLabel?: string;
  onChange: (next: MoodFormDraft) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onRetry: () => void;
  onClose: () => void;
}) {
  const situationId = useId();
  const signalId = useId();
  const calmingId = useId();
  const noteInputId = useId();

  if (ageContext.status === 'out-of-range') {
    return (
      <CheckInOutOfRangeView
        icon="checkin-mood"
        categoryLabel="Tâm trạng"
        message="Ghi nhận tâm trạng dành cho trẻ 2–8 tuổi."
        onClose={onClose}
      />
    );
  }

  const canSubmit = Boolean(draft.emotion);
  const fieldOrder = getMoodDetailFieldOrder(ageContext);
  const reference = getMoodReference(ageContext);

  const update = (patch: Partial<MoodFormDraft>) => {
    onChange({ ...draft, ...patch });
  };

  const toggleTrigger = (tag: MoodTriggerTag) => {
    const exists = draft.triggerTags.includes(tag);
    update({
      triggerTags: exists
        ? draft.triggerTags.filter((item) => item !== tag)
        : [...draft.triggerTags, tag],
    });
  };

  const toggleCalming = (tag: MoodCalmingTag) => {
    const exists = draft.calmingTags.includes(tag);
    update({
      calmingTags: exists
        ? draft.calmingTags.filter((item) => item !== tag)
        : [...draft.calmingTags, tag],
    });
  };

  const renderDetailField = (key: MoodDetailFieldKey) => {
    switch (key) {
      case 'triggerTags':
        return (
          <div
            key={key}
            className={styles.detailField}
            data-testid="mood-detail-field"
            data-field={key}
          >
            <span className={styles.detailLabel}>Tác nhân gợi ý (chạm nhanh)</span>
            <div className={styles.chipRow} role="group" aria-label="Tác nhân gợi ý">
              {MOOD_TRIGGER_TAG_OPTIONS.map((opt) => {
                const selected = draft.triggerTags.includes(opt.value);
                return (
                  <button
                    key={opt.value}
                    type="button"
                    className={styles.choiceChip}
                    aria-pressed={selected}
                    disabled={isSaving}
                    onClick={() => toggleTrigger(opt.value)}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        );

      case 'calmingTags':
        return (
          <div
            key={key}
            className={styles.detailField}
            data-testid="mood-detail-field"
            data-field={key}
          >
            <span className={styles.detailLabel}>Cách làm dịu hiệu quả</span>
            <div className={styles.chipRow} role="group" aria-label="Cách làm dịu hiệu quả">
              {MOOD_CALMING_TAG_OPTIONS.map((opt) => {
                const selected = draft.calmingTags.includes(opt.value);
                return (
                  <button
                    key={opt.value}
                    type="button"
                    className={styles.choiceChip}
                    aria-pressed={selected}
                    disabled={isSaving}
                    onClick={() => toggleCalming(opt.value)}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        );

      case 'recoverySpeed':
        return (
          <div
            key={key}
            className={styles.detailField}
            data-testid="mood-detail-field"
            data-field={key}
          >
            <span className={styles.detailLabel}>Thời gian con dịu lại</span>
            <div className={styles.chipRow} role="group" aria-label="Thời gian con dịu lại">
              {MOOD_RECOVERY_SPEED_OPTIONS.map((opt) => {
                const selected = draft.recoverySpeed === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    className={styles.choiceChip}
                    aria-pressed={selected}
                    disabled={isSaving}
                    onClick={() => update({ recoverySpeed: selected ? undefined : opt.value })}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        );

      case 'situation':
        return (
          <div
            key={key}
            className={styles.detailField}
            data-testid="mood-detail-field"
            data-field={key}
          >
            <label className={styles.detailLabel} htmlFor={situationId}>
              Chuyện vừa xảy ra
            </label>
            <ImeInput
              id={situationId}
              className={styles.noteInput}
              value={draft.situation}
              onValueChange={(situation) => update({ situation })}
              maxLength={120}
              placeholder="Ví dụ: Chuyển hoạt động hoặc sau khi bạn về..."
              disabled={isSaving}
            />
          </div>
        );

      case 'childSignal':
        return (
          <div
            key={key}
            className={styles.detailField}
            data-testid="mood-detail-field"
            data-field={key}
          >
            <label className={styles.detailLabel} htmlFor={signalId}>
              Lời hoặc dấu hiệu của con
            </label>
            <ImeInput
              id={signalId}
              className={styles.noteInput}
              value={draft.childSignal}
              onValueChange={(childSignal) => update({ childSignal })}
              maxLength={120}
              placeholder="Ví dụ: Con chọn thẻ Buồn hoặc nói không thích..."
              disabled={isSaving}
            />
          </div>
        );

      case 'calmingHelp':
        return (
          <div
            key={key}
            className={styles.detailField}
            data-testid="mood-detail-field"
            data-field={key}
          >
            <label className={styles.detailLabel} htmlFor={calmingId}>
              Điều giúp con dịu lại
            </label>
            <ImeInput
              id={calmingId}
              className={styles.noteInput}
              value={draft.calmingHelp}
              onValueChange={(calmingHelp) => update({ calmingHelp })}
              maxLength={120}
              placeholder="Ví dụ: Ngồi cạnh ôm con hoặc uống ngụm nước..."
              disabled={isSaving}
            />
          </div>
        );

      case 'context':
        return (
          <CheckInChoiceField
            key={key}
            label="Bối cảnh"
            testId="mood-detail-field"
            fieldKey={key}
            options={MOOD_CONTEXT_OPTIONS}
            value={draft.context}
            otherValue={draft.contextOther}
            otherPlaceholder="Ví dụ: Siêu thị, phòng khám..."
            disabled={isSaving}
            onSelect={(context) => update({ context })}
            onOtherChange={(contextOther) => update({ contextOther })}
          />
        );

      case 'note':
        return (
          <div
            key={key}
            className={styles.noteField}
            data-testid="mood-detail-field"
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
              placeholder="Ví dụ: Con cười nhiều khi chơi xếp hình..."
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
            <legend>Tâm trạng hiện tại</legend>
            <div className={styles.moodZoneGrid}>
              {MOOD_EMOTION_OPTIONS.map((opt) => {
                const selected = draft.emotion === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    className={styles.moodZoneButton}
                    data-zone={opt.zone}
                    aria-pressed={selected}
                    onClick={() => update({ emotion: opt.value })}
                  >
                    <MoodZoneFace emotion={opt.value} />
                    <span className={styles.moodZoneLabel}>{opt.label}</span>
                    {selected ? (
                      <Check
                        size={14}
                        strokeWidth={3}
                        className={styles.moodZoneCheck}
                        aria-hidden="true"
                      />
                    ) : null}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <fieldset className={styles.observations} disabled={isSaving}>
            <legend>Bố mẹ biết qua</legend>
            <div className={styles.chipRow}>
              {MOOD_SOURCE_OPTIONS.map((opt) => {
                const selected = draft.source === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    className={styles.choiceChip}
                    aria-pressed={selected}
                    onClick={() => update({ source: selected ? undefined : opt.value })}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
            <CheckInOtherTextInput
              visible={draft.source === 'other'}
              fieldLabel="Bố mẹ biết qua"
              value={draft.sourceOther}
              onValueChange={(sourceOther) => update({ sourceOther })}
              placeholder="Ví dụ: Con vẽ tranh, cô giáo kể..."
              disabled={isSaving}
            />
          </fieldset>

          <CheckInDetailsAccordion defaultOpen={defaultDetailsOpen}>
            {fieldOrder.map((key) => renderDetailField(key))}
          </CheckInDetailsAccordion>

          <CheckInReferenceAccordion reference={reference} />
        </div>

        <CheckInFormFooter
          category="mood"
          canSubmit={canSubmit}
          validationHint="Chọn một nhãn tâm trạng để lưu."
          isSaving={isSaving}
          saveFailed={saveFailed}
          submitLabel={submitLabel}
          onRetry={onRetry}
        />
      </form>
    </MotionConfig>
  );
}
