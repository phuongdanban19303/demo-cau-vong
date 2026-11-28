import { ArrowLeft, ArrowRight, CheckCircle2, RotateCcw } from 'lucide-react';
import { APP_ILLUSTRATIONS } from '@/assets/illustrations';
import { Badge, Button } from '@/components/ui';
import type { GuideStepItem } from '../types/activity.types';

export interface RealWorldGuideChildStageProps {
  childMode: boolean;
  prompt: string;
  steps: GuideStepItem[];
  completionStep?: GuideStepItem;
  stepIndex: number;
  prevLabel?: string;
  nextLabel?: string;
  onChangeStep: (nextIndex: number) => void;
  onContinueToParent: () => void;
}

export function RealWorldGuideChildStage({
  childMode,
  prompt,
  steps,
  completionStep,
  stepIndex,
  prevLabel = 'Xem lại ảnh trước',
  nextLabel = 'Xem ảnh tiếp theo',
  onChangeStep,
  onContinueToParent,
}: RealWorldGuideChildStageProps) {
  const isAtCompletion = Boolean(completionStep) && stepIndex >= steps.length;
  const currentStep = isAtCompletion ? completionStep : (steps[stepIndex] ?? steps[0]);
  const hasMultipleSteps = steps.length > 1;
  const hasNextStep = isAtCompletion
    ? false
    : stepIndex < steps.length - 1 || Boolean(completionStep);

  if (!currentStep) {
    return null;
  }

  return (
    <div className="activity-child-stage">
      <h2 className="activity-child-prompt">{prompt}</h2>

      <div className="guide-step-card">
        {isAtCompletion ? (
          <Badge tone="success">
            <CheckCircle2 size={14} aria-hidden="true" />
            Hoàn thành trình tự
          </Badge>
        ) : hasMultipleSteps ? (
          <Badge tone="info">
            Bước {stepIndex + 1}/{steps.length}
          </Badge>
        ) : null}

        <h3 style={{ fontSize: '1.12rem', fontWeight: 800, textAlign: 'center' }}>
          {currentStep.title}
        </h3>
        <img src={currentStep.image} alt={currentStep.alt} className="guide-step-img" />
        <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)', textAlign: 'center' }}>
          {currentStep.caption}
        </p>

        {isAtCompletion ? (
          <div className="activity-mascot-banner" style={{ width: '100%' }}>
            <img
              src={APP_ILLUSTRATIONS.mascot}
              alt="Cầu Vồng khen con gọn gàng"
              className="activity-mascot-banner__img"
            />
            <span style={{ fontSize: '0.88rem', fontWeight: 700 }}>
              Cầu Vồng khen con làm theo từng bước rất giỏi!
            </span>
          </div>
        ) : null}
      </div>

      {hasMultipleSteps || isAtCompletion ? (
        <div className="guide-step-nav">
          <Button
            variant="secondary"
            disabled={stepIndex === 0}
            onClick={() => onChangeStep(Math.max(0, stepIndex - 1))}
          >
            <ArrowLeft size={16} aria-hidden="true" />
            {prevLabel}
          </Button>
          {hasNextStep ? (
            <Button onClick={() => onChangeStep(stepIndex + 1)}>
              {nextLabel}
              <ArrowRight size={16} aria-hidden="true" />
            </Button>
          ) : (
            <Button variant="secondary" onClick={() => onChangeStep(0)}>
              <RotateCcw size={15} aria-hidden="true" />
              Xem lại từ đầu
            </Button>
          )}
        </div>
      ) : null}

      <div className="activity-instruction-box" style={{ width: '100%', textAlign: 'center' }}>
        {childMode
          ? 'Con cùng bố mẹ thử nhé!'
          : 'Đặt điện thoại xuống và cùng con thực hành bằng đồ thật nhé!'}
      </div>

      <Button className="activity-start-btn" onClick={onContinueToParent}>
        {childMode ? 'Xong lượt chơi' : 'Chuyển sang bước phụ huynh'}
        <ArrowRight size={17} aria-hidden="true" />
      </Button>
    </div>
  );
}
