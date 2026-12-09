import { useRef, useState } from 'react';
import { CalendarClock, CheckCircle2, Play } from 'lucide-react';
import { getActivityForTask } from '@/features/activities';
import { PROBLEM_DOMAINS } from '@/features/assessment';
import { getAgeGroupLabel } from '@/features/auth';
import { AnimatedSceneBanner, Badge, CategoryIcon, PlayfulSticker } from '@/components/ui';
import type { ChildAgeGroup } from '@/types/care';
import {
  getTodayDayIndex,
  TIME_SLOTS,
  WEEKDAY_SHORT_LABELS,
  WEEKDAYS,
} from '../data/roadmaps.data';
import type { TimeSlot, TimetableTask } from '../types/roadmap.types';
import { ScheduleFilterBar } from './ScheduleFilterBar';
import { WeekMatrixNavBar } from './WeekMatrixNavBar';
import { useMatrixScrollControls } from '../hooks/useMatrixScrollControls';

export interface ChildScheduleSlotItem {
  slot: TimeSlot;
  label: string;
  title: string;
  completed: boolean;
  activityId?: string;
  taskId?: string;
}

export interface ChildPracticeScheduleProps {
  childName?: string;
  currentWeek?: number;
  practiceLevel?: ChildAgeGroup;
  tasks: TimetableTask[];
  todaySlotSchedule?: ChildScheduleSlotItem[];
  onStartActivity: (activityId: string, taskId?: string) => void;
}

/**
 * Child-mode practice schedule matching the parent weekly layout
 * while hiding adult management controls and keeping calm, tap-to-play cards.
 */
