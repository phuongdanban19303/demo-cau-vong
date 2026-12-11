import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { EMOTION_MIRROR_GAME_ID, getKidGameById } from '../data/kidGames.data';
import type { EmotionMirrorGameDefinition } from '../types/kidGame.types';
import { EmotionMirrorGame } from './EmotionMirrorGame';

function createDeterministicRng(seed = 97): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

describe('EmotionMirrorGame — Gương cảm xúc 3D', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  const emotionGame = getKidGameById(EMOTION_MIRROR_GAME_ID) as EmotionMirrorGameDefinition;

  it('switches unique boy/girl 3D worlds and scales option count by age group', () => {
    const { rerender } = render(
      <EmotionMirrorGame
        game={emotionGame}
        stars={0}
        ageGroup="2-4"
        childGender="boy"
        deckRng={createDeterministicRng(17)}
        onEarnStar={vi.fn()}
        onExit={vi.fn()}
      />
    );

    expect(screen.getByTestId('memory-stage-backdrop')).toHaveAttribute(
      'data-scene-world',
      'emotion-mirror-boy'
    );
    expect(screen.getAllByTestId(/^emotion-option-/)).toHaveLength(2);

    fireEvent.click(screen.getByRole('button', { name: '4–6 tuổi' }));
    expect(screen.getAllByTestId(/^emotion-option-/)).toHaveLength(3);

    rerender(
      <EmotionMirrorGame
        game={emotionGame}
        stars={0}
        ageGroup="6-8"
        childGender="girl"
        deckRng={createDeterministicRng(17)}
        onEarnStar={vi.fn()}
        onExit={vi.fn()}
      />
    );
    expect(screen.getByTestId('memory-stage-backdrop')).toHaveAttribute(
      'data-scene-world',
      'emotion-mirror-girl'
    );
  });

  it('completes all 3 toddler rounds to award +3 stars strictly once and runs 2-step emotion + care gift flow on 6-8', () => {
    vi.useFakeTimers();
    const onEarnStar = vi.fn();

    render(
      <EmotionMirrorGame
        game={emotionGame}
        stars={0}
        ageGroup="2-4"
        childGender="girl"
        deckRng={createDeterministicRng(23)}
        onEarnStar={onEarnStar}
        onExit={vi.fn()}
      />
    );

    // Wrong choice does not advance or award stars
    const wrongBtn = screen
      .getAllByTestId(/^emotion-option-/)
      .find((el) => el.getAttribute('data-correct') === 'false')!;
    fireEvent.click(wrongBtn);
    expect(onEarnStar).not.toHaveBeenCalled();

    const solveOneEmotionRound = () => {
      const rightBtn = screen
        .getAllByTestId(/^emotion-option-/)
        .find((el) => el.getAttribute('data-correct') === 'true')!;
      fireEvent.click(rightBtn);
      act(() => {
        vi.advanceTimersByTime(1000);
      });
    };

    solveOneEmotionRound();
    expect(onEarnStar).not.toHaveBeenCalled();
    solveOneEmotionRound();
    solveOneEmotionRound();

    expect(onEarnStar).toHaveBeenCalledTimes(1);
    expect(onEarnStar).toHaveBeenCalledWith(
      expect.objectContaining({
        game: emotionGame,
        starsEarned: 3,
        ageGroup: '2-4',
      })
    );
    expect(screen.getByText(/Đã nhận \+3 sao/i)).toBeInTheDocument();

    // Switch to 6-8 -> 2-step flow (emotion -> care gift)
    fireEvent.click(screen.getByRole('button', { name: '6–8 tuổi' }));
    const rightEmotion = screen
      .getAllByTestId(/^emotion-option-/)
      .find((el) => el.getAttribute('data-correct') === 'true')!;
    fireEvent.click(rightEmotion);

    expect(screen.getByTestId('emotion-mirror-stage')).toHaveAttribute('data-step', 'care');
    const rightGift = screen
      .getAllByTestId(/^gift-option-/)
      .find((el) => el.getAttribute('data-correct') === 'true')!;
    fireEvent.click(rightGift);
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(screen.getByText(/Tình huống 2\/4/i)).toBeInTheDocument();

    // Tapping "Nghe tình huống" re-enables sound if muted and replays audio immediately
    fireEvent.click(screen.getByRole('button', { name: /Tắt âm thanh trò chơi/i }));
    expect(screen.getByRole('button', { name: /Bật âm thanh trò chơi/i })).toHaveAttribute(
      'aria-pressed',
      'false'
    );
    fireEvent.click(screen.getByRole('button', { name: /Nghe tình huống/i }));
    expect(screen.getByRole('button', { name: /Tắt âm thanh trò chơi/i })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
  });
});
