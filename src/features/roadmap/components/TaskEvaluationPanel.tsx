import { useState } from 'react';
import { Check } from 'lucide-react';
import {
  getActivityForTask,
  getSkillGroupById,
  type ActivitySessionLog,
  type SkillGroupId,
  type SupportLevel,
} from '@/features/activities';
import type { ProblemId } from '@/features/assessment';
import { Badge, Button, ImeInput } from '@/components/ui';
import type { TimetableTask } from '../types/roadmap.types';
import { getThreeLevelMeta, THREE_LEVEL_OPTIONS } from '../services/taskEvaluation';

const PROBLEM_TO_SKILL_GROUP: Record<ProblemId, { id: SkillGroupId; title: string }> = {
  communication: { id: 'comm-language', title: 'Giao tiếp và ngôn ngữ' },
  repetitive: { id: 'social-play', title: 'Hành vi lặp lại & chuyển tiếp' },
  sensory: { id: 'self-care', title: 'Điều hòa cảm giác & tự lập' },
  'feeding-gi': { id: 'self-care', title: 'Ăn uống & sinh hoạt hằng ngày' },
  'emotion-sleep': { id: 'social-play', title: 'Cảm xúc & giấc ngủ' },
  'loud-force': { id: 'self-care', title: 'Điều chỉnh âm lượng & lực tay' },
  'self-injury': { id: 'social-play', title: 'An toàn & Hạ nhiệt' },
};

export interface TaskEvaluationSummaryProps {
  log: ActivitySessionLog;
}

export function TaskEvaluationSummary({ log }: TaskEvaluationSummaryProps) {
  const levelMeta = getThreeLevelMeta(log.supportLevel);
  return (
    <div className="task-eval-summary">
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', alignItems: 'center' }}>
        <Badge tone={levelMeta.tone}>{levelMeta.label}</Badge>
      </div>
      {log.note?.trim() ? (
        <p style={{ fontSize: '0.86rem', color: 'var(--text-primary)', lineHeight: 1.4 }}>
          {log.note.trim()}
        </p>
      ) : null}
    </div>
  );
}

export interface TaskEvaluationPanelProps {
  task: TimetableTask;
  existingLog?: ActivitySessionLog;
  embedded?: boolean;
  onSave: (log: ActivitySessionLog) => void;
  onCancel?: () => void;
}

/**
 * Streamlined 3-level effectiveness evaluation panel with optional brief parent note.
 */
export function TaskEvaluationPanel({
  task,
  existingLog,
  embedded = false,
  onSave,
  onCancel,
}: TaskEvaluationPanelProps) {
  const linkedActivity = getActivityForTask(task);
  const [selectedLevel, setSelectedLevel] = useState<SupportLevel | null>(
    existingLog?.supportLevel ?? null
  );
  const [note, setNote] = useState(existingLog?.note ?? '');
  const [error, setError] = useState('');

  const handleSave = () => {
    if (!selectedLevel) {
      setError('Hãy chọn 1 trong 3 mức độ hiệu quả của con.');
      return;
    }

    const levelMeta = getThreeLevelMeta(selectedLevel);
    const trimmedNote = note.trim();
    const fallbackGroup = PROBLEM_TO_SKILL_GROUP[task.problemId];
    const linkedGroup = linkedActivity ? getSkillGroupById(linkedActivity.groupId) : undefined;
    const nowIso = new Date().toISOString();

    const log: ActivitySessionLog = {
      ...(existingLog ?? {}),
      id: existingLog?.id ?? `task-eval-${task.id}`,
      activityId: linkedActivity?.id ?? task.activityId ?? task.materialId,
      activityTitle: task.title,
      activityBadge: linkedActivity?.badgeLabel,
      groupId: linkedActivity?.groupId ?? fallbackGroup.id,
      groupTitle: linkedGroup?.title ?? fallbackGroup.title,
      source: 'roadmap',
      taskId: task.id,
      goalId: task.goalId ?? linkedActivity?.goalId,
      goalVersion: task.goalVersion ?? linkedActivity?.goalVersion,
      practiceAgeGroup: existingLog?.practiceAgeGroup ?? task.practiceAgeGroup,
      completedAt: existingLog?.completedAt ?? nowIso,
      confirmedAt: nowIso,
      supportLevel: selectedLevel,
      summaryText: trimmedNote ? `${levelMeta.label}: ${trimmedNote}` : levelMeta.label,
      note: trimmedNote || undefined,
    };

    setError('');
    onSave(log);
  };

  return (
    <div className={`task-eval-panel ${embedded ? 'task-eval-panel--embedded' : ''}`}>
      {!embedded ? (
        <div className="task-eval-panel__head">
          <strong>Đánh giá buổi tập: {task.title}</strong>
        </div>
      ) : null}

      <div className="activity-log-field">
        <span className="activity-log-field__label">Mức độ hiệu quả sau khi áp dụng</span>
        <div className="eval-three-levels" role="group" aria-label="Chọn 1 trong 3 mức độ hiệu quả">
          {THREE_LEVEL_OPTIONS.map((opt) => {
            const active = selectedLevel === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                aria-pressed={active}
                className={`eval-level-btn eval-level-btn--${opt.value} ${
                  active ? 'eval-level-btn--active' : ''
                }`}
                onClick={() => {
                  setSelectedLevel(opt.value);
                  setError('');
                }}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      <label className="activity-log-field">
        <span className="activity-log-field__label">Ghi chú ngắn (tùy chọn)</span>
        <ImeInput
          type="text"
          className="activity-note-input obs-form-input"
          placeholder="Ví dụ: Con chịu thử 1 miếng cà rốt..."
          value={note}
          onValueChange={(nextNote) => {
            setNote(nextNote);
            setError('');
          }}
        />
      </label>

      {error ? (
        <p className="error-text" role="alert">
          {error}
        </p>
      ) : null}

      <div className="obs-form-actions">
        {onCancel ? (
          <Button variant="secondary" onClick={onCancel}>
            Đóng
          </Button>
        ) : null}
        <Button onClick={handleSave} className="obs-form-submit-btn">
          <Check size={16} aria-hidden="true" />
          Lưu đánh giá
        </Button>
      </div>
    </div>
  );
}
