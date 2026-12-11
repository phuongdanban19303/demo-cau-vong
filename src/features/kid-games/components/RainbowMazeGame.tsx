import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, KeyRound } from 'lucide-react';
import type { ChildAgeGroup, ChildGender } from '@/types/care';
import { speakVietnamese, stopVietnameseSpeech } from '@/utils/vietnameseSpeech';
import { childCalmAmbientSound } from '../services/calmAmbientSound';
import { resolveMemoryAgeGroup } from '../services/memoryFlipEngine';
import {
  playFlipPop,
  playMatchChime,
  playMismatchGentle,
  playScaleNote,
  playVictoryFanfare,
} from '../services/memoryFlipSound';
import {
  attemptMazeStep,
  coordKey,
  coordsEqual,
  createMazeLevelsForAge,
  getDirectionBetweenAdjacent,
  getMazeDifficulty,
  getNextMazeHintCoord,
  isObstacleCoord,
} from '../services/rainbowMazeEngine';
import type {
  KidGameRewardPayload,
  MazeCoord,
  MazeDirection,
  MazeLevelBlueprint,
  RainbowMazeGameDefinition,
} from '../types/kidGame.types';
import { KidGameStageShell } from './KidGameStageShell';
import { MemorySparkleBurst } from './MemorySparkleBurst';

const LEVEL_ADVANCE_MS = 900;
const BUMP_SHAKE_MS = 380;

export interface RainbowMazeGameProps {
  game: RainbowMazeGameDefinition;
  stars: number;
  ageGroup?: ChildAgeGroup;
  childGender?: ChildGender;
  mutedByCalmSilence?: boolean;
  deckRng?: () => number;
  onEarnStar: (payload: KidGameRewardPayload) => void;
  onExit: () => void;
}

