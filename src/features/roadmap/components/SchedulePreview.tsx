import { useState } from 'react';
import { AlertCircle, CalendarDays, Check, Clock, Pencil, RefreshCw, Trash2 } from 'lucide-react';
import { Badge, Button, Card, Modal } from '@/components/ui';
import { TIME_SLOTS, WEEKDAYS, WEEKDAY_SHORT_LABELS } from '../data/roadmaps.data';
import type { TimeSlot, TimetableTask } from '../types/roadmap.types';

export interface SchedulePreviewProps {
  initialTasks: TimetableTask[];
  preferredSlots: TimeSlot[];
  weeksCount?: number;
  confirmLabel?: string;
  companionSummary?: Array<{ label: string; value: string }>;
  externalSummaryNote?: string | null;
  warningBanner?: string | null;
  errorBanner?: string | null;
  busy?: boolean;
  requiresLogin?: boolean;
  onTasksChange?: (tasks: TimetableTask[]) => void;
  onRefreshDraft?: () => void;
  onRequestLoginBeforeActivate?: () => void;
  onApply: (tasks: TimetableTask[]) => void;
  onCancel?: () => void;
}

const SLOT_ORDER: Record<TimeSlot, number> = {
  morning: 0,
  noon: 1,
  afternoon: 2,
  evening: 3,
};

