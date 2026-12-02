import { useState } from 'react';
import { Check } from 'lucide-react';
import {
  calculateMeasurement,
  getActivityForTask,
  getSkillGroupById,
  SessionReviewForm,
  type ActivitySessionLog,
  type SkillGroupId,
  type SupportLevel,
} from '@/features/activities';
import type { ProblemId } from '@/features/assessment';
import type { SessionMeasurement } from '@/types/care';
import { Badge, Button, ImeInput } from '@/components/ui';
import type { TimetableTask } from '../types/roadmap.types';

const PROBLEM_TO_SKILL_GROUP: Record<ProblemId, { id: SkillGroupId; title: string }> = {
  communication: { id: 'comm-language', title: 'Giao tiếp và ngôn ngữ' },
  repetitive: { id: 'social-play', title: 'Hành vi lặp lại & chuyển tiếp' },
  sensory: { id: 'self-care', title: 'Điều hòa cảm giác & tự lập' },
  'feeding-gi': { id: 'self-care', title: 'Ăn uống & sinh hoạt hằng ngày' },
  'emotion-sleep': { id: 'social-play', title: 'Cảm xúc & giấc ngủ' },
};

export interface TaskEvaluationSummaryProps {
  log: ActivitySessionLog;
}

export function TaskEvaluationSummary({ log }: TaskEvaluationSummaryProps) {
  const measurement = log.measurement;
  let summary = null;
  if (measurement) {
    try {
      summary = calculateMeasurement(measurement);
    } catch {
      summary = null;
    }
  }

  return (
    <div className="task-eval-summary">
      {measurement && summary ? (
        summary.hasEnoughData ? (
          <>
            <div className="eval-progress-track" aria-hidden="true">
              <div
                className="eval-progress-seg eval-progress-seg--ind"
                style={{ width: `${summary.independentRate ?? 0}%` }}
              />
              <div
                className="eval-progress-seg eval-progress-seg--sup"
                style={{
                  width: `${Math.max(
                    0,
                    (summary.achievedWithSupportRate ?? 0) - (summary.independentRate ?? 0)
                  )}%`,
                }}
              />
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
              <Badge tone="success">
                Tự làm: {summary.independentRate}% ({summary.independentCount}/{summary.validCount}{' '}
                {measurement.unitLabel})
              </Badge>
              <Badge tone="info">
                Đạt gồm hỗ trợ: {summary.achievedWithSupportRate}% (
                {summary.independentCount + summary.supportedCount}/{summary.validCount}{' '}
                {measurement.unitLabel})
              </Badge>
            </div>
            {summary.unobservedCount > 0 ? (
              <span className="eval-preview-formula">
                Chưa quan sát: {summary.unobservedCount} {measurement.unitLabel} (không đưa vào mẫu
                số)
              </span>
            ) : null}
          </>
        ) : (
          <Badge tone="neutral">
            Chưa đủ dữ liệu (0 {measurement.unitLabel} hợp lệ được quan sát)
          </Badge>
        )
      ) : null}
      <p style={{ fontSize: '0.88rem', color: 'var(--text-primary)', lineHeight: 1.45 }}>
        <strong>Con đã làm được:</strong> {log.note || log.summaryText}
      </p>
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

export function TaskEvaluationPanel({
  task,
  existingLog,
  embedded = false,
  onSave,
  onCancel,
}: TaskEvaluationPanelProps) {
  const linkedActivity = getActivityForTask(task);
  const hasSubSteps = Boolean(linkedActivity?.subSteps && linkedActivity.subSteps.length >= 2);
  const measurementMode: 'counts' | 'steps' =
    existingLog?.measurement?.mode ??
    linkedActivity?.measurementMode ??
    (hasSubSteps ? 'steps' : 'counts');
  const measurementUnit =
    existingLog?.measurement?.unitLabel ??
    linkedActivity?.measurementUnit ??
    (measurementMode === 'steps' ? 'bước' : 'lượt');

  const [note, setNote] = useState(existingLog?.note ?? '');
  const [draftMeasurement, setDraftMeasurement] = useState<SessionMeasurement | null>(
    existingLog?.measurement ?? null
  );
  const [hasInvalidCounts, setHasInvalidCounts] = useState(false);
  const [error, setError] = useState('');

  const handleSave = () => {
    if (hasInvalidCounts) {
      setError('Vui lòng nhập số nguyên không âm hợp lệ cho các ô đo lường.');
      return;
    }

    const trimmedNote = note.trim();
    if (!trimmedNote && !draftMeasurement) {
      setError('Hãy ghi điều con đã làm được hoặc nhập số lượt/bước đo lường.');
      return;
    }

    const summary = draftMeasurement ? calculateMeasurement(draftMeasurement) : null;
    let supportLevel: SupportLevel = 'prompted';
    if (summary && summary.hasEnoughData) {
      if (summary.independentCount === summary.validCount) {
        supportLevel = 'independent';
      } else if (summary.independentCount + summary.supportedCount > 0) {
        supportLevel = 'prompted';
      } else {
        supportLevel = 'not-done';
      }
    } else if (!trimmedNote) {
      supportLevel = 'not-done';
    }

    const fallbackGroup = PROBLEM_TO_SKILL_GROUP[task.problemId];
    const linkedGroup = linkedActivity ? getSkillGroupById(linkedActivity.groupId) : undefined;
    const nowIso = new Date().toISOString();

    const summaryText =
      summary && summary.hasEnoughData
        ? trimmedNote
          ? `${trimmedNote} — Tự làm ${summary.independentRate}% (${summary.independentCount}/${summary.validCount} ${draftMeasurement!.unitLabel})`
          : `${task.title} — Tự làm ${summary.independentRate}% (${summary.independentCount}/${summary.validCount} ${draftMeasurement!.unitLabel})`
        : trimmedNote || `${task.title} — Chưa đủ dữ liệu đánh giá`;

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
      completedAt: existingLog?.completedAt ?? nowIso,
      confirmedAt: nowIso,
      supportLevel,
      summaryText,
      note: trimmedNote || undefined,
      measurement: draftMeasurement ?? undefined,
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

      <label className="activity-log-field">
        <span className="activity-log-field__label">Con đã làm được gì trong buổi này?</span>
        <ImeInput
          type="text"
          className="activity-note-input obs-form-input"
          placeholder="Ví dụ: Con tự chọn thẻ 2 lần, 1 lần cần mẹ chỉ tay gợi ý"
          value={note}
          onValueChange={(nextNote) => {
            setNote(nextNote);
            setError('');
          }}
        />
      </label>

      <SessionReviewForm
        mode={measurementMode}
        unitLabel={measurementUnit}
        initialMeasurement={existingLog?.measurement}
        initialSteps={(linkedActivity?.subSteps ?? []).map((sub) => ({
          id: sub.id,
          label: sub.label,
          status: 'unobserved' as const,
        }))}
        hideActions
        onChange={(next, invalid) => {
          setDraftMeasurement(next);
          setHasInvalidCounts(invalid);
          if (!invalid) {
            setError('');
          }
        }}
        onSubmit={() => {}}
      />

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
