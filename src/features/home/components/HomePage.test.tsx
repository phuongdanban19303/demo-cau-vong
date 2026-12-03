import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { HomePage } from './HomePage';

describe('HomePage (3 core topics, orientation, why rainbow, and bottom scroll popups)', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('uses actual topic history to open the first unread topic from the start panel', () => {
    const openProfile = vi.fn();
    const openMaterials = vi.fn();
    const markTopic = vi.fn();
    const props = {
      onOpenProfileEditor: openProfile,
      onExploreMaterials: openMaterials,
      onMarkTopicViewed: markTopic,
    };
    const { rerender } = render(<HomePage {...props} />);
    const start = within(screen.getByRole('region', { name: 'Bước tiếp theo' }));

    expect(screen.getByRole('progressbar')).toHaveValue(0);
    fireEvent.click(start.getByRole('button', { name: 'Bắt đầu tìm hiểu' }));
    expect(markTopic).toHaveBeenLastCalledWith('behavior');
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Đóng' }));

    rerender(
      <HomePage
        {...props}
        homeGuidance={{
          viewedTopicIds: ['health', 'behavior'],
          companionPopupShownCount: 0,
          topicsPopupShownCount: 0,
          topicsPopupDismissed: false,
        }}
      />
    );
    expect(screen.getByRole('progressbar')).toHaveValue(2);
    fireEvent.click(start.getByRole('button', { name: 'Tiếp tục tìm hiểu' }));
    expect(markTopic).toHaveBeenLastCalledWith('communication');
    expect(openProfile).not.toHaveBeenCalled();
    expect(openMaterials).not.toHaveBeenCalled();
  });

  it.each([
    [false, 'Hoàn tất hồ sơ'],
    [true, 'Mở Góc Học Tập'],
  ])(
    'offers the next practical action when all topics were seen (profile saved: %s)',
    (saved, label) => {
      const openProfile = vi.fn();
      const openMaterials = vi.fn();
      render(
        <HomePage
          hasCompletedProfile={saved}
          homeGuidance={{
            viewedTopicIds: ['behavior', 'communication', 'health'],
            companionPopupShownCount: 0,
            topicsPopupShownCount: 0,
            topicsPopupDismissed: false,
          }}
          onOpenProfileEditor={openProfile}
          onExploreMaterials={openMaterials}
        />
      );

      const start = within(screen.getByRole('region', { name: 'Bước tiếp theo' }));
      fireEvent.click(start.getByRole('button', { name: label }));
      expect(saved ? openMaterials : openProfile).toHaveBeenCalledOnce();
    }
  );

  it('prioritizes actual unfinished activities for a family with a saved profile', () => {
    const openSchedule = vi.fn();
    render(
      <HomePage
        hasCompletedProfile
        remainingTodayCount={2}
        onOpenSchedule={openSchedule}
        onOpenProfileEditor={vi.fn()}
        onExploreMaterials={vi.fn()}
      />
    );

    const start = within(screen.getByRole('region', { name: 'Bước tiếp theo' }));
    expect(start.getByText('Còn 2 bài trong lịch hôm nay.')).toBeInTheDocument();
    fireEvent.click(start.getByRole('button', { name: 'Xem bài hôm nay' }));
    expect(openSchedule).toHaveBeenCalledOnce();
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
      within(topicsRegion).getByRole('button', { name: /Hỗ trợ giao tiếp/i })
    ).toBeInTheDocument();
    expect(
      within(topicsRegion).getByRole('button', { name: /Chăm sóc sức khỏe cho con/i })
    ).toBeInTheDocument();

    // Open Communication modal -> check Google/research links & mark viewed
    fireEvent.click(within(topicsRegion).getByRole('button', { name: /Hỗ trợ giao tiếp/i }));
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

  it.each([
    ['Hiểu về phổ tự kỷ', 'Định hình kiến thức phổ tự kỷ'],
    ['Đồng hành cùng con', 'Tại sao chọn App Cầu Vồng'],
  ])('takes parents from the %s banner to its section', (title, sectionName) => {
    render(<HomePage onExploreMaterials={vi.fn()} onOpenProfileEditor={vi.fn()} />);
    const target = screen.getByRole('region', { name: sectionName });
    const scrollIntoView = vi.fn();
    Object.defineProperty(target, 'scrollIntoView', { value: scrollIntoView });

    fireEvent.click(screen.getByRole('button', { name: `Xem banner: ${title}` }));
    expect(scrollIntoView).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: `Tìm hiểu: ${title}` }));

    expect(scrollIntoView).toHaveBeenCalledOnce();
    expect(target).toHaveFocus();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('keeps the autism guide compact and opens one chapter at a time in a dialog', () => {
    render(<HomePage onExploreMaterials={vi.fn()} onOpenProfileEditor={vi.fn()} />);
    const card = within(screen.getByRole('region', { name: 'Định hình kiến thức phổ tự kỷ' }));
    const openGuide = card.getByRole('button', { name: 'Đọc cẩm nang' });
    expect(screen.queryByText('Quan sát trước khi phản ứng')).not.toBeInTheDocument();

    openGuide.focus();
    fireEvent.click(openGuide);
    const guide = within(screen.getByRole('dialog', { name: 'Hiểu đúng về phổ tự kỷ' }));
    const spectrum = guide.getByRole('button', { name: 'Vì sao gọi là phổ?' });
    const behavior = guide.getByRole('button', { name: 'Quan sát trước khi phản ứng' });
    expect(guide.getAllByRole('heading', { level: 3 })).toHaveLength(5);
    expect(spectrum).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(spectrum);
    expect(spectrum).toHaveAttribute('aria-expanded', 'true');
    const spectrumExample = guide.getByText(/thích chơi xếp hình/);
    expect(spectrumExample.closest('[id]')).not.toHaveAttribute('hidden');

    fireEvent.click(behavior);
    expect(spectrum).toHaveAttribute('aria-expanded', 'false');
    expect(spectrumExample.closest('[id]')).toHaveAttribute('hidden');
    expect(behavior).toHaveAttribute('aria-expanded', 'true');
    expect(guide.getByText(/tiếng máy xay/).closest('[id]')).not.toHaveAttribute('hidden');
    expect(guide.getByRole('link', { name: /WHO/ })).toHaveAttribute(
      'href',
      expect.stringContaining('who.int')
    );

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(openGuide).toHaveFocus();
  });

  it('triggers at most one centered 3D popup per visit (no back-to-back duplicate) and shows distinct scenes across visits', () => {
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

    const firstVisit = render(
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

    act(() => {
      callbacks[callbacks.length - 1]?.([{ isIntersecting: true } as IntersectionObserverEntry]);
    });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    vi.stubGlobal('scrollY', 120);
    fireEvent.scroll(window);
    act(() => {
      callbacks[callbacks.length - 1]?.([{ isIntersecting: true } as IntersectionObserverEntry]);
    });

    const companionDialog = screen.getByRole('dialog', { name: /Đồng Hành Cùng Con/i });
    expect(companionDialog).toBeInTheDocument();
    expect(companionDialog).not.toHaveClass('ui-modal-backdrop--sheet');
    expect(within(companionDialog).getByTestId('home-popup-3d-companion')).toBeInTheDocument();
    expect(onCompanionPopupShown).toHaveBeenCalledTimes(1);

    // Closing Đồng Hành Cùng Con must NOT chain-open the second popup in the same visit
    fireEvent.click(within(companionDialog).getByRole('button', { name: /Để sau/i }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(onTopicsPopupShown).not.toHaveBeenCalled();

    // Scrolling again in the same visit does NOT trigger another popup
    vi.stubGlobal('scrollY', 240);
    fireEvent.scroll(window);
    act(() => {
      callbacks[callbacks.length - 1]?.([{ isIntersecting: true } as IntersectionObserverEntry]);
    });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    firstVisit.unmount();

    // Second visit -> opens missing-topics centered popup with its own distinct 3D scene
    render(
      <HomePage
        hasCompletedProfile={true}
        homeGuidance={{
          viewedTopicIds: ['behavior'],
          companionPopupShownCount: 1,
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

    vi.stubGlobal('scrollY', 300);
    fireEvent.scroll(window);
    act(() => {
      callbacks[callbacks.length - 1]?.([{ isIntersecting: true } as IntersectionObserverEntry]);
    });

    const topicsDialog = screen.getByRole('dialog', {
      name: /Còn chủ đề hữu ích bố mẹ chưa xem/i,
    });
    expect(topicsDialog).toBeInTheDocument();
    expect(topicsDialog).not.toHaveClass('ui-modal-backdrop--sheet');
    expect(within(topicsDialog).getByTestId('home-popup-3d-topics')).toBeInTheDocument();
    expect(onTopicsPopupShown).toHaveBeenCalledTimes(1);
    expect(
      within(topicsDialog).getByRole('button', { name: /Hỗ trợ giao tiếp/i })
    ).toBeInTheDocument();
    expect(
      within(topicsDialog).getByRole('button', { name: /Chăm sóc sức khỏe cho con/i })
    ).toBeInTheDocument();

    fireEvent.click(within(topicsDialog).getByRole('button', { name: /Không, để lúc khác/i }));
    expect(onDismissTopicsPopup).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