export function SchedulePreview({
  initialTasks,
  preferredSlots: _preferredSlots,
  weeksCount = 1,
  confirmLabel = 'Áp dụng lịch',
  companionSummary = [],
  externalSummaryNote = null,
  warningBanner = null,
  errorBanner = null,
  busy = false,
  requiresLogin = false,
  onTasksChange,
  onRefreshDraft,
  onRequestLoginBeforeActivate,
  onApply,
  onCancel,
}: SchedulePreviewProps) {
  void _preferredSlots;
  const isMultiWeek = weeksCount > 1;
  const firstAvailableWeek =
    initialTasks.length > 0 ? Math.min(...initialTasks.map((task) => task.weekNumber || 1)) : 1;

  const [draftTasks, setDraftTasks] = useState<TimetableTask[]>(initialTasks);
  const [selectedWeekFilter, setSelectedWeekFilter] = useState<number>(
    isMultiWeek ? firstAvailableWeek : 1
  );
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);

  const commitDraftTasks = (updater: (prev: TimetableTask[]) => TimetableTask[]) => {
    setDraftTasks((prev) => {
      const next = updater(prev);
      onTasksChange?.(next);
      return next;
    });
  };

  const updateTask = (taskId: string, patch: Partial<TimetableTask>) => {
    commitDraftTasks((prev) => prev.map((t) => (t.id === taskId ? { ...t, ...patch } : t)));
  };

  const removeTask = (taskId: string) => {
    if (editingTaskId === taskId) {
      setEditingTaskId(null);
    }
    commitDraftTasks((prev) => prev.filter((t) => t.id !== taskId));
  };

  const weekNumbers = isMultiWeek ? Array.from({ length: weeksCount }, (_, idx) => idx + 1) : [1];

  const activeWeekTasks = isMultiWeek
    ? draftTasks.filter((task) => task.weekNumber === selectedWeekFilter)
    : draftTasks;

  const editingTask = editingTaskId
    ? (draftTasks.find((task) => task.id === editingTaskId) ?? null)
    : null;

  const headingText = isMultiWeek
    ? `Bản nháp lộ trình ${weeksCount} tuần`
    : 'Lịch đề xuất 7 ngày (tối đa 1 bài/ngày)';

  const confirmDisabled = draftTasks.length === 0 || busy || Boolean(warningBanner);

  const primaryActionButton =
    requiresLogin && onRequestLoginBeforeActivate ? (
      <Button
        disabled={confirmDisabled}
        className="timetable-confirm-btn"
        onClick={onRequestLoginBeforeActivate}
      >
        Đăng nhập Demo để lưu & kích hoạt
      </Button>
    ) : (
      <Button
        disabled={confirmDisabled}
        className="timetable-confirm-btn"
        onClick={() => onApply(draftTasks)}
      >
        <Check size={16} aria-hidden="true" />
        {busy ? 'Đang lưu lộ trình...' : confirmLabel}
      </Button>
    );

  return (
    <section
      aria-label={isMultiWeek ? `Xem trước lộ trình ${weeksCount} tuần` : 'Xem trước lịch 7 ngày'}
      className="mobile-stack timetable-preview-shell"
    >
      <Card className="timetable-preview-header">
        <div className="progress-card-head">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
            <CalendarDays size={18} color="#0284c7" aria-hidden="true" />
            <h2 style={{ fontSize: '1.05rem', fontWeight: 800 }}>{headingText}</h2>
          </div>
          <Badge tone="info">{draftTasks.length} buổi</Badge>
        </div>

        <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
          Thời khóa biểu thực hành linh hoạt trong ngày — chạm biểu tượng bút nếu muốn đổi ngày hoặc
          thời lượng.
        </p>

        {companionSummary.length > 0 ? (
          <p style={{ fontSize: '0.78rem', color: '#0369a1', fontWeight: 700 }}>
            {companionSummary.map((item) => item.value).join(' · ')}
          </p>
        ) : null}

        {externalSummaryNote ? (
          <p className="understand-hint" style={{ fontSize: '0.78rem' }}>
            {externalSummaryNote}
          </p>
        ) : null}
      </Card>

      {warningBanner ? (
        <Card className="understand-error-banner" aria-live="polite">
          <div
            role="alert"
            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}
          >
            <AlertCircle size={16} aria-hidden="true" />
            <span>{warningBanner}</span>
            {onRefreshDraft ? (
              <Button variant="secondary" onClick={onRefreshDraft}>
                <RefreshCw size={14} aria-hidden="true" />
                Tạo lại bản nháp mới
              </Button>
            ) : null}
          </div>
        </Card>
      ) : null}

      {errorBanner ? (
        <Card className="understand-error-banner">
          <div role="alert" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <AlertCircle size={16} aria-hidden="true" />
            <span>{errorBanner}</span>
          </div>
        </Card>
      ) : null}

      {isMultiWeek ? (
        <div
          className="timetable-week-tabs"
          role="tablist"
          aria-label="Chọn tuần trong thời khóa biểu"
        >
          {weekNumbers.map((weekNum) => {
            const count = draftTasks.filter((t) => t.weekNumber === weekNum).length;
            const active = selectedWeekFilter === weekNum;
            return (
              <button
                key={weekNum}
                type="button"
                role="tab"
                aria-selected={active}
                aria-label={`Tuần ${weekNum} (${count})`}
                className={`timetable-week-tab ${active ? 'timetable-week-tab--active' : ''}`}
                onClick={() => setSelectedWeekFilter(weekNum)}
              >
                T{weekNum} ({count})
              </button>
            );
          })}
        </div>
      ) : null}

      {draftTasks.length === 0 ? (
        <Card>
          <p role="alert" style={{ fontSize: '0.92rem', color: 'var(--text-secondary)' }}>
            {isMultiWeek
              ? 'Không thể kích hoạt lịch trống — hãy giữ ít nhất 1 buổi tập hoặc quay lại chọn mục tiêu khác.'
              : 'Chưa có bài thực hành tương ứng được lên lịch. Bố mẹ vẫn có thể áp dụng hồ sơ để xem học liệu tham khảo và tự thêm bài sau.'}
          </p>
        </Card>
      ) : (
        <div
          className="timetable-board"
          role="region"
          aria-label={`Thời khóa biểu Tuần ${selectedWeekFilter}`}
        >
          {WEEKDAYS.map((dayFullLabel, dayIdx) => {
            const dayTasks = activeWeekTasks
              .filter((task) => task.dayIndex === dayIdx)
              .sort((a, b) => SLOT_ORDER[a.slot] - SLOT_ORDER[b.slot]);
            const dayShort = WEEKDAY_SHORT_LABELS[dayIdx] ?? dayFullLabel;

            return (
              <div
                key={dayFullLabel}
                className={`timetable-day-tile ${
                  dayTasks.length === 0 ? 'timetable-day-tile--empty' : ''
                }`}
              >
                <div className="timetable-day-tile__head">
                  <span className="timetable-day-badge__chip">{dayShort}</span>
                  <span className="timetable-day-badge__name">{dayFullLabel}</span>
                </div>

                <div className="timetable-day-cells">
                  {dayTasks.length === 0 ? (
                    <span className="timetable-day-rest">Nghỉ · Tự do</span>
                  ) : (
                    dayTasks.map((task) => {
                      const slotMeta = TIME_SLOTS.find((s) => s.key === task.slot);
                      return (
                        <div key={task.id} className="timetable-session-chip">
                          <div className="timetable-session-chip__meta">
                            <span className="timetable-duration-pill">
                              <Clock size={11} aria-hidden="true" />
                              {task.durationMinutes}p
                            </span>
                            <span className="timetable-slot-pill">
                              {slotMeta ? `Buổi ${slotMeta.label}` : 'Linh hoạt'}
                            </span>
                          </div>

                          <strong className="timetable-session-chip__title">{task.title}</strong>

                          <div className="timetable-session-chip__actions">
                            <button
                              type="button"
                              className="timetable-icon-btn"
                              aria-label={`Chỉnh buổi ${task.title}`}
                              onClick={() => setEditingTaskId(task.id)}
                            >
                              <Pencil size={13} aria-hidden="true" />
                              <span>Chỉnh</span>
                            </button>
                            <button
                              type="button"
                              className="timetable-icon-btn timetable-icon-btn--danger"
                              aria-label={`Xóa buổi ${task.title}`}
                              onClick={() => removeTask(task.id)}
                            >
                              <Trash2 size={13} aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="timetable-footer-actions">
        {onCancel ? (
          <Button variant="secondary" onClick={onCancel}>
            Quay lại
          </Button>
        ) : null}
        {primaryActionButton}
      </div>

      <Modal
        isOpen={Boolean(editingTask)}
        variant="sheet"
        title={editingTask ? `Chỉnh: ${editingTask.title}` : 'Chỉnh buổi tập'}
        onClose={() => setEditingTaskId(null)}
      >
        {editingTask ? (
          <div className="mobile-stack">
            <label className="activity-log-field">
              <span className="activity-log-field__label">Ngày trong tuần</span>
              <select
                aria-label={`Ngày tập ${editingTask.title}`}
                className="activity-note-input"
                value={editingTask.dayIndex}
                onChange={(e) => updateTask(editingTask.id, { dayIndex: Number(e.target.value) })}
              >
                {WEEKDAYS.map((dayOption, optIdx) => (
                  <option key={dayOption} value={optIdx}>
                    {dayOption}
                  </option>
                ))}
              </select>
            </label>

            <label className="activity-log-field">
              <span className="activity-log-field__label">Khung giờ gợi ý</span>
              <select
                aria-label={`Khung giờ buổi ${editingTask.title}`}
                className="activity-note-input"
                value={editingTask.slot}
                onChange={(e) => updateTask(editingTask.id, { slot: e.target.value as TimeSlot })}
              >
                {TIME_SLOTS.map((slotMeta) => (
                  <option key={slotMeta.key} value={slotMeta.key}>
                    Buổi {slotMeta.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="activity-log-field">
              <span className="activity-log-field__label">Thời lượng (phút)</span>
              <input
                aria-label={`Thời lượng (phút) ${editingTask.title}`}
                type="number"
                min={5}
                max={45}
                className="activity-note-input"
                value={editingTask.durationMinutes}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  if (Number.isFinite(val) && val >= 5 && val <= 45) {
                    updateTask(editingTask.id, { durationMinutes: Math.round(val) });
                  }
                }}
              />
            </label>

            <div className="understand-section-form__actions">
              <Button onClick={() => setEditingTaskId(null)}>Xong</Button>
            </div>
          </div>
        ) : null}
      </Modal>
    </section>
  );
}
