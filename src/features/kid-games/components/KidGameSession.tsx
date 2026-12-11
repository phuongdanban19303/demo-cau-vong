import { useCallback, useEffect, useRef, useState } from 'react';
import type { ChildAgeGroup, ChildGender } from '@/types/care';
import { speakVietnamese, stopVietnameseSpeech } from '@/utils/vietnameseSpeech';
import { childCalmAmbientSound } from '../services/calmAmbientSound';
import {
  canFlipMemoryCard,
  createMemoryDeck,
  evaluateMemorySelection,
  getMemoryDifficulty,
  resolveMemoryAgeGroup,
} from '../services/memoryFlipEngine';
import {
  playFlipPop,
  playMatchChime,
  playMismatchGentle,
  playVictoryFanfare,
} from '../services/memoryFlipSound';
import type {
  KidGameDefinition,
  KidGameRewardPayload,
  MemoryDeckCard,
  MemoryFlipGameDefinition,
} from '../types/kidGame.types';
import { BubbleCountGame } from './BubbleCountGame';
import { EmotionMirrorGame } from './EmotionMirrorGame';
import { KidGameStageShell } from './KidGameStageShell';
import { MagicSortGame } from './MagicSortGame';
import { MemoryFlipCard3D } from './MemoryFlipCard3D';
import { PatternTrainGame } from './PatternTrainGame';
import { RainbowMazeGame } from './RainbowMazeGame';
import { ShadowMatchGame } from './ShadowMatchGame';

const MISMATCH_FLIP_BACK_MS = 900;
const MATCH_BURST_MS = 950;

export interface KidGameSessionProps {
  game: KidGameDefinition;
  stars: number;
  ageGroup?: ChildAgeGroup;
  childGender?: ChildGender;
  mutedByCalmSilence?: boolean;
  deckRng?: () => number;
  onEarnStar: (payload: KidGameRewardPayload) => void;
  onExit: () => void;
}

interface MemoryFlipSessionProps {
  game: MemoryFlipGameDefinition;
  stars: number;
  ageGroup?: ChildAgeGroup;
  childGender?: ChildGender;
  mutedByCalmSilence?: boolean;
  deckRng?: () => number;
  onEarnStar: (payload: KidGameRewardPayload) => void;
  onExit: () => void;
}

