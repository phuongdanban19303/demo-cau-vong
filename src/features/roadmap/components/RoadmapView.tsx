import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CalendarClock,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronUp,
  ClipboardCheck,
  Clock,
  GripVertical,
  MoreHorizontal,
  Play,
  RotateCcw,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { getActivityForTask, type ActivitySessionLog } from '@/features/activities';
import { PROBLEM_DOMAINS, type ProblemId } from '@/features/assessment';
import { LEARNING_MATERIALS, LearningMaterialDetail } from '@/features/solutions';
import type { ChildProfile, GoalSelection } from '@/types/care';
import { Badge, Button, CategoryIcon, Modal, PlayfulSticker } from '@/components/ui';
import {
  DEFAULT_SLOT_TIME_WINDOWS,
  formatSlotWindowLabel,
  getTodayDayIndex,
  inferTaskTimingMeta,
  TIME_SLOTS,
  WEEKDAY_SHORT_LABELS,
  WEEKDAYS,
} from '../data/roadmaps.data';
import type {
  ChildResponse,
  RoadmapDuration,
  SlotTimeWindow,
  TimeSlot,
  TimetableTask,
} from '../types/roadmap.types';
import { findLatestTaskLog } from '../services/taskEvaluation';
import { TaskEvaluationPanel, TaskEvaluationSummary } from './TaskEvaluationPanel';

export interface RoadmapViewProps {
  selectedProblemIds: ProblemId[];
  observedSymptoms?: string[];
  presetTitle?: string;
  duration: RoadmapDuration;
  currentWeek?: number;
  tasks: TimetableTask[];
  activityLogs?: ActivitySessionLog[];
  stars: number;
  childProfile?: ChildProfile;
  selectedGoals?: GoalSelection[];
  onChangeDuration?: (duration: RoadmapDuration) => void;
  onToggleTask: (taskId: string) => void;
  onCompleteWeekSample?: (weekNumber: number) => void;
  onStartActivity?: (activityId: string, taskId: string) => void;
  onSaveTaskEvaluation?: (log: ActivitySessionLog) => void;
  onUpdateTask?: (task: TimetableTask) => void;
  onDeleteTask?: (taskId: string) => void;
  onOpenSurveySetup?: () => void;
  onAdjustWeekPace?: (weekNumber: number, response: ChildResponse) => void;
  onMoveTask?: (taskId: string, targetDayIndex: number, targetSlot: TimeSlot) => void;
  onBack: () => void;
  onNext: () => void;
}

const SLOT_ORDER: Record<TimeSlot, number> = {
  morning: 0,
  noon: 1,
  afternoon: 2,
  evening: 3,
};

function sortTasksChronologically(a: TimetableTask, b: TimetableTask): number {
  if (a.weekNumber !== b.weekNumber) {
    return a.weekNumber - b.weekNumber;
  }
  if (a.dayIndex !== b.dayIndex) {
    return a.dayIndex - b.dayIndex;
  }
  if (a.slot !== b.slot) {
    return SLOT_ORDER[a.slot] - SLOT_ORDER[b.slot];
  }
  return (a.timeWindow?.start ?? '').localeCompare(b.timeWindow?.start ?? '');
}

/**
 * Method 1 (Tiimo & Structured inspired) mobile schedule view:
 * - Single-row Week dropdown + Cả tuần / Tháng / Hôm nay + crisp 7-column T2..CN strip
 * - Vertical clock-aligned timeline for parent-child co-play routines without nested Card borders
 * - Collapsible drawer for flexible daily routines + uncluttered [⋯] sheet for Chỉnh giờ / Xóa
 */
