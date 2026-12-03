import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { HomePage } from './HomePage';

describe('HomePage (3 core topics, orientation, why rainbow, and bottom scroll popups)', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('renders rotating top guidance banners, 3 core topic buttons opening detail modals (with Google research links), and orientation sections', () => {
    vi.useFakeTimers();
    const onMarkTopicViewed = vi.fn();

    render(
      <HomePage
        childName="Bé Bông"
        hasCompletedProfile={true}
        onMarkTopicViewed={onMarkTopicViewed}
        onExploreMaterials={vi.fn()}
        onOpenProfileEditor={vi.fn()}
      />
    );

    // Top banner auto-rotates horizontally
    expect(screen.getByAltText(/^Hiểu hành vi của con/)).toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(4500);
    });
    expect(screen.getByAltText(/^Hỗ trợ giao tiếp/)).toBeInTheDocument();

    // 3 core topic buttons
    const topicsRegion = screen.getByRole('region', { name: /3 chủ đề cốt lõi cho bố mẹ/i });
    expect(
      within(topicsRegion).getByRole('button', { name: /Hiểu hành vi của con/i })
    ).toBeInTheDocument();
    expect(
      within(topicsRegion).getByRole('button', { name: /Hỗ trợ giao tiếp chuẩn y khoa/i })
    ).toBeInTheDocument();
    expect(
      within(topicsRegion).getByRole('button', { name: /Chăm sóc sức khỏe cho con/i })
    ).toBeInTheDocument();

    // Open Communication modal -> check Google/research links & mark viewed
    fireEvent.click(
      within(topicsRegion).getByRole('button', { name: /Hỗ trợ giao tiếp chuẩn y khoa/i })
    );
    expect(onMarkTopicViewed).toHaveBeenCalledWith('communication');
    const dialog = screen.getByRole('dialog');
    expect(within(dialog).getByRole('link', { name: /Google Scholar/i })).toHaveAttribute(
      'href',
      expect.stringContaining('scholar.google.com')
    );
    fireEvent.click(within(dialog).getByRole('button', { name: /^Đóng$/i }));

    // Orientation & Why Rainbow sections
    expect(
      screen.getByRole('region', { name: /Định hình kiến thức phổ tự kỷ/i })
    ).toBeInTheDocument();
    expect(screen.getByRole('region', { name: /Tại sao chọn App Cầu Vồng/i })).toBeInTheDocument();
    expect(screen.getByText(/Đồng hành nhẹ nhàng cùng Bé Bông/i)).toBeInTheDocument();
  });

  it('triggers Đồng Hành Cùng Con popup on bottom scroll (up to 3 times) and missing-topics popup (up to 2 times, stopping on dismiss)', () => {
    const callbacks: Array<(entries: IntersectionObserverEntry[]) => void> = [];
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        constructor(cb: (entries: IntersectionObserverEntry[]) => void) {
          callbacks.push(cb);
        }
        observe() {}
        disconnect() {}
        unobserve() {}
      }
    );

    const onCompanionPopupShown = vi.fn();
    const onTopicsPopupShown = vi.fn();
    const onDismissTopicsPopup = vi.fn();
    const onExploreMaterials = vi.fn();

    render(
      <HomePage
        hasCompletedProfile={true}
        homeGuidance={{
          viewedTopicIds: ['behavior'],
          companionPopupShownCount: 0,
          topicsPopupShownCount: 0,
          topicsPopupDismissed: false,
        }}
        onCompanionPopupShown={onCompanionPopupShown}
        onTopicsPopupShown={onTopicsPopupShown}
        onDismissTopicsPopup={onDismissTopicsPopup}
        onExploreMaterials={onExploreMaterials}
        onOpenProfileEditor={vi.fn()}
      />
    );

    // Simulate scrolling to bottom sentinel
    act(() => {
      callbacks[0]?.([{ isIntersecting: true } as IntersectionObserverEntry]);
    });

    expect(screen.getByRole('dialog', { name: /Đồng Hành Cùng Con/i })).toBeInTheDocument();
    expect(onCompanionPopupShown).toHaveBeenCalledTimes(1);

    // Close Đồng Hành Cùng Con ("Để sau") -> shows missing topics popup suggesting the remaining 2 topics
    fireEvent.click(screen.getByRole('button', { name: /Để sau/i }));
    const topicsDialog = screen.getByRole('dialog', {
      name: /Còn chủ đề hữu ích bố mẹ chưa xem/i,
    });
    expect(topicsDialog).toBeInTheDocument();
    expect(onTopicsPopupShown).toHaveBeenCalledTimes(1);
    expect(
      within(topicsDialog).getByRole('button', { name: /Hỗ trợ giao tiếp chuẩn y khoa/i })
    ).toBeInTheDocument();
    expect(
      within(topicsDialog).getByRole('button', { name: /Chăm sóc sức khỏe cho con/i })
    ).toBeInTheDocument();

    // Refuse missing topics popup
    fireEvent.click(within(topicsDialog).getByRole('button', { name: /Không, để lúc khác/i }));
    expect(onDismissTopicsPopup).toHaveBeenCalledTimes(1);
  });
});
