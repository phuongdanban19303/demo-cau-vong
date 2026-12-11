import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import type { ChildAgeGroup, ChildGender } from '@/types/care';
import { speakVietnamese, stopVietnameseSpeech } from '@/utils/vietnameseSpeech';
import { childCalmAmbientSound } from '../services/calmAmbientSound';
import { resolveMemoryAgeGroup } from '../services/memoryFlipEngine';
import {
  playFlipPop,
  playMismatchGentle,
  playTrainWhistle,
  playVictoryFanfare,
} from '../services/memoryFlipSound';
import {
  createPatternTrainRounds,
  getPatternTrainDifficulty,
  isPatternAnswerCorrect,
} from '../services/patternTrainEngine';
import type {
  KidGameRewardPayload,
  PatternPassengerItem,
  PatternTrainGameDefinition,
  PatternTrainRound,
} from '../types/kidGame.types';
import { KidGameStageShell } from './KidGameStageShell';
import { MemorySparkleBurst } from './MemorySparkleBurst';

const TRAIN_CELEBRATE_MS = 650;
const TRAIN_DEPART_MS = 520;
const WRONG_SHAKE_MS = 420;

export interface PatternTrainGameProps {
  game: PatternTrainGameDefinition;
  stars: number;
  ageGroup?: ChildAgeGroup;
  childGender?: ChildGender;
  mutedByCalmSilence?: boolean;
  deckRng?: () => number;
  onEarnStar: (payload: KidGameRewardPayload) => void;
  onExit: () => void;
}

