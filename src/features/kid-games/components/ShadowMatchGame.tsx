import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion, type PanInfo } from 'framer-motion';
import type { ChildAgeGroup, ChildGender } from '@/types/care';
import { speakVietnamese, stopVietnameseSpeech } from '@/utils/vietnameseSpeech';
import { childCalmAmbientSound } from '../services/calmAmbientSound';
import { resolveMemoryAgeGroup } from '../services/memoryFlipEngine';
import {
  playFlipPop,
  playMatchChime,
  playMismatchGentle,
  playVictoryFanfare,
} from '../services/memoryFlipSound';
import {
  applyShadowMatch,
  createShadowGameRounds,
  getShadowDifficulty,
} from '../services/shadowMatchEngine';
import type {
  KidGameRewardPayload,
  ShadowItemDefinition,
  ShadowMatchGameDefinition,
  ShadowRoundState,
} from '../types/kidGame.types';
import { KidGameStageShell } from './KidGameStageShell';
import { MemorySparkleBurst } from './MemorySparkleBurst';

const ROUND_ADVANCE_MS = 850;
const MISMATCH_SHAKE_MS = 420;
const SPARKLE_BURST_MS = 900;
const MAGNETIC_SNAP_PADDING_PX = 34;

export interface ShadowMatchGameProps {
  game: ShadowMatchGameDefinition;
  stars: number;
  ageGroup?: ChildAgeGroup;
  childGender?: ChildGender;
  mutedByCalmSilence?: boolean;
  deckRng?: () => number;
  onEarnStar: (payload: KidGameRewardPayload) => void;
  onExit: () => void;
}

