import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion, type PanInfo } from 'framer-motion';
import type { ChildAgeGroup, ChildGender } from '@/types/care';
import { speakVietnamese, stopVietnameseSpeech } from '@/utils/vietnameseSpeech';
import { childCalmAmbientSound } from '../services/calmAmbientSound';
import { resolveMemoryAgeGroup } from '../services/memoryFlipEngine';
import {
  createMagicSortSession,
  getMagicSortDifficulty,
  isSortChoiceCorrect,
} from '../services/magicSortEngine';
import {
  playFlipPop,
  playMatchChime,
  playMismatchGentle,
  playVictoryFanfare,
} from '../services/memoryFlipSound';
import type {
  KidGameRewardPayload,
  MagicSortGameDefinition,
  MagicSortSessionState,
  SortCategoryId,
} from '../types/kidGame.types';
import { KidGameStageShell } from './KidGameStageShell';
import { MemorySparkleBurst } from './MemorySparkleBurst';

const MAGNETIC_DROP_PADDING_PX = 36;
const NEXT_ITEM_DELAY_MS = 460;
const WRONG_SHAKE_MS = 420;

export interface MagicSortGameProps {
  game: MagicSortGameDefinition;
  stars: number;
  ageGroup?: ChildAgeGroup;
  childGender?: ChildGender;
  mutedByCalmSilence?: boolean;
  deckRng?: () => number;
  onEarnStar: (payload: KidGameRewardPayload) => void;
  onExit: () => void;
}