export function RainbowMazeGame({
  game,
  stars,
  ageGroup,
  childGender,
  mutedByCalmSilence = false,
  deckRng,
  onEarnStar,
  onExit,
}: RainbowMazeGameProps) {
  const prefersReducedMotion = useReducedMotion();
  const initialAgeGroup = resolveMemoryAgeGroup(ageGroup);
  const [selectedAgeGroup, setSelectedAgeGroup] = useState<ChildAgeGroup>(initialAgeGroup);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(!mutedByCalmSilence);
  const [levels, setLevels] = useState<MazeLevelBlueprint[]>(() =>
    createMazeLevelsForAge(initialAgeGroup, deckRng)
  );
  const [levelIndex, setLevelIndex] = useState(0);
  const [heroPos, setHeroPos] = useState<MazeCoord>(() => levels[0]!.start);
  const [visitedKeys, setVisitedKeys] = useState<string[]>(() => [coordKey(levels[0]!.start)]);
  const [hasKey, setHasKey] = useState(false);
  const [justCollectedKey, setJustCollectedKey] = useState(false);
  const [justReachedGoal, setJustReachedGoal] = useState(false);
  const [bumpShake, setBumpShake] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [sessionEarnedStars, setSessionEarnedStars] = useState(0);
  const [gameNonce, setGameNonce] = useState(0);

  const heroImage = childGender === 'girl' ? game.assets.girlHeroImage : game.assets.boyHeroImage;
  const heroName = childGender === 'girl' ? game.assets.girlHeroName : game.assets.boyHeroName;

  const [statusMessage, setStatusMessage] = useState<string>(
    () =>
      `Chạm ô đá kề bên hoặc mũi tên dẫn ${
        childGender === 'girl' ? game.assets.girlHeroName : game.assets.boyHeroName
      } về nhà sao nhé!`
  );

  const awardedCurrentGameRef = useRef(false);
  const advanceTimerRef = useRef<number | null>(null);
  const shakeTimerRef = useRef<number | null>(null);
  const keyBurstTimerRef = useRef<number | null>(null);
  const duckTimerRef = useRef<number | null>(null);

  const currentLevel = levels[levelIndex] ?? levels[0]!;
  const difficulty = getMazeDifficulty(selectedAgeGroup);
  const effectiveSoundOn = soundEnabled && !mutedByCalmSilence;
  const nextHintCoord = difficulty.showNextStepHint
    ? getNextMazeHintCoord(currentLevel, heroPos, hasKey)
    : null;

  const clearTimers = useCallback(() => {
    if (advanceTimerRef.current !== null) {
      window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
    if (shakeTimerRef.current !== null) {
      window.clearTimeout(shakeTimerRef.current);
      shakeTimerRef.current = null;
    }
    if (keyBurstTimerRef.current !== null) {
      window.clearTimeout(keyBurstTimerRef.current);
      keyBurstTimerRef.current = null;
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
      }, 2200);
    },
    [effectiveSoundOn]
  );

  const triggerGentleBump = useCallback(
    (message: string) => {
      setBumpShake(true);
      setStatusMessage(message);
      if (effectiveSoundOn) {
        playMismatchGentle();
      }
      if (shakeTimerRef.current !== null) {
        window.clearTimeout(shakeTimerRef.current);
      }
      shakeTimerRef.current = window.setTimeout(() => {
        setBumpShake(false);
        shakeTimerRef.current = null;
      }, BUMP_SHAKE_MS);
    },
    [effectiveSoundOn]
  );

  const startFreshGame = useCallback(
    (nextAgeGroup: ChildAgeGroup) => {
      clearTimers();
      stopVietnameseSpeech();
      childCalmAmbientSound.setDucking(false);
      awardedCurrentGameRef.current = false;

      const nextLevels = createMazeLevelsForAge(nextAgeGroup, deckRng);
      const firstLevel = nextLevels[0]!;
      setSelectedAgeGroup(nextAgeGroup);
      setLevels(nextLevels);
      setLevelIndex(0);
      setHeroPos(firstLevel.start);
      setVisitedKeys([coordKey(firstLevel.start)]);
      setHasKey(false);
      setJustCollectedKey(false);
      setJustReachedGoal(false);
      setBumpShake(false);
      setIsTransitioning(false);
      setIsCompleted(false);
      setStatusMessage(
        firstLevel.keyPos
          ? `Nhặt Chìa khóa Sao trước rồi dẫn ${heroName} về nhà sao nhé!`
          : `Chạm ô đá kề bên hoặc mũi tên dẫn ${heroName} về nhà sao nhé!`
      );
      setGameNonce((prev) => prev + 1);
    },
    [clearTimers, deckRng, heroName]
  );

  const handleMove = useCallback(
    (direction: MazeDirection) => {
      if (isCompleted || isTransitioning) {
        return;
      }

      const result = attemptMazeStep(currentLevel, heroPos, direction, hasKey);

      if (result.status === 'blocked') {
        triggerGentleBump('Có bụi hoa chắn đường rồi, mình đi vòng lối khác nhé!');
        return;
      }

      if (result.status === 'needs-key') {
        triggerGentleBump('Mình ghé nhặt Chìa khóa Sao trước để mở cửa nhà sao nhé!');
        speakWithGentleDucking('Mình nhặt chìa khóa sao trước nhé!');
        return;
      }

      const nextKey = coordKey(result.nextPos);
      setHeroPos(result.nextPos);
      setVisitedKeys((prev) => (prev.includes(nextKey) ? prev : [...prev, nextKey]));

      if (result.status === 'collected-key') {
        setHasKey(true);
        setJustCollectedKey(true);
        setStatusMessage('Hay quá! Con nhặt được Chìa khóa Sao rồi! Về nhà sao thôi!');
        if (effectiveSoundOn) {
          playMatchChime();
        }
        speakWithGentleDucking('Hay quá! Con nhặt được chìa khóa sao rồi!');
        if (keyBurstTimerRef.current !== null) {
          window.clearTimeout(keyBurstTimerRef.current);
        }
        keyBurstTimerRef.current = window.setTimeout(() => {
          setJustCollectedKey(false);
          keyBurstTimerRef.current = null;
        }, 850);
        return;
      }

      if (result.status === 'won') {
        setJustReachedGoal(true);
        setIsTransitioning(true);
        const isLastLevel = levelIndex + 1 >= levels.length;

        if (isLastLevel) {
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
          setStatusMessage(`Tuyệt vời! ${heroName} đã về tới Ngôi nhà Sao!`);
          if (effectiveSoundOn) {
            playVictoryFanfare();
          }
          advanceTimerRef.current = window.setTimeout(() => {
            advanceTimerRef.current = null;
            setIsTransitioning(false);
            setIsCompleted(true);
            speakWithGentleDucking(
              `Hoan hô! Con tìm đường siêu giỏi và nhận được ${game.starsPerWin} sao!`
            );
          }, LEVEL_ADVANCE_MS);
          return;
        }

        setStatusMessage('Giỏi quá! Mình sang mê cung thứ 2 nhé!');
        if (effectiveSoundOn) {
          playMatchChime();
        }
        speakWithGentleDucking('Giỏi quá! Sang mê cung tiếp theo nhé!');
        advanceTimerRef.current = window.setTimeout(() => {
          advanceTimerRef.current = null;
          const nextIdx = levelIndex + 1;
          const nextLvl = levels[nextIdx]!;
          setLevelIndex(nextIdx);
          setHeroPos(nextLvl.start);
          setVisitedKeys([coordKey(nextLvl.start)]);
          setHasKey(false);
          setJustReachedGoal(false);
          setIsTransitioning(false);
          setStatusMessage(
            nextLvl.keyPos
              ? `Màn 2 rồi! Nhặt Chìa khóa Sao rồi dẫn ${heroName} về đích nhé!`
              : `Màn 2 rồi! Dẫn ${heroName} về Ngôi nhà Sao nhé!`
          );
        }, LEVEL_ADVANCE_MS);
        return;
      }

      // Normal step
      if (effectiveSoundOn) {
        playScaleNote(visitedKeys.length % 8);
      }
      setStatusMessage(`Tiếp tục tiến về Ngôi nhà Sao nào!`);
    },
    [
      currentLevel,
      effectiveSoundOn,
      game,
      hasKey,
      heroName,
      heroPos,
      isCompleted,
      isTransitioning,
      levelIndex,
      levels,
      onEarnStar,
      selectedAgeGroup,
      speakWithGentleDucking,
      triggerGentleBump,
      visitedKeys.length,
    ]
  );

  // Keyboard arrow key support for desktop testing & accessibility
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowUp') {
        event.preventDefault();
        handleMove('up');
      } else if (event.key === 'ArrowDown') {
        event.preventDefault();
        handleMove('down');
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        handleMove('left');
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        handleMove('right');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleMove]);

  const handleTileClick = (coord: MazeCoord) => {
    const dir = getDirectionBetweenAdjacent(heroPos, coord);
    if (dir) {
      handleMove(dir);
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

  const progressText = currentLevel.keyPos
    ? `Màn ${levelIndex + 1}/${difficulty.totalLevels} · ${hasKey ? 'Đã có Chìa khóa' : 'Tìm Chìa khóa'}`
    : `Màn ${levelIndex + 1}/${difficulty.totalLevels}`;

  return (
    <KidGameStageShell
      gameKind="rainbow-maze"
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
      victoryTitle={`Hoan hô! ${heroName} đã về tới Ngôi nhà Sao!`}
      onSelectAgeGroup={startFreshGame}
      onToggleSound={handleToggleSound}
      onReplay={() => startFreshGame(selectedAgeGroup)}
      onExit={onExit}
    >
      <div
        key={`${selectedAgeGroup}-${gameNonce}-${levelIndex}`}
        className="maze-game-stage"
        data-testid="rainbow-maze-stage"
        data-age-group={selectedAgeGroup}
        data-level-id={currentLevel.id}
        data-hero-pos={`${heroPos.row},${heroPos.col}`}
        data-has-key={hasKey ? 'true' : 'false'}
      >
        {currentLevel.keyPos ? (
          <div className={`maze-key-status ${hasKey ? 'maze-key-status--found' : ''}`}>
            <KeyRound size={16} aria-hidden="true" />
            <span>
              {hasKey ? 'Đã có Chìa khóa Sao — Cổng đã mở!' : 'Ghé nhặt Chìa khóa Sao trước nhé!'}
            </span>
          </div>
        ) : null}

        {/* 3D Stepping-Stone Rainbow Grid */}
        <motion.div
          className={`maze-grid maze-grid--size-${currentLevel.size}`}
          data-testid="rainbow-maze-grid"
          animate={bumpShake && !prefersReducedMotion ? { x: [-5, 5, -3, 3, 0] } : { x: 0 }}
          transition={{ duration: 0.34 }}
        >
          {Array.from({ length: currentLevel.size * currentLevel.size }, (_, idx) => {
            const row = Math.floor(idx / currentLevel.size);
            const col = idx % currentLevel.size;
            const coord: MazeCoord = { row, col };
            const isHero = coordsEqual(heroPos, coord);
            const isGoal = coordsEqual(currentLevel.goal, coord);
            const isObstacle = isObstacleCoord(currentLevel, coord);
            const isKeyTile =
              Boolean(currentLevel.keyPos) && !hasKey && coordsEqual(currentLevel.keyPos!, coord);
            const isVisited = visitedKeys.includes(coordKey(coord));
            const isAdjacent = getDirectionBetweenAdjacent(heroPos, coord) !== null;
            const isHint = nextHintCoord !== null && coordsEqual(nextHintCoord, coord);
            const goalLocked = isGoal && Boolean(currentLevel.keyPos) && !hasKey;

            return (
              <button
                key={coordKey(coord)}
                type="button"
                data-testid={`maze-cell-${row}-${col}`}
                data-cell-type={
                  isHero
                    ? 'hero'
                    : isGoal
                      ? 'goal'
                      : isObstacle
                        ? 'obstacle'
                        : isKeyTile
                          ? 'key'
                          : 'path'
                }
                aria-label={
                  isHero
                    ? `Vị trí của ${heroName}`
                    : isGoal
                      ? 'Ngôi nhà Sao đích đến'
                      : isObstacle
                        ? 'Bụi nấm hoa chắn đường'
                        : isKeyTile
                          ? 'Chìa khóa Sao'
                          : `Bước tới ô hàng ${row + 1} cột ${col + 1}`
                }
                disabled={isTransitioning || isHero}
                className={`maze-cell ${isVisited ? 'maze-cell--visited' : ''} ${
                  isObstacle ? 'maze-cell--obstacle' : ''
                } ${isGoal ? 'maze-cell--goal' : ''} ${goalLocked ? 'maze-cell--locked' : ''} ${
                  isAdjacent && !isObstacle ? 'maze-cell--reachable' : ''
                } ${isHint ? 'maze-cell--hint' : ''}`}
                onClick={() => handleTileClick(coord)}
              >
                {isObstacle ? (
                  <img
                    src={game.assets.obstacleImage}
                    alt=""
                    className="maze-cell__prop"
                    draggable={false}
                  />
                ) : null}

                {isKeyTile ? (
                  <motion.img
                    src={game.assets.keyImage}
                    alt=""
                    className="maze-cell__prop maze-cell__prop--key"
                    animate={
                      prefersReducedMotion ? undefined : { y: [0, -5, 0], rotate: [-6, 6, -6] }
                    }
                    transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                    draggable={false}
                  />
                ) : null}

                {isGoal && !isHero ? (
                  <img
                    src={game.assets.goalImage}
                    alt=""
                    className="maze-cell__prop maze-cell__prop--goal"
                    draggable={false}
                  />
                ) : null}

                {isHero ? (
                  <motion.img
                    key={`hero-${row}-${col}`}
                    src={heroImage}
                    alt={heroName}
                    className="maze-cell__hero"
                    initial={prefersReducedMotion ? { opacity: 0 } : { scale: 0.72, y: -8 }}
                    animate={{ scale: 1, y: 0 }}
                    transition={{ type: 'spring', stiffness: 320, damping: 20 }}
                    draggable={false}
                  />
                ) : null}

                {isHero && (justCollectedKey || justReachedGoal) ? (
                  <MemorySparkleBurst active />
                ) : null}
              </button>
            );
          })}
        </motion.div>

        {/* Chunky 3D Kid-Friendly D-Pad Controls */}
        <div className="maze-dpad" role="group" aria-label="Điều khiển hướng đi">
          <button
            type="button"
            className="maze-dpad__btn maze-dpad__btn--up"
            aria-label="Đi lên"
            disabled={isTransitioning}
            onClick={() => handleMove('up')}
          >
            <ArrowUp size={24} strokeWidth={3} aria-hidden="true" />
          </button>
          <div className="maze-dpad__middle">
            <button
              type="button"
              className="maze-dpad__btn"
              aria-label="Đi sang trái"
              disabled={isTransitioning}
              onClick={() => handleMove('left')}
            >
              <ArrowLeft size={24} strokeWidth={3} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="maze-dpad__btn"
              aria-label="Đi xuống"
              disabled={isTransitioning}
              onClick={() => handleMove('down')}
            >
              <ArrowDown size={24} strokeWidth={3} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="maze-dpad__btn"
              aria-label="Đi sang phải"
              disabled={isTransitioning}
              onClick={() => handleMove('right')}
            >
              <ArrowRight size={24} strokeWidth={3} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </KidGameStageShell>
  );
}
