import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import type { ChildAgeGroup, ChildGender } from '@/types/care';
import { speakVietnamese, stopVietnameseSpeech } from '@/utils/vietnameseSpeech';
import {
  createBubbleCountRounds,
  getBubbleCountDifficulty,
  numberToVietnameseWord,
} from '../services/bubbleCountEngine';
import { childCalmAmbientSound } from '../services/calmAmbientSound';
import { resolveMemoryAgeGroup } from '../services/memoryFlipEngine';
import {
  playFlipPop,
  playMatchChime,
  playMismatchGentle,
  playScaleNote,
  playVictoryFanfare,
} from '../services/memoryFlipSound';
import type {
  BubbleCountGameDefinition,
  BubbleCountRound,
  KidGameRewardPayload,
} from '../types/kidGame.types';
import { KidGameStageShell } from './KidGameStageShell';
import { MemorySparkleBurst } from './MemorySparkleBurst';

const ROUND_ADVANCE_MS = 850;
const WRONG_SHAKE_MS = 420;

export interface BubbleCountGameProps {
  game: BubbleCountGameDefinition;
  stars: number;
  ageGroup?: ChildAgeGroup;
  childGender?: ChildGender;
  mutedByCalmSilence?: boolean;
  deckRng?: () => number;
  onEarnStar: (payload: KidGameRewardPayload) => void;
  onExit: () => void;
}

function getRoundPrompt(round: BubbleCountRound): string {
  if (round.mode === 'pop') {
    return `Chạm nổ ${round.targetCount} bong bóng ${round.item.unitName} nhé!`;
  }
  if (round.mode === 'sum-groups' && round.sumParts) {
    return `Đếm gộp ${round.sumParts[0]} + ${round.sumParts[1]} ${round.item.unitName} được mấy nhỉ?`;
  }
  return `Có bao nhiêu ${round.item.unitName} ở đây nhỉ?`;
}