export function PatternTrainGame({
  game,
  stars,
  ageGroup,
  childGender,
  mutedByCalmSilence = false,
  deckRng,
  onEarnStar,
  onExit,
}: PatternTrainGameProps) {
  const prefersReducedMotion = useReducedMotion();
  const initialAgeGroup = resolveMemoryAgeGroup(ageGroup);
  const [selectedAgeGroup, setSelectedAgeGroup] = useState<ChildAgeGroup>(initialAgeGroup);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(!mutedByCalmSilence);
  const [rounds, setRounds] = useState<PatternTrainRound[]>(() =>
    createPatternTrainRounds(game.passengers, initialAgeGroup, deckRng)
  );
  const [roundIndex, setRoundIndex] = useState(0);
  const [solvedPassenger, setSolvedPassenger] = useState<PatternPassengerItem | null>(null);
  const [isDeparting, setIsDeparting] = useState(false);
  const [wrongOptionId, setWrongOptionId] = useState<string | null>(null);
  const [isCompleted, setIsCompleted] = useState(false);
  const [sessionEarnedStars, setSessionEarnedStars] = useState(0);
  const [gameNonce, setGameNonce] = useState(0);
  const [statusMessage, setStatusMessage] = useState('Ai sẽ ngồi vào toa dấu ? tiếp theo nhỉ?');

  const awardedCurrentGameRef = useRef(false);
  const celebrateTimerRef = useRef<number | null>(null);
  const departTimerRef = useRef<number | null>(null);
  const wrongTimerRef = useRef<number | null>(null);
  const duckTimerRef = useRef<number | null>(null);

  const currentRound = rounds[roundIndex] ?? rounds[0]!;
  const difficulty = getPatternTrainDifficulty(selectedAgeGroup);
  const effectiveSoundOn = soundEnabled && !mutedByCalmSilence;

  const clearTimers = useCallback(() => {
    if (celebrateTimerRef.current !== null) {
      window.clearTimeout(celebrateTimerRef.current);
      celebrateTimerRef.current = null;
    }
    if (departTimerRef.current !== null) {
      window.clearTimeout(departTimerRef.current);
      departTimerRef.current = null;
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
      setRounds(createPatternTrainRounds(game.passengers, nextAgeGroup, deckRng));
      setRoundIndex(0);
      setSolvedPassenger(null);
      setIsDeparting(false);
      setWrongOptionId(null);
      setIsCompleted(false);
      setStatusMessage('Ai sẽ ngồi vào toa dấu ? tiếp theo nhỉ?');
      setGameNonce((prev) => prev + 1);
    },
    [clearTimers, deckRng, game.passengers]
  );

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

  const handleSelectOption = (option: PatternPassengerItem) => {
    if (isCompleted || solvedPassenger !== null || isDeparting) {
      return;
    }

    if (!isPatternAnswerCorrect(currentRound, option.id)) {
      setWrongOptionId(option.id);
      setStatusMessage('Chưa đúng quy luật rồi, con nhìn kỹ các toa tàu nhé!');
      if (effectiveSoundOn) {
        playMismatchGentle();
      }
      if (wrongTimerRef.current !== null) {
        window.clearTimeout(wrongTimerRef.current);
      }
      wrongTimerRef.current = window.setTimeout(() => {
        setWrongOptionId(null);
        wrongTimerRef.current = null;
      }, WRONG_SHAKE_MS);
      return;
    }

    setSolvedPassenger(option);
    setWrongOptionId(null);
    setStatusMessage(option.spokenWin);

    const isLastRound = roundIndex + 1 >= rounds.length;
    if (effectiveSoundOn) {
      playTrainWhistle();
    }
    speakWithGentleDucking(option.spokenWin);

    celebrateTimerRef.current = window.setTimeout(() => {
      setIsDeparting(true);
      celebrateTimerRef.current = null;

      departTimerRef.current = window.setTimeout(() => {
        departTimerRef.current = null;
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
          setIsDeparting(false);
          if (effectiveSoundOn) {
            playVictoryFanfare();
          }
          speakWithGentleDucking(
            `Hoan hô! Đoàn tàu cầu vồng đã về đích và con nhận được ${game.starsPerWin} sao!`
          );
          return;
        }

        setRoundIndex((prev) => prev + 1);
        setSolvedPassenger(null);
        setIsDeparting(false);
        setStatusMessage('Chuyến tàu mới đến rồi! Ai ngồi toa dấu ? nhỉ?');
      }, TRAIN_DEPART_MS);
    }, TRAIN_CELEBRATE_MS);
  };

  return (
    <KidGameStageShell
      gameKind="pattern-train"
      title={game.title}
      stars={stars}
      starsPerWin={game.starsPerWin}
      sessionEarnedStars={sessionEarnedStars}
      selectedAgeGroup={selectedAgeGroup}
      childGender={childGender}
      soundOn={effectiveSoundOn}
      progressLabel={`Chuyến tàu ${roundIndex + 1}/${difficulty.totalRounds}`}
      statusMessage={statusMessage}
      isCompleted={isCompleted}
      victoryTitle="Tu tu! Đoàn tàu cầu vồng về đích rồi!"
      onSelectAgeGroup={startFreshGame}
      onToggleSound={handleToggleSound}
      onReplay={() => startFreshGame(selectedAgeGroup)}
      onExit={onExit}
    >
      <div
        className="train-game-stage"
        data-testid="pattern-train-stage"
        data-age-group={selectedAgeGroup}
      >
        {/* 3D Animated Rainbow Train Consist */}
        <div className="train-track-viewport">
          <motion.div
            key={`${selectedAgeGroup}-${gameNonce}-${roundIndex}`}
            className="train-consist"
            initial={prefersReducedMotion ? { opacity: 0 } : { x: 90, opacity: 0 }}
            animate={
              isDeparting
                ? prefersReducedMotion
                  ? { opacity: 0 }
                  : { x: -160, opacity: 0 }
                : { x: 0, opacity: 1 }
            }
            transition={{ type: 'spring', stiffness: 170, damping: 20 }}
          >
            {/* 3D Pastel Rainbow Locomotive */}
            <div className="train-locomotive" aria-hidden="true">
              <span className="train-chimney">
                <span className="train-steam train-steam--1" />
                <span className="train-steam train-steam--2" />
              </span>
              <span className="train-cabin" />
              <span className="train-boiler">
                <span className="train-headlight" />
              </span>
              <span className="train-wheels">
                <span className="train-wheel" />
                <span className="train-wheel" />
              </span>
            </div>

            {/* Sequence Carriages */}
            {currentRound.visibleCarriages.map((passenger, idx) => (
              <div
                key={`carriage-${roundIndex}-${idx}`}
                className="train-carriage"
                data-testid={`train-carriage-${idx}`}
                style={{ ['--carriage-bg' as string]: passenger.carriageColor }}
              >
                <span className="train-coupler" aria-hidden="true" />
                <span className="train-carriage__body">
                  <img
                    src={passenger.image}
                    alt={passenger.name}
                    className="train-carriage__img"
                    draggable={false}
                  />
                </span>
                <span className="train-wheels" aria-hidden="true">
                  <span className="train-wheel" />
                  <span className="train-wheel" />
                </span>
              </div>
            ))}

            {/* Final Mystery Carriage (?) */}
            <div
              className={`train-carriage train-carriage--mystery ${
                solvedPassenger ? 'train-carriage--solved' : ''
              }`}
              data-testid="train-mystery-carriage"
              data-solved={solvedPassenger ? 'true' : 'false'}
              style={{
                ['--carriage-bg' as string]: solvedPassenger
                  ? solvedPassenger.carriageColor
                  : '#fef08a',
              }}
            >
              <span className="train-coupler" aria-hidden="true" />
              <span className="train-carriage__body">
                {solvedPassenger ? (
                  <motion.img
                    src={solvedPassenger.image}
                    alt={solvedPassenger.name}
                    className="train-carriage__img"
                    initial={prefersReducedMotion ? { opacity: 0 } : { scale: 0.35, y: 16 }}
                    animate={
                      prefersReducedMotion
                        ? { opacity: 1 }
                        : { scale: [0.4, 1.18, 1], y: [14, -8, 0] }
                    }
                    transition={{ duration: 0.45, ease: 'easeOut' }}
                    draggable={false}
                  />
                ) : (
                  <span className="train-mystery-mark" aria-label="Toa bí mật dấu hỏi">
                    ?
                  </span>
                )}
              </span>
              <MemorySparkleBurst active={solvedPassenger !== null} />
              <span className="train-wheels" aria-hidden="true">
                <span className="train-wheel" />
                <span className="train-wheel" />
              </span>
            </div>
          </motion.div>

          {/* Glossy 3D Wooden Rainbow Track */}
          <div className="train-rail-bed" aria-hidden="true" />
        </div>

        {/* Tactile 3D Passenger Option Dock */}
        <div className="train-options-dock" role="group" aria-label="Chọn bạn nhỏ lên toa tàu">
          {currentRound.options.map((option, idx) => {
            const isWrong = wrongOptionId === option.id;
            const isCorrectPick = solvedPassenger?.id === option.id;
            return (
              <motion.button
                key={option.id}
                type="button"
                data-testid={`train-option-${option.id}`}
                data-correct={option.id === currentRound.answer.id ? 'true' : 'false'}
                aria-label={`Chọn ${option.name} lên tàu`}
                disabled={solvedPassenger !== null || isDeparting}
                className={`train-option-card ${isCorrectPick ? 'train-option-card--correct' : ''}`}
                style={{ ['--option-accent' as string]: option.carriageColor }}
                initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.88 }}
                animate={
                  isWrong && !prefersReducedMotion
                    ? { opacity: 1, y: 0, scale: 1, x: [-6, 6, -4, 4, 0] }
                    : isCorrectPick && !prefersReducedMotion
                      ? { opacity: 1, y: -4, scale: [1, 1.08, 1], x: 0 }
                      : { opacity: 1, y: 0, scale: 1, x: 0 }
                }
                whileHover={
                  solvedPassenger || prefersReducedMotion ? undefined : { y: -4, scale: 1.04 }
                }
                whileTap={solvedPassenger || prefersReducedMotion ? undefined : { scale: 0.94 }}
                transition={
                  isWrong
                    ? { duration: 0.35 }
                    : { duration: 0.32, delay: prefersReducedMotion ? 0 : idx * 0.05 }
                }
                onClick={() => handleSelectOption(option)}
              >
                <img
                  src={option.image}
                  alt={option.name}
                  className="train-option-card__img"
                  draggable={false}
                />
                <span className="train-option-card__name">{option.name}</span>
              </motion.button>
            );
          })}
        </div>
      </div>
    </KidGameStageShell>
  );
}
