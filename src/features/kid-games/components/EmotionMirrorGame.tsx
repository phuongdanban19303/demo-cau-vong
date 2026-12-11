import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Heart, Volume2 } from 'lucide-react';
import type { ChildAgeGroup, ChildGender } from '@/types/care';
import { speakVietnamese, stopVietnameseSpeech, unlockSpeechAudio } from '@/utils/vietnameseSpeech';
import { childCalmAmbientSound } from '../services/calmAmbientSound';
import {
  createEmotionMirrorRounds,
  getEmotionMirrorDifficulty,
} from '../services/emotionMirrorEngine';
import { resolveMemoryAgeGroup } from '../services/memoryFlipEngine';
import {
  playFlipPop,
  playMatchChime,
  playMismatchGentle,
  playVictoryFanfare,
} from '../services/memoryFlipSound';
import type {
  CareGiftItem,
  EmotionFaceItem,
  EmotionMirrorGameDefinition,
  EmotionMirrorRound,
  KidGameRewardPayload,
} from '../types/kidGame.types';
import { KidGameStageShell } from './KidGameStageShell';
import { MemorySparkleBurst } from './MemorySparkleBurst';

const ROUND_ADVANCE_MS = 950;
const WRONG_SHAKE_MS = 420;

export interface EmotionMirrorGameProps {
  game: EmotionMirrorGameDefinition;
  stars: number;
  ageGroup?: ChildAgeGroup;
  childGender?: ChildGender;
  mutedByCalmSilence?: boolean;
  deckRng?: () => number;
  onEarnStar: (payload: KidGameRewardPayload) => void;
  onExit: () => void;
}

