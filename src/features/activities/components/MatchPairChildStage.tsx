import { ArrowLeftRight, ArrowRight, Check, RefreshCw, ShoppingBasket } from 'lucide-react';
import { Button } from '@/components/ui';
import type { ActivityCardOption } from '../types/activity.types';

export interface MatchPairChildStageProps {
  childMode: boolean;
  prompt: string;
  options: ActivityCardOption[];
  targetOption: ActivityCardOption;
  isSwapped: boolean;
  isMatched: boolean;
  retryCount: number;
  lastWrongOptionId: string | null;
  onSelectOption: (optionId: string) => void;
  onSwapPositions: () => void;
  onSwitchTarget: () => void;
  onSwitchToRealObjects: () => void;
  onContinueToParent: () => void;
}

export function MatchPairChildStage({
  childMode,
  prompt,
  options,
  targetOption,
  isSwapped,
  isMatched,
  retryCount,
  lastWrongOptionId,
  onSelectOption,
  onSwapPositions,
  onSwitchTarget,
  onSwitchToRealObjects,
  onContinueToParent,
}: MatchPairChildStageProps) {
  const orderedOptions = isSwapped && options.length === 2 ? [options[1]!, options[0]!] : options;

  return (
    <>
      <div className="activity-child-stage">
        <div className="sock-basket-zone">
          <div className="sock-basket-badge">
            <ShoppingBasket size={15} aria-hidden="true" />
            Mẫu trong giỏ
          </div>
          <div className="sock-basket-frame">
            <img src={targetOption.image} alt={targetOption.alt} className="activity-card__img" />
            <span className="sock-basket-label">{targetOption.label}</span>
          </div>
        </div>

        <h2 className="activity-child-prompt">{prompt}</h2>

        {isMatched ? (
          <div className="sock-pair-result" role="status">
            <div className="sock-pair-result__cards">
              <div className="activity-card activity-card--selected">
                <img
                  src={targetOption.image}
                  alt={targetOption.alt}
                  className="activity-card__img"
                />
                <span className="activity-card__label">{targetOption.label}</span>
              </div>
              <div className="activity-card activity-card--selected">
                <img
                  src={targetOption.image}
                  alt={targetOption.alt}
                  className="activity-card__img"
                />
                <span className="activity-card__label">{targetOption.label}</span>
              </div>
            </div>
            <div className="sock-pair-result__badge">
              <Check size={16} aria-hidden="true" />
              Thành một đôi rồi!
            </div>
            {retryCount > 0 ? (
              <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', fontWeight: 700 }}>
                Con đã nhìn kỹ và thử lại thành công ({retryCount} lần thử lại).
              </p>
            ) : null}
            <Button className="activity-start-btn" onClick={onContinueToParent}>
              {childMode ? 'Xong lượt chơi' : 'Chuyển sang bước phụ huynh'}
              <ArrowRight size={17} aria-hidden="true" />
            </Button>
          </div>
        ) : (
          <>
            <div
              className="activity-choice-grid"
              role="group"
              aria-label="Chọn chiếc tất giống mẫu"
            >
              {orderedOptions.map((opt) => {
                const isWrongTried = lastWrongOptionId === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={false}
                    className={`activity-card activity-card--interactive ${isWrongTried ? 'activity-card--retry' : ''}`}
                    onClick={() => onSelectOption(opt.id)}
                  >
                    <img src={opt.image} alt={opt.alt} className="activity-card__img" />
                    <span className="activity-card__label">{opt.label}</span>
                    {isWrongTried ? (
                      <span className="activity-card__retry-hint">Khác mẫu rồi</span>
                    ) : null}
                  </button>
                );
              })}
            </div>

            {lastWrongOptionId ? (
              <p className="sock-retry-note" role="status">
                Gần đúng rồi! Con nhìn lại mẫu trong giỏ rồi thử lại nhé.
              </p>
            ) : null}
          </>
        )}
      </div>

      <div className="activity-parent-escape">
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
          <Button variant="secondary" onClick={onSwapPositions}>
            <ArrowLeftRight size={15} aria-hidden="true" />
            Đổi vị trí đáp án
          </Button>
          <Button variant="secondary" onClick={onSwitchTarget}>
            <RefreshCw size={15} aria-hidden="true" />
            Đổi mẫu tất
          </Button>
        </div>
        <Button variant="secondary" onClick={onSwitchToRealObjects}>
          {childMode ? 'Chơi bằng tất thật' : 'Chơi bằng tất thật → Ghi nhận'}
        </Button>
      </div>
    </>
  );
}
