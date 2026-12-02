import { useState, type FormEvent } from 'react';
import { Button, Modal } from '@/components/ui';
import { FEEDING_METHOD_LABELS, TIME_SLOTS, WEEKDAYS } from '../data/roadmaps.data';
import type { FeedingMethodId, TimeSlot, TimetableTask } from '../types/roadmap.types';

export interface TaskEditorModalProps {
  isOpen: boolean;
  mode: 'create' | 'edit';
  weekNumber: number;
  initialTask?: TimetableTask | null;
  defaultDayIndex: number;
  onClose: () => void;
  onSaveCreate: (task: Omit<TimetableTask, 'id' | 'completed'>) => void;
  onSaveEdit: (task: TimetableTask) => void;
}

const FEEDING_METHOD_IDS: FeedingMethodId[] = [
  'sos-6-steps',
  'food-chaining',
  'meal-structure',
  'gi-fiber',
];

const METHOD_MATERIAL_MAP: Record<FeedingMethodId, string> = {
  'sos-6-steps': 'sol-gi-2',
  'food-chaining': 'sol-gi-3',
  'meal-structure': 'sol-gi-1',
  'gi-fiber': 'sol-gi-1',
};

export function TaskEditorModal({
  isOpen,
  mode,
  weekNumber,
  initialTask,
  defaultDayIndex,
  onClose,
  onSaveCreate,
  onSaveEdit,
}: TaskEditorModalProps) {
  const [title, setTitle] = useState(initialTask?.title ?? '');
  const [targetFood, setTargetFood] = useState(initialTask?.targetFood ?? '');
  const [methodId, setMethodId] = useState<FeedingMethodId>(initialTask?.methodId ?? 'sos-6-steps');
  const [dayIndex, setDayIndex] = useState<number>(initialTask?.dayIndex ?? defaultDayIndex);
  const [slot, setSlot] = useState<TimeSlot>(initialTask?.slot ?? 'evening');
  const [durationMinutes, setDurationMinutes] = useState<number>(
    initialTask?.durationMinutes ?? 15
  );
  const [error, setError] = useState('');

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setError('Vui lòng nhập tên hoạt động hoặc món làm quen.');
      return;
    }

    const methodLabel = FEEDING_METHOD_LABELS[methodId];
    if (mode === 'edit' && initialTask) {
      onSaveEdit({
        ...initialTask,
        title: trimmedTitle,
        targetFood: targetFood.trim() || undefined,
        methodId,
        methodTag: methodLabel,
        materialId:
          initialTask.problemId === 'feeding-gi'
            ? METHOD_MATERIAL_MAP[methodId]
            : initialTask.materialId,
        dayIndex,
        slot,
        durationMinutes,
      });
    } else {
      onSaveCreate({
        problemId: 'feeding-gi',
        materialId: METHOD_MATERIAL_MAP[methodId],
        methodId,
        methodTag: methodLabel,
        targetFood: targetFood.trim() || trimmedTitle,
        weekNumber,
        dayIndex,
        slot,
        title: trimmedTitle,
        goal: `Áp dụng ${methodLabel} nhẹ nhàng theo nhịp hợp tác của con.`,
        durationMinutes,
      });
    }
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      title={mode === 'edit' ? 'Chỉnh sửa hoạt động trên lịch' : 'Tự lên kế hoạch cá nhân cho con'}
      onClose={onClose}
    >
      <form className="auth-form" onSubmit={handleSubmit}>
        <div className="auth-field">
          <label htmlFor="custom-task-title" className="auth-label">
            Tên hoạt động hoặc món làm quen
          </label>
          <input
            id="custom-task-title"
            type="text"
            className="activity-note-input"
            placeholder="Ví dụ: Thử 2 miếng bí đỏ hấp cạnh cơm trắng"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (error) setError('');
            }}
          />
        </div>

        <div className="auth-field">
          <label htmlFor="custom-task-food" className="auth-label">
            Món mục tiêu (tùy chọn)
          </label>
          <input
            id="custom-task-food"
            type="text"
            className="activity-note-input"
            placeholder="Ví dụ: Cà rốt nướng que / Bông cải hấp"
            value={targetFood}
            onChange={(e) => setTargetFood(e.target.value)}
          />
        </div>

        <div className="grid-2">
          <div className="auth-field">
            <label htmlFor="custom-task-method" className="auth-label">
              Phương pháp áp dụng
            </label>
            <select
              id="custom-task-method"
              className="schedule-today-select"
              value={methodId}
              onChange={(e) => setMethodId(e.target.value as FeedingMethodId)}
            >
              {FEEDING_METHOD_IDS.map((id) => (
                <option key={id} value={id}>
                  {FEEDING_METHOD_LABELS[id]}
                </option>
              ))}
            </select>
          </div>

          <div className="auth-field">
            <label htmlFor="custom-task-duration" className="auth-label">
              Thời lượng (phút)
            </label>
            <select
              id="custom-task-duration"
              className="schedule-today-select"
              value={durationMinutes}
              onChange={(e) => setDurationMinutes(Number(e.target.value))}
            >
              {[5, 10, 15, 20].map((mins) => (
                <option key={mins} value={mins}>
                  {mins} phút
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid-2">
          <div className="auth-field">
            <label htmlFor="custom-task-day" className="auth-label">
              Ngày trong tuần
            </label>
            <select
              id="custom-task-day"
              className="schedule-today-select"
              value={dayIndex}
              onChange={(e) => setDayIndex(Number(e.target.value))}
            >
              {WEEKDAYS.map((day, idx) => (
                <option key={day} value={idx}>
                  {day}
                </option>
              ))}
            </select>
          </div>

          <div className="auth-field">
            <label htmlFor="custom-task-slot" className="auth-label">
              Bữa / Khung giờ
            </label>
            <select
              id="custom-task-slot"
              className="schedule-today-select"
              value={slot}
              onChange={(e) => setSlot(e.target.value as TimeSlot)}
            >
              {TIME_SLOTS.map((s) => (
                <option key={s.key} value={s.key}>
                  Buổi {s.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {error ? (
          <p className="error-text" role="alert">
            {error}
          </p>
        ) : null}

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
          <Button variant="secondary" onClick={onClose}>
            Đóng
          </Button>
          <Button type="submit">
            {mode === 'edit' ? 'Lưu thay đổi' : 'Lưu hoạt động vào lịch'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