export function EmotionMirrorGame({
  game,
  stars,
  ageGroup,
  childGender,
  mutedByCalmSilence = false,
  deckRng,
  onEarnStar,
  onExit,
}: EmotionMirrorGameProps) {
  const prefersReducedMotion = useReducedMotion();
  const initialAgeGroup = resolveMemoryAgeGroup(ageGroup);
  const [selectedAgeGroup, setSelectedAgeGroup] = useState<ChildAgeGroup>(initialAgeGroup);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(!mutedByCalmSilence);
  const [rounds, setRounds] = useState<EmotionMirrorRound[]>(() =>
    createEmotionMirrorRounds(game.faces, game.gifts, game.scenarios, initialAgeGroup, deckRng)
  );
  const [roundIndex, setRoundIndex] = useState(0);
  const [step, setStep] = useState<'emotion' | 'care'>('emotion');
  const [isCelebrating, setIsCelebrating] = useState(false);
  const [wrongOptionId, setWrongOptionId] = useState<string | null>(null);
  const [isCompleted, setIsCompleted] = useState(false);
  const [sessionEarnedStars, setSessionEarnedStars] = useState(0);
  const [gameNonce, setGameNonce] = useState(0);
  const [statusMessage, setStatusMessage] = useState(
    'Nhìn gương và chọn cảm xúc của bạn Mây Sao nhé!'
  );

  const awardedCurrentGameRef = useRef(false);
  const advanceTimerRef = useRef<number | null>(null);
  const wrongTimerRef = useRef<number | null>(null);
  const duckTimerRef = useRef<number | null>(null);

  const currentRound = rounds[roundIndex] ?? rounds[0]!;
  const difficulty = getEmotionMirrorDifficulty(selectedAgeGroup);
  const effectiveSoundOn = soundEnabled && !mutedByCalmSilence;
  const happyFace = game.faces.find((f) => f.id === 'happy') ?? currentRound.face;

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
    return () => {
      clearTimers();
      childCalmAmbientSound.setDucking(false);
      stopVietnameseSpeech();
    };
  }, [clearTimers]);

  const speakWithGentleDucking = useCallback(
    (text: string, queue = false) => {
      if (!effectiveSoundOn) return;
      unlockSpeechAudio();
      childCalmAmbientSound.setDucking(true);
      speakVietnamese(text, { enabled: true, queue });
      if (duckTimerRef.current !== null) {
        window.clearTimeout(duckTimerRef.current);
      }
      duckTimerRef.current = window.setTimeout(() => {
        childCalmAmbientSound.setDucking(false);
        duckTimerRef.current = null;
      }, 2800);
    },
    [effectiveSoundOn]
  );

  // Gently read each situation prompt aloud (queued after praise on subsequent rounds)
  useEffect(() => {
    if (isCompleted || !effectiveSoundOn) return;
    speakWithGentleDucking(currentRound.scenario.storyPrompt, roundIndex > 0);
  }, [
    currentRound.scenario.storyPrompt,
    effectiveSoundOn,
    gameNonce,
    isCompleted,
    roundIndex,
    speakWithGentleDucking,
  ]);

  const handleReplayStoryPrompt = () => {
    if (mutedByCalmSilence) return;
    unlockSpeechAudio();
    if (!soundEnabled) {
      setSoundEnabled(true);
    }
    childCalmAmbientSound.setDucking(true);
    speakVietnamese(currentRound.scenario.storyPrompt, { enabled: true });
    if (duckTimerRef.current !== null) {
      window.clearTimeout(duckTimerRef.current);
    }
    duckTimerRef.current = window.setTimeout(() => {
      childCalmAmbientSound.setDucking(false);
      duckTimerRef.current = null;
    }, 2800);
  };

  const startFreshGame = useCallback(
    (nextAgeGroup: ChildAgeGroup) => {
      clearTimers();
      stopVietnameseSpeech();
      childCalmAmbientSound.setDucking(false);
      awardedCurrentGameRef.current = false;

      setSelectedAgeGroup(nextAgeGroup);
      setRounds(
        createEmotionMirrorRounds(game.faces, game.gifts, game.scenarios, nextAgeGroup, deckRng)
      );
      setRoundIndex(0);
      setStep('emotion');
      setIsCelebrating(false);
      setWrongOptionId(null);
      setIsCompleted(false);
      setStatusMessage('Nhìn gương và chọn cảm xúc của bạn Mây Sao nhé!');
      setGameNonce((prev) => prev + 1);
    },
    [clearTimers, deckRng, game.faces, game.gifts, game.scenarios]
  );

  const advanceRoundOrWin = useCallback(
    (praiseText: string) => {
      setIsCelebrating(true);
      setStatusMessage(praiseText);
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
        if (effectiveSoundOn) {
          playVictoryFanfare();
        }
        advanceTimerRef.current = window.setTimeout(() => {
          advanceTimerRef.current = null;
          setIsCelebrating(false);
          setIsCompleted(true);
          speakWithGentleDucking(
            `Hoan hô! Con hiểu cảm xúc thật giỏi và nhận được ${game.starsPerWin} sao!`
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
        setStep('emotion');
        setIsCelebrating(false);
        setWrongOptionId(null);
        setStatusMessage('Nhìn gương và chọn cảm xúc của bạn Mây Sao nhé!');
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

  const handleSelectEmotion = (option: EmotionFaceItem) => {
    if (isCompleted || isCelebrating || step !== 'emotion') return;

    if (option.id !== currentRound.scenario.emotionId) {
      setWrongOptionId(option.id);
      setStatusMessage('Chưa phải cảm xúc này đâu, con nhìn gương kỹ hơn nhé!');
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

    setWrongOptionId(null);
    if (difficulty.includeCareStep) {
      setStep('care');
      setStatusMessage('Đúng rồi! Bây giờ con chọn món quà quan tâm bạn Mây Sao nhé!');
      if (effectiveSoundOn) {
        playMatchChime();
      }
      speakWithGentleDucking(
        `${currentRound.scenario.spokenEmotionPraise} Con tặng gì cho bạn nhé?`
      );
      return;
    }

    advanceRoundOrWin(currentRound.scenario.spokenEmotionPraise);
  };

  const handleSelectGift = (gift: CareGiftItem) => {
    if (isCompleted || isCelebrating || step !== 'care') return;

    if (gift.id !== currentRound.scenario.bestGiftId) {
      setWrongOptionId(gift.id);
      setStatusMessage('Thử chọn món quà hợp với tình huống này hơn nhé!');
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

    setWrongOptionId(null);
    advanceRoundOrWin(gift.spokenComfort);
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

  const mirrorFace = isCelebrating && step === 'care' ? happyFace : currentRound.face;

  return (
    <KidGameStageShell
      gameKind="emotion-mirror"
      title={game.title}
      stars={stars}
      starsPerWin={game.starsPerWin}
      sessionEarnedStars={sessionEarnedStars}
      selectedAgeGroup={selectedAgeGroup}
      childGender={childGender}
      soundOn={effectiveSoundOn}
      progressLabel={`Tình huống ${roundIndex + 1}/${difficulty.totalRounds}`}
      statusMessage={statusMessage}
      isCompleted={isCompleted}
      victoryTitle="Hoan hô! Con hiểu cảm xúc thật ấm áp!"
      onSelectAgeGroup={startFreshGame}
      onToggleSound={handleToggleSound}
      onReplay={() => startFreshGame(selectedAgeGroup)}
      onExit={onExit}
    >
      <div
        key={`${selectedAgeGroup}-${gameNonce}-${roundIndex}`}
        className="emotion-game-stage"
        data-testid="emotion-mirror-stage"
        data-age-group={selectedAgeGroup}
        data-step={step}
      >
        {/* Glowing 3D Magic Mirror Card */}
        <div className="emotion-mirror-card">
          <div className="emotion-mirror-frame">
            <motion.img
              key={mirrorFace.id}
              src={mirrorFace.image}
              alt={`Biểu cảm bạn Mây Sao`}
              className="emotion-mirror-frame__img"
              initial={prefersReducedMotion ? { opacity: 0 } : { scale: 0.82, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 260, damping: 20 }}
              draggable={false}
            />
            <MemorySparkleBurst active={isCelebrating} />
          </div>

          <div className="emotion-story-row">
            <p className="emotion-story-text">{currentRound.scenario.storyPrompt}</p>
            <button
              type="button"
              className="emotion-listen-btn"
              aria-label="Nghe tình huống"
              onClick={handleReplayStoryPrompt}
            >
              <Volume2 size={17} aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Step 1: Emotion Choices | Step 2 (6-8): Comfort Gift Choices */}
        {step === 'emotion' ? (
          <div
            className="emotion-options-row"
            role="group"
            aria-label="Chọn cảm xúc của bạn Mây Sao"
          >
            {currentRound.emotionOptions.map((option) => {
              const isWrong = wrongOptionId === option.id;
              return (
                <motion.button
                  key={option.id}
                  type="button"
                  data-testid={`emotion-option-${option.id}`}
                  data-correct={option.id === currentRound.scenario.emotionId ? 'true' : 'false'}
                  aria-label={`Cảm xúc: ${option.label}`}
                  disabled={isCelebrating}
                  className="emotion-choice-card"
                  style={{ ['--choice-accent' as string]: option.accentColor }}
                  animate={isWrong && !prefersReducedMotion ? { x: [-6, 6, -4, 4, 0] } : { x: 0 }}
                  whileHover={
                    isCelebrating || prefersReducedMotion ? undefined : { y: -4, scale: 1.04 }
                  }
                  whileTap={isCelebrating || prefersReducedMotion ? undefined : { scale: 0.94 }}
                  transition={{ duration: 0.32 }}
                  onClick={() => handleSelectEmotion(option)}
                >
                  <img
                    src={option.image}
                    alt={option.label}
                    className="emotion-choice-card__img"
                    draggable={false}
                  />
                  <span className="emotion-choice-card__label">{option.label}</span>
                </motion.button>
              );
            })}
          </div>
        ) : (
          <div className="emotion-care-wrap">
            <div className="emotion-care-badge">
              <Heart size={15} fill="#fb7185" color="#e11d48" aria-hidden="true" />
              <span>Chọn món quà quan tâm bạn Mây Sao</span>
            </div>
            <div className="emotion-options-row" role="group" aria-label="Chọn món quà quan tâm">
              {currentRound.giftOptions.map((gift) => {
                const isWrong = wrongOptionId === gift.id;
                return (
                  <motion.button
                    key={gift.id}
                    type="button"
                    data-testid={`gift-option-${gift.id}`}
                    data-correct={gift.id === currentRound.scenario.bestGiftId ? 'true' : 'false'}
                    aria-label={`Tặng: ${gift.label}`}
                    disabled={isCelebrating}
                    className="emotion-choice-card emotion-choice-card--gift"
                    style={{ ['--choice-accent' as string]: gift.accentColor }}
                    animate={isWrong && !prefersReducedMotion ? { x: [-6, 6, -4, 4, 0] } : { x: 0 }}
                    whileHover={
                      isCelebrating || prefersReducedMotion ? undefined : { y: -4, scale: 1.04 }
                    }
                    whileTap={isCelebrating || prefersReducedMotion ? undefined : { scale: 0.94 }}
                    transition={{ duration: 0.32 }}
                    onClick={() => handleSelectGift(gift)}
                  >
                    <img
                      src={gift.image}
                      alt={gift.label}
                      className="emotion-choice-card__img"
                      draggable={false}
                    />
                    <span className="emotion-choice-card__label">{gift.label}</span>
                  </motion.button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </KidGameStageShell>
  );
}
