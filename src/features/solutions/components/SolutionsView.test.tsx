import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { SolutionsView } from './SolutionsView';

describe('SolutionsView', () => {
  it('renders multiple materials per selected problem and supports problem filtering', () => {
    render(
      <SolutionsView
        selectedProblemIds={['communication', 'sensory']}
        viewedMaterialIds={[]}
        onMarkViewed={vi.fn()}
        onBack={vi.fn()}
        onNext={vi.fn()}
      />
    );

    // At least 2 materials for communication + 2 for sensory = >= 4 cards
    const openButtons = screen.getAllByRole('button', { name: /Mở học liệu/i });
    expect(openButtons.length).toBeGreaterThanOrEqual(4);
    expect(screen.queryByText(/Nhật ký Tiêu hóa Bristol/i)).not.toBeInTheDocument();

    // Filter to sensory only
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

    // Video Play/Pause toggle
    const playBtn = screen.getByRole('button', { name: /Phát video mô phỏng/i });
    fireEvent.click(playBtn);
    expect(screen.getByRole('button', { name: /Tạm dừng/i })).toBeInTheDocument();

    // Chapters, Do/Don't, and Visual cards
    expect(screen.getByText(/Mốc thời gian video/i)).toBeInTheDocument();
    expect(screen.getByText(/Nên làm/i)).toBeInTheDocument();
    expect(screen.getByText(/Cần tránh/i)).toBeInTheDocument();
    expect(screen.getByText(/Nhìn mắt mẹ/i)).toBeInTheDocument();
    expect(onMarkViewed).toHaveBeenCalled();
  });
});
