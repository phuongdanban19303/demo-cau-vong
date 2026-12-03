import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CalendarClock,
  Check,
  ChevronDown,
  ChevronUp,
  ClipboardCheck,
  Clock,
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

type ScheduleFilterMode = 'week' | 'month';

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
  stars,
  childProfile,
  onToggleTask,
  onStartActivity,
  onSaveTaskEvaluation,
  onUpdateTask,
  onDeleteTask,
  onOpenSurveySetup,
  onBack,
  onNext,
}: RoadmapViewProps) {
  const todayDayIndex = getTodayDayIndex();
  const availableWeeks = Array.from(
    new Set([1, 2, 3, 4, ...tasks.map((t) => t.weekNumber).filter((w) => w >= 1)])
  ).sort((a, b) => a - b);

  const defaultWeek = availableWeeks.includes(currentWeek) ? currentWeek : (availableWeeks[0] ?? 1);

  const [filterMode, setFilterMode] = useState<ScheduleFilterMode>('week');
  const [selectedWeek, setSelectedWeek] = useState<number>(defaultWeek);
  const [selectedDayIndex, setSelectedDayIndex] = useState<number | 'all'>(todayDayIndex);
  const [flexibleExpanded, setFlexibleExpanded] = useState(true);

  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [evaluatingTaskId, setEvaluatingTaskId] = useState<string | null>(null);
  const [actionMenuTaskId, setActionMenuTaskId] = useState<string | null>(null);

  const [editingTimeTask, setEditingTimeTask] = useState<TimetableTask | null>(null);
  const [editWeek, setEditWeek] = useState<number>(1);
  const [editDayIndex, setEditDayIndex] = useState<number>(todayDayIndex);
  const [editSlot, setEditSlot] = useState<TimeSlot>('evening');
  const [editWindow, setEditWindow] = useState<SlotTimeWindow>({
    ...DEFAULT_SLOT_TIME_WINDOWS.evening,
  });
  const [timeError, setTimeError] = useState('');

  const filteredTasks =
    filterMode === 'month'
      ? tasks
      : tasks.filter((t) => {
          if (t.weekNumber !== selectedWeek) {
            return false;
          }
          if (selectedDayIndex === 'all') {
            return true;
          }
          return t.dayIndex === selectedDayIndex;
        });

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
    filterMode !== 'week' || selectedWeek !== defaultWeek || selectedDayIndex !== todayDayIndex;

  const openEditTimeModal = (task: TimetableTask) => {
    setEditingTimeTask(task);
    setEditWeek(task.weekNumber);
    setEditDayIndex(task.dayIndex);
    setEditSlot(task.slot);
    setEditWindow(
      task.timeWindow ??
        childProfile?.slotTimeWindows?.[task.slot] ?? { ...DEFAULT_SLOT_TIME_WINDOWS[task.slot] }
    );
    setTimeError('');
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
    const showPrefix = filterMode === 'month' || selectedDayIndex === 'all';
    const dayPrefix = showPrefix
      ? `T${task.weekNumber} · ${WEEKDAY_SHORT_LABELS[task.dayIndex] ?? 'T2'}`
      : null;

    return (
      <>
        <div className="roadmap-card__top">
          <div className="roadmap-card__badges">
            {dayPrefix ? <Badge tone="neutral">{dayPrefix}</Badge> : null}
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
      <div className="progress-header">
        <div className="progress-header__title">
          <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
            <CalendarClock size={20} color="#0284c7" aria-hidden="true" />
            Lịch tập của {childDisplayName}
          </h2>
          {presetTitle ? (
            <p className="roadmap-header-sub">
              <strong>{presetTitle}</strong>
              {observedSymptoms.length > 0 ? ` · ${observedSymptoms.length} biểu hiện` : ''}
            </p>
          ) : null}
        </div>
        <div className="roadmap-header-right">
          <Badge tone="warning" className="roadmap-star-badge">
            <PlayfulSticker name="star" size={15} />
            <span>{stars} sao</span>
          </Badge>
          {onOpenSurveySetup ? (
            <Button variant="secondary" className="roadmap-mini-btn" onClick={onOpenSurveySetup}>
              <Sparkles size={13} aria-hidden="true" />
              Đổi lộ trình
            </Button>
          ) : null}
        </div>
      </div>

      <div className="roadmap-filter-panel">
        <div className="roadmap-toolbar-row" role="group" aria-label="Bộ lọc thời gian lịch tập">
          <select
            aria-label="Chọn tuần"
            className="roadmap-week-select"
            value={selectedWeek}
            onChange={(e) => {
              setSelectedWeek(Number(e.target.value));
              setFilterMode('week');
            }}
          >
            {availableWeeks.map((wk) => (
              <option key={wk} value={wk}>
                Tuần {wk}
              </option>
            ))}
          </select>

          <button
            type="button"
            aria-pressed={filterMode === 'week' && selectedDayIndex === 'all'}
            className={`roadmap-compact-pill ${
              filterMode === 'week' && selectedDayIndex === 'all'
                ? 'roadmap-compact-pill--active'
                : ''
            }`}
            onClick={() => {
              if (filterMode === 'week' && selectedDayIndex === 'all') {
                setSelectedDayIndex(todayDayIndex);
              } else {
                setFilterMode('week');
                setSelectedDayIndex('all');
              }
            }}
          >
            Cả tuần
          </button>

          <button
            type="button"
            aria-pressed={filterMode === 'month'}
            className={`roadmap-compact-pill ${
              filterMode === 'month' ? 'roadmap-compact-pill--active' : ''
            }`}
            onClick={() => setFilterMode((prev) => (prev === 'month' ? 'week' : 'month'))}
          >
            Tháng
          </button>

          {showTodayShortcut ? (
            <button
              type="button"
              className="roadmap-compact-pill roadmap-today-jump"
              onClick={() => {
                setFilterMode('week');
                setSelectedWeek(defaultWeek);
                setSelectedDayIndex(todayDayIndex);
              }}
            >
              <RotateCcw size={12} aria-hidden="true" />
              Hôm nay
            </button>
          ) : null}
        </div>

        {filterMode === 'week' ? (
          <div className="roadmap-day-strip" role="group" aria-label="Chọn ngày trong tuần">
            {WEEKDAYS.map((day, idx) => {
              const isSelected = selectedDayIndex === idx;
              const isToday = idx === todayDayIndex;
              const hasTasks = tasks.some(
                (t) => t.weekNumber === selectedWeek && t.dayIndex === idx
              );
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
        ) : (
          <p className="roadmap-month-note" role="note">
            Đang hiển thị trọn bộ <strong>Tháng 1 ({availableWeeks.length} tuần)</strong> · Chạm{' '}
            <strong>⋯</strong> để chỉnh giờ hoặc xóa bài.
          </p>
        )}
      </div>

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

            <div className="pill-group" role="group" aria-label="Chọn ngày tập">
              {WEEKDAYS.map((day, idx) => (
                <button
                  key={day}
                  type="button"
                  aria-pressed={editDayIndex === idx}
                  className={`pill-btn pill-btn--sm ${editDayIndex === idx ? 'pill-btn--active' : ''}`}
                  onClick={() => setEditDayIndex(idx)}
                >
                  {day}
                </button>
              ))}
            </div>

            <div className="pill-group" role="group" aria-label="Chọn buổi tập">
              {TIME_SLOTS.map((slot) => (
                <button
                  key={slot.key}
                  type="button"
                  aria-pressed={editSlot === slot.key}
                  className={`pill-btn pill-btn--sm ${editSlot === slot.key ? 'pill-btn--active' : ''}`}
                  onClick={() => {
                    setEditSlot(slot.key);
                    setEditWindow(
                      childProfile?.slotTimeWindows?.[slot.key] ?? {
                        ...DEFAULT_SLOT_TIME_WINDOWS[slot.key],
                      }
                    );
                    setTimeError('');
                  }}
                >
                  Buổi {slot.label}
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
                    dayIndex: editDayIndex,
                    slot: editSlot,
                    timeWindow: { ...editWindow },
                  });
                  setSelectedWeek(editWeek);
                  setSelectedDayIndex(editDayIndex);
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
