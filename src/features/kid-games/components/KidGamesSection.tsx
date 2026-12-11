import { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Sparkles, Star } from 'lucide-react';
import { motion } from 'framer-motion';
import { Badge, ZdogIcon3D, useChildGender } from '@/components/ui';
import type { ChildAgeGroup } from '@/types/care';
import { BUBBLE_COUNT_COVER_BOY, BUBBLE_COUNT_COVER_GIRL } from '../data/bubbleCount.data';
import { KID_GAMES } from '../data/kidGames.data';
import { RAINBOW_MAZE_COVER_BOY, RAINBOW_MAZE_COVER_GIRL } from '../data/rainbowMaze.data';
import { getBubbleCountDifficulty } from '../services/bubbleCountEngine';
import { getEmotionMirrorDifficulty } from '../services/emotionMirrorEngine';
import { getMagicSortDifficulty } from '../services/magicSortEngine';
import { getMemoryDifficulty } from '../services/memoryFlipEngine';
import { getPatternTrainDifficulty } from '../services/patternTrainEngine';
import { getMazeDifficulty } from '../services/rainbowMazeEngine';
import { getShadowDifficulty } from '../services/shadowMatchEngine';
import type { KidGameDefinition } from '../types/kidGame.types';

const GAMES_PER_PAGE = 4;

export interface KidGamesSectionProps {
  ageGroup?: ChildAgeGroup;
  games?: readonly KidGameDefinition[];
  onStartGame: (gameId: string) => void;
}

function chunkGamesIntoPages(
  games: readonly KidGameDefinition[],
  pageSize = GAMES_PER_PAGE
): KidGameDefinition[][] {
  if (games.length === 0) {
    return [];
  }
  const safeSize = Math.max(1, pageSize);
  const pages: KidGameDefinition[][] = [];
  for (let i = 0; i < games.length; i += safeSize) {
    pages.push(games.slice(i, i + safeSize));
  }
  return pages;
}

function getGameAgeBadge(game: KidGameDefinition, ageGroup?: ChildAgeGroup): string {
  if (game.kind === 'shadow-match') {
    return getShadowDifficulty(ageGroup).badge;
  }
  if (game.kind === 'pattern-train') {
    return getPatternTrainDifficulty(ageGroup).badge;
  }
  if (game.kind === 'magic-sort') {
    return getMagicSortDifficulty(ageGroup).badge;
  }
  if (game.kind === 'bubble-count') {
    return getBubbleCountDifficulty(ageGroup).badge;
  }
  if (game.kind === 'rainbow-maze') {
    return getMazeDifficulty(ageGroup).badge;
  }
  if (game.kind === 'emotion-mirror') {
    return getEmotionMirrorDifficulty(ageGroup).badge;
  }
  return getMemoryDifficulty(ageGroup).badge;
}

function getGameCoverImage(game: KidGameDefinition, gender?: 'boy' | 'girl'): string {
  if (game.kind === 'bubble-count') {
    if (gender === 'boy') return BUBBLE_COUNT_COVER_BOY;
    if (gender === 'girl') return BUBBLE_COUNT_COVER_GIRL;
  }
  if (game.kind === 'rainbow-maze') {
    if (gender === 'boy') return RAINBOW_MAZE_COVER_BOY;
    if (gender === 'girl') return RAINBOW_MAZE_COVER_GIRL;
  }
  return game.coverImage;
}

