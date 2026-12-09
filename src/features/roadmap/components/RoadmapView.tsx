import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { MotionConfig, motion } from 'framer-motion';
import {
  BookOpen,
  CalendarClock,
  Check,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  ClipboardCheck,
  Clock,
  GripVertical,
  MoreHorizontal,
  Play,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { getActivityForTask, type ActivitySessionLog } from '@/features/activities';
import { getAgeGroupLabel } from '@/features/auth';
import { PROBLEM_DOMAINS, type ProblemId } from '@/features/assessment';
import { LEARNING_MATERIALS, LearningMaterialDetail } from '@/features/solutions';
import type { ChildProfile, GoalSelection } from '@/types/care';
import {
  AnimatedSceneBanner,
  Badge,
  Button,
  CategoryIcon,
  Modal,
  PlayfulSticker,
} from '@/components/ui';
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
import { getTaskPracticeInstruction } from '../services/taskPractice';
import { ScheduleFilterBar } from './ScheduleFilterBar';
import { WeekMatrixNavBar } from './WeekMatrixNavBar';
import { useMatrixScrollControls } from '../hooks/useMatrixScrollControls';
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
  onBack?: () => void;
  onNext?: () => void;
}

type TaskSheetView = 'menu' | 'edit-time' | 'guide' | 'eval' | 'confirm-delete';
type TaskSheetOrigin = 'menu' | 'direct';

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

  const [sheetTaskId, setSheetTaskId] = useState<string | null>(null);
  const [sheetView, setSheetView] = useState<TaskSheetView>('menu');
  const [sheetOrigin, setSheetOrigin] = useState<TaskSheetOrigin>('menu');
  const [sheetDirection, setSheetDirection] = useState<1 | -1>(1);
  const [sheetNotice, setSheetNotice] = useState<string | null>(null);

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
  const filteredTasks = weekTasks.filter((t) => t.dayIndex === selectedDayIndex);

  const scheduledTasks = filteredTasks
    .filter((t) => inferTaskTimingMeta(t).timingMode === 'scheduled')
    .sort(sortTasksChronologically);
  const flexibleTasks = filteredTasks
    .filter((t) => inferTaskTimingMeta(t).timingMode === 'flexible')
    .sort(sortTasksChronologically);

  const sheetTask = tasks.find((t) => t.id === sheetTaskId) ?? null;
  const practiceInstruction = sheetTask?.practiceAgeGroup
    ? getTaskPracticeInstruction(sheetTask, sheetTask.practiceAgeGroup)
    : undefined;
  const selectedTaskMaterial = sheetTask
    ? (LEARNING_MATERIALS.find((m) => m.id === sheetTask.materialId) ?? null)
    : null;
  const sheetTaskLog = sheetTask ? findLatestTaskLog(activityLogs, sheetTask.id) : undefined;

  const childDisplayName = childProfile?.name?.trim() || 'bé';
  const showTodayShortcut =
    showWeekBoard || selectedWeek !== defaultWeek || selectedDayIndex !== todayDayIndex;

  const prepareEditTimeState = (task: TimetableTask) => {
    setEditWeek(task.weekNumber);
    setEditWindow(
      task.timeWindow ??
        childProfile?.slotTimeWindows?.[task.slot] ?? { ...DEFAULT_SLOT_TIME_WINDOWS[task.slot] }
    );
    setTimeError('');
  };

  const openTaskMenuSheet = (taskId: string) => {
    setSheetTaskId(taskId);
    setSheetOrigin('menu');
    setSheetView('menu');
    setSheetDirection(1);
    setSheetNotice(null);
    setTimeError('');
  };

  const openTaskDirectSheet = (taskId: string, view: 'guide' | 'eval') => {
    setSheetTaskId(taskId);
    setSheetOrigin('direct');
    setSheetView(view);
    setSheetDirection(1);
    setSheetNotice(null);
    setTimeError('');
  };

  const navigateSheetView = (nextView: TaskSheetView, targetTask?: TimetableTask) => {
    if (nextView === 'edit-time' && targetTask) {
      prepareEditTimeState(targetTask);
    }
    setSheetDirection(nextView === 'menu' ? -1 : 1);
    setSheetNotice(null);
    setSheetView(nextView);
  };

  const closeEntireSheet = () => {
    setSheetTaskId(null);
    setSheetView('menu');
    setTimeError('');
    setSheetNotice(null);
  };

  const handleSheetClose = () => {
    if (sheetOrigin === 'menu' && sheetView !== 'menu') {
      navigateSheetView('menu');
      return;
    }
    closeEntireSheet();
  };

  const getSheetTitle = (): string => {
    if (!sheetTask) {
      return 'Tùy chọn bài tập';
    }
    if (sheetView === 'edit-time') {
      return 'Chỉnh thời gian tập';
    }
    if (sheetView === 'eval') {
      return `Đánh giá: ${sheetTask.title}`;
    }
    if (sheetView === 'confirm-delete') {
      return 'Xóa buổi tập khỏi lịch?';
    }
    return sheetTask.title;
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

  const startPointerDrag = (e: ReactPointerEvent<HTMLElement>, task: TimetableTask) => {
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
  };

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
            onClick={() => openTaskDirectSheet(task.id, 'eval')}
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
            {task.practiceAgeGroup ? (
              <Badge tone="info">{getAgeGroupLabel(task.practiceAgeGroup)}</Badge>
            ) : null}
          </div>
          <button
            type="button"
            className="roadmap-more-btn"
            aria-label={`Tùy chọn: ${task.title}`}
            onClick={() => openTaskMenuSheet(task.id)}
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
    <section aria-label="Lịch học của bố mẹ với con" className="roadmap-view mobile-stack">
      <div className="roadmap-top-header roadmap-top-header--illustrated">
        <AnimatedSceneBanner scene="schedule" compact className="roadmap-header-scene" />
        <div className="progress-header__title" style={{ flex: 1, minWidth: 0 }}>
          <h2 className="roadmap-top-header__title">
            <CalendarClock size={19} color="#0284c7" aria-hidden="true" />
            Lịch học của bố mẹ với {childDisplayName}
          </h2>
          {presetTitle ? (
            <p className="roadmap-header-sub">
              <strong>{presetTitle}</strong>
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
        toolbarAriaLabel="Bộ lọc thời gian lịch học"
        weekSelectAriaLabel="Chọn tuần"
        dayStripAriaLabel="Chọn ngày trong tuần"
      />

      {showWeekBoard ? (
        <section aria-label="Thời khóa biểu bảng tuần" className="roadmap-week-board-wrap">
          <div className="roadmap-week-board-head">
            <h3>Thời khóa biểu Tuần {selectedWeek}</h3>
            <span>
              Lịch học cùng {childDisplayName} · Vuốt ngang hoặc bấm T2–CN để xem tuần · Nắm ⋮⋮ để
              đổi chỗ
            </span>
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
                                  const domain = PROBLEM_DOMAINS.find(
                                    (d) => d.id === task.problemId
                                  );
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
                                          if (e.pointerType === 'touch') {
                                            return;
                                          }
                                          startPointerDrag(e, task);
                                        }}
                                      >
                                        <div className="roadmap-matrix-card__top">
                                          <span className="roadmap-matrix-card__domain">
                                            {canDragTasks ? (
                                              <button
                                                type="button"
                                                className="roadmap-matrix-card__grip-btn"
                                                aria-label={`Kéo đổi lịch: ${task.title}`}
                                                onPointerDown={(e) => {
                                                  e.stopPropagation();
                                                  startPointerDrag(e, task);
                                                }}
                                              >
                                                <GripVertical
                                                  size={12}
                                                  className="roadmap-matrix-card__grip"
                                                  aria-hidden="true"
                                                />
                                              </button>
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
                                        onClick={() => openTaskMenuSheet(task.id)}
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

      <Modal
        isOpen={Boolean(sheetTask)}
        variant="sheet"
        title={getSheetTitle()}
        onBack={
          sheetOrigin === 'menu' && sheetView !== 'menu'
            ? () => navigateSheetView('menu')
            : undefined
        }
        onClose={handleSheetClose}
        onBackdropClose={closeEntireSheet}
      >
        {sheetTask ? (
          <MotionConfig reducedMotion="user">
            <motion.div
              key={`${sheetTask.id}-${sheetView}`}
              className="mobile-stack roadmap-sheet-panel"
              initial={{ opacity: 0, x: sheetDirection > 0 ? 22 : -22 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            >
              {sheetView === 'menu' ? (
                <div className="mobile-stack roadmap-sheet-body">
                  <div className="roadmap-sheet-summary">
                    <span className="roadmap-sheet-summary__meta">
                      <CalendarClock size={15} aria-hidden="true" />
                      <span>
                        Tuần {sheetTask.weekNumber} •{' '}
                        {formatSlotWindowLabel(sheetTask.slot, sheetTask.timeWindow)}
                      </span>
                    </span>
                    <Badge tone={sheetTask.completed ? 'success' : 'neutral'}>
                      {sheetTask.completed ? 'Đã xong' : 'Chờ tập'}
                    </Badge>
                  </div>

                  {sheetNotice ? (
                    <motion.div
                      className="roadmap-sheet-notice"
                      role="status"
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <Check size={14} aria-hidden="true" />
                      <span>{sheetNotice}</span>
                    </motion.div>
                  ) : null}

                  <div className="roadmap-sheet-actions">
                    {onUpdateTask ? (
                      <motion.button
                        type="button"
                        aria-label="Chỉnh giờ tập"
                        className="roadmap-sheet-action"
                        data-tone="sky"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.22, delay: 0.02 }}
                        whileTap={{ scale: 0.985 }}
                        onClick={() => navigateSheetView('edit-time', sheetTask)}
                      >
                        <span className="roadmap-sheet-action__icon" aria-hidden="true">
                          <Clock size={17} />
                        </span>
                        <span className="roadmap-sheet-action__text">
                          <strong>Chỉnh giờ tập</strong>
                          <small>Đổi tuần hoặc khung giờ phù hợp hơn</small>
                        </span>
                        <ChevronRight
                          size={16}
                          className="roadmap-sheet-action__arrow"
                          aria-hidden="true"
                        />
                      </motion.button>
                    ) : null}

                    <motion.button
                      type="button"
                      aria-label="Xem cách làm"
                      className="roadmap-sheet-action"
                      data-tone="violet"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.22, delay: 0.05 }}
                      whileTap={{ scale: 0.985 }}
                      onClick={() => navigateSheetView('guide')}
                    >
                      <span className="roadmap-sheet-action__icon" aria-hidden="true">
                        <BookOpen size={17} />
                      </span>
                      <span className="roadmap-sheet-action__text">
                        <strong>Xem cách làm</strong>
                        <small>Mục tiêu & gợi ý thực hành từng bước</small>
                      </span>
                      <ChevronRight
                        size={16}
                        className="roadmap-sheet-action__arrow"
                        aria-hidden="true"
                      />
                    </motion.button>

                    <motion.button
                      type="button"
                      aria-label={sheetTask.completed ? 'Bỏ đánh dấu xong' : 'Đánh dấu hoàn thành'}
                      className="roadmap-sheet-action"
                      data-tone="emerald"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.22, delay: 0.08 }}
                      whileTap={{ scale: 0.985 }}
                      onClick={() => {
                        const willComplete = !sheetTask.completed;
                        onToggleTask(sheetTask.id);
                        setSheetNotice(
                          willComplete
                            ? 'Đã đánh dấu hoàn thành buổi tập.'
                            : 'Đã chuyển về trạng thái chờ tập.'
                        );
                      }}
                    >
                      <span className="roadmap-sheet-action__icon" aria-hidden="true">
                        <Check size={17} />
                      </span>
                      <span className="roadmap-sheet-action__text">
                        <strong>
                          {sheetTask.completed ? 'Bỏ đánh dấu xong' : 'Đánh dấu hoàn thành'}
                        </strong>
                        <small>
                          {sheetTask.completed
                            ? 'Đưa buổi tập về trạng thái chờ tập'
                            : 'Ghi nhận hoàn thành buổi tập hôm nay'}
                        </small>
                      </span>
                      <ChevronRight
                        size={16}
                        className="roadmap-sheet-action__arrow"
                        aria-hidden="true"
                      />
                    </motion.button>

                    {onSaveTaskEvaluation ? (
                      <motion.button
                        type="button"
                        aria-label="Đánh giá buổi tập"
                        className="roadmap-sheet-action"
                        data-tone="amber"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.22, delay: 0.11 }}
                        whileTap={{ scale: 0.985 }}
                        onClick={() => navigateSheetView('eval')}
                      >
                        <span className="roadmap-sheet-action__icon" aria-hidden="true">
                          <ClipboardCheck size={17} />
                        </span>
                        <span className="roadmap-sheet-action__text">
                          <strong>Đánh giá buổi tập</strong>
                          <small>Chọn mức độ hợp tác & ghi chú nhanh</small>
                        </span>
                        <ChevronRight
                          size={16}
                          className="roadmap-sheet-action__arrow"
                          aria-hidden="true"
                        />
                      </motion.button>
                    ) : null}
                  </div>

                  {onDeleteTask ? (
                    <div className="roadmap-sheet-danger-wrap">
                      <motion.button
                        type="button"
                        className="roadmap-sheet-danger"
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.22, delay: 0.14 }}
                        whileTap={{ scale: 0.985 }}
                        onClick={() => navigateSheetView('confirm-delete')}
                      >
                        <Trash2 size={16} aria-hidden="true" />
                        <span>Xóa khỏi lịch</span>
                      </motion.button>
                    </div>
                  ) : null}
                </div>
              ) : null}

              {sheetView === 'edit-time' && onUpdateTask ? (
                <div className="mobile-stack roadmap-edit-time-body">
                  <div className="roadmap-edit-time-card">
                    <span className="roadmap-edit-time-card__icon" aria-hidden="true">
                      <Clock size={17} />
                    </span>
                    <div>
                      <strong>{sheetTask.title}</strong>
                      <small>
                        Hiện tại: Tuần {sheetTask.weekNumber} •{' '}
                        {formatSlotWindowLabel(sheetTask.slot, sheetTask.timeWindow)}
                      </small>
                    </div>
                  </div>

                  <div className="activity-log-field">
                    <span className="activity-log-field__label">Chọn tuần áp dụng</span>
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
                  </div>

                  <div className="training-time-range roadmap-time-range-3d">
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

                  <div className="obs-form-actions eval-form-actions">
                    <Button
                      variant="secondary"
                      className="eval-cancel-btn"
                      onClick={() => navigateSheetView('menu')}
                    >
                      Quay lại
                    </Button>
                    <Button
                      className="obs-form-submit-btn eval-submit-btn"
                      onClick={() => {
                        if (
                          !editWindow.start ||
                          !editWindow.end ||
                          editWindow.start >= editWindow.end
                        ) {
                          setTimeError('Giờ kết thúc phải muộn hơn giờ bắt đầu.');
                          return;
                        }
                        onUpdateTask({
                          ...sheetTask,
                          weekNumber: editWeek,
                          timeWindow: { ...editWindow },
                        });
                        setSelectedWeek(editWeek);
                        closeEntireSheet();
                      }}
                    >
                      <Check size={15} aria-hidden="true" />
                      Lưu thời gian
                    </Button>
                  </div>
                </div>
              ) : null}

              {sheetView === 'guide' ? (
                <div className="mobile-stack roadmap-detail-body">
                  <div className="roadmap-detail-goal-card">
                    <span className="roadmap-detail-goal-card__icon" aria-hidden="true">
                      <Sparkles size={16} />
                    </span>
                    <p>
                      <strong>Mục tiêu:</strong> {sheetTask.goal}
                    </p>
                  </div>

                  {practiceInstruction ? (
                    <p className="activity-instruction-box roadmap-detail-guide-box">
                      <strong>Cách tập gợi ý:</strong> {practiceInstruction}
                    </p>
                  ) : null}

                  {selectedTaskMaterial ? (
                    <LearningMaterialDetail
                      key={selectedTaskMaterial.id}
                      material={selectedTaskMaterial}
                    />
                  ) : null}
                </div>
              ) : null}

              {sheetView === 'eval' && onSaveTaskEvaluation ? (
                <TaskEvaluationPanel
                  key={sheetTask.id}
                  embedded
                  cancelLabel={sheetOrigin === 'menu' ? 'Quay lại' : 'Đóng'}
                  task={sheetTask}
                  existingLog={sheetTaskLog}
                  onSave={(log) => {
                    onSaveTaskEvaluation(log);
                    closeEntireSheet();
                  }}
                  onCancel={handleSheetClose}
                />
              ) : null}

              {sheetView === 'confirm-delete' && onDeleteTask ? (
                <div className="roadmap-confirm-delete">
                  <motion.div
                    className="roadmap-confirm-delete__orb"
                    animate={{ y: [0, -3, 0] }}
                    transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
                    aria-hidden="true"
                  >
                    <Trash2 size={22} />
                  </motion.div>

                  <div className="roadmap-confirm-delete__card">
                    <strong>{sheetTask.title}</strong>
                    <span>
                      Tuần {sheetTask.weekNumber} •{' '}
                      {formatSlotWindowLabel(sheetTask.slot, sheetTask.timeWindow)}
                    </span>
                  </div>

                  <p className="roadmap-confirm-delete__note">
                    Buổi tập này sẽ được gỡ khỏi thời khóa biểu của bé. Bố mẹ có thể thêm lại bất cứ
                    lúc nào.
                  </p>

                  <div className="roadmap-confirm-delete__actions">
                    <Button variant="secondary" onClick={() => navigateSheetView('menu')}>
                      Giữ lại
                    </Button>
                    <Button
                      variant="danger"
                      onClick={() => {
                        onDeleteTask(sheetTask.id);
                        closeEntireSheet();
                      }}
                    >
                      <Trash2 size={15} aria-hidden="true" />
                      Xác nhận xóa
                    </Button>
                  </div>
                </div>
              ) : null}
            </motion.div>
          </MotionConfig>
        ) : null}
      </Modal>
    </section>
  );
}
