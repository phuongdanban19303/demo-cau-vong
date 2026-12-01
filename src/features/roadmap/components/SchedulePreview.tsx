import { useState } from 'react';
import { CalendarDays, Check, Clock, Trash2 } from 'lucide-react';
import { Badge, Button, Card } from '@/components/ui';
import { TIME_SLOTS, WEEKDAYS } from '../data/roadmaps.data';
import type { TimeSlot, TimetableTask } from '../types/roadmap.types';

export interface SchedulePreviewProps {
  initialTasks: TimetableTask[];
  preferredSlots: TimeSlot[];
  onApply: (tasks: TimetableTask[]) => void;
  onCancel?: () => void;
}

export function SchedulePreview({
  initialTasks,
  preferredSlots,
  onApply,
  onCancel,
}: SchedulePreviewProps) {
  const [draftTasks, setDraftTasks] = useState<TimetableTask[]>(initialTasks);

  const updateTask = (taskId: string, patch: Partial<TimetableTask>) => {
    setDraftTasks((prev) => prev.map((t) => (t.id === taskId ? { ...t, ...patch } : t)));
  };

  const removeTask = (taskId: string) => {
    setDraftTasks((prev) => prev.filter((t) => t.id !== taskId));
  };

  const slotLabelText =
    preferredSlots.length > 0
      ? preferredSlots.map((s) => TIME_SLOTS.find((item) => item.key === s)?.label ?? s).join(', ')
      : 'Buổi tối';

  return (
    <section aria-label="Xem trước lịch 7 ngày" className="mobile-stack">
      <Card>
        <div className="progress-card-head">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <CalendarDays size={19} color="#0284c7" aria-hidden="true" />
            <h2 style={{ fontSize: '1.1rem', fontWeight: 800 }}>
              Lịch đề xuất 7 ngày (tối đa 1 bài/ngày)
            </h2>
          </div>
          <Badge tone="info">Khung giờ ưu tiên: {slotLabelText}</Badge>
        </div>
        <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
          Bố mẹ có thể sửa ngày, buổi hoặc thời lượng trước khi áp dụng. Lịch hiện tại chỉ cập nhật
          sau khi bấm Áp dụng lịch.
        </p>
      </Card>

      {draftTasks.length === 0 ? (
        <Card>
          <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)' }}>
            Chưa có bài thực hành tương ứng được lên lịch. Bố mẹ vẫn có thể áp dụng hồ sơ để xem học
            liệu tham khảo và tự thêm bài sau.
          </p>
        </Card>
      ) : (
        <div className="mobile-stack">
          {draftTasks.map((task) => (
            <Card key={task.id}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <div className="progress-card-head">
                  <strong style={{ fontSize: '1rem' }}>{task.title}</strong>
                  <Button
                    variant="secondary"
                    aria-label={`Xóa buổi ${task.title}`}
                    onClick={() => removeTask(task.id)}
                  >
                    <Trash2 size={15} aria-hidden="true" />
                  </Button>
                </div>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
                    gap: '0.6rem',
                  }}
                >
                  <label className="activity-log-field">
                    <span className="activity-log-field__label">Ngày trong tuần</span>
                    <select
                      aria-label={`Ngày tập ${task.title}`}
                      className="activity-note-input"
                      value={task.dayIndex}
                      onChange={(e) => updateTask(task.id, { dayIndex: Number(e.target.value) })}
                    >
                      {WEEKDAYS.map((dayLabel, idx) => (
                        <option key={dayLabel} value={idx}>
                          {dayLabel}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="activity-log-field">
                    <span className="activity-log-field__label">Khung giờ buổi</span>
                    <select
                      aria-label={`Khung giờ buổi ${task.title}`}
                      className="activity-note-input"
                      value={task.slot}
                      onChange={(e) => updateTask(task.id, { slot: e.target.value as TimeSlot })}
                    >
                      {TIME_SLOTS.map((slotMeta) => (
                        <option key={slotMeta.key} value={slotMeta.key}>
                          Buổi {slotMeta.label}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="activity-log-field">
                    <span className="activity-log-field__label">
                      <Clock size={13} aria-hidden="true" /> Thời lượng (phút)
                    </span>
                    <input
                      aria-label={`Thời lượng (phút) ${task.title}`}
                      type="number"
                      min={5}
                      max={45}
                      className="activity-note-input"
                      value={task.durationMinutes}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        if (Number.isFinite(val) && val >= 5 && val <= 45) {
                          updateTask(task.id, { durationMinutes: Math.round(val) });
                        }
                      }}
                    />
                  </label>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <div className="step-footer">
        {onCancel ? (
          <Button variant="secondary" onClick={onCancel}>
            Quay lại
          </Button>
        ) : null}
        <Button onClick={() => onApply(draftTasks)}>
          <Check size={16} aria-hidden="true" />
          Áp dụng lịch
        </Button>
      </div>
    </section>
  );
}