export function RoadmapView({
  observedSymptoms = [],
  presetTitle,
  currentWeek = 1,
  tasks,
  activityLogs = [],
  childProfile,
  onToggleTask,
  onStartActivity,
  onSaveTaskEvaluation,
  onUpdateTask,
  onDeleteTask,
  onOpenSurveySetup,
  onMoveTask,
  onBack,
  onNext,
}: RoadmapViewProps) {
  const todayDayIndex = getTodayDayIndex();
  const availableWeeks = Array.from(
    new Set([1, 2, 3, 4, ...tasks.map((t) => t.weekNumber).filter((w) => w >= 1)])
  ).sort((a, b) => a - b);

  const defaultWeek = availableWeeks.includes(currentWeek) ? currentWeek : (availableWeeks[0] ?? 1);

  const [showWeekBoard, setShowWeekBoard] = useState(false);
  const [selectedWeek, setSelectedWeek] = useState<number>(defaultWeek);
  const [selectedDayIndex, setSelectedDayIndex] = useState<number>(todayDayIndex);
  const [flexibleExpanded, setFlexibleExpanded] = useState(true);

  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [evaluatingTaskId, setEvaluatingTaskId] = useState<string | null>(null);
  const [actionMenuTaskId, setActionMenuTaskId] = useState<string | null>(null);

  const [editingTimeTask, setEditingTimeTask] = useState<TimetableTask | null>(null);
  const [editWeek, setEditWeek] = useState<number>(1);
  const [editWindow, setEditWindow] = useState<SlotTimeWindow>({
    ...DEFAULT_SLOT_TIME_WINDOWS.evening,
  });
  const [timeError, setTimeError] = useState('');
  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);
  const [dragOverCellKey, setDragOverCellKey] = useState<string | null>(null);
  const [pointerDrag, setPointerDrag] = useState<{
    taskId: string;
    title: string;
    startX: number;
    startY: number;
    x: number;
    y: number;
    active: boolean;
  } | null>(null);
  const pointerDragRef = useRef<{
    taskId: string;
    title: string;
    startX: number;
    startY: number;
    x: number;
    y: number;
    active: boolean;
  } | null>(null);
  const matrixScrollRef = useRef<HTMLDivElement | null>(null);

  const weekTasks = tasks.filter((t) => t.weekNumber === selectedWeek);
  const filteredTasks = weekTasks.filter((t) => t.dayIndex === selectedDayIndex);

  const scheduledTasks = filteredTasks
    .filter((t) => inferTaskTimingMeta(t).timingMode === 'scheduled')
    .sort(sortTasksChronologically);
  const flexibleTasks = filteredTasks
    .filter((t) => inferTaskTimingMeta(t).timingMode === 'flexible')
    .sort(sortTasksChronologically);

  const selectedTask = tasks.find((t) => t.id === selectedTaskId) ?? null;
  const selectedTaskMaterial = selectedTask
    ? (LEARNING_MATERIALS.find((m) => m.id === selectedTask.materialId) ?? null)
    : null;

  const evaluatingTask = tasks.find((t) => t.id === evaluatingTaskId) ?? null;
  const evaluatingTaskLog = evaluatingTask
    ? findLatestTaskLog(activityLogs, evaluatingTask.id)
    : undefined;

  const actionMenuTask = tasks.find((t) => t.id === actionMenuTaskId) ?? null;

  const childDisplayName = childProfile?.name?.trim() || 'bé';
  const showTodayShortcut =
    showWeekBoard || selectedWeek !== defaultWeek || selectedDayIndex !== todayDayIndex;

  const openEditTimeModal = (task: TimetableTask) => {
    setEditingTimeTask(task);
    setEditWeek(task.weekNumber);
    setEditWindow(
      task.timeWindow ??
        childProfile?.slotTimeWindows?.[task.slot] ?? { ...DEFAULT_SLOT_TIME_WINDOWS[task.slot] }
    );
    setTimeError('');
  };

  const canDragTasks = Boolean(onMoveTask || onUpdateTask);

  const moveTaskToCell = (taskId: string, targetDayIndex: number, targetSlot: TimeSlot) => {
    const task = tasks.find((t) => t.id === taskId);
    if (!task || (task.dayIndex === targetDayIndex && task.slot === targetSlot)) {
      return;
    }
    if (onMoveTask) {
      onMoveTask(task.id, targetDayIndex, targetSlot);
    } else if (onUpdateTask) {
      onUpdateTask({ ...task, dayIndex: targetDayIndex, slot: targetSlot });
    }
  };

  const handleDropOnCell = (targetDayIndex: number, targetSlot: TimeSlot) => {
    if (!draggedTaskId) {
      return;
    }
    const taskId = draggedTaskId;
    setDraggedTaskId(null);
    setDragOverCellKey(null);
    moveTaskToCell(taskId, targetDayIndex, targetSlot);
  };

  const moveTaskRef = useRef(moveTaskToCell);
  moveTaskRef.current = moveTaskToCell;
  const isPointerTracking = Boolean(pointerDrag);

  useEffect(() => {
    if (!isPointerTracking) {
      return;
    }

    const findTargetCell = (clientX: number, clientY: number) => {
      const elements =
        typeof document.elementsFromPoint === 'function'
          ? document.elementsFromPoint(clientX, clientY)
          : [document.elementFromPoint(clientX, clientY)].filter(Boolean);
      for (const el of elements) {
        const td = (el as HTMLElement | null)?.closest?.('td[data-slot][data-day-index]') as
          HTMLTableCellElement | null | undefined;
        if (td && td.dataset.slot && typeof td.dataset.dayIndex === 'string') {
          return {
            slot: td.dataset.slot as TimeSlot,
            dayIndex: Number(td.dataset.dayIndex),
            key: `${td.dataset.slot}-${td.dataset.dayIndex}`,
          };
        }
      }
      return null;
    };

    const handlePointerMove = (ev: PointerEvent) => {
      const current = pointerDragRef.current;
      if (!current) {
        return;
      }
      const dist = Math.hypot(ev.clientX - current.startX, ev.clientY - current.startY);
      const isActive = current.active || dist > 5;
      current.x = ev.clientX;
      current.y = ev.clientY;
      current.active = isActive;

      if (isActive) {
        const hit = findTargetCell(ev.clientX, ev.clientY);
        setDragOverCellKey(hit ? hit.key : null);

        const scroller = matrixScrollRef.current;
        if (scroller) {
          const rect = scroller.getBoundingClientRect();
          if (ev.clientX > rect.right - 36) {
            scroller.scrollLeft += 14;
          } else if (ev.clientX < rect.left + 84) {
            scroller.scrollLeft -= 14;
          }
        }
      }
      setPointerDrag({ ...current });
    };

    const handlePointerUp = (ev: PointerEvent) => {
      const current = pointerDragRef.current;
      if (current?.active) {
        const hit = findTargetCell(ev.clientX, ev.clientY);
        if (hit) {
          moveTaskRef.current(current.taskId, hit.dayIndex, hit.slot);
        }
      }
      pointerDragRef.current = null;
      setPointerDrag(null);
      setDragOverCellKey(null);
    };

    const handlePointerCancel = () => {
      pointerDragRef.current = null;
      setPointerDrag(null);
      setDragOverCellKey(null);
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerCancel);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerCancel);
    };
  }, [isPointerTracking]);

  const renderPrimaryActions = (task: TimetableTask) => {
    const linked = getActivityForTask(task);
    const taskLog = findLatestTaskLog(activityLogs, task.id);

    return (
      <div className="roadmap-card__actions">
        {onStartActivity && linked ? (
          <Button
            className="roadmap-card__primary-btn"
            onClick={() => onStartActivity(linked.id, task.id)}
          >
            <Play size={14} aria-hidden="true" />
            Bắt đầu cùng con
          </Button>
        ) : (
          <Button
            variant="secondary"
            className={`roadmap-card__primary-btn ${task.completed ? 'btn-done' : ''}`}
            onClick={() => onToggleTask(task.id)}
          >
            <Check size={14} aria-hidden="true" />
            {task.completed ? 'Đã xong' : 'Hoàn thành'}
          </Button>
        )}

        {onSaveTaskEvaluation ? (
          <Button
            variant="secondary"
            className="roadmap-card__eval-btn"
            onClick={() => setEvaluatingTaskId(task.id)}
          >
            <ClipboardCheck size={14} aria-hidden="true" />
            {taskLog ? 'Sửa đánh giá' : 'Đánh giá buổi tập'}
          </Button>
        ) : null}
      </div>
    );
  };

  const renderCardHeader = (task: TimetableTask, isFlexible: boolean) => {
    const meta = inferTaskTimingMeta(task);
    const taskWindow = task.timeWindow ?? childProfile?.slotTimeWindows?.[task.slot];
    const domain = PROBLEM_DOMAINS.find((d) => d.id === task.problemId);

    return (
      <>
        <div className="roadmap-card__top">
          <div className="roadmap-card__badges">
            {isFlexible ? (
              <Badge tone="warning">
                <Clock size={11} aria-hidden="true" />
                {meta.flexibleContext ?? 'Linh hoạt trong ngày'}
              </Badge>
            ) : null}
            {domain ? (
              <Badge tone="neutral">
                <CategoryIcon name={domain.id} size={11} />
                {domain.shortTitle}
              </Badge>
            ) : null}
            <Badge tone={task.completed ? 'success' : 'neutral'}>
              {task.completed ? 'Đã xong' : `${task.durationMinutes}p`}
            </Badge>
          </div>
          <button
            type="button"
            className="roadmap-more-btn"
            aria-label={`Tùy chọn: ${task.title}`}
            onClick={() => setActionMenuTaskId(task.id)}
          >
            <MoreHorizontal size={17} aria-hidden="true" />
          </button>
        </div>

        <strong className="roadmap-card__title">{task.title}</strong>
        {!isFlexible ? (
          <span className="roadmap-card__subtime">
            {formatSlotWindowLabel(task.slot, taskWindow)}
          </span>
        ) : null}
      </>
    );
  };

  return (
    <section aria-label="Lịch tập rèn luyện" className="roadmap-view mobile-stack">
      <div className="roadmap-top-header">
        <div className="progress-header__title">
          <h2 className="roadmap-top-header__title">
            <CalendarClock size={19} color="#0284c7" aria-hidden="true" />
            Lịch tập của {childDisplayName}
          </h2>
          {presetTitle ? (
            <p className="roadmap-header-sub">
              <strong>{presetTitle}</strong>
              {observedSymptoms.length > 0 ? ` · ${observedSymptoms.length} biểu hiện` : ''}
            </p>
          ) : null}
        </div>
        {onOpenSurveySetup ? (
          <Button variant="secondary" className="roadmap-mini-btn" onClick={onOpenSurveySetup}>
            <Sparkles size={13} aria-hidden="true" />
            Đổi lộ trình
          </Button>
        ) : null}
      </div>

      <div className="roadmap-filter-panel">
        <div className="roadmap-toolbar-row" role="group" aria-label="Bộ lọc thời gian lịch tập">
          <select
            aria-label="Chọn tuần"
            className="roadmap-week-select"
            value={selectedWeek}
            onChange={(e) => setSelectedWeek(Number(e.target.value))}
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
            onClick={() => setShowWeekBoard((prev) => !prev)}
          >
            <CalendarDays size={13} aria-hidden="true" />
            Bảng tuần
          </button>

          {showTodayShortcut ? (
            <button
              type="button"
              className="roadmap-compact-pill roadmap-today-jump"
              onClick={() => {
                setShowWeekBoard(false);
                setSelectedWeek(defaultWeek);
                setSelectedDayIndex(todayDayIndex);
              }}
            >
              <RotateCcw size={12} aria-hidden="true" />
              Hôm nay
            </button>
          ) : null}
        </div>

        {!showWeekBoard ? (
          <div className="roadmap-day-strip" role="group" aria-label="Chọn ngày trong tuần">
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
                  onClick={() => setSelectedDayIndex(idx)}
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

      {showWeekBoard ? (
        <section aria-label="Thời khóa biểu bảng tuần" className="roadmap-week-board-wrap">
          <div className="roadmap-week-board-head">
            <h3>Thời khóa biểu Tuần {selectedWeek}</h3>
            <span>Kéo thả bài để đổi thứ/buổi · Chạm ngày để mở chi tiết</span>
          </div>

          <div className="roadmap-matrix-scroll" ref={matrixScrollRef}>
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
                        className={`roadmap-matrix-day-col ${
                          isToday ? 'roadmap-matrix-day-col--today' : ''
                        }`}
                      >
                        <button
                          type="button"
                          className="roadmap-matrix-day-btn"
                          aria-label={`Xem chi tiết ${day}${isToday ? ' (Hôm nay)' : ''}`}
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
                      const cellTasks = weekTasks
                        .filter((t) => t.dayIndex === dayIdx && t.slot === slot.key)
                        .sort(sortTasksChronologically);
                      const isToday = dayIdx === todayDayIndex;

                      const cellKey = `${slot.key}-${dayIdx}`;
                      const isDropTarget = dragOverCellKey === cellKey;

                      return (
                        <td
                          key={`${slot.key}-${day}`}
                          data-slot={slot.key}
                          data-day-index={dayIdx}
                          className={`roadmap-matrix-cell ${
                            isToday ? 'roadmap-matrix-cell--today' : ''
                          } ${isDropTarget ? 'roadmap-matrix-cell--drop-target' : ''}`}
                          onDragOver={(e) => {
                            if (!canDragTasks || !draggedTaskId) {
                              return;
                            }
                            e.preventDefault();
                            if (dragOverCellKey !== cellKey) {
                              setDragOverCellKey(cellKey);
                            }
                          }}
                          onDragLeave={() => {
                            if (dragOverCellKey === cellKey) {
                              setDragOverCellKey(null);
                            }
                          }}
                          onDrop={(e) => {
                            if (!canDragTasks) {
                              return;
                            }
                            e.preventDefault();
                            handleDropOnCell(dayIdx, slot.key);
                          }}
                        >
                          {cellTasks.length === 0 ? (
                            <span className="roadmap-matrix-empty" aria-hidden="true">
                              —
                            </span>
                          ) : (
                            <div className="roadmap-matrix-cell__list">
                              {cellTasks.map((task) => {
                                const domain = PROBLEM_DOMAINS.find((d) => d.id === task.problemId);
                                const linked = getActivityForTask(task);
                                const isDragging =
                                  draggedTaskId === task.id ||
                                  (pointerDrag?.active && pointerDrag.taskId === task.id);
                                return (
                                  <div
                                    key={task.id}
                                    data-task-id={task.id}
                                    className={`roadmap-matrix-card domain-${task.problemId} ${
                                      task.completed ? 'roadmap-matrix-card--done' : ''
                                    } ${canDragTasks ? 'roadmap-matrix-card--draggable' : ''} ${
                                      isDragging ? 'roadmap-matrix-card--dragging' : ''
                                    }`}
                                  >
                                    <div
                                      className="roadmap-matrix-card__drag-area"
                                      onPointerDown={(e) => {
                                        if (!canDragTasks) {
                                          return;
                                        }
                                        if (e.pointerType === 'mouse' && e.button !== 0) {
                                          return;
                                        }
                                        const initialDrag = {
                                          taskId: task.id,
                                          title: task.title,
                                          startX: e.clientX,
                                          startY: e.clientY,
                                          x: e.clientX,
                                          y: e.clientY,
                                          active: false,
                                        };
                                        pointerDragRef.current = initialDrag;
                                        setPointerDrag(initialDrag);
                                      }}
                                    >
                                      <div className="roadmap-matrix-card__top">
                                        <span className="roadmap-matrix-card__domain">
                                          {canDragTasks ? (
                                            <GripVertical
                                              size={12}
                                              className="roadmap-matrix-card__grip"
                                              aria-hidden="true"
                                            />
                                          ) : null}
                                          {domain ? (
                                            <>
                                              <CategoryIcon name={domain.id} size={11} />
                                              <span>{domain.shortTitle}</span>
                                            </>
                                          ) : null}
                                        </span>
                                        <span className="roadmap-matrix-card__dur">
                                          {task.timeWindow?.start && task.timeWindow?.end
                                            ? `${task.timeWindow.start}–${task.timeWindow.end}`
                                            : `${task.durationMinutes}p`}
                                        </span>
                                      </div>
                                      <strong className="roadmap-matrix-card__title">
                                        {task.title}
                                      </strong>
                                    </div>
                                    <button
                                      type="button"
                                      className="roadmap-matrix-card__link"
                                      aria-label={`Tùy chọn: ${task.title}`}
                                      onClick={() => setActionMenuTaskId(task.id)}
                                    >
                                      Xem &amp; đánh giá
                                    </button>
                                    <div className="roadmap-matrix-card__btns">
                                      <button
                                        type="button"
                                        className={`roadmap-matrix-btn ${
                                          task.completed ? 'roadmap-matrix-btn--done' : ''
                                        }`}
                                        onClick={() => onToggleTask(task.id)}
                                      >
                                        <Check size={12} aria-hidden="true" />
                                        {task.completed ? 'Đã xong' : 'Hoàn thành'}
                                      </button>
                                      {onStartActivity && linked ? (
                                        <button
                                          type="button"
                                          className="roadmap-matrix-btn roadmap-matrix-btn--play"
                                          onClick={() => onStartActivity(linked.id, task.id)}
                                        >
                                          <Play size={11} aria-hidden="true" />
                                          Bắt đầu cùng con
                                        </button>
                                      ) : null}
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {pointerDrag?.active ? (
            <div
              className="roadmap-matrix-drag-ghost"
              style={{ left: `${pointerDrag.x}px`, top: `${pointerDrag.y}px` }}
              aria-hidden="true"
            >
              <GripVertical size={13} />
              <span>{pointerDrag.title}</span>
            </div>
          ) : null}
        </section>
      ) : (
        <>
          <section aria-label="Việc hẹn giờ cùng con" className="roadmap-plain-section">
            <div className="roadmap-section-head">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <CalendarClock size={17} color="#0284c7" aria-hidden="true" />
                <h3>Việc hẹn giờ cùng con</h3>
              </div>
              <Badge tone="info">{scheduledTasks.length} bài</Badge>
            </div>

            {scheduledTasks.length === 0 ? (
              <p className="progress-empty-note">Không có bài hẹn giờ trong khoảng lọc hiện tại.</p>
            ) : (
              <div className="roadmap-timeline">
                {scheduledTasks.map((task, idx) => {
                  const taskWindow = task.timeWindow ?? childProfile?.slotTimeWindows?.[task.slot];
                  const shortHour = taskWindow?.start ?? DEFAULT_SLOT_TIME_WINDOWS[task.slot].start;
                  const taskLog = findLatestTaskLog(activityLogs, task.id);
                  const isLast = idx === scheduledTasks.length - 1;

                  return (
                    <div key={task.id} className="roadmap-timeline-row">
                      <div className="roadmap-timeline-rail" aria-hidden="true">
                        <div className="roadmap-timeline-bubble">
                          <PlayfulSticker name={task.slot} size={22} />
                        </div>
                        <span className="roadmap-timeline-hour">{shortHour}</span>
                        {!isLast ? <span className="roadmap-timeline-line" /> : null}
                      </div>

                      <article
                        className={`roadmap-flat-card roadmap-flat-card--scheduled ${
                          task.completed ? 'roadmap-flat-card--done' : ''
                        }`}
                      >
                        {renderCardHeader(task, false)}
                        {taskLog ? <TaskEvaluationSummary log={taskLog} /> : null}
                        {renderPrimaryActions(task)}
                      </article>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          <section aria-label="Việc linh hoạt trong ngày" className="roadmap-plain-section">
            <button
              type="button"
              className="roadmap-collapse-toggle"
              aria-expanded={flexibleExpanded}
              onClick={() => setFlexibleExpanded((prev) => !prev)}
            >
              <span className="roadmap-collapse-toggle__left">
                <Clock size={17} color="#d97706" aria-hidden="true" />
                <span>Việc linh hoạt trong ngày</span>
                <Badge tone="warning">{flexibleTasks.length}</Badge>
              </span>
              {flexibleExpanded ? (
                <ChevronUp size={18} color="#92400e" aria-hidden="true" />
              ) : (
                <ChevronDown size={18} color="#92400e" aria-hidden="true" />
              )}
            </button>

            {flexibleExpanded ? (
              flexibleTasks.length === 0 ? (
                <p className="progress-empty-note">
                  Không có việc linh hoạt trong khoảng lọc hiện tại.
                </p>
              ) : (
                <div className="roadmap-flex-list">
                  {flexibleTasks.map((task) => {
                    const taskLog = findLatestTaskLog(activityLogs, task.id);
                    return (
                      <article
                        key={task.id}
                        className={`roadmap-flat-card roadmap-flat-card--flexible ${
                          task.completed ? 'roadmap-flat-card--done' : ''
                        }`}
                      >
                        {renderCardHeader(task, true)}
                        {taskLog ? <TaskEvaluationSummary log={taskLog} /> : null}
                        {renderPrimaryActions(task)}
                      </article>
                    );
                  })}
                </div>
              )
            ) : null}
          </section>
        </>
      )}

      <div className="step-footer">
        <Button variant="secondary" onClick={onBack}>
          <ArrowLeft size={15} aria-hidden="true" />
          Về Học liệu
        </Button>
        <Button onClick={onNext}>
          Xem Tiến bộ của bé
          <ArrowRight size={15} aria-hidden="true" />
        </Button>
      </div>

      <Modal
        isOpen={Boolean(actionMenuTask)}
        variant="sheet"
        title={actionMenuTask?.title ?? 'Tùy chọn bài tập'}
        onClose={() => setActionMenuTaskId(null)}
      >
        {actionMenuTask ? (
          <div className="mobile-stack">
            {onUpdateTask ? (
              <Button
                variant="secondary"
                onClick={() => {
                  const target = actionMenuTask;
                  setActionMenuTaskId(null);
                  openEditTimeModal(target);
                }}
              >
                <Clock size={15} aria-hidden="true" />
                Chỉnh giờ tập
              </Button>
            ) : null}
            <Button
              variant="secondary"
              onClick={() => {
                const targetId = actionMenuTask.id;
                setActionMenuTaskId(null);
                setSelectedTaskId(targetId);
              }}
            >
              <BookOpen size={15} aria-hidden="true" />
              Xem cách làm
            </Button>
            <Button
              variant="secondary"
              onClick={() => {
                onToggleTask(actionMenuTask.id);
                setActionMenuTaskId(null);
              }}
            >
              <Check size={15} aria-hidden="true" />
              {actionMenuTask.completed ? 'Bỏ đánh dấu xong' : 'Đánh dấu hoàn thành'}
            </Button>
            {onSaveTaskEvaluation ? (
              <Button
                variant="secondary"
                onClick={() => {
                  const targetId = actionMenuTask.id;
                  setActionMenuTaskId(null);
                  setEvaluatingTaskId(targetId);
                }}
              >
                <ClipboardCheck size={15} aria-hidden="true" />
                Đánh giá buổi tập
              </Button>
            ) : null}
            {onDeleteTask ? (
              <Button
                variant="danger"
                onClick={() => {
                  onDeleteTask(actionMenuTask.id);
                  setActionMenuTaskId(null);
                }}
              >
                <Trash2 size={15} aria-hidden="true" />
                Xóa khỏi lịch
              </Button>
            ) : null}
          </div>
        ) : null}
      </Modal>

      <Modal
        isOpen={Boolean(editingTimeTask && onUpdateTask)}
        variant="sheet"
        title="Chỉnh thời gian tập"
        onClose={() => {
          setEditingTimeTask(null);
          setTimeError('');
        }}
      >
        {editingTimeTask && onUpdateTask ? (
          <div className="mobile-stack">
            <p style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-primary)' }}>
              {editingTimeTask.title}
            </p>

            <div className="pill-group" role="group" aria-label="Chọn tuần tập">
              {availableWeeks.map((wk) => (
                <button
                  key={wk}
                  type="button"
                  aria-pressed={editWeek === wk}
                  className={`pill-btn pill-btn--sm ${editWeek === wk ? 'pill-btn--active' : ''}`}
                  onClick={() => setEditWeek(wk)}
                >
                  Tuần {wk}
                </button>
              ))}
            </div>

            <div className="training-time-range">
              <label className="training-time-field">
                <span>Giờ bắt đầu</span>
                <input
                  type="time"
                  aria-label="Giờ bắt đầu"
                  value={editWindow.start}
                  onChange={(e) => {
                    setTimeError('');
                    setEditWindow((prev) => ({ ...prev, start: e.target.value }));
                  }}
                />
              </label>
              <label className="training-time-field">
                <span>Giờ kết thúc</span>
                <input
                  type="time"
                  aria-label="Giờ kết thúc"
                  value={editWindow.end}
                  onChange={(e) => {
                    setTimeError('');
                    setEditWindow((prev) => ({ ...prev, end: e.target.value }));
                  }}
                />
              </label>
            </div>

            {timeError ? (
              <p className="error-text" role="alert">
                {timeError}
              </p>
            ) : null}

            <div className="obs-form-actions">
              <Button variant="secondary" onClick={() => setEditingTimeTask(null)}>
                Đóng
              </Button>
              <Button
                onClick={() => {
                  if (!editWindow.start || !editWindow.end || editWindow.start >= editWindow.end) {
                    setTimeError('Giờ kết thúc phải muộn hơn giờ bắt đầu.');
                    return;
                  }
                  onUpdateTask({
                    ...editingTimeTask,
                    weekNumber: editWeek,
                    timeWindow: { ...editWindow },
                  });
                  setSelectedWeek(editWeek);
                  setEditingTimeTask(null);
                }}
              >
                <Check size={15} aria-hidden="true" />
                Lưu thời gian
              </Button>
            </div>
          </div>
        ) : null}
      </Modal>

      <Modal
        isOpen={Boolean(selectedTask)}
        title={selectedTask?.title ?? ''}
        onClose={() => setSelectedTaskId(null)}
      >
        {selectedTask ? (
          <div className="mobile-stack">
            <p style={{ fontSize: '0.9rem', color: 'var(--text-primary)' }}>
              <strong>Mục tiêu:</strong> {selectedTask.goal}
            </p>
            {selectedTaskMaterial ? (
              <LearningMaterialDetail
                key={selectedTaskMaterial.id}
                material={selectedTaskMaterial}
              />
            ) : null}
            <Button
              onClick={() => {
                onToggleTask(selectedTask.id);
                setSelectedTaskId(null);
              }}
            >
              <Check size={16} aria-hidden="true" />
              Đánh dấu hoàn thành buổi này
            </Button>
          </div>
        ) : null}
      </Modal>

      <Modal
        isOpen={Boolean(evaluatingTask && onSaveTaskEvaluation)}
        variant="sheet"
        title={evaluatingTask ? `Đánh giá: ${evaluatingTask.title}` : 'Đánh giá buổi tập'}
        onClose={() => setEvaluatingTaskId(null)}
      >
        {evaluatingTask && onSaveTaskEvaluation ? (
          <TaskEvaluationPanel
            key={evaluatingTask.id}
            embedded
            task={evaluatingTask}
            existingLog={evaluatingTaskLog}
            onSave={(log) => {
              onSaveTaskEvaluation(log);
              setEvaluatingTaskId(null);
            }}
            onCancel={() => setEvaluatingTaskId(null)}
          />
        ) : null}
      </Modal>
    </section>
  );
}
