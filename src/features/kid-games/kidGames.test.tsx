import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { resolveVietnameseAudioUrl } from '@/utils/vietnameseSpeech';
import {
  BUBBLE_COUNT_GAME_ID,
  EMOTION_MIRROR_GAME_ID,
  KidGameSession,
  KidGamesSection,
  KID_GAMES,
  MAGIC_SORT_GAME_ID,
  MEMORY_FARM_GAME_ID,
  PATTERN_TRAIN_GAME_ID,
  RAINBOW_MAZE_GAME_ID,
  SHADOW_MATCH_GAME_ID,
} from './index';

function createDeterministicRng(seed = 19): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

describe('Gamification Hub (KID_GAMES & KidGamesSection)', () => {
  it('replaces the 10 legacy quiz games with curated 3D games awarding +3 stars/win', () => {
    expect(KID_GAMES).toHaveLength(7);
    const farmGame = KID_GAMES[0]!;
    expect(farmGame.id).toBe(MEMORY_FARM_GAME_ID);
    expect(farmGame.kind).toBe('memory-flip');
    expect(farmGame.starsPerWin).toBe(3);
    if (farmGame.kind === 'memory-flip') {
      expect(farmGame.characters).toHaveLength(8);
    }

    const shadowGame = KID_GAMES[1]!;
    expect(shadowGame.id).toBe(SHADOW_MATCH_GAME_ID);
    expect(shadowGame.kind).toBe('shadow-match');
    expect(shadowGame.starsPerWin).toBe(3);
    if (shadowGame.kind === 'shadow-match') {
      expect(shadowGame.items).toHaveLength(8);
    }

    const trainGame = KID_GAMES[2]!;
    expect(trainGame.id).toBe(PATTERN_TRAIN_GAME_ID);
    expect(trainGame.kind).toBe('pattern-train');
    expect(trainGame.starsPerWin).toBe(3);
    if (trainGame.kind === 'pattern-train') {
      expect(trainGame.passengers).toHaveLength(6);
    }

    const sortGame = KID_GAMES[3]!;
    expect(sortGame.id).toBe(MAGIC_SORT_GAME_ID);
    expect(sortGame.kind).toBe('magic-sort');
    expect(sortGame.starsPerWin).toBe(3);
    if (sortGame.kind === 'magic-sort') {
      expect(sortGame.categories).toHaveLength(3);
      expect(sortGame.items).toHaveLength(9);
    }

    const bubbleGame = KID_GAMES[4]!;
    expect(bubbleGame.id).toBe(BUBBLE_COUNT_GAME_ID);
    expect(bubbleGame.kind).toBe('bubble-count');
    expect(bubbleGame.starsPerWin).toBe(3);
    if (bubbleGame.kind === 'bubble-count') {
      expect(bubbleGame.items).toHaveLength(7);
    }

    const mazeGame = KID_GAMES[5]!;
    expect(mazeGame.id).toBe(RAINBOW_MAZE_GAME_ID);
    expect(mazeGame.kind).toBe('rainbow-maze');
    expect(mazeGame.starsPerWin).toBe(3);

    const emotionGame = KID_GAMES[6]!;
    expect(emotionGame.id).toBe(EMOTION_MIRROR_GAME_ID);
    expect(emotionGame.kind).toBe('emotion-mirror');
    expect(emotionGame.starsPerWin).toBe(3);
    if (emotionGame.kind === 'emotion-mirror') {
      expect(emotionGame.faces).toHaveLength(4);
      expect(emotionGame.gifts).toHaveLength(4);
    }
  });

  it('renders Gamification hub directly across 2 swipeable pages and launches all 3D games', () => {
    const onStartGame = vi.fn();
    render(<KidGamesSection ageGroup="2-4" onStartGame={onStartGame} />);

    expect(screen.getByRole('region', { name: /Game hóa/i })).toBeInTheDocument();
    expect(screen.getByText('Trang 1/2')).toBeInTheDocument();
    expect(screen.getByText('2–4 tuổi')).toBeInTheDocument();
    expect(screen.getByText('Dễ · 4 thẻ')).toBeInTheDocument();
    expect(screen.getByText('Dễ · 2 bóng/lượt')).toBeInTheDocument();
    expect(screen.getByText('Dễ · 4 toa tàu')).toBeInTheDocument();
    expect(screen.getByText('Dễ · 2 giỏ · 4 món')).toBeInTheDocument();
    expect(screen.getByText('Dễ · Đếm 1–3')).toBeInTheDocument();
    expect(screen.getByText('Dễ · Lưới 3×3')).toBeInTheDocument();
    expect(screen.getByText('Dễ · Vui & Buồn')).toBeInTheDocument();
    expect(screen.queryByText(/Ghép chữ theo hình/i)).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Bắt đầu trò: Lật thẻ nông trại 3D/i }));
    expect(onStartGame).toHaveBeenCalledWith(MEMORY_FARM_GAME_ID);

    fireEvent.click(screen.getByRole('button', { name: /Bắt đầu trò: Ghép bóng thần kỳ 3D/i }));
    expect(onStartGame).toHaveBeenCalledWith(SHADOW_MATCH_GAME_ID);

    fireEvent.click(screen.getByRole('button', { name: /Bắt đầu trò: Đoàn tàu quy luật 3D/i }));
    expect(onStartGame).toHaveBeenCalledWith(PATTERN_TRAIN_GAME_ID);

    fireEvent.click(screen.getByRole('button', { name: /Bắt đầu trò: Giỏ phân loại 3D/i }));
    expect(onStartGame).toHaveBeenCalledWith(MAGIC_SORT_GAME_ID);

    fireEvent.click(screen.getByRole('button', { name: /Bắt đầu trò: Bong bóng đếm số 3D/i }));
    expect(onStartGame).toHaveBeenCalledWith(BUBBLE_COUNT_GAME_ID);

    fireEvent.click(screen.getByRole('button', { name: /Bắt đầu trò: Mê cung cầu vồng 3D/i }));
    expect(onStartGame).toHaveBeenCalledWith(RAINBOW_MAZE_GAME_ID);

    fireEvent.click(screen.getByRole('button', { name: /Bắt đầu trò: Gương cảm xúc 3D/i }));
    expect(onStartGame).toHaveBeenCalledWith(EMOTION_MIRROR_GAME_ID);
  });

  it('paginates games into swipeable pages of 4 cards each with dot & arrow controls', () => {
    const baseGame = KID_GAMES[0]!;
    const fiveGames = Array.from({ length: 5 }, (_, idx) => ({
      ...baseGame,
      id: `demo-game-${idx + 1}`,
      title: `Trò chơi 3D số ${idx + 1}`,
    }));

    render(<KidGamesSection ageGroup="4-6" games={fiveGames} onStartGame={vi.fn()} />);

    expect(screen.getByText('Trang 1/2')).toBeInTheDocument();
    expect(screen.getByTestId('gamification-page-0')).toBeInTheDocument();
    expect(screen.getByTestId('gamification-page-1')).toBeInTheDocument();

    const nextBtn = screen.getByRole('button', { name: /Trang game sau/i });
    fireEvent.click(nextBtn);
    expect(screen.getByText('Trang 2/2')).toBeInTheDocument();

    const firstDot = screen.getByRole('tab', { name: 'Trang 1' });
    fireEvent.click(firstDot);
    expect(screen.getByText('Trang 1/2')).toBeInTheDocument();
  });

  it('ships pre-generated Vietnamese MP3 audio clips for every spoken phrase across all 7 3D games', () => {
    const requiredPhrases: string[] = [
      'Hoan hô! Con tìm hết các bạn rồi và được cộng 3 sao!',
      'Giỏi quá! Mình sang lượt tiếp theo nhé!',
      'Hoan hô! Con ghép hết tất cả chiếc bóng và được cộng 3 sao!',
      'Hoan hô! Đoàn tàu cầu vồng đã về đích và con nhận được 3 sao!',
      'Hoan hô! Con xếp gọn tất cả các giỏ và nhận được 3 sao!',
      'Một',
      'Hai',
      'Ba',
      'Bốn',
      'Năm',
      'Sáu',
      'Bảy',
      'Tám',
      'Chín',
      'Mười',
      'Hoan hô! Con đếm siêu giỏi và nhận được 3 sao!',
      'Mình nhặt chìa khóa sao trước nhé!',
      'Hay quá! Con nhặt được chìa khóa sao rồi!',
      'Giỏi quá! Sang mê cung tiếp theo nhé!',
      'Hoan hô! Con tìm đường siêu giỏi và nhận được 3 sao!',
      'Hoan hô! Con hiểu cảm xúc thật giỏi và nhận được 3 sao!',
    ];

    for (const game of KID_GAMES) {
      if (game.kind === 'memory-flip') {
        for (const ch of game.characters) {
          requiredPhrases.push(ch.name, ch.spokenMatch);
        }
      } else if (game.kind === 'shadow-match') {
        for (const item of game.items) {
          requiredPhrases.push(item.name, item.spokenMatch);
        }
      } else if (game.kind === 'pattern-train') {
        for (const p of game.passengers) {
          requiredPhrases.push(p.spokenWin);
        }
      } else if (game.kind === 'magic-sort') {
        for (const item of game.items) {
          requiredPhrases.push(item.name, item.spokenSorted);
        }
      } else if (game.kind === 'bubble-count') {
        for (const item of game.items) {
          for (let n = 1; n <= 9; n += 1) {
            requiredPhrases.push(`Đúng rồi! Đủ ${n} ${item.unitName}!`);
            if (n >= 3) {
              requiredPhrases.push(`Đúng rồi! Có tất cả ${n} ${item.unitName}!`);
            }
          }
        }
      } else if (game.kind === 'emotion-mirror') {
        for (const sc of game.scenarios) {
          requiredPhrases.push(
            sc.storyPrompt,
            sc.spokenEmotionPraise,
            `${sc.spokenEmotionPraise} Con tặng gì cho bạn nhé?`
          );
        }
        for (const gift of game.gifts) {
          requiredPhrases.push(gift.spokenComfort);
        }
      }
    }

    for (const phrase of requiredPhrases) {
      expect(resolveVietnameseAudioUrl(phrase), `Missing audio clip for: ${phrase}`).toMatch(
        /^\/audio\/vi\/vi-[a-f0-9]+\.mp3$/
      );
    }
  });
});

