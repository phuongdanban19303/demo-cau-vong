import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { APP_ILLUSTRATIONS } from '@/assets/illustrations';
import { Badge, Button, Card, PlayfulSticker } from '@/components/ui';
import { speakVietnamese, stopVietnameseSpeech } from '@/utils/vietnameseSpeech';
import type { KidGameDefinition, KidGameOption, KidGameRound } from '../types/kidGame.types';
import { KidVisualIllustration } from './KidVisualIllustration';

export interface KidGameSessionProps {
  game: KidGameDefinition;
  stars: number;
  onEarnStar: (game: KidGameDefinition, round: KidGameRound) => void;
  onExit: () => void;
}

export function KidGameSession({ game, stars, onEarnStar, onExit }: KidGameSessionProps) {
  const [roundIndex, setRoundIndex] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [solvedOptionId, setSolvedOptionId] = useState<string | null>(null);
  const [wrongOptionId, setWrongOptionId] = useState<string | null>(null);
  const [sessionEarnedStars, setSessionEarnedStars] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);

  // Synchronous guard preventing double star credit on fast double clicks within one round.
  const awardedRoundsRef = useRef<Set<number>>(new Set());

  const currentRound = game.rounds[roundIndex] ?? game.rounds[0]!;
  const totalRounds = game.rounds.length;
  const isRoundSolved = solvedOptionId !== null;

  useEffect(() => () => stopVietnameseSpeech(), []);

  const handleToggleSound = () => {
    const nextEnabled = !soundEnabled;
    setSoundEnabled(nextEnabled);
    if (!nextEnabled) {
      stopVietnameseSpeech();
      return;
    }
    if (isCompleted) {
      speakVietnamese('Hoan hô! Con đã chơi rất ngoan!', { enabled: true });
    } else {
      speakVietnamese(currentRound.spokenPrompt, { enabled: true });
    }
  };

  const handleOptionClick = (opt: KidGameOption) => {
    if (isRoundSolved || isCompleted) {
      return;
    }

    if (opt.id === currentRound.correctOptionId) {
      if (awardedRoundsRef.current.has(roundIndex)) {
        return;
      }
      awardedRoundsRef.current.add(roundIndex);
      setSolvedOptionId(opt.id);
      setWrongOptionId(null);
      setSessionEarnedStars((prev) => prev + 1);
      onEarnStar(game, currentRound);
      speakVietnamese('Đúng rồi! Con được cộng 1 sao!', { enabled: soundEnabled });
      return;
    }

    setWrongOptionId(opt.id);
    speakVietnamese('Chưa đúng rồi, con nhìn kỹ rồi thử lại nhé.', { enabled: soundEnabled });
  };

  const handleNextRound = () => {
    if (roundIndex + 1 >= totalRounds) {
      setIsCompleted(true);
      speakVietnamese('Hoan hô! Con đã chơi rất ngoan!', { enabled: soundEnabled });
      return;
    }
    const nextIdx = roundIndex + 1;
    const nextRound = game.rounds[nextIdx]!;
    setRoundIndex(nextIdx);
    setSolvedOptionId(null);
    setWrongOptionId(null);
    speakVietnamese(nextRound.spokenPrompt, { enabled: soundEnabled });
  };

  const handleReplayGame = () => {
    awardedRoundsRef.current = new Set();
    setRoundIndex(0);
    setSolvedOptionId(null);
    setWrongOptionId(null);
    setSessionEarnedStars(0);
    setIsCompleted(false);
    speakVietnamese(game.rounds[0]!.spokenPrompt, { enabled: soundEnabled });
  };

  const soundControls = (
    <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', alignItems: 'center' }}>
      <Badge tone="warning">
        <PlayfulSticker name="star" size={16} />
        {stars} sao
      </Badge>
      {soundEnabled && !isCompleted ? (
        <Button
          variant="secondary"
          className="activity-sound-btn"
          onClick={() => speakVietnamese(currentRound.spokenPrompt, { enabled: true })}
        >
          <Volume2 size={16} aria-hidden="true" />
          Nghe lại
        </Button>
      ) : null}
      <Button variant="secondary" className="activity-sound-btn" onClick={handleToggleSound}>
        {soundEnabled ? (
          <Volume2 size={16} aria-hidden="true" />
        ) : (
          <VolumeX size={16} aria-hidden="true" />
        )}
        {soundEnabled ? 'Âm thanh: Đang bật' : 'Âm thanh: Đang tắt'}
      </Button>
    </div>
  );

  if (isCompleted) {
    return (
      <section aria-label={game.title} className="activity-session">
        <div className="activity-session__topbar">
          <Button variant="secondary" onClick={onExit}>
            <ArrowLeft size={16} aria-hidden="true" />
            Về Góc của con
          </Button>
          {soundControls}
        </div>

        <Card className="activity-rest-card">
          <img
            src={APP_ILLUSTRATIONS.celebration}
            alt="Cầu Vồng chúc mừng con"
            className="celebration-banner__img"
          />
          <h2 style={{ fontSize: '1.35rem', fontWeight: 800 }}>
            Hoan hô! Con đã hoàn thành trò chơi!
          </h2>
          <Badge tone="success">
            <PlayfulSticker name="star" size={16} />
            Đã nhận +{sessionEarnedStars} sao
          </Badge>
          <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)' }}>
            Tổng sao hiện tại của con: <strong>{stars} sao</strong>
          </p>
          <div className="activity-rest-card__actions">
            <Button variant="secondary" onClick={handleReplayGame}>
              <RotateCcw size={16} aria-hidden="true" />
              Chơi lại trò này
            </Button>
            <Button onClick={onExit} className="activity-start-btn">
              Về Góc của con
            </Button>
          </div>
        </Card>
      </section>
    );
  }

  return (
    <section aria-label={game.title} className="activity-session activity-child-screen">
      <div className="activity-session__topbar">
        <Button variant="secondary" onClick={onExit}>
          <ArrowLeft size={16} aria-hidden="true" />
          Về Góc của con
        </Button>
        {soundControls}
      </div>

      <div className="kid-game-progress">
        <Badge tone="info">
          Lượt {roundIndex + 1} / {totalRounds}
        </Badge>
        <Badge tone="success">Đã cộng +{sessionEarnedStars} sao</Badge>
      </div>

      <div className="activity-child-stage">
        <h2 className="activity-child-prompt">{currentRound.prompt}</h2>

        {currentRound.visual ? (
          <div className="kid-game-stimulus">
            <KidVisualIllustration artwork={currentRound.visual} size={136} />
            {currentRound.wordBlank ? (
              <div className="kid-game-word-tile" aria-live="polite">
                {isRoundSolved ? currentRound.fullWord : currentRound.wordBlank}
              </div>
            ) : null}
          </div>
        ) : null}

        {currentRound.patternSequence ? (
          <div className="kid-game-pattern-row" aria-label="Chuỗi quy luật">
            {currentRound.patternSequence.map((artwork, idx) => (
              <div key={idx} className="kid-game-pattern-cell">
                <KidVisualIllustration artwork={artwork} size={74} />
              </div>
            ))}
            <div className="kid-game-pattern-slot" aria-label="Ô cần điền">
              ?
            </div>
          </div>
        ) : null}

        {currentRound.compareGroups ? (
          <div className="kid-game-compare-row" aria-label="So sánh hai nhóm">
            {currentRound.compareGroups.map((group) => (
              <div key={group.label} className="kid-game-compare-card">
                <span style={{ fontWeight: 800, fontSize: '0.9rem' }}>{group.label}</span>
                <div className="kid-game-compare-items">
                  {Array.from({ length: group.count }, (_, idx) => (
                    <KidVisualIllustration key={idx} artwork={group.visual} size={56} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : null}

        {currentRound.countVisual ? (
          <div
            className="kid-game-count-box"
            aria-label={`Nhóm ${currentRound.countVisual.count} đồ vật`}
          >
            {Array.from({ length: currentRound.countVisual.count }, (_, idx) => (
              <KidVisualIllustration
                key={idx}
                artwork={currentRound.countVisual!.visual}
                size={84}
              />
            ))}
          </div>
        ) : null}

        <div className="kid-game-options-grid" role="group" aria-label="Các lựa chọn của con">
          {currentRound.options.map((opt) => {
            const isCorrectPick = solvedOptionId === opt.id;
            const isWrongPick = wrongOptionId === opt.id;
            const showLabel =
              game.kind !== 'find-different' && (opt.visual ? game.kind !== 'pick-picture' : true);

            return (
              <button
                key={opt.id}
                type="button"
                aria-label={opt.label}
                aria-pressed={isCorrectPick}
                disabled={isRoundSolved && !isCorrectPick}
                className={`activity-card activity-card--interactive kid-game-option ${
                  isCorrectPick
                    ? 'activity-card--selected'
                    : isWrongPick
                      ? 'activity-card--retry'
                      : ''
                }`}
                onClick={() => handleOptionClick(opt)}
              >
                {opt.visual ? (
                  <KidVisualIllustration artwork={opt.visual} size={104} label={opt.label} />
                ) : (
                  <span className="kid-game-text-choice">{opt.label}</span>
                )}
                {opt.visual && showLabel ? (
                  <span className="activity-card__label" style={{ fontSize: '0.96rem' }}>
                    {opt.label}
                  </span>
                ) : null}
                {isCorrectPick ? (
                  <span className="activity-card__picked">
                    <Check size={14} aria-hidden="true" />
                    +1 sao
                  </span>
                ) : null}
                {isWrongPick ? (
                  <span className="activity-card__retry-hint">Thử lại nhé</span>
                ) : null}
              </button>
            );
          })}
        </div>

        {wrongOptionId && !isRoundSolved ? (
          <p className="sock-retry-note" role="status">
            Gần đúng rồi! Con nhìn kỹ rồi thử lại nhé.
          </p>
        ) : null}

        {isRoundSolved ? (
          <div className="activity-child-confirm" role="status">
            <p style={{ fontWeight: 800, fontSize: '1.02rem', color: '#047857' }}>
              Đúng rồi! Con vừa nhận +1 sao!
            </p>
            <Button className="activity-start-btn" onClick={handleNextRound}>
              {roundIndex + 1 >= totalRounds ? 'Xem kết quả' : 'Lượt tiếp theo'}
              <ArrowRight size={17} aria-hidden="true" />
            </Button>
          </div>
        ) : null}
      </div>
    </section>
  );
}