export function ShadowMatchGame({
  game,
  stars,
  ageGroup,
  childGender,
  mutedByCalmSilence = false,
  deckRng,
  onEarnStar,
  onExit,
}: ShadowMatchGameProps) {
  const prefersReducedMotion = useReducedMotion();
  const initialAgeGroup = resolveMemoryAgeGroup(ageGroup);
  const [selectedAgeGroup, setSelectedAgeGroup] = useState<ChildAgeGroup>(initialAgeGroup);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(!mutedByCalmSilence);
  const [rounds, setRounds] = useState<ShadowRoundState[]>(() =>
    createShadowGameRounds(game.items, initialAgeGroup, deckRng)
  );
  const [roundIndex, setRoundIndex] = useState(0);
  const [selectedPieceId, setSelectedPieceId] = useState<string | null>(null);
  const [selectedSlotId, setSelectedSlotId] = useState<string | null>(null);
  const [wrongSlotId, setWrongSlotId] = useState<string | null>(null);
  const [recentMatchId, setRecentMatchId] = useState<string | null>(null);
  const [isTransitioningRound, setIsTransitioningRound] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [sessionEarnedStars, setSessionEarnedStars] = useState(0);
  const [gameNonce, setGameNonce] = useState(0);
  const [statusMessage, setStatusMessage] = useState(
    'Kéo hoặc chạm bạn nhỏ vào đúng chiếc bóng nhé!'
  );

  const slotRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const awardedCurrentGameRef = useRef(false);
  const roundTimerRef = useRef<number | null>(null);
  const shakeTimerRef = useRef<number | null>(null);
  const sparkleTimerRef = useRef<number | null>(null);
  const duckTimerRef = useRef<number | null>(null);

  const currentRound = rounds[roundIndex] ?? rounds[0]!;
  const difficulty = getShadowDifficulty(selectedAgeGroup);
  const effectiveSoundOn = soundEnabled && !mutedByCalmSilence;
  const matchedInRound = currentRound.slots.filter((slot) => slot.isMatched).length;

  const clearTimers = useCallback(() => {
    if (roundTimerRef.current !== null) {
      window.clearTimeout(roundTimerRef.current);
      roundTimerRef.current = null;
    }
    if (shakeTimerRef.current !== null) {
      window.clearTimeout(shakeTimerRef.current);
      shakeTimerRef.current = null;
    }
    if (sparkleTimerRef.current !== null) {
      window.clearTimeout(sparkleTimerRef.current);
      sparkleTimerRef.current = null;
    }
    if (duckTimerRef.current !== null) {
      window.clearTimeout(duckTimerRef.current);
      duckTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      clearTimers();
      childCalmAmbientSound.setDucking(false);
      stopVietnameseSpeech();
    };
  }, [clearTimers]);

  const speakWithGentleDucking = useCallback(
    (text: string) => {
      if (!effectiveSoundOn) return;
      childCalmAmbientSound.setDucking(true);
      speakVietnamese(text, { enabled: true });
      if (duckTimerRef.current !== null) {
        window.clearTimeout(duckTimerRef.current);
      }
      duckTimerRef.current = window.setTimeout(() => {
        childCalmAmbientSound.setDucking(false);
        duckTimerRef.current = null;
      }, 2400);
    },
    [effectiveSoundOn]
  );

  const startFreshGame = useCallback(
    (nextAgeGroup: ChildAgeGroup) => {
      clearTimers();
      stopVietnameseSpeech();
      childCalmAmbientSound.setDucking(false);
      awardedCurrentGameRef.current = false;

      setSelectedAgeGroup(nextAgeGroup);
      setRounds(createShadowGameRounds(game.items, nextAgeGroup, deckRng));
      setRoundIndex(0);
      setSelectedPieceId(null);
      setSelectedSlotId(null);
      setWrongSlotId(null);
      setRecentMatchId(null);
      setIsTransitioningRound(false);
      setIsCompleted(false);
      setStatusMessage('Kéo hoặc chạm bạn nhỏ vào đúng chiếc bóng nhé!');
      setGameNonce((prev) => prev + 1);
    },
    [clearTimers, deckRng, game.items]
  );

  const attemptMatch = useCallback(
    (slotId: string, pieceId: string) => {
      if (isCompleted || isTransitioningRound) {
        return;
      }

      const outcome = applyShadowMatch(currentRound, slotId, pieceId);
      setSelectedPieceId(null);
      setSelectedSlotId(null);

      if (!outcome.matched) {
        setWrongSlotId(slotId);
        setStatusMessage('Bóng này chưa khớp rồi, con nhìn dáng rồi thử lại nhé!');
        if (effectiveSoundOn) {
          playMismatchGentle();
        }
        if (shakeTimerRef.current !== null) {
          window.clearTimeout(shakeTimerRef.current);
        }
        shakeTimerRef.current = window.setTimeout(() => {
          setWrongSlotId(null);
          shakeTimerRef.current = null;
        }, MISMATCH_SHAKE_MS);
        return;
      }

      setRounds((prev) => prev.map((r, idx) => (idx === roundIndex ? outcome.nextRound : r)));
      setRecentMatchId(slotId);
      if (sparkleTimerRef.current !== null) {
        window.clearTimeout(sparkleTimerRef.current);
      }
      sparkleTimerRef.current = window.setTimeout(() => {
        setRecentMatchId(null);
        sparkleTimerRef.current = null;
      }, SPARKLE_BURST_MS);

      const matchedName = outcome.item?.spokenMatch ?? 'Đúng rồi!';
      setStatusMessage(matchedName);

      if (outcome.roundCompleted) {
        const isLastRound = roundIndex + 1 >= rounds.length;
        if (isLastRound) {
          if (!awardedCurrentGameRef.current) {
            awardedCurrentGameRef.current = true;
            setSessionEarnedStars((prev) => prev + game.starsPerWin);
            onEarnStar({
              game,
              starsEarned: game.starsPerWin,
              ageGroup: selectedAgeGroup,
              label: `Hoàn thành ván (${game.title})`,
            });
          }
          setIsCompleted(true);
          if (effectiveSoundOn) {
            playVictoryFanfare();
          }
          speakWithGentleDucking(
            `Hoan hô! Con ghép hết tất cả chiếc bóng và được cộng ${game.starsPerWin} sao!`
          );
          return;
        }

        setIsTransitioningRound(true);
        if (effectiveSoundOn) {
          playMatchChime();
        }
        speakWithGentleDucking('Giỏi quá! Mình sang lượt tiếp theo nhé!');
        roundTimerRef.current = window.setTimeout(() => {
          setRoundIndex((prev) => prev + 1);
          setIsTransitioningRound(false);
          setStatusMessage('Kéo hoặc chạm bạn nhỏ vào đúng chiếc bóng nhé!');
          roundTimerRef.current = null;
        }, ROUND_ADVANCE_MS);
        return;
      }

      if (effectiveSoundOn) {
        playMatchChime();
      }
      speakWithGentleDucking(matchedName);
    },
    [
      currentRound,
      effectiveSoundOn,
      game,
      isCompleted,
      isTransitioningRound,
      onEarnStar,
      roundIndex,
      rounds.length,
      selectedAgeGroup,
      speakWithGentleDucking,
    ]
  );

  const handleSelectPiece = (piece: ShadowItemDefinition) => {
    if (isCompleted || isTransitioningRound) return;
    if (effectiveSoundOn) {
      playFlipPop();
    }
    if (selectedSlotId) {
      attemptMatch(selectedSlotId, piece.id);
      return;
    }
    setSelectedPieceId((prev) => (prev === piece.id ? null : piece.id));
    setStatusMessage(`Con chọn ${piece.name}. Chạm vào bóng đúng nhé!`);
    speakWithGentleDucking(piece.name);
  };

  const handleSelectSlot = (slotId: string, isMatched: boolean) => {
    if (isCompleted || isTransitioningRound || isMatched) return;
    if (selectedPieceId) {
      attemptMatch(slotId, selectedPieceId);
      return;
    }
    if (effectiveSoundOn) {
      playFlipPop();
    }
    setSelectedSlotId((prev) => (prev === slotId ? null : slotId));
    setStatusMessage('Con chạm bạn nhỏ bên dưới để ghép vào bóng này nhé!');
  };

  const handlePieceDragEnd = (piece: ShadowItemDefinition, info: PanInfo) => {
    if (isCompleted || isTransitioningRound) return;
    const dropX = info.point.x;
    const dropY = info.point.y;

    let closestSlotId: string | null = null;
    let closestDistance = Number.POSITIVE_INFINITY;

    for (const slot of currentRound.slots) {
      if (slot.isMatched) continue;
      const el = slotRefs.current.get(slot.id);
      if (!el) continue;
      const rect = el.getBoundingClientRect();
      const withinBounds =
        dropX >= rect.left - MAGNETIC_SNAP_PADDING_PX &&
        dropX <= rect.right + MAGNETIC_SNAP_PADDING_PX &&
        dropY >= rect.top - MAGNETIC_SNAP_PADDING_PX &&
        dropY <= rect.bottom + MAGNETIC_SNAP_PADDING_PX;

      if (withinBounds) {
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dist = Math.hypot(dropX - cx, dropY - cy);
        if (dist < closestDistance) {
          closestDistance = dist;
          closestSlotId = slot.id;
        }
      }
    }

    if (closestSlotId) {
      attemptMatch(closestSlotId, piece.id);
    }
  };

  const handleToggleSound = () => {
    const nextEnabled = !soundEnabled;
    setSoundEnabled(nextEnabled);
    if (!nextEnabled) {
      stopVietnameseSpeech();
      childCalmAmbientSound.setDucking(false);
      return;
    }
    playFlipPop();
  };

  const matchedIds = new Set(currentRound.slots.filter((s) => s.isMatched).map((s) => s.id));

  return (
    <KidGameStageShell
      gameKind="shadow-match"
      title={game.title}
      stars={stars}
      starsPerWin={game.starsPerWin}
      sessionEarnedStars={sessionEarnedStars}
      selectedAgeGroup={selectedAgeGroup}
      childGender={childGender}
      soundOn={effectiveSoundOn}
      progressLabel={`Lượt ${roundIndex + 1}/${difficulty.totalRounds} · Đã ghép ${matchedInRound}/${difficulty.itemsPerRound}`}
      statusMessage={statusMessage}
      isCompleted={isCompleted}
      victoryTitle="Hoan hô! Con ghép đúng hết bóng rồi!"
      onSelectAgeGroup={startFreshGame}
      onToggleSound={handleToggleSound}
      onReplay={() => startFreshGame(selectedAgeGroup)}
      onExit={onExit}
    >
      <div
        key={`${selectedAgeGroup}-${gameNonce}-${roundIndex}`}
        className="shadow-game-board"
        data-testid="shadow-game-board"
        data-age-group={selectedAgeGroup}
      >
        {/* Top Row: Glowing Magic Pastel Shadows */}
        <div
          className={`shadow-slots-grid shadow-slots-grid--count-${currentRound.slots.length}`}
          aria-label="Các chiếc bóng cần ghép"
        >
          {currentRound.slots.map((slot, idx) => {
            const isSelected = selectedSlotId === slot.id;
            const isWrong = wrongSlotId === slot.id;
            const isJustMatched = recentMatchId === slot.id;

            return (
              <motion.button
                key={slot.id}
                ref={(node) => {
                  if (node) {
                    slotRefs.current.set(slot.id, node);
                  } else {
                    slotRefs.current.delete(slot.id);
                  }
                }}
                type="button"
                data-testid={`shadow-slot-${slot.id}`}
                data-shadow-slot-id={slot.id}
                data-matched={slot.isMatched ? 'true' : 'false'}
                aria-label={
                  slot.isMatched ? `Đã ghép: ${slot.item.name}` : `Chiếc bóng số ${idx + 1}`
                }
                aria-pressed={isSelected}
                disabled={slot.isMatched}
                className={`shadow-slot-card ${slot.isMatched ? 'shadow-slot-card--matched' : ''} ${
                  isSelected ? 'shadow-slot-card--selected' : ''
                } ${selectedPieceId && !slot.isMatched ? 'shadow-slot-card--ready' : ''}`}
                initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.84, y: 12 }}
                animate={
                  isWrong && !prefersReducedMotion
                    ? { opacity: 1, scale: 1, y: 0, x: [-6, 6, -4, 4, 0] }
                    : isJustMatched && !prefersReducedMotion
                      ? { opacity: 1, scale: [0.9, 1.12, 1], y: 0, x: 0 }
                      : { opacity: 1, scale: 1, y: 0, x: 0 }
                }
                transition={
                  isWrong
                    ? { duration: 0.35 }
                    : isJustMatched
                      ? { duration: 0.45, ease: 'easeOut' }
                      : { duration: 0.32, delay: prefersReducedMotion ? 0 : idx * 0.05 }
                }
                onClick={() => handleSelectSlot(slot.id, slot.isMatched)}
              >
                <span className="shadow-slot-card__frame">
                  <img
                    src={slot.item.image}
                    alt={slot.isMatched ? slot.item.name : ''}
                    className={
                      slot.isMatched ? 'shadow-slot-card__revealed' : 'shadow-slot-card__silhouette'
                    }
                    style={
                      !slot.isMatched && slot.tiltDeg !== 0
                        ? { transform: `rotate(${slot.tiltDeg}deg)` }
                        : undefined
                    }
                    draggable={false}
                  />
                  {slot.isMatched ? (
                    <span className="shadow-slot-card__label">{slot.item.name}</span>
                  ) : (
                    <span className="shadow-slot-card__hint" aria-hidden="true">
                      ?
                    </span>
                  )}
                </span>
                <MemorySparkleBurst active={isJustMatched} />
              </motion.button>
            );
          })}
        </div>

        {/* Bottom Tray: Draggable / Tappable 3D Cutout Characters */}
        <div className="shadow-pieces-tray" aria-label="Các bạn nhỏ 3D để ghép">
          {currentRound.pieces.map((piece, idx) => {
            const isMatched = matchedIds.has(piece.id);
            const isSelected = selectedPieceId === piece.id;

            return (
              <div key={piece.id} className="shadow-piece-slot">
                {isMatched ? (
                  <span className="shadow-piece-placeholder" aria-hidden="true" />
                ) : (
                  <motion.button
                    type="button"
                    data-testid={`shadow-piece-${piece.id}`}
                    aria-label={`Chọn nhân vật: ${piece.name}`}
                    aria-pressed={isSelected}
                    className={`shadow-piece-card ${isSelected ? 'shadow-piece-card--selected' : ''}`}
                    style={{ ['--piece-accent' as string]: piece.accentColor }}
                    drag={!prefersReducedMotion}
                    dragSnapToOrigin
                    dragElastic={0.18}
                    whileHover={prefersReducedMotion ? undefined : { y: -4, scale: 1.04 }}
                    whileTap={prefersReducedMotion ? undefined : { scale: 0.95 }}
                    whileDrag={{ scale: 1.14, zIndex: 40, cursor: 'grabbing' }}
                    initial={
                      prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 18, scale: 0.85 }
                    }
                    animate={
                      isSelected && !prefersReducedMotion
                        ? { opacity: 1, y: -6, scale: 1.06 }
                        : { opacity: 1, y: 0, scale: 1 }
                    }
                    transition={{
                      type: 'spring',
                      stiffness: 280,
                      damping: 22,
                      delay: prefersReducedMotion ? 0 : idx * 0.04,
                    }}
                    onDragEnd={(_, info) => handlePieceDragEnd(piece, info)}
                    onClick={() => handleSelectPiece(piece)}
                  >
                    <img
                      src={piece.image}
                      alt={piece.name}
                      className="shadow-piece-card__img"
                      draggable={false}
                    />
                    <span className="shadow-piece-card__name">{piece.name}</span>
                  </motion.button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </KidGameStageShell>
  );
}
