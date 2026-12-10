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
import { MealFractionPlate } from '@/features/family-records/components/CheckInVisualIcons';
import styles from '@/features/family-records/components/DailyCheckInCard.module.css';
import {
  MEAL_AMOUNT_OPTIONS,
  MEAL_EXTRA_OPTIONS,
  MEAL_FEEDING_SUPPORT_OPTIONS,
  MEAL_LOCATION_OPTIONS,
  MEAL_NEW_FOOD_STEP_OPTIONS,
  MEAL_SENSORY_REACTION_OPTIONS,
  MEAL_TYPE_OPTIONS,
  MEAL_WATER_INTAKE_OPTIONS,
  getMealDetailFieldOrder,
  getNutritionReference,
  type FoodAgeContext,
  type MealDetailFieldKey,
} from '@/features/family-records/services/mealCheckIn';
import type {
  MealAmount,
  MealFeedingSupport,
  MealLocation,
  MealNewFoodStep,
  MealSensoryReaction,
  MealType,
  MealWaterIntake,
} from '@/features/family-records/types/familyRecords.types';

export interface MealFormDraft {
  mealType: MealType | null;
  amount: MealAmount | null;
  feedingSupport?: MealFeedingSupport;
  feedingSupportOther: string;
  foodsEaten: string;
  foodsLeft: string;
  hadExtra?: boolean;
  waterIntake?: MealWaterIntake;
  sensoryReaction?: MealSensoryReaction;
  newFoodStep?: MealNewFoodStep;
  location?: MealLocation;
  locationOther: string;
  note: string;
}

export interface MealCheckInFormProps {
  draft: MealFormDraft;
  ageContext: FoodAgeContext;
  isSaving: boolean;
  saveFailed: boolean;
  maxNoteLength: number;
  defaultDetailsOpen?: boolean;
  submitLabel?: string;
  onChange: (next: MealFormDraft) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onRetry: () => void;
  onClose: () => void;
}