export function KidGamesSection({
  ageGroup,
  games = KID_GAMES,
  onStartGame,
}: KidGamesSectionProps) {
  const activeGender = useChildGender();
  const difficulty = getMemoryDifficulty(ageGroup);
  const pages = chunkGamesIntoPages(games, GAMES_PER_PAGE);
  const [activePage, setActivePage] = useState(0);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const totalPages = pages.length;
  const clampedPage = Math.min(activePage, Math.max(0, totalPages - 1));

  const scrollToPage = (nextPage: number) => {
    const safePage = Math.max(0, Math.min(nextPage, totalPages - 1));
    setActivePage(safePage);
    const track = trackRef.current;
    if (track && track.clientWidth > 0 && typeof track.scrollTo === 'function') {
      track.scrollTo({
        left: safePage * track.clientWidth,
        behavior: 'smooth',
      });
    }
  };

  const handleTrackScroll = () => {
    const track = trackRef.current;
    if (!track || track.clientWidth <= 0) {
      return;
    }
    const pageIndex = Math.round(track.scrollLeft / track.clientWidth);
    const safePage = Math.max(0, Math.min(pageIndex, totalPages - 1));
    if (safePage !== activePage) {
      setActivePage(safePage);
    }
  };

  return (
    <section aria-label="Game hóa" className="kid-games-section gamification-hub">
      <div className="kid-games-header">
        <div className="gamification-hub__title-row">
          {activeGender ? (
            <ZdogIcon3D name={activeGender === 'boy' ? 'boy-rocket' : 'girl-unicorn'} size={32} />
          ) : (
            <Sparkles size={22} color="#7c3aed" aria-hidden="true" />
          )}
          <h3 className="gamification-hub__heading">Game hóa</h3>
          <Badge tone="info">{difficulty.label}</Badge>
          <Badge tone="warning">
            <Star size={13} fill="#facc15" color="#ca8a04" aria-hidden="true" />
            +3 sao/ván
          </Badge>
          {totalPages > 1 ? (
            <span className="gamification-hub__page-count" aria-live="polite">
              Trang {clampedPage + 1}/{totalPages}
            </span>
          ) : null}
        </div>
        <p className="gamification-hub__subtitle">
          {totalPages > 1
            ? 'Lướt sang ngang để xem thêm trò chơi 3D dịu mắt phù hợp độ tuổi.'
            : 'Chọn trò chơi 3D dịu mắt phù hợp độ tuổi để con vừa chơi vừa nhận sao.'}
        </p>
      </div>

      <div className="gamification-carousel">
        <div
          ref={trackRef}
          className="gamification-carousel__track"
          data-testid="gamification-carousel-track"
          onScroll={handleTrackScroll}
        >
          {pages.map((pageGames, pageIdx) => (
            <div
              key={`game-page-${pageIdx}`}
              className="gamification-carousel__page"
              data-testid={`gamification-page-${pageIdx}`}
              aria-label={`Trang trò chơi ${pageIdx + 1}`}
            >
              <div className="gamification-hub__grid">
                {pageGames.map((game) => (
                  <motion.button
                    key={game.id}
                    type="button"
                    aria-label={`Bắt đầu trò: ${game.title}`}
                    className={`child-activity-card gamification-card ${game.toneClass}`}
                    whileHover={{ y: -3, scale: 1.01 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => onStartGame(game.id)}
                  >
                    <span className="gamification-card__art-wrap">
                      <img
                        src={getGameCoverImage(game, activeGender)}
                        alt={game.title}
                        className="gamification-card__art"
                        draggable={false}
                      />
                      <span className="gamification-card__sparkle" aria-hidden="true" />
                    </span>

                    <span className="child-activity-card__title gamification-card__title">
                      {game.title}
                    </span>
                    <span className="gamification-card__desc">{game.subtitle}</span>

                    <div className="gamification-card__badges">
                      <Badge tone="info">{getGameAgeBadge(game, ageGroup)}</Badge>
                      <Badge tone="warning">+{game.starsPerWin} sao/ván</Badge>
                    </div>
                  </motion.button>
                ))}
              </div>
            </div>
          ))}
        </div>

        {totalPages > 1 ? (
          <div className="gamification-carousel__controls" aria-label="Điều hướng trang trò chơi">
            <button
              type="button"
              className="gamification-carousel__nav-btn"
              aria-label="Trang game trước"
              disabled={clampedPage === 0}
              onClick={() => scrollToPage(clampedPage - 1)}
            >
              <ChevronLeft size={18} aria-hidden="true" />
            </button>

            <div
              className="gamification-carousel__dots"
              role="tablist"
              aria-label="Chọn trang game"
            >
              {pages.map((_, idx) => (
                <button
                  key={`dot-${idx}`}
                  type="button"
                  role="tab"
                  aria-selected={idx === clampedPage}
                  aria-label={`Trang ${idx + 1}`}
                  className={`gamification-carousel__dot ${
                    idx === clampedPage ? 'gamification-carousel__dot--active' : ''
                  }`}
                  onClick={() => scrollToPage(idx)}
                />
              ))}
            </div>

            <button
              type="button"
              className="gamification-carousel__nav-btn"
              aria-label="Trang game sau"
              disabled={clampedPage >= totalPages - 1}
              onClick={() => scrollToPage(clampedPage + 1)}
            >
              <ChevronRight size={18} aria-hidden="true" />
            </button>
          </div>
        ) : null}
      </div>
    </section>
  );
}
