import { WEEKDAY_SHORT_LABELS, WEEKDAYS } from '../data/roadmaps.data';
import type { TimetableTask } from '../types/roadmap.types';

export interface WeekMatrixNavBarProps {
  todayDayIndex: number;
  weekTasks: readonly TimetableTask[];
  activeDayPill: number | null;
  onScrollToDay: (dayIndex: number) => void;
}

/**
 * Compact `T2..CN` weekday jump strip above the weekly matrix table,
 * pairing one-tap column navigation with direct hand/mouse dragging on the table.
 */
export function WeekMatrixNavBar({
  todayDayIndex,
  weekTasks,
  activeDayPill,
  onScrollToDay,
}: WeekMatrixNavBarProps) {
  return (
    <div className="roadmap-matrix-nav" role="group" aria-label="Cuộn ngang bảng tuần">
      <div className="roadmap-matrix-nav__days">
        {WEEKDAYS.map((day, idx) => {
          const shortLabel = WEEKDAY_SHORT_LABELS[idx] ?? day;
          const isToday = idx === todayDayIndex;
          const isActive = activeDayPill === idx;
          const hasTasks = weekTasks.some((t) => t.dayIndex === idx);
          return (
            <button
              key={day}
              type="button"
              className={`roadmap-matrix-nav__pill ${
                isToday ? 'roadmap-matrix-nav__pill--today' : ''
              } ${isActive ? 'roadmap-matrix-nav__pill--active' : ''}`}
              aria-label={`Cuộn tới ${shortLabel}${isToday ? ' (Hôm nay)' : ''}`}
              onClick={() => onScrollToDay(idx)}
            >
              <span>{shortLabel}</span>
              {hasTasks ? <span className="roadmap-matrix-nav__dot" aria-hidden="true" /> : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}
