import { Check, Droplets, RotateCcw, Sparkles, Sprout } from 'lucide-react';
import { CHECKIN_3D_ILLUSTRATIONS } from '@/assets/illustrations';
import { MEAL_TYPE_OPTIONS } from '@/features/family-records/services/mealCheckIn';
import type {
  DailyCheckInCategory,
  MealType,
} from '@/features/family-records/types/familyRecords.types';
import styles from './DailyCheckInCard.module.css';

interface FilterCategoryItem {
  id: DailyCheckInCategory;
  label: string;
  art3d?: string;
}

const FILTER_CATEGORY_ITEMS: readonly FilterCategoryItem[] = [
  { id: 'food', label: 'Ăn uống', art3d: CHECKIN_3D_ILLUSTRATIONS.food },
  { id: 'sleep', label: 'Giấc ngủ', art3d: CHECKIN_3D_ILLUSTRATIONS.sleep },
  { id: 'urination', label: 'Đi tiểu' },
  { id: 'bowel', label: 'Đi tiêu' },
  { id: 'mood', label: 'Tâm trạng', art3d: CHECKIN_3D_ILLUSTRATIONS.mood },
  { id: 'communication', label: 'Giao tiếp', art3d: CHECKIN_3D_ILLUSTRATIONS.communication },
];

export interface CheckInHistoryFilterModalProps {
  totalCount: number;
  categoryCounts: Record<DailyCheckInCategory, number>;
  historyFilter: DailyCheckInCategory | null;
  mealFilter: MealType | null;
  onlyDaysWithRecords: boolean;
  onSelectCategory: (category: DailyCheckInCategory | null) => void;
  onSelectMeal: (meal: MealType | null) => void;
  onToggleOnlyDaysWithRecords: (checked: boolean) => void;
  onReset: () => void;
  onApply: () => void;
}

export function CheckInHistoryFilterModal({
  totalCount,
  categoryCounts,
  historyFilter,
  mealFilter,
  onlyDaysWithRecords,
  onSelectCategory,
  onSelectMeal,
  onToggleOnlyDaysWithRecords,
  onReset,
  onApply,
}: CheckInHistoryFilterModalProps) {
  const hasActiveFilter = historyFilter !== null || mealFilter !== null || onlyDaysWithRecords;

  return (
    <div className={styles.filterModalBody}>
      <div className={styles.filterSection}>
        <span className={styles.filterSectionTitle}>Chọn hạng mục</span>

        <div className={styles.filterCategoryWrap} role="group" aria-label="Lọc theo mục">
          <button
            type="button"
            className={styles.filterAllTile}
            aria-pressed={historyFilter === null}
            onClick={() => onSelectCategory(null)}
          >
            <span className={styles.filterAllIcon} aria-hidden="true">
              <Sparkles size={15} />
            </span>
            <span className={styles.filterAllLabel}>Tất cả hạng mục</span>
            <span className={styles.filterTileCount}>{totalCount}</span>
            {historyFilter === null ? (
              <span className={styles.filterTileCheck} aria-hidden="true">
                <Check size={12} strokeWidth={3} />
              </span>
            ) : null}
          </button>

          <div className={styles.filterTileGrid}>
            {FILTER_CATEGORY_ITEMS.map((item) => {
              const count = categoryCounts[item.id];
              const active = historyFilter === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={styles.filterCatTile}
                  data-category={item.id}
                  aria-label={`${item.label} (${count})`}
                  aria-pressed={active}
                  onClick={() => onSelectCategory(active ? null : item.id)}
                >
                  <span
                    className={styles.filterCatIconBox}
                    data-category={item.id}
                    aria-hidden="true"
                  >
                    {item.art3d ? (
                      <img src={item.art3d} alt="" className={styles.filterCatArt} />
                    ) : item.id === 'urination' ? (
                      <Droplets size={18} strokeWidth={2.2} />
                    ) : (
                      <Sprout size={18} strokeWidth={2.2} />
                    )}
                  </span>
                  <span className={styles.filterCatCopy}>
                    <span className={styles.filterCatName}>{item.label}</span>
                    <span className={styles.filterCatMeta}>{count} lần</span>
                  </span>
                  {active ? (
                    <span className={styles.filterTileCheck} aria-hidden="true">
                      <Check size={12} strokeWidth={3} />
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {historyFilter === 'food' ? (
        <div className={styles.filterSection}>
          <span className={styles.filterSectionTitle}>Lọc theo bữa ăn</span>
          <div className={styles.mealFilterRow} role="group" aria-label="Lọc theo bữa">
            <button
              type="button"
              className={styles.mealFilterPill}
              aria-pressed={mealFilter === null}
              onClick={() => onSelectMeal(null)}
            >
              Tất cả
            </button>
            {MEAL_TYPE_OPTIONS.map((opt) => {
              const active = mealFilter === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  className={styles.mealFilterPill}
                  aria-pressed={active}
                  onClick={() => onSelectMeal(active ? null : opt.value)}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      <div className={styles.filterSection}>
        <label
          className={styles.filterSwitchCard}
          data-checked={onlyDaysWithRecords ? 'true' : undefined}
        >
          <input
            type="checkbox"
            className={styles.onlyRecordedCheckboxInput}
            checked={onlyDaysWithRecords}
            onChange={(e) => onToggleOnlyDaysWithRecords(e.target.checked)}
          />
          <span className={styles.filterSwitchCopy}>
            <strong>Chỉ hiện ngày có ghi nhanh</strong>
            <small>Ẩn các ngày trống trong 7 ngày đang xem</small>
          </span>
          <span className={styles.filterSwitchTrack} aria-hidden="true">
            <span className={styles.filterSwitchThumb} />
          </span>
        </label>
      </div>

      <div className={styles.filterModalFooter}>
        <button
          type="button"
          className={styles.filterResetBtn}
          disabled={!hasActiveFilter}
          onClick={onReset}
        >
          <RotateCcw size={14} aria-hidden="true" />
          <span>Đặt lại</span>
        </button>
        <button type="button" className={styles.filterApplyBtn} onClick={onApply}>
          <Check size={15} strokeWidth={2.8} aria-hidden="true" />
          <span>Áp dụng</span>
        </button>
      </div>
    </div>
  );
}
