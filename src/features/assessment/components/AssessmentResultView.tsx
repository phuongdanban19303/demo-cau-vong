import { useState } from 'react';
import { AlertCircle, ArrowLeft, ArrowRight, Check, HeartPulse, Sparkles } from 'lucide-react';
import { Badge, Button, Card, Modal } from '@/components/ui';
import type { GoalDefinition, RecommendationMatch } from '@/types/care';

export interface AssessmentResultViewProps {
  matches: RecommendationMatch[];
  selectedGoalIds: string[];
  validationMessage?: string;
  onToggleGoal: (goal: GoalDefinition) => void;
  onPromotePriority?: (goal: GoalDefinition, replaceSlotIndex?: 0 | 1) => void;
  onBack: () => void;
  onNext: () => void;
}

export function AssessmentResultView({
  matches,
  selectedGoalIds,
  validationMessage,
  onToggleGoal,
  onPromotePriority,
  onBack,
  onNext,
}: AssessmentResultViewProps) {
  const [pendingReplaceGoal, setPendingReplaceGoal] = useState<GoalDefinition | null>(null);
  // Deduplicate by goal ID while preserving rationale and matched symptoms
  const byGoalId = new Map<string, RecommendationMatch>();
  for (const match of matches) {
    const existing = byGoalId.get(match.goal.id);
    if (!existing) {
      byGoalId.set(match.goal.id, match);
    } else {
      byGoalId.set(match.goal.id, {
        ...existing,
        matchedSymptoms: Array.from(
          new Set([...existing.matchedSymptoms, ...match.matchedSymptoms])
        ),
        materialIds: Array.from(new Set([...existing.materialIds, ...match.materialIds])),
        activityIds: Array.from(new Set([...existing.activityIds, ...match.activityIds])),
      });
    }
  }

  const allMatches = Array.from(byGoalId.values());
  const skillMatches = allMatches.filter((m) => m.goal.category === 'skill');
  const healthMatches = allMatches.filter((m) => m.goal.category === 'health-monitoring');
  const priorityCount = Math.min(2, selectedGoalIds.length);
  const secondaryCount = Math.max(0, selectedGoalIds.length - 2);

  return (
    <section aria-label="Kết quả quan sát và mục tiêu gợi ý" className="mobile-stack">
      <Card>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
          <div className="progress-card-head">
            <h2 style={{ fontSize: '1.15rem', fontWeight: 800 }}>
              Kết quả gợi ý mục tiêu &amp; học liệu
            </h2>
            <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
              <Badge tone="success">Ưu tiên tuần này: {priorityCount}/2</Badge>
              {secondaryCount > 0 ? (
                <Badge tone="info">Theo dõi thêm: {secondaryCount}</Badge>
              ) : null}
            </div>
          </div>
          <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)' }}>
            Chọn <strong>1–2 mục tiêu kỹ năng ưu tiên</strong> để xếp lịch nhẹ nhàng cho tuần này.
            Nếu muốn chọn thêm từ mục tiêu thứ 3 trở đi, hệ thống sẽ xếp vào nhóm{' '}
            <strong>Theo dõi thêm</strong> (không giới hạn) để sẵn sàng trong Học liệu &amp; bổ sung
            vào lịch khi bé quen nhịp.
          </p>
        </div>

        <div className="inline-note" role="note">
          <AlertCircle size={16} color="#0284c7" aria-hidden="true" />
          <span>
            Kết quả dựa trên quan sát gia đình để sắp xếp bài phù hợp — không phải chẩn đoán hay
            phân loại mức độ bệnh.
          </span>
        </div>
      </Card>

      {skillMatches.length === 0 && healthMatches.length === 0 ? (
        <Card>
          <p style={{ fontSize: '0.94rem', color: 'var(--text-secondary)' }}>
            Chưa có dấu hiệu cụ thể nào được chọn là Thường xuyên hoặc Thỉnh thoảng. Bố mẹ có thể
            quay lại bổ sung quan sát, hoặc chọn 1 mục tiêu cơ bản bên dưới nếu muốn thử một bài
            tương tác nhẹ nhàng.
          </p>
        </Card>
      ) : null}

      {skillMatches.map((match) => {
        const selectedIndex = selectedGoalIds.indexOf(match.goal.id);
        const isSelected = selectedIndex >= 0;
        const isPriority = selectedIndex >= 0 && selectedIndex < 2;
        const isSecondary = selectedIndex >= 2;

        return (
          <Card key={match.goal.id} selected={isSelected}>
            <div className="progress-card-head">
              <Badge tone={isPriority ? 'success' : isSecondary ? 'info' : 'neutral'}>
                <Sparkles size={13} aria-hidden="true" />
                {isPriority
                  ? `Ưu tiên tuần này (#${selectedIndex + 1})`
                  : isSecondary
                    ? 'Theo dõi thêm'
                    : 'Mục tiêu kỹ năng'}
              </Badge>
              <Badge tone="neutral">
                Đo theo {match.goal.measurementUnit} ({match.goal.difficultyLabel})
              </Badge>
            </div>

            <h3 style={{ fontSize: '1.05rem', fontWeight: 800 }}>{match.goal.title}</h3>
            <p style={{ fontSize: '0.92rem', color: 'var(--text-primary)' }}>
              <strong>Vì sao gợi ý:</strong> {match.rationale}
            </p>
            {match.matchedSymptoms.length > 0 ? (
              <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                <strong>Dấu hiệu liên quan:</strong> {match.matchedSymptoms.join(', ')}
              </p>
            ) : null}
            <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
              <strong>Tiêu chí quan sát:</strong> {match.goal.passCriteria}
            </p>
            <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
              <strong>Điều kiện hỗ trợ thông thường:</strong> {match.goal.usualSupportCondition}
            </p>

            <div className="mobile-card-actions">
              <Button
                variant={isPriority ? 'primary' : 'secondary'}
                className={isSecondary ? 'btn-eval' : undefined}
                aria-pressed={isSelected}
                onClick={() => onToggleGoal(match.goal)}
              >
                <Check size={16} aria-hidden="true" />
                {isPriority
                  ? 'Đã chọn mục tiêu ưu tiên'
                  : isSecondary
                    ? 'Đã thêm theo dõi'
                    : selectedGoalIds.length < 2
                      ? 'Chọn mục tiêu ưu tiên'
                      : 'Thêm vào theo dõi thêm'}
              </Button>
              {isSecondary && onPromotePriority ? (
                <Button
                  variant="secondary"
                  onClick={() => {
                    if (selectedGoalIds.length >= 2) {
                      setPendingReplaceGoal(match.goal);
                    } else {
                      onPromotePriority(match.goal);
                    }
                  }}
                >
                  Đưa lên ưu tiên tuần này
                </Button>
              ) : null}
            </div>
          </Card>
        );
      })}

      {healthMatches.length > 0 ? (
        <Card className="mobile-priority-card--pending">
          <div className="progress-card-head">
            <Badge tone="warning">
              <HeartPulse size={14} aria-hidden="true" />
              Theo dõi sức khỏe (tách riêng với bài luyện)
            </Badge>
          </div>
          {healthMatches.map((match) => (
            <div
              key={match.goal.id}
              style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}
            >
              <strong style={{ fontSize: '1rem' }}>{match.goal.title}</strong>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                <strong>Vì sao gợi ý:</strong> {match.rationale}
              </p>
              <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                {match.goal.usualSupportCondition}
              </p>
            </div>
          ))}
        </Card>
      ) : null}

      {validationMessage ? (
        <p className="error-text" role="alert">
          {validationMessage}
        </p>
      ) : null}

      <div className="step-footer">
        <Button variant="secondary" onClick={onBack}>
          <ArrowLeft size={16} aria-hidden="true" />
          Quay lại câu hỏi
        </Button>
        <Button onClick={onNext}>
          Tiếp tục: Học liệu &amp; Lịch tập ({selectedGoalIds.length}/2)
          <ArrowRight size={16} aria-hidden="true" />
        </Button>
      </div>
      <Modal
        isOpen={Boolean(pendingReplaceGoal)}
        title="Chọn mục tiêu ưu tiên cần thay thế"
        onClose={() => setPendingReplaceGoal(null)}
      >
        {pendingReplaceGoal && onPromotePriority ? (
          <div className="mobile-stack">
            <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)' }}>
              Bạn muốn đưa <strong>“{pendingReplaceGoal.title}”</strong> lên{' '}
              <strong>Ưu tiên tuần này</strong> thay cho mục tiêu nào?
            </p>
            <div className="mobile-stack" style={{ gap: '0.55rem' }}>
              {selectedGoalIds.slice(0, 2).map((pId, idx) => {
                const pGoal = skillMatches.find((m) => m.goal.id === pId)?.goal;
                return (
                  <Button
                    key={pId}
                    variant="secondary"
                    className="btn-eval"
                    onClick={() => {
                      onPromotePriority(pendingReplaceGoal, idx === 0 ? 0 : 1);
                      setPendingReplaceGoal(null);
                    }}
                  >
                    Thay cho Ưu tiên #{idx + 1}: {pGoal?.title ?? pId}
                  </Button>
                );
              })}
            </div>
            <div className="mobile-card-actions" style={{ justifyContent: 'flex-end' }}>
              <Button variant="secondary" onClick={() => setPendingReplaceGoal(null)}>
                Hủy
              </Button>
            </div>
          </div>
        ) : null}
      </Modal>
    </section>
  );
}
