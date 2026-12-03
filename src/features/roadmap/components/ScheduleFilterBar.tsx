import { CalendarDays, RotateCcw } from 'lucide-react';
import { WEEKDAY_SHORT_LABELS, WEEKDAYS } from '../data/roadmaps.data';
import type { TimetableTask } from '../types/roadmap.types';

export interface ScheduleFilterBarProps {
  availableWeeks: number[];
  selectedWeek: number;
  onSelectWeek: (week: number) => void;
  showWeekBoard: boolean;
  onToggleWeekBoard: () => void;
  showTodayShortcut: boolean;
  onJumpToday: () => void;
  selectedDayIndex: number;
  todayDayIndex: number;
  onSelectDay: (dayIndex: number) => void;
  weekTasks: TimetableTask[];
  toolbarAriaLabel: string;
  weekSelectAriaLabel: string;
  dayStripAriaLabel: string;
}

/**
 * Shared compact filter bar (Week select, Bảng tuần toggle, Hôm nay jump, T2..CN day strip)
 * used by both Parent ("Lịch học") and Child ("Lịch tập") schedule views.
 */
export function ScheduleFilterBar({
  availableWeeks,
  selectedWeek,
  onSelectWeek,
  showWeekBoard,
  onToggleWeekBoard,
  showTodayShortcut,
  onJumpToday,
  selectedDayIndex,
  todayDayIndex,
  onSelectDay,
  weekTasks,
  toolbarAriaLabel,
  weekSelectAriaLabel,
  dayStripAriaLabel,
}: ScheduleFilterBarProps) {
  return (
    <div className="roadmap-filter-panel">
      <div className="roadmap-toolbar-row" role="group" aria-label={toolbarAriaLabel}>
        <select
          aria-label={weekSelectAriaLabel}
          className="roadmap-week-select"
          value={selectedWeek}
          onChange={(e) => onSelectWeek(Number(e.target.value))}
        >
          {availableWeeks.map((wk) => (
            <option key={wk} value={wk}>
              Tuần {wk}
            </option>
          ))}
        </select>

        <button
          type="button"
          aria-pressed={showWeekBoard}
          className={`roadmap-compact-pill ${showWeekBoard ? 'roadmap-compact-pill--active' : ''}`}
          onClick={onToggleWeekBoard}
        >
          <CalendarDays size={13} aria-hidden="true" />
          Bảng tuần
        </button>

        {showTodayShortcut ? (
          <button
            type="button"
            className="roadmap-compact-pill roadmap-today-jump"
            onClick={onJumpToday}
          >
            <RotateCcw size={12} aria-hidden="true" />
            Hôm nay
          </button>
        ) : null}
      </div>

      {!showWeekBoard ? (
        <div className="roadmap-day-strip" role="group" aria-label={dayStripAriaLabel}>
          {WEEKDAYS.map((day, idx) => {
            const isSelected = selectedDayIndex === idx;
            const isToday = idx === todayDayIndex;
            const hasTasks = weekTasks.some((t) => t.dayIndex === idx);
            return (
              <button
                key={day}
                type="button"
                aria-pressed={isSelected}
                aria-label={`${WEEKDAY_SHORT_LABELS[idx]}${isToday ? ' • Hôm nay' : ''}`}
                className={`roadmap-day-pill ${isSelected ? 'roadmap-day-pill--active' : ''}`}
                onClick={() => onSelectDay(idx)}
              >
                <span>{WEEKDAY_SHORT_LABELS[idx]}</span>
                {isToday ? (
                  <small className="roadmap-day-pill__today">Nay</small>
                ) : hasTasks ? (
                  <span className="roadmap-day-pill__dot" aria-hidden="true" />
                ) : null}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