export function MealCheckInForm({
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
}: MealCheckInFormProps) {
  const foodsEatenId = useId();
  const foodsLeftId = useId();
  const noteInputId = useId();

  if (ageContext.status === 'out-of-range') {
    return (
      <CheckInOutOfRangeView
        icon="checkin-food"
        categoryLabel="Ăn uống"
        message="Ghi nhận ăn uống dành cho trẻ 2–8 tuổi."
        onClose={onClose}
      />
    );
  }

  const canSubmit = Boolean(draft.mealType && draft.amount);
  const fieldOrder = getMealDetailFieldOrder(ageContext);
  const reference = getNutritionReference(ageContext);

  const update = (patch: Partial<MealFormDraft>) => {
    onChange({ ...draft, ...patch });
  };

  const renderDetailField = (key: MealDetailFieldKey) => {
    switch (key) {
      case 'feedingSupport':
        return (
          <CheckInChoiceField
            key={key}
            label="Cách trẻ ăn"
            testId="meal-detail-field"
            fieldKey={key}
            options={MEAL_FEEDING_SUPPORT_OPTIONS}
            value={draft.feedingSupport}
            otherValue={draft.feedingSupportOther}
            otherPlaceholder="Ví dụ: Bốc tay, vừa ăn vừa chơi..."
            disabled={isSaving}
            onSelect={(feedingSupport) => update({ feedingSupport })}
            onOtherChange={(feedingSupportOther) => update({ feedingSupportOther })}
          />
        );

      case 'waterIntake':
        return (
          <div
            key={key}
            className={styles.detailField}
            data-testid="meal-detail-field"
            data-field={key}
          >
            <span className={styles.detailLabel}>Uống nước trong bữa / ngày</span>
            <div className={styles.chipRow} role="group" aria-label="Uống nước">
              {MEAL_WATER_INTAKE_OPTIONS.map((opt) => {
                const selected = draft.waterIntake === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    className={styles.choiceChip}
                    aria-pressed={selected}
                    disabled={isSaving}
                    onClick={() => update({ waterIntake: selected ? undefined : opt.value })}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        );

      case 'sensoryReaction':
        return (
          <div
            key={key}
            className={styles.detailField}
            data-testid="meal-detail-field"
            data-field={key}
          >
            <span className={styles.detailLabel}>Phản ứng giác quan khi ăn</span>
            <div className={styles.chipRow} role="group" aria-label="Phản ứng giác quan khi ăn">
              {MEAL_SENSORY_REACTION_OPTIONS.map((opt) => {
                const selected = draft.sensoryReaction === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    className={styles.choiceChip}
                    aria-pressed={selected}
                    disabled={isSaving}
                    onClick={() => update({ sensoryReaction: selected ? undefined : opt.value })}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        );

      case 'newFoodStep':
        return (
          <div
            key={key}
            className={styles.detailField}
            data-testid="meal-detail-field"
            data-field={key}
          >
            <span className={styles.detailLabel}>Làm quen món mới (SOS 6 nấc)</span>
            <div className={styles.chipRow} role="group" aria-label="Làm quen món mới">
              {MEAL_NEW_FOOD_STEP_OPTIONS.map((opt) => {
                const selected = draft.newFoodStep === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    className={styles.choiceChip}
                    aria-pressed={selected}
                    disabled={isSaving}
                    onClick={() => update({ newFoodStep: selected ? undefined : opt.value })}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        );

      case 'foodsEaten':
        return (
          <div
            key={key}
            className={styles.detailField}
            data-testid="meal-detail-field"
            data-field={key}
          >
            <label className={styles.detailLabel} htmlFor={foodsEatenId}>
              Món đã ăn
            </label>
            <ImeInput
              id={foodsEatenId}
              className={styles.noteInput}
              value={draft.foodsEaten}
              onValueChange={(foodsEaten) => update({ foodsEaten })}
              maxLength={120}
              placeholder="Ví dụ: Ăn cơm, cá kho..."
              disabled={isSaving}
            />
          </div>
        );

      case 'foodsLeft':
        return (
          <div
            key={key}
            className={styles.detailField}
            data-testid="meal-detail-field"
            data-field={key}
          >
            <label className={styles.detailLabel} htmlFor={foodsLeftId}>
              Món để lại
            </label>
            <ImeInput
              id={foodsLeftId}
              className={styles.noteInput}
              value={draft.foodsLeft}
              onValueChange={(foodsLeft) => update({ foodsLeft })}
              maxLength={120}
              placeholder="Ví dụ: Để lại rau..."
              disabled={isSaving}
            />
          </div>
        );

      case 'hadExtra':
        return (
          <div
            key={key}
            className={styles.detailField}
            data-testid="meal-detail-field"
            data-field={key}
          >
            <span className={styles.detailLabel}>Ăn thêm</span>
            <div className={styles.chipRow} role="group" aria-label="Ăn thêm">
              {MEAL_EXTRA_OPTIONS.map((opt) => {
                const selected = draft.hadExtra === opt.value;
                return (
                  <button
                    key={String(opt.value)}
                    type="button"
                    className={styles.choiceChip}
                    aria-pressed={selected}
                    disabled={isSaving}
                    onClick={() => update({ hadExtra: selected ? undefined : opt.value })}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        );

      case 'location':
        return (
          <CheckInChoiceField
            key={key}
            label="Địa điểm"
            testId="meal-detail-field"
            fieldKey={key}
            options={MEAL_LOCATION_OPTIONS}
            value={draft.location}
            otherValue={draft.locationOther}
            otherPlaceholder="Ví dụ: Nhà ông bà, đi chơi..."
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
            data-testid="meal-detail-field"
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
              placeholder="Ví dụ: Con tự xúc, thích canh bí..."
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
            <legend>Loại bữa</legend>
            <div className={styles.mealTypeGrid} role="group" aria-label="Loại bữa">
              {MEAL_TYPE_OPTIONS.map((opt) => {
                const selected = draft.mealType === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    className={styles.mealTypeButton}
                    aria-pressed={selected}
                    onClick={() => update({ mealType: opt.value })}
                  >
                    {selected ? <Check size={14} strokeWidth={3} aria-hidden="true" /> : null}
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          <fieldset className={styles.observations} disabled={isSaving}>
            <legend>Lượng đã ăn</legend>
            <p className={styles.amountHelp}>Ước lượng theo phần đã dọn.</p>
            <div className={styles.amountGrid} role="group" aria-label="Lượng đã ăn">
              {MEAL_AMOUNT_OPTIONS.map((opt) => {
                const selected = draft.amount === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    className={`${styles.amountButton} ${
                      opt.value === 'unknown' ? styles.amountButtonFull : ''
                    }`}
                    aria-pressed={selected}
                    onClick={() => update({ amount: opt.value })}
                  >
                    <span className={styles.amountButtonLead}>
                      <MealFractionPlate amount={opt.value} />
                      <span className={styles.amountButtonText}>
                        <span>{opt.label}</span>
                        {opt.cue ? <small className={styles.amountCue}>{opt.cue}</small> : null}
                      </span>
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
            {draft.amount === 'zero' ? (
              <p className={styles.zeroHint} role="status">
                Chọn 0% khi bữa đã dọn và con không ăn.
              </p>
            ) : null}
          </fieldset>

          <CheckInDetailsAccordion defaultOpen={defaultDetailsOpen}>
            {fieldOrder.map((key) => renderDetailField(key))}
          </CheckInDetailsAccordion>

          <CheckInReferenceAccordion
            reference={{
              heading: reference.dailyHeading,
              sourceTitle: reference.title,
              summary: reference.summary,
              note: reference.portionNote,
              links: reference.links,
            }}
          />
        </div>

        <CheckInFormFooter
          category="food"
          canSubmit={canSubmit}
          validationHint="Chọn loại bữa và lượng đã ăn để lưu."
          isSaving={isSaving}
          saveFailed={saveFailed}
          submitLabel={submitLabel}
          onRetry={onRetry}
        />
      </form>
    </MotionConfig>
  );
}
