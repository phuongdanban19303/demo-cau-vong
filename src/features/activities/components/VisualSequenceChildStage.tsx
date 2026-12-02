import { ArrowRight, Check, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui';
import type { GuideStepItem } from '../types/activity.types';

export interface VisualSequenceChildStageProps {
  childMode: boolean;
  prompt: string;
  steps: GuideStepItem[];
  arrangedStepIds: string[];
  onToggleStepInOrder: (stepId: string) => void;
  onResetOrder: () => void;
  onFinish: () => void;
}

export function VisualSequenceChildStage({
  childMode,
  prompt,
  steps,
  arrangedStepIds,
  onToggleStepInOrder,
  onResetOrder,
  onFinish,
}: VisualSequenceChildStageProps) {
  const totalCount = steps.length;
  const arrangedCount = arrangedStepIds.length;
  const isComplete = arrangedCount >= totalCount && totalCount > 0;
  const isExactExpectedOrder =
    isComplete && steps.every((step, idx) => arrangedStepIds[idx] === step.id);

  return (
    <div className="activity-child-stage">
      <h2 className="activity-child-prompt">{prompt}</h2>
      <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)', textAlign: 'center' }}>
        Chạm từng thẻ theo thứ tự con muốn chuẩn bị trước khi ngủ: Đã xếp {arrangedCount}/
        {totalCount} bước.
      </p>

      <div className="activity-three-preview" role="group" aria-label="Chuỗi bước chuẩn bị đi ngủ">
        {steps.map((step) => {
          const orderIndex = arrangedStepIds.indexOf(step.id);
          const isPicked = orderIndex >= 0;
          return (
            <button
              key={step.id}
              type="button"
              aria-pressed={isPicked}
              className={`activity-card activity-card--interactive ${isPicked ? 'activity-card--selected' : ''}`}
              onClick={() => onToggleStepInOrder(step.id)}
            >
              <img src={step.image} alt={step.alt} className="activity-card__img" />
              <span className="activity-card__label">{step.title}</span>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                {step.caption}
              </span>
              {isPicked ? (
                <span className="activity-card__picked">
                  <Check size={14} aria-hidden="true" />
                  Bước {orderIndex + 1}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>

      {arrangedCount > 0 ? (
        <div
          style={{
            display: 'flex',
            gap: '0.6rem',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Button variant="secondary" onClick={onResetOrder}>
            <RotateCcw size={15} aria-hidden="true" />
            Xếp lại
          </Button>
        </div>
      ) : null}

      {isComplete ? (
        <div className="activity-instruction-box" role="status">
          <strong>
            {isExactExpectedOrder
              ? `Đã xếp đủ ${totalCount} bước chuẩn bị đi ngủ theo đúng trình tự êm dịu!`
              : `Đã xếp đủ ${totalCount} bước chuẩn bị đi ngủ. Tối nay bố mẹ cùng con thực hành ngoài đời nhé!`}
          </strong>
        </div>
      ) : null}

      {isComplete || childMode ? (
        <div className="activity-child-confirm">
          <Button className="activity-start-btn" onClick={onFinish}>
            {childMode ? 'Xong lượt chơi' : 'Chuyển sang bước phụ huynh'}
            <ArrowRight size={17} aria-hidden="true" />
          </Button>
        </div>
      ) : null}
    </div>
  );
}
