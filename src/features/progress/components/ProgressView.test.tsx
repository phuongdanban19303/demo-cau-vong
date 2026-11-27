import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ProgressView } from './ProgressView';

describe('ProgressView', () => {
  it('switches KPI metrics, celebration illustration, and SVG trend chart series', () => {
    render(
      <ProgressView
        selectedProblemIds={['communication', 'repetitive']}
        stars={5}
        completedTasksCount={4}
        totalTasksCount={6}
        onBack={vi.fn()}
        onResetDemo={vi.fn()}
      />
    );

    expect(screen.getByAltText(/Chúc mừng tiến bộ/i)).toBeInTheDocument();
    expect(screen.getByText('72%')).toBeInTheDocument();
    expect(screen.getByLabelText(/Biểu đồ xu hướng tiến bộ/i)).toBeInTheDocument();
    expect(screen.getByText('T2')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Theo Năm' }));
    expect(screen.getByText('91%')).toBeInTheDocument();
    expect(screen.getByText('Q1')).toBeInTheDocument();
  });

  it('renders Before-vs-After SVG comparison chart with numeric deltas', () => {
    render(
      <ProgressView
        selectedProblemIds={['communication']}
        stars={8}
        completedTasksCount={3}
        totalTasksCount={3}
        onBack={vi.fn()}
        onResetDemo={vi.fn()}
      />
    );

    expect(screen.getByLabelText(/Biểu đồ so sánh Trước và Sau lộ trình/i)).toBeInTheDocument();
    expect(screen.getByText(/74 \(\+42 điểm\)/i)).toBeInTheDocument();
  });
});
