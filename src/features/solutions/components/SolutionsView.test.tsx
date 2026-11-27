import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { SolutionsView } from './SolutionsView';

describe('SolutionsView', () => {
  it('renders illustrated material cards and supports problem filtering', () => {
    render(
      <SolutionsView
        selectedProblemIds={['communication', 'sensory']}
        viewedMaterialIds={[]}
        onMarkViewed={vi.fn()}
        onBack={vi.fn()}
        onNext={vi.fn()}
      />
    );

    const openButtons = screen.getAllByRole('button', { name: /Mở học liệu/i });
    expect(openButtons.length).toBeGreaterThanOrEqual(4);
    expect(screen.getAllByRole('img').length).toBeGreaterThanOrEqual(4);
    expect(screen.queryByText(/Nhật ký Tiêu hóa Bristol/i)).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Xử lý giác quan/i }));
    const filteredButtons = screen.getAllByRole('button', { name: /Mở học liệu/i });
    expect(filteredButtons.length).toBe(2);
  });

  it('opens modal with interactive video player, chapters, do/dont tips, and visual cards', () => {
    const onMarkViewed = vi.fn();
    render(
      <SolutionsView
        selectedProblemIds={['communication']}
        viewedMaterialIds={[]}
        onMarkViewed={onMarkViewed}
        onBack={vi.fn()}
        onNext={vi.fn()}
      />
    );

    fireEvent.click(screen.getAllByRole('button', { name: /Mở học liệu/i })[0]!);
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    const playBtn = screen.getByRole('button', { name: /Phát video mô phỏng/i });
    fireEvent.click(playBtn);
    expect(screen.getByRole('button', { name: /Tạm dừng/i })).toBeInTheDocument();

    expect(screen.getByText(/Mốc thời gian video/i)).toBeInTheDocument();
    expect(screen.getByText(/Nên làm/i)).toBeInTheDocument();
    expect(screen.getByText(/Cần tránh/i)).toBeInTheDocument();
    expect(screen.getByText(/Nhìn mắt mẹ/i)).toBeInTheDocument();
    expect(onMarkViewed).toHaveBeenCalled();
  });
});
