import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { KID_GAMES } from './data/kidGames.data';
import { KidGameSession } from './components/KidGameSession';

describe('KID_GAMES catalog', () => {
  it('provides at least 10 diverse child games including thinking games, each with 5 to 10 rounds', () => {
    expect(KID_GAMES.length).toBeGreaterThanOrEqual(10);
    expect(KID_GAMES.filter((g) => g.badgeLabel === 'Tư duy').length).toBeGreaterThanOrEqual(4);
    for (const game of KID_GAMES) {
      expect(game.rounds.length).toBeGreaterThanOrEqual(5);
      expect(game.rounds.length).toBeLessThanOrEqual(10);
    }
  });
});

describe('KidGameSession', () => {
  const wordMatchGame = KID_GAMES.find((g) => g.id === 'kid-word-match')!;
  const fillLetterGame = KID_GAMES.find((g) => g.id === 'kid-fill-letter')!;
  const countGame = KID_GAMES.find((g) => g.id === 'kid-count-items')!;

  it('awards +1 star immediately on each correct word match without double-awarding or penalizing wrong tries', () => {
    const onEarnStar = vi.fn();
    render(
      <KidGameSession game={wordMatchGame} stars={2} onEarnStar={onEarnStar} onExit={vi.fn()} />
    );

    expect(screen.getByText(/Lượt 1 \/ 6/i)).toBeInTheDocument();
    expect(screen.getByText(/2 sao/i)).toBeInTheDocument();

    const firstRound = wordMatchGame.rounds[0]!;
    const wrongOpt = firstRound.options.find((opt) => opt.id !== firstRound.correctOptionId)!;
    const rightOpt = firstRound.options.find((opt) => opt.id === firstRound.correctOptionId)!;

    // Wrong tap -> gentle retry, 0 stars awarded
    fireEvent.click(screen.getByRole('button', { name: wrongOpt.label }));
    expect(onEarnStar).not.toHaveBeenCalled();
    expect(screen.getByText(/Gần đúng rồi! Con nhìn kỹ rồi thử lại nhé\./i)).toBeInTheDocument();

    // Correct tap -> awards +1 star immediately
    const rightButton = screen.getByRole('button', { name: rightOpt.label });
    fireEvent.click(rightButton);
    expect(onEarnStar).toHaveBeenCalledTimes(1);
    expect(onEarnStar).toHaveBeenCalledWith(wordMatchGame, firstRound);
    expect(screen.getByText(/Đúng rồi! Con vừa nhận \+1 sao!/i)).toBeInTheDocument();

    // Clicking the already-solved option again cannot double award
    fireEvent.click(rightButton);
    expect(onEarnStar).toHaveBeenCalledTimes(1);

    // Move to round 2 and match right away -> awards 2nd star immediately
    fireEvent.click(screen.getByRole('button', { name: /Lượt tiếp theo/i }));
    expect(screen.getByText(/Lượt 2 \/ 6/i)).toBeInTheDocument();
    const secondRound = wordMatchGame.rounds[1]!;
    const secondRightOpt = secondRound.options.find(
      (opt) => opt.id === secondRound.correctOptionId
    )!;
    fireEvent.click(screen.getByRole('button', { name: secondRightOpt.label }));
    expect(onEarnStar).toHaveBeenCalledTimes(2);
  });

  it('completes a fill-letter game end to end across all rounds and shows celebration screen', () => {
    const onEarnStar = vi.fn();
    render(
      <KidGameSession game={fillLetterGame} stars={0} onEarnStar={onEarnStar} onExit={vi.fn()} />
    );

    for (let i = 0; i < fillLetterGame.rounds.length; i += 1) {
      const round = fillLetterGame.rounds[i]!;
      const rightOpt = round.options.find((opt) => opt.id === round.correctOptionId)!;
      fireEvent.click(screen.getByRole('button', { name: rightOpt.label }));
      expect(onEarnStar).toHaveBeenCalledTimes(i + 1);

      if (i < fillLetterGame.rounds.length - 1) {
        fireEvent.click(screen.getByRole('button', { name: /Lượt tiếp theo/i }));
      } else {
        fireEvent.click(screen.getByRole('button', { name: /Xem kết quả/i }));
      }
    }

    expect(screen.getByRole('heading', { name: /Hoan hô/i })).toBeInTheDocument();
    expect(screen.getByText(/\+6 sao/i)).toBeInTheDocument();
  });

  it('renders visual counting items and awards +1 star on choosing correct number', () => {
    const onEarnStar = vi.fn();
    render(<KidGameSession game={countGame} stars={1} onEarnStar={onEarnStar} onExit={vi.fn()} />);

    const round = countGame.rounds[0]!;
    const rightOpt = round.options.find((opt) => opt.id === round.correctOptionId)!;
    fireEvent.click(screen.getByRole('button', { name: rightOpt.label }));
    expect(onEarnStar).toHaveBeenCalledTimes(1);
  });

  it('supports logic pattern sequence and visual comparison thinking games awarding +1 star per round', () => {
    const patternGame = KID_GAMES.find((g) => g.id === 'kid-logic-pattern')!;
    const compareGame = KID_GAMES.find((g) => g.id === 'kid-logic-compare')!;
    expect(patternGame).toBeDefined();
    expect(compareGame).toBeDefined();

    const onEarnPattern = vi.fn();
    render(
      <KidGameSession game={patternGame} stars={0} onEarnStar={onEarnPattern} onExit={vi.fn()} />
    );
    expect(screen.getByLabelText(/Chuỗi quy luật/i)).toBeInTheDocument();
    const firstPattern = patternGame.rounds[0]!;
    const rightPattern = firstPattern.options.find(
      (opt) => opt.id === firstPattern.correctOptionId
    )!;
    fireEvent.click(screen.getByRole('button', { name: rightPattern.label }));
    expect(onEarnPattern).toHaveBeenCalledTimes(1);

    const onEarnCompare = vi.fn();
    render(
      <KidGameSession game={compareGame} stars={1} onEarnStar={onEarnCompare} onExit={vi.fn()} />
    );
    expect(screen.getByLabelText(/So sánh hai nhóm/i)).toBeInTheDocument();
    const firstCompare = compareGame.rounds[0]!;
    const rightCompare = firstCompare.options.find(
      (opt) => opt.id === firstCompare.correctOptionId
    )!;
    fireEvent.click(screen.getByRole('button', { name: rightCompare.label }));
    expect(onEarnCompare).toHaveBeenCalledTimes(1);
  });
});