function MemoryFlipSession({
  game,
  stars,
  ageGroup,
  childGender,
  mutedByCalmSilence = false,
  deckRng,
  onEarnStar,
  onExit,
}: MemoryFlipSessionProps) {
  const initialAgeGroup = resolveMemoryAgeGroup(ageGroup);
  const [selectedAgeGroup, setSelectedAgeGroup] = useState<ChildAgeGroup>(initialAgeGroup);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(!mutedByCalmSilence);
  const [deck, setDeck] = useState<MemoryDeckCard[]>(() =>
    createMemoryDeck(game.characters, getMemoryDifficulty(initialAgeGroup).pairCount, deckRng)
  );
  const [flippedIds, setFlippedIds] = useState<string[]>([]);
  const [mismatchIds, setMismatchIds] = useState<string[]>([]);
  const [recentMatchPairKey, setRecentMatchPairKey] = useState<string | null>(null);
  const [isPeeking, setIsPeeking] = useState<boolean>(
    () => getMemoryDifficulty(initialAgeGroup).peekDurationMs > 0
  );
  const [isCompleted, setIsCompleted] = useState(false);
  const [sessionEarnedStars, setSessionEarnedStars] = useState(0);
  const [roundNonce, setRoundNonce] = useState(0);
  const [statusMessage, setStatusMessage] = useState<string>(() =>
    getMemoryDifficulty(initialAgeGroup).peekDurationMs > 0
      ? 'Nhìn nhớ các bạn nhỏ nhé!'
      : 'Chạm 2 thẻ giống nhau nhé!'
  );

  // Synchronous guard so completing a round awards +3 stars strictly once.
  const awardedCurrentRoundRef = useRef(false);
  const mismatchTimerRef = useRef<number | null>(null);
  const matchBurstTimerRef = useRef<number | null>(null);
  const peekTimerRef = useRef<number | null>(null);
  const duckTimerRef = useRef<number | null>(null);

  const difficulty = getMemoryDifficulty(selectedAgeGroup);
  const effectiveSoundOn = soundEnabled && !mutedByCalmSilence;
  const isLocked = mismatchIds.length > 0;
  const matchedPairsCount = deck.filter((card) => card.isMatched).length / 2;

  const clearAllTimers = useCallback(() => {
    if (mismatchTimerRef.current !== null) {
      window.clearTimeout(mismatchTimerRef.current);
      mismatchTimerRef.current = null;
    }
    if (matchBurstTimerRef.current !== null) {
      window.clearTimeout(matchBurstTimerRef.current);
      matchBurstTimerRef.current = null;
    }
    if (peekTimerRef.current !== null) {
      window.clearTimeout(peekTimerRef.current);
      peekTimerRef.current = null;
    }
    if (duckTimerRef.current !== null) {
      window.clearTimeout(duckTimerRef.current);
      duckTimerRef.current = null;
    }
  }, []);

  const speakWithGentleDucking = useCallback(
    (text: string) => {
      if (!effectiveSoundOn) {
        return;
      }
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

  useEffect(() => {
    if (difficulty.peekDurationMs <= 0) {
      setIsPeeking(false);
      return;
    }
    setIsPeeking(true);
    setStatusMessage('Nhìn nhớ các bạn nhỏ nhé!');
    peekTimerRef.current = window.setTimeout(() => {
      setIsPeeking(false);
      setStatusMessage('Bây giờ con lật tìm 2 bạn giống nhau nhé!');
      peekTimerRef.current = null;
    }, difficulty.peekDurationMs);

    return () => {
      if (peekTimerRef.current !== null) {
        window.clearTimeout(peekTimerRef.current);
        peekTimerRef.current = null;
      }
    };
  }, [difficulty.peekDurationMs, roundNonce]);

  useEffect(() => {
    return () => {
      clearAllTimers();
      childCalmAmbientSound.setDucking(false);
      stopVietnameseSpeech();
    };
  }, [clearAllTimers]);

  const startFreshRound = useCallback(
    (nextAgeGroup: ChildAgeGroup) => {
      clearAllTimers();
      stopVietnameseSpeech();
      childCalmAmbientSound.setDucking(false);
      awardedCurrentRoundRef.current = false;

      const nextDiff = getMemoryDifficulty(nextAgeGroup);
      setSelectedAgeGroup(nextAgeGroup);
      setDeck(createMemoryDeck(game.characters, nextDiff.pairCount, deckRng));
      setFlippedIds([]);
      setMismatchIds([]);
      setRecentMatchPairKey(null);
      setIsCompleted(false);
      setIsPeeking(nextDiff.peekDurationMs > 0);
      setStatusMessage(
        nextDiff.peekDurationMs > 0 ? 'Nhìn nhớ các bạn nhỏ nhé!' : 'Chạm 2 thẻ giống nhau nhé!'
      );
      setRoundNonce((prev) => prev + 1);
    },
    [clearAllTimers, deckRng, game.characters]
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

  const handleSelectCard = (card: MemoryDeckCard) => {
    if (isCompleted || !canFlipMemoryCard(card, flippedIds, isLocked, isPeeking)) {
      return;
    }

    if (effectiveSoundOn) {
      playFlipPop();
    }

    const nextFlipped = [...flippedIds, card.instanceId];
    setFlippedIds(nextFlipped);

    if (nextFlipped.length === 1) {
      setStatusMessage(card.character.name);
      speakWithGentleDucking(card.character.name);
      return;
    }

    const outcome = evaluateMemorySelection(deck, nextFlipped);
    if (outcome.status === 'match') {
      setDeck(outcome.nextDeck);
      setFlippedIds([]);
      setRecentMatchPairKey(outcome.pairKey);
      setStatusMessage(outcome.character.spokenMatch);

      if (matchBurstTimerRef.current !== null) {
        window.clearTimeout(matchBurstTimerRef.current);
      }
      matchBurstTimerRef.current = window.setTimeout(() => {
        setRecentMatchPairKey(null);
        matchBurstTimerRef.current = null;
      }, MATCH_BURST_MS);

      if (outcome.allMatched) {
        if (!awardedCurrentRoundRef.current) {
          awardedCurrentRoundRef.current = true;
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
          `Hoan hô! Con tìm hết các bạn rồi và được cộng ${game.starsPerWin} sao!`
        );
      } else {
        if (effectiveSoundOn) {
          playMatchChime();
        }
        speakWithGentleDucking(outcome.character.spokenMatch);
      }
      return;
    }

    if (outcome.status === 'mismatch') {
      setMismatchIds(outcome.cardIds);
      setStatusMessage('Chưa giống rồi, con nhớ vị trí rồi thử lại nhé!');
      if (effectiveSoundOn) {
        playMismatchGentle();
      }
      mismatchTimerRef.current = window.setTimeout(() => {
        setFlippedIds([]);
        setMismatchIds([]);
        setStatusMessage('Chạm 2 thẻ giống nhau nhé!');
        mismatchTimerRef.current = null;
      }, MISMATCH_FLIP_BACK_MS);
    }
  };

  return (
    <KidGameStageShell
      gameKind="memory-flip"
      title={game.title}
      stars={stars}
      starsPerWin={game.starsPerWin}
      sessionEarnedStars={sessionEarnedStars}
      selectedAgeGroup={selectedAgeGroup}
      childGender={childGender}
      soundOn={effectiveSoundOn}
      progressLabel={`Đã ghép ${matchedPairsCount}/${difficulty.pairCount} cặp`}
      statusMessage={statusMessage}
      isCompleted={isCompleted}
      victoryTitle="Hoan hô! Con ghép xong rồi!"
      onSelectAgeGroup={startFreshRound}
      onToggleSound={handleToggleSound}
      onReplay={() => startFreshRound(selectedAgeGroup)}
      onExit={onExit}
    >
      <div
        key={`${selectedAgeGroup}-${roundNonce}`}
        className={`memory-board memory-board--cols-${difficulty.columns}`}
        data-testid="memory-board"
        data-age-group={selectedAgeGroup}
      >
        {deck.map((card, index) => {
          const isRevealed = isPeeking || card.isMatched || flippedIds.includes(card.instanceId);
          const isMismatching = mismatchIds.includes(card.instanceId);
          const isJustMatched = card.isMatched && recentMatchPairKey === card.pairKey;
          const cardDisabled =
            isPeeking || isLocked || card.isMatched || flippedIds.includes(card.instanceId);

          return (
            <MemoryFlipCard3D
              key={card.instanceId}
              card={card}
              index={index}
              isRevealed={isRevealed}
              isJustMatched={isJustMatched}
              isMismatching={isMismatching}
              disabled={cardDisabled}
              onSelect={handleSelectCard}
            />
          );
        })}
      </div>
    </KidGameStageShell>
  );
}

export function KidGameSession(props: KidGameSessionProps) {
  if (props.game.kind === 'shadow-match') {
    return <ShadowMatchGame {...props} game={props.game} />;
  }
  if (props.game.kind === 'pattern-train') {
    return <PatternTrainGame {...props} game={props.game} />;
  }
  if (props.game.kind === 'magic-sort') {
    return <MagicSortGame {...props} game={props.game} />;
  }
  if (props.game.kind === 'bubble-count') {
    return <BubbleCountGame {...props} game={props.game} />;
  }
  if (props.game.kind === 'rainbow-maze') {
    return <RainbowMazeGame {...props} game={props.game} />;
  }
  if (props.game.kind === 'emotion-mirror') {
    return <EmotionMirrorGame {...props} game={props.game} />;
  }
  return <MemoryFlipSession {...props} game={props.game} />;
}