export function MagicSortGame({
  game,
  stars,
  ageGroup,
  childGender,
  mutedByCalmSilence = false,
  deckRng,
  onEarnStar,
  onExit,
}: MagicSortGameProps) {
  const prefersReducedMotion = useReducedMotion();
  const initialAgeGroup = resolveMemoryAgeGroup(ageGroup);
  const [selectedAgeGroup, setSelectedAgeGroup] = useState<ChildAgeGroup>(initialAgeGroup);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(!mutedByCalmSilence);
  const [session, setSession] = useState<MagicSortSessionState>(() =>
    createMagicSortSession(game.categories, game.items, initialAgeGroup, deckRng)
  );
  const [itemIndex, setItemIndex] = useState(0);
  const [collectedByBasket, setCollectedByBasket] = useState<Record<string, number>>({});
  const [celebratingBasketId, setCelebratingBasketId] = useState<SortCategoryId | null>(null);
  const [wrongBasketId, setWrongBasketId] = useState<SortCategoryId | null>(null);
  const [isAdvancing, setIsAdvancing] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [sessionEarnedStars, setSessionEarnedStars] = useState(0);
  const [gameNonce, setGameNonce] = useState(0);
  const [statusMessage, setStatusMessage] = useState(
    'Kéo hoặc chạm giỏ đúng để xếp bạn đồ vật nhé!'
  );

  const basketRefs = useRef<Map<SortCategoryId, HTMLButtonElement>>(new Map());
  const awardedCurrentGameRef = useRef(false);
  const advanceTimerRef = useRef<number | null>(null);
  const wrongTimerRef = useRef<number | null>(null);
  const duckTimerRef = useRef<number | null>(null);

  const difficulty = getMagicSortDifficulty(selectedAgeGroup);
  const currentItem = session.queue[itemIndex];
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
      setSession(createMagicSortSession(game.categories, game.items, nextAgeGroup, deckRng));
      setItemIndex(0);
      setCollectedByBasket({});
      setCelebratingBasketId(null);
      setWrongBasketId(null);
      setIsAdvancing(false);
      setIsCompleted(false);
      setStatusMessage('Kéo hoặc chạm giỏ đúng để xếp bạn đồ vật nhé!');
      setGameNonce((prev) => prev + 1);
    },
    [clearTimers, deckRng, game.categories, game.items]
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

  const handleChooseBasket = useCallback(
    (basketId: SortCategoryId) => {
      if (isCompleted || isAdvancing || !currentItem) {
        return;
      }

      if (!isSortChoiceCorrect(currentItem, basketId)) {
        setWrongBasketId(basketId);
        setStatusMessage(`${currentItem.name} chưa ở giỏ này đâu, con thử giỏ khác nhé!`);
        if (effectiveSoundOn) {
          playMismatchGentle();
        }
        if (wrongTimerRef.current !== null) {
          window.clearTimeout(wrongTimerRef.current);
        }
        wrongTimerRef.current = window.setTimeout(() => {
          setWrongBasketId(null);
          wrongTimerRef.current = null;
        }, WRONG_SHAKE_MS);
        return;
      }

      setCelebratingBasketId(basketId);
      setWrongBasketId(null);
      setIsAdvancing(true);
      setCollectedByBasket((prev) => ({
        ...prev,
        [basketId]: (prev[basketId] ?? 0) + 1,
      }));
      setStatusMessage(currentItem.spokenSorted);

      const isLastItem = itemIndex + 1 >= session.queue.length;
      if (effectiveSoundOn) {
        playMatchChime();
      }
      speakWithGentleDucking(currentItem.spokenSorted);

      advanceTimerRef.current = window.setTimeout(() => {
        advanceTimerRef.current = null;
        setCelebratingBasketId(null);
        setIsAdvancing(false);

        if (isLastItem) {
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
            `Hoan hô! Con xếp gọn tất cả các giỏ và nhận được ${game.starsPerWin} sao!`
          );
          return;
        }

        setItemIndex((prev) => prev + 1);
      }, NEXT_ITEM_DELAY_MS);
    },
    [
      currentItem,
      effectiveSoundOn,
      game,
      isAdvancing,
      isCompleted,
      itemIndex,
      onEarnStar,
      selectedAgeGroup,
      session.queue.length,
      speakWithGentleDucking,
    ]
  );

  const handleBubbleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (isCompleted || isAdvancing || !currentItem) {
      return;
    }

    const dropX = info.point.x;
    const dropY = info.point.y;
    let closestBasketId: SortCategoryId | null = null;
    let closestDistance = Number.POSITIVE_INFINITY;

    for (const basket of session.baskets) {
      const el = basketRefs.current.get(basket.id);
      if (!el) continue;
      const rect = el.getBoundingClientRect();
      const within =
        dropX >= rect.left - MAGNETIC_DROP_PADDING_PX &&
        dropX <= rect.right + MAGNETIC_DROP_PADDING_PX &&
        dropY >= rect.top - MAGNETIC_DROP_PADDING_PX &&
        dropY <= rect.bottom + MAGNETIC_DROP_PADDING_PX;

      if (within) {
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dist = Math.hypot(dropX - cx, dropY - cy);
        if (dist < closestDistance) {
          closestDistance = dist;
          closestBasketId = basket.id;
        }
      }
    }

    if (closestBasketId) {
      handleChooseBasket(closestBasketId);
    }
  };

  const sortedCount = Math.min(itemIndex + (isAdvancing ? 1 : 0), difficulty.totalItems);

  return (
    <KidGameStageShell
      gameKind="magic-sort"
      title={game.title}
      stars={stars}
      starsPerWin={game.starsPerWin}
      sessionEarnedStars={sessionEarnedStars}
      selectedAgeGroup={selectedAgeGroup}
      childGender={childGender}
      soundOn={effectiveSoundOn}
      progressLabel={`Đã xếp ${sortedCount}/${difficulty.totalItems} món`}
      statusMessage={statusMessage}
      isCompleted={isCompleted}
      victoryTitle="Hoan hô! Con xếp gọn tất cả các giỏ rồi!"
      onSelectAgeGroup={startFreshGame}
      onToggleSound={handleToggleSound}
      onReplay={() => startFreshGame(selectedAgeGroup)}
      onExit={onExit}
    >
      <div
        className="sort-game-stage"
        data-testid="magic-sort-stage"
        data-age-group={selectedAgeGroup}
      >
        {/* Center Floating Crystal Bubble with Current 3D Object */}
        <div className="sort-bubble-zone">
          {currentItem ? (
            <motion.div
              key={`${selectedAgeGroup}-${gameNonce}-${itemIndex}-${currentItem.id}`}
              className="sort-crystal-bubble"
              data-testid="sort-active-item"
              data-item-id={currentItem.id}
              data-category-id={currentItem.categoryId}
              style={{ ['--item-accent' as string]: currentItem.accentColor }}
              drag={!prefersReducedMotion && !isAdvancing}
              dragSnapToOrigin
              dragElastic={0.2}
              whileDrag={{ scale: 1.12, zIndex: 40, cursor: 'grabbing' }}
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.55, y: -22 }}
              animate={
                isAdvancing
                  ? { opacity: 0, scale: 0.4, y: 40 }
                  : prefersReducedMotion
                    ? { opacity: 1, scale: 1, y: 0 }
                    : { opacity: 1, scale: 1, y: [0, -7, 0] }
              }
              transition={
                isAdvancing
                  ? { duration: 0.28, ease: 'easeIn' }
                  : { duration: 3.2, repeat: Infinity, ease: 'easeInOut' }
              }
              onDragEnd={handleBubbleDragEnd}
              onClick={() => {
                if (effectiveSoundOn) playFlipPop();
                speakWithGentleDucking(currentItem.name);
              }}
            >
              <span className="sort-crystal-bubble__sheen" aria-hidden="true" />
              <img
                src={currentItem.image}
                alt={currentItem.name}
                className="sort-crystal-bubble__img"
                draggable={false}
              />
              <span className="sort-crystal-bubble__name">{currentItem.name}</span>
            </motion.div>
          ) : null}
        </div>

        {/* Bottom 3D Magic Baskets */}
        <div
          className={`sort-baskets-grid sort-baskets-grid--count-${session.baskets.length}`}
          role="group"
          aria-label="Chọn giỏ để xếp đồ vật"
        >
          {session.baskets.map((basket) => {
            const count = collectedByBasket[basket.id] ?? 0;
            const isCelebrating = celebratingBasketId === basket.id;
            const isWrong = wrongBasketId === basket.id;

            return (
              <motion.button
                key={basket.id}
                ref={(node) => {
                  if (node) {
                    basketRefs.current.set(basket.id, node);
                  } else {
                    basketRefs.current.delete(basket.id);
                  }
                }}
                type="button"
                data-testid={`sort-basket-${basket.id}`}
                data-basket-id={basket.id}
                aria-label={`Xếp vào ${basket.spokenName}`}
                disabled={isAdvancing}
                className={`sort-basket-card ${isCelebrating ? 'sort-basket-card--celebrate' : ''}`}
                style={{
                  ['--basket-accent' as string]: basket.accentColor,
                  ['--basket-rim' as string]: basket.rimColor,
                }}
                animate={
                  isWrong && !prefersReducedMotion
                    ? { x: [-6, 6, -4, 4, 0] }
                    : isCelebrating && !prefersReducedMotion
                      ? { scale: [1, 1.12, 1], y: [0, -6, 0] }
                      : { x: 0, scale: 1, y: 0 }
                }
                whileHover={
                  isAdvancing || prefersReducedMotion ? undefined : { y: -4, scale: 1.03 }
                }
                whileTap={isAdvancing || prefersReducedMotion ? undefined : { scale: 0.95 }}
                transition={{ duration: 0.35 }}
                onClick={() => handleChooseBasket(basket.id)}
              >
                <span className="sort-basket-card__rim" aria-hidden="true" />
                <span className="sort-basket-card__icon-wrap">
                  <img
                    src={basket.iconImage}
                    alt=""
                    className="sort-basket-card__icon"
                    draggable={false}
                  />
                </span>
                <span className="sort-basket-card__label">{basket.label}</span>
                <span className="sort-basket-card__count">{count} món</span>
                <MemorySparkleBurst active={isCelebrating} />
              </motion.button>
            );
          })}
        </div>
      </div>
    </KidGameStageShell>
  );
}