describe('KidGameSession — 3D Memory Flip Game', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  const farmGame = KID_GAMES[0]!;

  it('adapts deck size by age group (2-4: 4 cards with 2s peek, 4-6: 8 cards, 6-8: 12 cards) and allows switching levels', () => {
    vi.useFakeTimers();

    render(
      <KidGameSession
        game={farmGame}
        stars={0}
        ageGroup="2-4"
        deckRng={createDeterministicRng(5)}
        onEarnStar={vi.fn()}
        onExit={vi.fn()}
      />
    );

    const toddlerCards = screen.getAllByTestId(/^memory-card-/);
    expect(toddlerCards).toHaveLength(4);
    // Peek phase reveals all 4 cards during the first 2 seconds
    for (const card of toddlerCards) {
      expect(card).toHaveAttribute('data-revealed', 'true');
    }

    act(() => {
      vi.advanceTimersByTime(2050);
    });

    for (const card of screen.getAllByTestId(/^memory-card-/)) {
      expect(card).toHaveAttribute('data-revealed', 'false');
    }

    // Switch to 4-6 age group (8 cards)
    fireEvent.click(screen.getByRole('button', { name: '4–6 tuổi' }));
    expect(screen.getAllByTestId(/^memory-card-/)).toHaveLength(8);
    for (const card of screen.getAllByTestId(/^memory-card-/)) {
      expect(card).toHaveAttribute('data-revealed', 'false');
    }

    // Switch to 6-8 age group (12 cards)
    fireEvent.click(screen.getByRole('button', { name: '6–8 tuổi' }));
    expect(screen.getAllByTestId(/^memory-card-/)).toHaveLength(12);
  });

  it('flips cards back gently after mismatch without awarding stars and locks a 3rd click while comparing', () => {
    vi.useFakeTimers();
    const onEarnStar = vi.fn();

    render(
      <KidGameSession
        game={farmGame}
        stars={2}
        ageGroup="4-6"
        deckRng={createDeterministicRng(13)}
        onEarnStar={onEarnStar}
        onExit={vi.fn()}
      />
    );

    const cards = screen.getAllByTestId(/^memory-card-/);
    const firstCard = cards[0]!;
    const firstKey = firstCard.getAttribute('data-pair-key');
    const differentCard = cards.find((el) => el.getAttribute('data-pair-key') !== firstKey)!;
    const thirdCard = cards.find((el) => el !== firstCard && el !== differentCard)!;

    fireEvent.click(firstCard);
    fireEvent.click(differentCard);

    expect(firstCard).toHaveAttribute('data-revealed', 'true');
    expect(differentCard).toHaveAttribute('data-revealed', 'true');

    // Third card cannot be flipped while comparing mismatch
    fireEvent.click(thirdCard);
    expect(thirdCard).toHaveAttribute('data-revealed', 'false');

    act(() => {
      vi.advanceTimersByTime(950);
    });

    expect(firstCard).toHaveAttribute('data-revealed', 'false');
    expect(differentCard).toHaveAttribute('data-revealed', 'false');
    expect(onEarnStar).not.toHaveBeenCalled();
  });

  it('awards +3 stars strictly once on completing a round and awards another +3 stars on replaying a fresh round', () => {
    vi.useFakeTimers();
    const onEarnStar = vi.fn();

    render(
      <KidGameSession
        game={farmGame}
        stars={0}
        ageGroup="2-4"
        deckRng={createDeterministicRng(23)}
        onEarnStar={onEarnStar}
        onExit={vi.fn()}
      />
    );

    // Finish initial 2s peek
    act(() => {
      vi.advanceTimersByTime(2100);
    });

    const solveCurrentBoard = () => {
      const cards = screen.getAllByTestId(/^memory-card-/);
      const groups = new Map<string, HTMLElement[]>();
      for (const el of cards) {
        const key = el.getAttribute('data-pair-key')!;
        const list = groups.get(key) ?? [];
        list.push(el);
        groups.set(key, list);
      }
      for (const pair of groups.values()) {
        fireEvent.click(pair[0]!);
        fireEvent.click(pair[1]!);
      }
    };

    solveCurrentBoard();

    expect(onEarnStar).toHaveBeenCalledTimes(1);
    expect(onEarnStar).toHaveBeenCalledWith(
      expect.objectContaining({
        game: farmGame,
        starsEarned: 3,
        ageGroup: '2-4',
      })
    );
    expect(screen.getByText(/Đã nhận \+3 sao/i)).toBeInTheDocument();

    // Start a fresh round and win again -> earns +3 stars again
    fireEvent.click(screen.getByRole('button', { name: /Chơi ván mới/i }));
    act(() => {
      vi.advanceTimersByTime(2100);
    });
    solveCurrentBoard();

    expect(onEarnStar).toHaveBeenCalledTimes(2);
  });

  it('enables game sound by default and toggles via top-right speaker button', () => {
    render(
      <KidGameSession
        game={farmGame}
        stars={0}
        ageGroup="4-6"
        deckRng={createDeterministicRng(3)}
        onEarnStar={vi.fn()}
        onExit={vi.fn()}
      />
    );

    const soundBtn = screen.getByRole('button', { name: /Tắt âm thanh trò chơi/i });
    expect(soundBtn).toHaveAttribute('aria-pressed', 'true');

    fireEvent.click(soundBtn);
    const mutedBtn = screen.getByRole('button', { name: /Bật âm thanh trò chơi/i });
    expect(mutedBtn).toHaveAttribute('aria-pressed', 'false');
  });

  it('switches the full-screen animated 3D backdrop between Superhero (boy), Princess (girl), and Farm themes', () => {
    const { rerender } = render(
      <KidGameSession
        game={farmGame}
        stars={0}
        ageGroup="4-6"
        childGender="boy"
        deckRng={createDeterministicRng(17)}
        onEarnStar={vi.fn()}
        onExit={vi.fn()}
      />
    );
    expect(screen.getByTestId('memory-stage-backdrop')).toHaveAttribute('data-scene-theme', 'boy');
    expect(screen.getByTestId('memory-stage-backdrop')).toHaveAttribute(
      'data-scene-world',
      'memory-flip-boy'
    );

    rerender(
      <KidGameSession
        game={farmGame}
        stars={0}
        ageGroup="4-6"
        childGender="girl"
        deckRng={createDeterministicRng(17)}
        onEarnStar={vi.fn()}
        onExit={vi.fn()}
      />
    );
    expect(screen.getByTestId('memory-stage-backdrop')).toHaveAttribute('data-scene-theme', 'girl');
    expect(screen.getByTestId('memory-stage-backdrop')).toHaveAttribute(
      'data-scene-world',
      'memory-flip-girl'
    );

    rerender(
      <KidGameSession
        game={farmGame}
        stars={0}
        ageGroup="4-6"
        deckRng={createDeterministicRng(17)}
        onEarnStar={vi.fn()}
        onExit={vi.fn()}
      />
    );
    expect(screen.getByTestId('memory-stage-backdrop')).toHaveAttribute('data-scene-theme', 'farm');
  });
});
