import type { ReactNode } from 'react';
import { MotionConfig, motion } from 'framer-motion';
import { ArrowLeft, RotateCcw, Sparkles, Star, Volume2, VolumeX } from 'lucide-react';
import { Button } from '@/components/ui';
import type { ChildAgeGroup, ChildGender } from '@/types/care';
import type { KidGameKind } from '../types/kidGame.types';
import { MEMORY_AGE_ORDER, MEMORY_DIFFICULTY_BY_AGE } from '../services/memoryFlipEngine';
import { MemoryFlipSceneBackdrop } from './MemoryFlipSceneBackdrop';
import { MemorySparkleBurst } from './MemorySparkleBurst';

export interface KidGameStageShellProps {
  gameKind?: KidGameKind;
  title: string;
  stars: number;
  starsPerWin: number;
  sessionEarnedStars: number;
  selectedAgeGroup: ChildAgeGroup;
  childGender?: ChildGender;
  soundOn: boolean;
  progressLabel: string;
  statusMessage: string;
  isCompleted: boolean;
  victoryTitle?: string;
  onSelectAgeGroup: (level: ChildAgeGroup) => void;
  onToggleSound: () => void;
  onReplay: () => void;
  onExit: () => void;
  children: ReactNode;
}

export function KidGameStageShell({
  gameKind = 'memory-flip',
  title,
  stars,
  starsPerWin,
  sessionEarnedStars,
  selectedAgeGroup,
  childGender,
  soundOn,
  progressLabel,
  statusMessage,
  isCompleted,
  victoryTitle = 'Hoan hô! Con hoàn thành xuất sắc!',
  onSelectAgeGroup,
  onToggleSound,
  onReplay,
  onExit,
  children,
}: KidGameStageShellProps) {
  return (
    <MotionConfig reducedMotion="user">
      <section aria-label={title} className="memory-stage">
        <MemoryFlipSceneBackdrop gender={childGender} gameKind={gameKind} />

        <div className="memory-stage__content">
          {/* Enspire-inspired chunky 3D HUD */}
          <header className="memory-hud">
            <div className="memory-hud__left">
              <button
                type="button"
                className="memory-hud__back-btn"
                aria-label="Về Góc của con"
                onClick={onExit}
              >
                <ArrowLeft size={22} strokeWidth={2.8} aria-hidden="true" />
              </button>

              <motion.div
                key={stars}
                className="memory-hud__stars-pill"
                initial={{ scale: 0.92 }}
                animate={{ scale: [1, 1.12, 1] }}
                transition={{ duration: 0.35 }}
                aria-label={`${stars} sao`}
              >
                <Star size={22} fill="#facc15" color="#ca8a04" aria-hidden="true" />
                <span>{stars} sao</span>
              </motion.div>
            </div>

            <div className="memory-hud__levels" role="group" aria-label="Chọn độ khó theo tuổi">
              {MEMORY_AGE_ORDER.map((level) => {
                const conf = MEMORY_DIFFICULTY_BY_AGE[level];
                const isActive = level === selectedAgeGroup;
                return (
                  <button
                    key={level}
                    type="button"
                    aria-pressed={isActive}
                    className={`memory-level-pill ${isActive ? 'memory-level-pill--active' : ''}`}
                    onClick={() => onSelectAgeGroup(level)}
                  >
                    {conf.label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              className={`memory-hud__sound-btn ${
                soundOn ? 'memory-hud__sound-btn--on' : 'memory-hud__sound-btn--off'
              }`}
              aria-label={soundOn ? 'Tắt âm thanh trò chơi' : 'Bật âm thanh trò chơi'}
              aria-pressed={soundOn}
              onClick={onToggleSound}
            >
              {soundOn ? (
                <Volume2 size={24} strokeWidth={2.6} aria-hidden="true" />
              ) : (
                <VolumeX size={24} strokeWidth={2.6} aria-hidden="true" />
              )}
            </button>
          </header>

          {/* Compact progress & gentle voice status */}
          <div className="memory-stage__status-row">
            <span className="memory-stage__pair-pill">
              <Sparkles size={15} aria-hidden="true" />
              {progressLabel}
            </span>
            <p className="memory-stage__prompt" role="status" aria-live="polite">
              {statusMessage}
            </p>
          </div>

          {isCompleted ? (
            <motion.div
              className="memory-victory-card"
              initial={{ opacity: 0, scale: 0.9, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 250, damping: 20 }}
            >
              <div className="memory-victory-card__hero">
                <MemorySparkleBurst active />
                <div className="memory-victory-card__stars-row" aria-hidden="true">
                  <Star size={34} fill="#facc15" color="#ca8a04" />
                  <Star size={46} fill="#fde047" color="#ca8a04" />
                  <Star size={34} fill="#facc15" color="#ca8a04" />
                </div>
              </div>

              <h2 className="memory-victory-card__title">{victoryTitle}</h2>

              <div className="memory-victory-card__reward-pill">
                <Star size={18} fill="#facc15" color="#ca8a04" aria-hidden="true" />
                Đã nhận +{starsPerWin} sao
              </div>

              <p className="memory-victory-card__summary">
                Tổng sao của con: <strong>{stars} sao</strong> (phiên này +{sessionEarnedStars} sao)
              </p>

              <div className="memory-victory-card__actions">
                <Button className="memory-victory-card__btn" onClick={onReplay}>
                  <RotateCcw size={17} aria-hidden="true" />
                  Chơi ván mới
                </Button>
                <Button variant="secondary" className="memory-victory-card__btn" onClick={onExit}>
                  <ArrowLeft size={17} aria-hidden="true" />
                  Về Góc của con
                </Button>
              </div>
            </motion.div>
          ) : (
            children
          )}
        </div>
      </section>
    </MotionConfig>
  );
}