export function BubbleCountGame({
  game,
  stars,
  ageGroup,
  childGender,
  mutedByCalmSilence = false,
  deckRng,
  onEarnStar,
  onExit,
}: BubbleCountGameProps) {
  const prefersReducedMotion = useReducedMotion();
  const initialAgeGroup = resolveMemoryAgeGroup(ageGroup);
  const [selectedAgeGroup, setSelectedAgeGroup] = useState<ChildAgeGroup>(initialAgeGroup);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(!mutedByCalmSilence);
  const [rounds, setRounds] = useState<BubbleCountRound[]>(() =>
    createBubbleCountRounds(game.items, initialAgeGroup, childGender, deckRng)
  );
  const [roundIndex, setRoundIndex] = useState(0);
  const [poppedIndices, setPoppedIndices] = useState<number[]>([]);
  const [solvedNumber, setSolvedNumber] = useState<number | null>(null);
  const [wrongNumber, setWrongNumber] = useState<number | null>(null);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [sessionEarnedStars, setSessionEarnedStars] = useState(0);
  const [gameNonce, setGameNonce] = useState(0);
  const [statusMessage, setStatusMessage] = useState<string>(() =>
    getRoundPrompt(createBubbleCountRounds(game.items, initialAgeGroup, childGender, deckRng)[0]!)
  );

  const awardedCurrentGameRef = useRef(false);
  const advanceTimerRef = useRef<number | null>(null);
  const wrongTimerRef = useRef<number | null>(null);
  const duckTimerRef = useRef<number | null>(null);

  const currentRound = rounds[roundIndex] ?? rounds[0]!;
  const difficulty = getBubbleCountDifficulty(selectedAgeGroup);
  const effectiveSoundOn = soundEnabled && !mutedByCalmSilence;

  const clearTimers = useCallback(() => {
    if (advanceTimerRef.current !== null) {
      window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
    if (wrongTimerRef.current !== null) {
      window.clearTimeout(wrongTimerRef.current);
      wrongTimerRef.current = null;
    }
    if (duckTimerRef.current !== null) {
      window.clearTimeout(duckTimerRef.current);
      duckTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    setStatusMessage(getRoundPrompt(currentRound));
  }, [currentRound]);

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
      }, 2200);
    },
    [effectiveSoundOn]
  );

  const startFreshGame = useCallback(
    (nextAgeGroup: ChildAgeGroup) => {
      clearTimers();
      stopVietnameseSpeech();
      childCalmAmbientSound.setDucking(false);
      awardedCurrentGameRef.current = false;

      const nextRounds = createBubbleCountRounds(game.items, nextAgeGroup, childGender, deckRng);
      setSelectedAgeGroup(nextAgeGroup);
      setRounds(nextRounds);
      setRoundIndex(0);
      setPoppedIndices([]);
      setSolvedNumber(null);
      setWrongNumber(null);
      setIsTransitioning(false);
      setIsCompleted(false);
      setStatusMessage(getRoundPrompt(nextRounds[0]!));
      setGameNonce((prev) => prev + 1);
    },
    [childGender, clearTimers, deckRng, game.items]
  );

  const completeCurrentRound = useCallback(
    (praiseText: string) => {
      const isLastRound = roundIndex + 1 >= rounds.length;
      setIsTransitioning(true);
      setStatusMessage(praiseText);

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
        advanceTimerRef.current = window.setTimeout(() => {
          advanceTimerRef.current = null;
          setIsTransitioning(false);
          setIsCompleted(true);
          if (effectiveSoundOn) {
            playVictoryFanfare();
          }
          speakWithGentleDucking(
            `Hoan hô! Con đếm siêu giỏi và nhận được ${game.starsPerWin} sao!`
          );
        }, ROUND_ADVANCE_MS);
        return;
      }

      if (effectiveSoundOn) {
        playMatchChime();
      }
      speakWithGentleDucking(praiseText);

      advanceTimerRef.current = window.setTimeout(() => {
        advanceTimerRef.current = null;
        setRoundIndex((prev) => prev + 1);
        setPoppedIndices([]);
        setSolvedNumber(null);
        setWrongNumber(null);
        setIsTransitioning(false);
      }, ROUND_ADVANCE_MS);
    },
    [
      effectiveSoundOn,
      game,
      onEarnStar,
      roundIndex,
      rounds.length,
      selectedAgeGroup,
      speakWithGentleDucking,
    ]
  );

  const handlePopBubble = (bubbleIdx: number) => {
    if (
      isCompleted ||
      isTransitioning ||
      currentRound.mode !== 'pop' ||
      poppedIndices.includes(bubbleIdx) ||
      poppedIndices.length >= currentRound.targetCount
    ) {
      return;
    }

    const nextPopped = [...poppedIndices, bubbleIdx];
    const currentStep = nextPopped.length;
    setPoppedIndices(nextPopped);

    if (effectiveSoundOn) {
      playScaleNote(currentStep - 1);
    }

    const spokenNumber = numberToVietnameseWord(currentStep);
    if (currentStep >= currentRound.targetCount) {
      completeCurrentRound(
        `Đúng rồi! Đủ ${currentRound.targetCount} ${currentRound.item.unitName}!`
      );
      return;
    }

    setStatusMessage(`${spokenNumber}! (${currentStep}/${currentRound.targetCount})`);
    speakWithGentleDucking(spokenNumber);
  };

  const handlePickNumber = (option: number) => {
    if (isCompleted || isTransitioning || currentRound.mode === 'pop') {
      return;
    }

    if (option !== currentRound.targetCount) {
      setWrongNumber(option);
      setStatusMessage('Chưa đúng số rồi, con đếm lại thật chậm nhé!');
      if (effectiveSoundOn) {
        playMismatchGentle();
      }
      if (wrongTimerRef.current !== null) {
        window.clearTimeout(wrongTimerRef.current);
      }
      wrongTimerRef.current = window.setTimeout(() => {
        setWrongNumber(null);
        wrongTimerRef.current = null;
      }, WRONG_SHAKE_MS);
      return;
    }

    setSolvedNumber(option);
    setWrongNumber(null);
    completeCurrentRound(`Đúng rồi! Có tất cả ${option} ${currentRound.item.unitName}!`);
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

  const progressText =
    currentRound.mode === 'pop'
      ? `Lượt ${roundIndex + 1}/${difficulty.totalRounds} · Đã đếm ${poppedIndices.length}/${currentRound.targetCount}`
      : `Lượt ${roundIndex + 1}/${difficulty.totalRounds}`;

  return (
    <KidGameStageShell
      gameKind="bubble-count"
      title={game.title}
      stars={stars}
      starsPerWin={game.starsPerWin}
      sessionEarnedStars={sessionEarnedStars}
      selectedAgeGroup={selectedAgeGroup}
      childGender={childGender}
      soundOn={effectiveSoundOn}
      progressLabel={progressText}
      statusMessage={statusMessage}
      isCompleted={isCompleted}
      victoryTitle="Hoan hô! Con đếm số siêu đỉnh luôn!"
      onSelectAgeGroup={startFreshGame}
      onToggleSound={handleToggleSound}
      onReplay={() => startFreshGame(selectedAgeGroup)}
      onExit={onExit}
    >
      <div
        key={`${selectedAgeGroup}-${gameNonce}-${roundIndex}`}
        className="bubble-count-stage"
        data-testid="bubble-count-stage"
        data-age-group={selectedAgeGroup}
        data-round-mode={currentRound.mode}
        data-target-count={currentRound.targetCount}
      >
        {currentRound.mode === 'pop' ? (
          <>
            {/* Target Number Banner */}
            <div className="bubble-target-banner">
              <span className="bubble-target-banner__num">{currentRound.targetCount}</span>
              <img
                src={currentRound.item.image}
                alt={currentRound.item.name}
                className="bubble-target-banner__img"
                draggable={false}
              />
              <span className="bubble-target-banner__counter">
                {poppedIndices.length} / {currentRound.targetCount}
              </span>
            </div>

            {/* Floating Musical 3D Bubbles Field */}
            <div className="bubble-pop-field" aria-label="Các bong bóng đếm số">
              {Array.from({ length: currentRound.bubbleCount }, (_, idx) => {
                const isPopped = poppedIndices.includes(idx);
                const popOrder = poppedIndices.indexOf(idx) + 1;
                return (
                  <motion.button
                    key={`bubble-${idx}`}
                    type="button"
                    data-testid={`count-bubble-${idx}`}
                    data-popped={isPopped ? 'true' : 'false'}
                    aria-label={
                      isPopped
                        ? `Đã nổ số ${popOrder}`
                        : `Chạm nổ bong bóng ${currentRound.item.name} số ${idx + 1}`
                    }
                    disabled={isPopped || isTransitioning}
                    className={`count-bubble-btn ${isPopped ? 'count-bubble-btn--popped' : ''}`}
                    style={{ ['--bubble-accent' as string]: currentRound.item.accentColor }}
                    initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.65 }}
                    animate={
                      isPopped
                        ? { opacity: 0.92, scale: 0.9 }
                        : prefersReducedMotion
                          ? { opacity: 1, scale: 1 }
                          : { opacity: 1, scale: 1, y: [0, idx % 2 === 0 ? -7 : 7, 0] }
                    }
                    whileHover={isPopped || prefersReducedMotion ? undefined : { scale: 1.07 }}
                    whileTap={isPopped || prefersReducedMotion ? undefined : { scale: 0.9 }}
                    transition={
                      isPopped
                        ? { duration: 0.25 }
                        : {
                            duration: 3.1 + (idx % 3) * 0.45,
                            repeat: Infinity,
                            ease: 'easeInOut',
                          }
                    }
                    onClick={() => handlePopBubble(idx)}
                  >
                    {isPopped ? (
                      <>
                        <span className="count-bubble-btn__num">{popOrder}</span>
                        <MemorySparkleBurst active />
                      </>
                    ) : (
                      <>
                        <span className="count-bubble-btn__shine" aria-hidden="true" />
                        <img
                          src={currentRound.item.image}
                          alt=""
                          className="count-bubble-btn__img"
                          draggable={false}
                        />
                      </>
                    )}
                  </motion.button>
                );
              })}
            </div>
          </>
        ) : (
          <>
            {/* Visual Group Tray for Counting or Sum-Groups */}
            <div className="bubble-group-display" aria-label="Nhóm đồ vật cần đếm">
              {currentRound.mode === 'sum-groups' && currentRound.sumParts ? (
                <div className="bubble-sum-equation">
                  <div className="bubble-sum-tray">
                    <div className="bubble-items-cluster">
                      {Array.from({ length: currentRound.sumParts[0] }, (_, idx) => (
                        <img
                          key={`left-${idx}`}
                          src={currentRound.item.image}
                          alt=""
                          className="bubble-cluster-item"
                          draggable={false}
                        />
                      ))}
                    </div>
                    <span className="bubble-sum-tray__badge">{currentRound.sumParts[0]}</span>
                  </div>

                  <span className="bubble-sum-plus" aria-hidden="true">
                    +
                  </span>

                  <div className="bubble-sum-tray">
                    <div className="bubble-items-cluster">
                      {Array.from({ length: currentRound.sumParts[1] }, (_, idx) => (
                        <img
                          key={`right-${idx}`}
                          src={currentRound.item.image}
                          alt=""
                          className="bubble-cluster-item"
                          draggable={false}
                        />
                      ))}
                    </div>
                    <span className="bubble-sum-tray__badge">{currentRound.sumParts[1]}</span>
                  </div>
                </div>
              ) : (
                <div className="bubble-items-cluster bubble-items-cluster--single">
                  {Array.from({ length: currentRound.targetCount }, (_, idx) => (
                    <motion.img
                      key={`single-${idx}`}
                      src={currentRound.item.image}
                      alt={currentRound.item.name}
                      className="bubble-cluster-item bubble-cluster-item--lg"
                      initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.7 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: prefersReducedMotion ? 0 : idx * 0.06 }}
                      draggable={false}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* 3 Chunky 3D Number Cloud Buttons */}
            <div className="bubble-number-clouds" role="group" aria-label="Chọn đám mây số đúng">
              {currentRound.numberOptions.map((option) => {
                const isWrong = wrongNumber === option;
                const isSolved = solvedNumber === option;
                return (
                  <motion.button
                    key={option}
                    type="button"
                    data-testid={`number-cloud-${option}`}
                    data-correct={option === currentRound.targetCount ? 'true' : 'false'}
                    aria-label={`Chọn số ${option}`}
                    disabled={isTransitioning}
                    className={`number-cloud-btn ${isSolved ? 'number-cloud-btn--solved' : ''}`}
                    animate={
                      isWrong && !prefersReducedMotion
                        ? { x: [-6, 6, -4, 4, 0] }
                        : isSolved && !prefersReducedMotion
                          ? { scale: [1, 1.14, 1] }
                          : { x: 0, scale: 1 }
                    }
                    whileHover={
                      isTransitioning || prefersReducedMotion ? undefined : { y: -4, scale: 1.05 }
                    }
                    whileTap={isTransitioning || prefersReducedMotion ? undefined : { scale: 0.94 }}
                    transition={{ duration: 0.35 }}
                    onClick={() => handlePickNumber(option)}
                  >
                    <span className="number-cloud-btn__digit">{option}</span>
                    <MemorySparkleBurst active={isSolved} />
                  </motion.button>
                );
              })}
            </div>
          </>
        )}
      </div>
    </KidGameStageShell>
  );
}
