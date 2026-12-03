import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { HomePage } from './HomePage';

describe('HomePage', () => {
  it('renders 2D cartoon hero, 4-step roadmap overview, parent reference video cards, and minimal text', () => {
    render(
      <HomePage hasStartedRoadmap={false} onStartRoadmap={vi.fn()} onEnterChildMode={vi.fn()} />
    );

    expect(
      screen.getByRole('heading', { name: /Đồng hành cùng con mỗi ngày/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('img', { name: /Minh họa Cầu Vồng đồng hành cùng mẹ và bé/i })
    ).toBeInTheDocument();

    expect(screen.getByRole('button', { name: /Bắt đầu lộ trình của bé/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Vào Góc của con/i })).toBeInTheDocument();

    // 4-step roadmap journey overview synced with streamlined flow
    expect(screen.getByText(/1\. Thông tin bé/i)).toBeInTheDocument();
    expect(screen.getByText(/2\. Video bài giảng/i)).toBeInTheDocument();
    expect(screen.getByText(/3\. Bài test ngắn/i)).toBeInTheDocument();
    expect(screen.getByText(/4\. Lên lộ trình/i)).toBeInTheDocument();

    // Parent reference videos preview without requiring onboarding first
    const watchButtons = screen.getAllByRole('button', { name: /Xem video/i });
    expect(watchButtons.length).toBeGreaterThanOrEqual(3);
  });

  it('opens parent video tutorial sheet directly from HomePage and triggers CTA callbacks', () => {
    const onStartRoadmap = vi.fn();
    const onEnterChildMode = vi.fn();
    const onNavigateJourneyStep = vi.fn();

    render(
      <HomePage
        hasStartedRoadmap={false}
        onStartRoadmap={onStartRoadmap}
        onEnterChildMode={onEnterChildMode}
        onNavigateJourneyStep={onNavigateJourneyStep}
      />
    );

    fireEvent.click(screen.getAllByRole('button', { name: /Xem video/i })[0]!);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText(/Trọng tâm bố mẹ cần nhớ/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Đóng/i }));
    fireEvent.click(screen.getByRole('button', { name: /Bắt đầu lộ trình của bé/i }));
    expect(onStartRoadmap).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: /Vào Góc của con/i }));
    expect(onEnterChildMode).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: /1\. Thông tin bé/i }));
    expect(onNavigateJourneyStep).toHaveBeenCalledWith('assessment');
  });

  it('shows Tiếp tục lộ trình label when parent already completed onboarding', () => {
    render(
      <HomePage
        childName="Bé Na"
        hasStartedRoadmap={true}
        onStartRoadmap={vi.fn()}
        onEnterChildMode={vi.fn()}
      />
    );

    expect(screen.getByRole('button', { name: /Tiếp tục lộ trình/i })).toBeInTheDocument();
  });
});
