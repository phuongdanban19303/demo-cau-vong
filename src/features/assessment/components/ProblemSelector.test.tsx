import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { PROBLEM_DOMAINS } from '../data/problems.data';
import { ProblemSelector } from './ProblemSelector';

describe('ProblemSelector', () => {
  it('renders all 5 problem cards with illustrations, quick demo presets, and disclaimer', () => {
    render(
      <ProblemSelector
        selectedProblems={[]}
        onToggleProblem={vi.fn()}
        onChangePriority={vi.fn()}
        onApplyPreset={vi.fn()}
        onNext={vi.fn()}
      />
    );

    expect(PROBLEM_DOMAINS).toHaveLength(5);
    for (const domain of PROBLEM_DOMAINS) {
      expect(screen.getByText(domain.title)).toBeInTheDocument();
      expect(screen.getByAltText(new RegExp(domain.shortTitle, 'i'))).toBeInTheDocument();
    }
    expect(screen.getByAltText(/Bạn Cầu Vồng/i)).toBeInTheDocument();
    expect(screen.getByText(/Hồ sơ Demo nhanh/i)).toBeInTheDocument();
    expect(screen.getByText(/không thay thế chẩn đoán y khoa/i)).toBeInTheDocument();
  });

  it('toggles selection when clicking directly on the card and applies preset on 1-click', () => {
    const onToggleProblem = vi.fn();
    const onApplyPreset = vi.fn();

    render(
      <ProblemSelector
        selectedProblems={[]}
        onToggleProblem={onToggleProblem}
        onChangePriority={vi.fn()}
        onApplyPreset={onApplyPreset}
        onNext={vi.fn()}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /Rối loạn xử lý giác quan/i }));
    expect(onToggleProblem).toHaveBeenCalledWith('sensory');

    fireEvent.click(screen.getByRole('button', { name: /Bé 2–3 tuổi: Chậm nói & kén ăn/i }));
    expect(onApplyPreset).toHaveBeenCalledWith(['communication', 'feeding-gi']);
  });

  it('validates empty selection and advances via CTA when selected', () => {
    const onNext = vi.fn();
    const { rerender } = render(
      <ProblemSelector
        selectedProblems={[]}
        onToggleProblem={vi.fn()}
        onChangePriority={vi.fn()}
        onApplyPreset={vi.fn()}
        onNext={onNext}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /Tiếp tục: Xem Học liệu/i }));
    expect(onNext).not.toHaveBeenCalled();
    expect(screen.getByText(/vui lòng chọn ít nhất 1 vấn đề/i)).toBeInTheDocument();

    rerender(
      <ProblemSelector
        selectedProblems={[{ id: 'communication', priority: 'moderate' }]}
        onToggleProblem={vi.fn()}
        onChangePriority={vi.fn()}
        onApplyPreset={vi.fn()}
        onNext={onNext}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /Tiếp tục: Xem Học liệu/i }));
    expect(onNext).toHaveBeenCalledTimes(1);
  });

  it('offers 1-tap feeding demo preset and displays sensory explanation when feeding-gi is selected', () => {
    const onApplyPreset = vi.fn();

    const { rerender } = render(
      <ProblemSelector
        selectedProblems={[]}
        onToggleProblem={vi.fn()}
        onChangePriority={vi.fn()}
        onApplyPreset={onApplyPreset}
        onNext={vi.fn()}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /Bé chỉ ăn cơm\/mì, kén rau/i }));
    expect(onApplyPreset).toHaveBeenCalledWith(['feeding-gi']);

    rerender(
      <ProblemSelector
        selectedProblems={[{ id: 'feeding-gi', priority: 'moderate' }]}
        onToggleProblem={vi.fn()}
        onChangePriority={vi.fn()}
        onApplyPreset={onApplyPreset}
        onNext={vi.fn()}
      />
    );

    expect(screen.getByText(/Vì sao con lại kén ăn như vậy\?/i)).toBeInTheDocument();
    expect(screen.getByText(/70,4%/i)).toBeInTheDocument();
    expect(screen.getByText(/Chỉ ăn món màu trắng\/be/i)).toBeInTheDocument();
  });
});
