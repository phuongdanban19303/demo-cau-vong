import { useState, type PointerEvent } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import type { MemoryDeckCard } from '../types/kidGame.types';
import { MemorySparkleBurst } from './MemorySparkleBurst';

export interface MemoryFlipCard3DProps {
  card: MemoryDeckCard;
  index: number;
  isRevealed: boolean;
  isJustMatched: boolean;
  isMismatching: boolean;
  disabled: boolean;
  onSelect: (card: MemoryDeckCard) => void;
}

export function MemoryFlipCard3D({
  card,
  index,
  isRevealed,
  isJustMatched,
  isMismatching,
  disabled,
  onSelect,
}: MemoryFlipCard3DProps) {
  const prefersReducedMotion = useReducedMotion();
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0 });

  const handlePointerMove = (event: PointerEvent<HTMLButtonElement>) => {
    if (prefersReducedMotion || disabled || isRevealed) {
      return;
    }
    const rect = event.currentTarget.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) {
      return;
    }
    const xRatio = (event.clientX - rect.left) / rect.width - 0.5;
    const yRatio = (event.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rotateX: Number((-yRatio * 12).toFixed(2)),
      rotateY: Number((xRatio * 12).toFixed(2)),
    });
  };

  const resetTilt = () => {
    if (tilt.rotateX !== 0 || tilt.rotateY !== 0) {
      setTilt({ rotateX: 0, rotateY: 0 });
    }
  };

  const cardAriaLabel = isRevealed
    ? card.isMatched
      ? `Đã ghép cặp: ${card.character.name}`
      : `Đang mở: ${card.character.name}`
    : `Lật thẻ số ${index + 1}`;

  return (
    <motion.div
      className="memory-card-slot"
      initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.78, y: 18 }}
      animate={
        isMismatching && !prefersReducedMotion
          ? { opacity: 1, scale: 1, y: 0, x: [-6, 6, -4, 4, 0] }
          : isJustMatched && !prefersReducedMotion
            ? { opacity: 1, scale: [1, 1.09, 1], y: 0, x: 0 }
            : { opacity: 1, scale: 1, y: 0, x: 0 }
      }
      transition={
        isMismatching
          ? { duration: 0.36, ease: 'easeInOut' }
          : isJustMatched
            ? { duration: 0.45, ease: 'easeOut' }
            : {
                type: 'spring',
                stiffness: 290,
                damping: 22,
                delay: prefersReducedMotion ? 0 : index * 0.045,
              }
      }
    >
      <button
        type="button"
        className={`memory-card-btn ${isRevealed ? 'memory-card-btn--revealed' : ''} ${
          card.isMatched ? 'memory-card-btn--matched' : ''
        }`}
        aria-label={cardAriaLabel}
        aria-pressed={isRevealed}
        disabled={disabled && !card.isMatched}
        data-testid={`memory-card-${card.instanceId}`}
        data-pair-key={card.pairKey}
        data-revealed={isRevealed ? 'true' : 'false'}
        data-matched={card.isMatched ? 'true' : 'false'}
        onPointerMove={handlePointerMove}
        onPointerLeave={resetTilt}
        onBlur={resetTilt}
        onClick={() => {
          resetTilt();
          onSelect(card);
        }}
      >
        <motion.span
          className="memory-card-3d"
          animate={
            prefersReducedMotion
              ? { rotateY: isRevealed ? 180 : 0 }
              : {
                  rotateY: isRevealed ? 180 : tilt.rotateY,
                  rotateX: isRevealed ? 0 : tilt.rotateX,
                }
          }
          whileTap={
            disabled || isRevealed || prefersReducedMotion ? undefined : { scale: 0.94, y: 3 }
          }
          transition={
            prefersReducedMotion
              ? { duration: 0.16 }
              : { type: 'spring', stiffness: 260, damping: 21, mass: 0.85 }
          }
        >
          {/* Card Back: Tactile 3D lavender clay bevel + Rainbow emblem + shimmering sheen */}
          <span className="memory-card-face memory-card-face--back" aria-hidden={isRevealed}>
            <span className="memory-card-back__inner">
              <span className="memory-card-back__emblem">
                <svg viewBox="0 0 64 64" className="memory-card-back__rainbow" aria-hidden="true">
                  <path
                    d="M12 44 A20 20 0 0 1 52 44"
                    fill="none"
                    stroke="#fb7185"
                    strokeWidth="6.5"
                    strokeLinecap="round"
                  />
                  <path
                    d="M18 44 A14 14 0 0 1 46 44"
                    fill="none"
                    stroke="#fbbf24"
                    strokeWidth="6"
                    strokeLinecap="round"
                  />
                  <path
                    d="M24 44 A8 8 0 0 1 40 44"
                    fill="none"
                    stroke="#34d399"
                    strokeWidth="5.5"
                    strokeLinecap="round"
                  />
                  <circle cx="15" cy="45" r="5" fill="#ffffff" />
                  <circle cx="49" cy="45" r="5" fill="#ffffff" />
                  <path
                    d="M32 10 L33.8 14.5 L38.5 16.2 L33.8 17.9 L32 22.5 L30.2 17.9 L25.5 16.2 L30.2 14.5 Z"
                    fill="#fde047"
                  />
                </svg>
              </span>
              <span className="memory-card-back__brand">CẦU VỒNG</span>
            </span>
            <span className="memory-card-sheen" aria-hidden="true" />
            <span className="memory-card-twinkle memory-card-twinkle--tl" aria-hidden="true" />
            <span className="memory-card-twinkle memory-card-twinkle--br" aria-hidden="true" />
          </span>

          {/* Card Front: Crisp pastel clay animal portrait + soft golden sparkle on match */}
          <span
            className="memory-card-face memory-card-face--front"
            style={{ ['--card-accent' as string]: card.character.accentColor }}
            aria-hidden={!isRevealed}
          >
            <span className="memory-card-front__inner">
              <img
                src={card.character.image}
                alt={card.character.name}
                className="memory-card-front__img"
                draggable={false}
              />
              <span className="memory-card-front__name">{card.character.name}</span>
            </span>
            <span className="memory-card-sheen memory-card-sheen--front" aria-hidden="true" />
          </span>
        </motion.span>

        <MemorySparkleBurst active={isJustMatched} />
      </button>
    </motion.div>
  );
}