export function ChildPracticeSchedule({
  childName,
  currentWeek = 1,
  practiceLevel,
  tasks,
  todaySlotSchedule = [],
  onStartActivity,
}: ChildPracticeScheduleProps) {
  const todayDayIndex = getTodayDayIndex();
  const availableWeeks = Array.from(
    new Set([1, 2, 3, 4, ...tasks.map((t) => t.weekNumber).filter((w) => w >= 1)])
  ).sort((a, b) => a - b);
  const defaultWeek = availableWeeks.includes(currentWeek) ? currentWeek : (availableWeeks[0] ?? 1);

  const [showWeekBoard, setShowWeekBoard] = useState(false);
  const [selectedWeek, setSelectedWeek] = useState<number>(defaultWeek);
  const [selectedDayIndex, setSelectedDayIndex] = useState<number>(todayDayIndex);
  const matrixScrollRef = useRef<HTMLDivElement | null>(null);
  const weekTasks = tasks.filter((t) => t.weekNumber === selectedWeek);
  const {
    scrollState: matrixScrollState,
    activeDayPill: activeMatrixDayPill,
    isPanning: isMatrixPanning,
    syncScrollState: syncMatrixScrollState,
    handleMouseDown: handleMatrixMouseDown,
    scrollToDay: scrollMatrixToDay,
  } = useMatrixScrollControls(
    matrixScrollRef,
    `${showWeekBoard}-${selectedWeek}-${weekTasks.length}`
  );

  if (tasks.length === 0 && todaySlotSchedule.length === 0) {
    return null;
  }

  const dayTasks = weekTasks.filter((t) => t.dayIndex === selectedDayIndex);
  const isViewingToday = selectedWeek === defaultWeek && selectedDayIndex === todayDayIndex;
  const trimmedChildName = childName?.trim();
  const displayChildName = trimmedChildName && trimmedChildName !== 'bé' ? trimmedChildName : '';
  const showTodayShortcut =
    showWeekBoard || selectedWeek !== defaultWeek || selectedDayIndex !== todayDayIndex;

  return (
    <section aria-label="Lịch tập của con" className="child-visual-schedule child-schedule-section">
      <div className="roadmap-top-header roadmap-top-header--illustrated">
        <AnimatedSceneBanner scene="child-schedule" compact className="roadmap-header-scene" />
        <div className="progress-header__title" style={{ flex: 1, minWidth: 0 }}>
          <h2 className="roadmap-top-header__title">
            <CalendarClock size={19} color="#0284c7" aria-hidden="true" />
            Lịch tập của con
          </h2>
          {displayChildName ? (
            <p className="roadmap-header-sub">
              Cùng <strong>{displayChildName}</strong> tập vui mỗi ngày
            </p>
          ) : null}
        </div>
        <Badge tone="info">{getAgeGroupLabel(practiceLevel) ?? 'Sáng → Trưa → Chiều → Tối'}</Badge>
      </div>

      <ScheduleFilterBar
        availableWeeks={availableWeeks}
        selectedWeek={selectedWeek}
        onSelectWeek={setSelectedWeek}
        showWeekBoard={showWeekBoard}
        onToggleWeekBoard={() => setShowWeekBoard((prev) => !prev)}
        showTodayShortcut={showTodayShortcut}
        onJumpToday={() => {
          setShowWeekBoard(false);
          setSelectedWeek(defaultWeek);
          setSelectedDayIndex(todayDayIndex);
        }}
        selectedDayIndex={selectedDayIndex}
        todayDayIndex={todayDayIndex}
        onSelectDay={setSelectedDayIndex}
        weekTasks={weekTasks}
        toolbarAriaLabel="Bộ lọc thời gian lịch tập của con"
        weekSelectAriaLabel="Chọn tuần tập của con"
        dayStripAriaLabel="Chọn ngày tập của con"
      />

      {showWeekBoard ? (
        <section aria-label="Bảng tuần lịch tập của con" className="roadmap-week-board-wrap">
          <div className="roadmap-week-board-head">
            <h3>Lịch tập Tuần {selectedWeek}</h3>
            <span>Vuốt ngang hoặc bấm T2–CN để xem tuần · Chạm bài để chơi ngay</span>
          </div>

          <WeekMatrixNavBar
            todayDayIndex={todayDayIndex}
            weekTasks={weekTasks}
            activeDayPill={activeMatrixDayPill}
            onScrollToDay={scrollMatrixToDay}
          />

          <div
            className="roadmap-matrix-shell"
            data-can-left={matrixScrollState.canScrollLeft ? 'true' : undefined}
            data-can-right={matrixScrollState.canScrollRight ? 'true' : undefined}
          >
            <div
              className={`roadmap-matrix-scroll ${
                isMatrixPanning ? 'roadmap-matrix-scroll--panning' : ''
              }`}
              data-scrollable={matrixScrollState.isScrollable ? 'true' : undefined}
              ref={matrixScrollRef}
              onScroll={syncMatrixScrollState}
              onMouseDown={handleMatrixMouseDown}
            >
              <table className="roadmap-matrix-table">
                <thead>
                  <tr>
                    <th scope="col" className="roadmap-matrix-slot-col">
                      Buổi
                    </th>
                    {WEEKDAYS.map((day, idx) => {
                      const isToday = idx === todayDayIndex;
                      const shortDay = WEEKDAY_SHORT_LABELS[idx] ?? day;
                      return (
                        <th
                          key={day}
                          scope="col"
                          data-day-col={idx}
                          className={`roadmap-matrix-day-col ${
                            isToday ? 'roadmap-matrix-day-col--today' : ''
                          }`}
                        >
                          <button
                            type="button"
                            className="roadmap-matrix-day-btn"
                            aria-label={`Xem ngày ${day}${isToday ? ' (Hôm nay)' : ''}`}
                            onClick={() => {
                              setSelectedDayIndex(idx);
                              setShowWeekBoard(false);
                            }}
                          >
                            <span>{shortDay}</span>
                            {isToday ? <small className="roadmap-board-day__nay">Nay</small> : null}
                          </button>
                        </th>
                      );
                    })}
                  </tr>
                </thead>
                <tbody>
                  {TIME_SLOTS.map((slot) => (
                    <tr key={slot.key}>
                      <th scope="row" className="roadmap-matrix-slot-cell">
                        <PlayfulSticker name={slot.key} size={22} />
                        <span>{slot.label}</span>
                      </th>
                      {WEEKDAYS.map((day, dayIdx) => {
                        const cellTasks = weekTasks.filter(
                          (t) => t.dayIndex === dayIdx && t.slot === slot.key
                        );
                        const fallbackSlot =
                          tasks.length === 0 &&
                          selectedWeek === defaultWeek &&
                          dayIdx === todayDayIndex
                            ? todaySlotSchedule.find((item) => item.slot === slot.key)
                            : undefined;
                        const isToday = dayIdx === todayDayIndex;

                        return (
                          <td
                            key={`${slot.key}-${day}`}
                            className={`roadmap-matrix-cell ${
                              isToday ? 'roadmap-matrix-cell--today' : ''
                            }`}
                          >
                            {cellTasks.length > 0 ? (
                              <div className="roadmap-matrix-cell__list">
                                {cellTasks.map((task) => {
                                  const domain = PROBLEM_DOMAINS.find(
                                    (d) => d.id === task.problemId
                                  );
                                  const linked = getActivityForTask(task);
                                  const childTitle = linked?.childTitle ?? task.title;

                                  return (
                                    <div
                                      key={task.id}
                                      className={`roadmap-matrix-card domain-${task.problemId} ${
                                        task.completed ? 'roadmap-matrix-card--done' : ''
                                      }`}
                                    >
                                      <div className="roadmap-matrix-card__top">
                                        <span className="roadmap-matrix-card__domain">
                                          {domain ? (
                                            <>
                                              <CategoryIcon name={domain.id} size={11} />
                                              <span>{domain.shortTitle}</span>
                                            </>
                                          ) : null}
                                        </span>
                                        <span className="roadmap-matrix-card__dur">
                                          {task.durationMinutes}p
                                        </span>
                                      </div>
                                      <strong className="roadmap-matrix-card__title">
                                        {childTitle}
                                      </strong>
                                      <div className="roadmap-matrix-card__btns">
                                        {task.completed ? (
                                          <span className="child-schedule-done-pill">
                                            <CheckCircle2 size={12} aria-hidden="true" />
                                            Đã xong
                                          </span>
                                        ) : linked ? (
                                          <button
                                            type="button"
                                            className="roadmap-matrix-btn roadmap-matrix-btn--play"
                                            onClick={() => onStartActivity(linked.id, task.id)}
                                          >
                                            <Play size={11} aria-hidden="true" />
                                            Chơi ngay
                                          </button>
                                        ) : (
                                          <span className="child-schedule-parent-pill">
                                            Cùng bố mẹ
                                          </span>
                                        )}
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            ) : fallbackSlot ? (
                              <div className="roadmap-matrix-cell__list">
                                <div
                                  className={`roadmap-matrix-card ${
                                    fallbackSlot.completed ? 'roadmap-matrix-card--done' : ''
                                  }`}
                                >
                                  <strong className="roadmap-matrix-card__title">
                                    {fallbackSlot.title}
                                  </strong>
                                  {fallbackSlot.activityId && !fallbackSlot.completed ? (
                                    <button
                                      type="button"
                                      className="roadmap-matrix-btn roadmap-matrix-btn--play"
                                      onClick={() =>
                                        onStartActivity(
                                          fallbackSlot.activityId!,
                                          fallbackSlot.taskId
                                        )
                                      }
                                    >
                                      <Play size={11} aria-hidden="true" />
                                      Chơi ngay
                                    </button>
                                  ) : null}
                                </div>
                              </div>
                            ) : (
                              <span className="roadmap-matrix-empty" aria-hidden="true">
                                —
                              </span>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      ) : (
        <div
          role="region"
          aria-label="Lịch trình hôm nay của con"
          className="child-visual-schedule__grid child-schedule-day-grid"
        >
          {TIME_SLOTS.map((slotMeta) => {
            const slotTasks = dayTasks.filter((t) => t.slot === slotMeta.key);
            const fallbackItem = isViewingToday
              ? todaySlotSchedule.find((item) => item.slot === slotMeta.key)
              : undefined;
            const slotLabel = `Buổi ${slotMeta.label}`;
            const allTasksDone =
              slotTasks.length > 0
                ? slotTasks.every((t) => t.completed)
                : Boolean(fallbackItem?.completed);

            if (slotTasks.length === 0 && fallbackItem) {
              const cardContent = (
                <div
                  className={`child-visual-schedule__slot ${
                    fallbackItem.completed ? 'child-visual-schedule__slot--done' : ''
                  }`}
                >
                  <div className="child-visual-schedule__top">
                    <span className="child-visual-schedule__period">
                      <PlayfulSticker name={slotMeta.key} size={22} />
                      <strong>{slotLabel}</strong>
                    </span>
                    {fallbackItem.completed ? <Badge tone="success">Đã xong</Badge> : null}
                  </div>
                  <span className="child-visual-schedule__title">{fallbackItem.title}</span>
                </div>
              );

              if (fallbackItem.activityId && !fallbackItem.completed) {
                const targetActivityId = fallbackItem.activityId;
                return (
                  <button
                    key={slotMeta.key}
                    type="button"
                    className="child-visual-schedule__btn"
                    onClick={() => onStartActivity(targetActivityId, fallbackItem.taskId)}
                  >
                    {cardContent}
                  </button>
                );
              }

              return (
                <div key={slotMeta.key} style={{ display: 'flex' }}>
                  {cardContent}
                </div>
              );
            }

            if (slotTasks.length === 1) {
              const onlyTask = slotTasks[0]!;
              const linked = getActivityForTask(onlyTask);
              const childTitle = linked?.childTitle ?? onlyTask.title;
              if (linked && !onlyTask.completed) {
                return (
                  <button
                    key={slotMeta.key}
                    type="button"
                    className="child-visual-schedule__btn"
                    onClick={() => onStartActivity(linked.id, onlyTask.id)}
                  >
                    <div className="child-visual-schedule__slot">
                      <div className="child-visual-schedule__top">
                        <span className="child-visual-schedule__period">
                          <PlayfulSticker name={slotMeta.key} size={22} />
                          <strong>{slotLabel}</strong>
                        </span>
                        <span className="child-schedule-play-chip">
                          <Play size={12} aria-hidden="true" />
                          Chơi
                        </span>
                      </div>
                      <span className="child-visual-schedule__title">{childTitle}</span>
                    </div>
                  </button>
                );
              }
            }

            return (
              <div
                key={slotMeta.key}
                className={`child-visual-schedule__slot ${
                  allTasksDone ? 'child-visual-schedule__slot--done' : ''
                }`}
              >
                <div className="child-visual-schedule__top">
                  <span className="child-visual-schedule__period">
                    <PlayfulSticker name={slotMeta.key} size={22} />
                    <strong>{slotLabel}</strong>
                  </span>
                  {allTasksDone ? <Badge tone="success">Đã xong</Badge> : null}
                </div>

                {slotTasks.length > 0 ? (
                  <div className="child-schedule-slot-list">
                    {slotTasks.map((task) => {
                      const linked = getActivityForTask(task);
                      const childTitle = linked?.childTitle ?? task.title;
                      if (linked && !task.completed) {
                        return (
                          <button
                            key={task.id}
                            type="button"
                            aria-label={`${slotLabel} - ${childTitle}`}
                            className="child-schedule-slot-task-btn"
                            onClick={() => onStartActivity(linked.id, task.id)}
                          >
                            <span className="child-visual-schedule__title">{childTitle}</span>
                            <span className="child-schedule-play-chip">
                              <Play size={12} aria-hidden="true" />
                              Chơi
                            </span>
                          </button>
                        );
                      }
                      return (
                        <div key={task.id} className="child-schedule-slot-task-row">
                          <span className="child-visual-schedule__title">{childTitle}</span>
                          {!task.completed ? (
                            <span className="child-schedule-parent-pill">Cùng bố mẹ</span>
                          ) : null}
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <span className="child-schedule-empty-slot">Nghỉ ngơi / chơi tự do</span>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
