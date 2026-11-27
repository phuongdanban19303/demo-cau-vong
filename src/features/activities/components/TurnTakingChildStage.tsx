import { ArrowLeftRight, CheckCircle2 } from 'lucide-react';
import { CARD_ILLUSTRATIONS } from '@/assets/illustrations';
import { Button } from '@/components/ui';
import type { ActivityCardOption, TurnActor } from '../types/activity.types';

export interface TurnTakingChildStageProps {
  prompt: string;
  currentTurn: TurnActor;
  options: ActivityCardOption[];
  onSwitchTurn: () => void;
  onFinishToParent: () => void;
}

export function TurnTakingChildStage({
  prompt,
  currentTurn,
  options,
  onSwitchTurn,
  onFinishToParent,
}: TurnTakingChildStageProps) {
  const activeCard = options.find((opt) => opt.id === currentTurn) ?? options[0];

  if (!activeCard) {
    return null;
  }

  return (
    <div className="activity-child-stage">
      <h2 className="activity-child-prompt">{prompt}</h2>

      <div
        className={`turn-active-card ${currentTurn === 'child' ? 'turn-active-card--child' : 'turn-active-card--parent'}`}
        role="status"
      >
        <img src={activeCard.image} alt={activeCard.alt} className="turn-active-card__img" />
        <span className="turn-active-card__label">{activeCard.label}</span>
      </div>

      <div className="turn-ball-cue">
        <img src={CARD_ILLUSTRATIONS.ball} alt="Quả bóng mềm" className="turn-ball-cue__img" />
        <span style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
          Hai người lăn bóng thật cho nhau rồi bấm Đổi lượt
        </span>
      </div>

      <div className="turn-actions">
        <Button className="activity-start-btn" onClick={onSwitchTurn}>
          <ArrowLeftRight size={18} aria-hidden="true" />
          Đổi lượt
        </Button>
        <Button variant="secondary" className="activity-start-btn" onClick={onFinishToParent}>
          <CheckCircle2 size={18} aria-hidden="true" />
          Kết thúc trò chơi
        </Button>
      </div>
    </div>
  );
}
