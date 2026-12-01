import { ArrowRight, Check } from 'lucide-react';
import { Button } from '@/components/ui';
import type { ActivityCardOption } from '../types/activity.types';

export interface NeedChoiceChildStageProps {
  childMode: boolean;
  prompt: string;
  options: ActivityCardOption[];
  selectedOptionId?: string;
  needResponses?: Record<string, string>;
  onSelectChoice: (optionId: string, label: string) => void;
  onFinish: () => void;
}

export function NeedChoiceChildStage({
  childMode,
  prompt,
  options,
  selectedOptionId,
  needResponses,
  onSelectChoice,
  onFinish,
}: NeedChoiceChildStageProps) {
  const selectedOption = options.find((opt) => opt.id === selectedOptionId);
  const responseText =
    selectedOption && needResponses?.[selectedOption.id]
      ? needResponses[selectedOption.id]
      : selectedOption
        ? `Bố mẹ đã nghe con chọn: ${selectedOption.label}.`
        : undefined;

  return (
    <div className="activity-child-stage">
      <h2 className="activity-child-prompt">{prompt}</h2>

      <div
        className={options.length >= 3 ? 'activity-three-preview' : 'activity-choice-grid'}
        role="group"
        aria-label="Các cách bày tỏ nhu cầu"
      >
        {options.map((opt) => {
          const isSelected = selectedOptionId === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              aria-pressed={isSelected}
              className={`activity-card activity-card--interactive ${isSelected ? 'activity-card--selected' : ''}`}
              onClick={() => onSelectChoice(opt.id, opt.label)}
            >
              <img src={opt.image} alt={opt.alt} className="activity-card__img" />
              <span className="activity-card__label">{opt.label}</span>
              {isSelected ? (
                <span className="activity-card__picked">
                  <Check size={14} aria-hidden="true" />
                  Con chọn
                </span>
              ) : null}
            </button>
          );
        })}
      </div>

      {responseText ? (
        <div className="activity-instruction-box" role="status">
          <strong>{responseText}</strong>
        </div>
      ) : null}

      {selectedOption || childMode ? (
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
