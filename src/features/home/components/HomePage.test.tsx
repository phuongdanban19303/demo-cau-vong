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
    expect(dialog.querySelector('[data-topic="communication"]')).toBeInTheDocument();
    expect(within(dialog).getByText('01')).toBeInTheDocument();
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

  it('opens an interactive flip-book guide that flips pages on click/tap and attaches ebook & scientific PDF links', () => {
    render(<HomePage onExploreMaterials={vi.fn()} onOpenProfileEditor={vi.fn()} />);
    const card = within(screen.getByRole('region', { name: 'Định hình kiến thức phổ tự kỷ' }));
    const openGuide = card.getByRole('button', { name: 'Đọc cẩm nang' });
    expect(screen.queryByText('Quan sát trước khi phản ứng')).not.toBeInTheDocument();

    openGuide.focus();
    fireEvent.click(openGuide);
    const guide = within(screen.getByRole('dialog', { name: 'Hiểu đúng về phổ tự kỷ' }));

    expect(guide.getByText(/Bìa sách/i)).toBeInTheDocument();
    expect(guide.getByText('7 chương ngắn')).toBeInTheDocument();
    const spectrum = guide.getByRole('button', { name: /Vì sao gọi là phổ\?/i });
    expect(guide.getByRole('button', { name: /Quan sát trước khi phản ứng/i })).toBeInTheDocument();

    // Flip to Chapter 1 by clicking the chapter (or tapping next page)
    fireEvent.click(spectrum);
    expect(guide.getByText('Trang 1/7')).toBeInTheDocument();
    expect(guide.getByText(/thích chơi xếp hình/)).toBeInTheDocument();

    fireEvent.click(guide.getByRole('button', { name: /Trang sau/i }));
    expect(guide.getByRole('heading', { name: 'Dấu hiệu sớm của phổ tự kỷ' })).toBeInTheDocument();
    fireEvent.click(guide.getByRole('button', { name: /Trang sau/i }));
    expect(guide.getByText('Trang 3/7')).toBeInTheDocument();
    expect(guide.getByText(/tiếng máy xay/)).toBeInTheDocument();

    fireEvent.click(guide.getByRole('button', { name: /Trang trước/i }));
    expect(guide.getByText('Trang 2/7')).toBeInTheDocument();

    fireEvent.click(guide.getByRole('button', { name: 'Trang 6' }));
    expect(guide.getByRole('heading', { name: 'Khi nào cần hỏi thêm?' })).toBeInTheDocument();
    expect(guide.getByText('Trang 6/7')).toBeInTheDocument();

    fireEvent.click(guide.getByRole('button', { name: 'Trang 7' }));
    expect(guide.getByRole('heading', { name: 'Phương pháp giáo dục trẻ' })).toBeInTheDocument();
    expect(guide.getByText('Trang 7/7')).toBeInTheDocument();
    const methodsList = within(
      guide.getByRole('list', { name: 'Phương pháp giáo dục được công nhận' })
    );
    expect(methodsList.getAllByRole('listitem')).toHaveLength(5);
    expect(methodsList.getByText(/NDBIs & ESDM/i)).toBeInTheDocument();
    expect(methodsList.getByText(/TEACCH/i)).toBeInTheDocument();
    expect(guide.getByRole('button', { name: 'Trang sau' })).toBeDisabled();

    // Attaches scientific PDF & peer-reviewed PubMed/WHO references
    expect(guide.getByRole('link', { name: /Schreibman & Dawson \(2015\)/i })).toHaveAttribute(
      'href',
      'https://pubmed.ncbi.nlm.nih.gov/25737021/'
    );
    expect(guide.getByRole('link', { name: /AAP Pediatrics \(2020\)/i })).toHaveAttribute(
      'href',
      'https://pubmed.ncbi.nlm.nih.gov/31843857/'
    );

    // Attaches scientific PDF & WHO references without external commercial ebook link
    expect(guide.queryByRole('link', { name: /Hùng Vương Kids/i })).not.toBeInTheDocument();
    expect(guide.getByRole('link', { name: /Bộ Y tế \(QĐ 1862\/QĐ-BYT\)/i })).toHaveAttribute(
      'href',
      'https://file.medinet.gov.vn/%2Fdata%2Fsoytehcm%5Ctrungtamytehocmon%5Cattachments%2F2022_7%2Fquyet-dinh-1862-qd-byt-2022-huong-dan-chan-doan-va-can-thiep-tre-co-roi-loan-ph_187202210.pdf'
    );
    expect(
      guide.getByRole('link', { name: /Sổ tay điều trị rối loạn phổ tự kỷ/i })
    ).toHaveAttribute(
      'href',
      'https://www.ohsu.edu/sites/default/files/2021-02/ASD-Handbook-Vietnamese-Translation.pdf'
    );
    expect(guide.getByRole('link', { name: /CDC — Milestone Moments/i })).toHaveAttribute(
      'href',
      'https://stacks.cdc.gov/view/cdc/112314/cdc_112314_DS1.pdf'
    );
    expect(guide.getByRole('link', { name: /WHO.*Tổng quan/i })).toHaveAttribute(
      'href',
      expect.stringContaining('who.int')
    );
    expect(guide.getAllByText(/^PDF$/i).length).toBeGreaterThanOrEqual(3);

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(openGuide).toHaveFocus();
  });

  it('opens early signs from the contents and starts at the top of the chapter', () => {
    render(<HomePage onExploreMaterials={vi.fn()} onOpenProfileEditor={vi.fn()} />);
    fireEvent.click(screen.getByRole('button', { name: 'Đọc cẩm nang' }));
    const dialog = screen.getByRole('dialog', { name: 'Hiểu đúng về phổ tự kỷ' });
    const guide = within(dialog);
    const modalBody = dialog.querySelector<HTMLElement>('.ui-modal__body')!;
    modalBody.scrollTop = 200;

    fireEvent.click(guide.getByRole('button', { name: /Dấu hiệu sớm của phổ tự kỷ/ }));

    expect(modalBody.scrollTop).toBe(0);
    expect(guide.getByText('Trang 2/7')).toBeInTheDocument();
    const milestones = within(guide.getByRole('list', { name: 'Mốc tuổi cần quan sát' }));
    expect(milestones.getAllByRole('listitem')).toHaveLength(4);
    for (const age of [9, 12, 18, 24]) {
      expect(milestones.getByText(`${age} tháng`)).toBeInTheDocument();
    }
    expect(guide.getByText(/mất kỹ năng từng có/i)).toHaveTextContent(/đặt lịch khám nhi sớm/i);
    expect(guide.getByRole('link', { name: /CDC — Dấu hiệu phổ tự kỷ/ })).toHaveAttribute(
      'href',
      'https://www.cdc.gov/autism/signs-symptoms/index.html'
    );
    expect(
      guide.getByRole('link', { name: /Bệnh viện Nhi Trung ương — Phát hiện sớm/ })
    ).toHaveAttribute('href', expect.stringContaining('https://benhviennhitrunguong.gov.vn/'));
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

  it('opens the handmade learning tools flip-book from Dụng cụ học tập with 5 crafts and step-by-step craft photos', () => {
    render(
      <HomePage
        childName="Bé Bi"
        hasCompletedProfile={true}
        onExploreMaterials={vi.fn()}
        onOpenProfileEditor={vi.fn()}
        onOpenSchedule={vi.fn()}
      />
    );

    const practiceCard = within(screen.getByRole('region', { name: /Tại sao chọn App Cầu Vồng/i }));
    const openCraftBtn = practiceCard.getByRole('button', { name: /Dụng cụ học tập/i });
    expect(openCraftBtn).toBeInTheDocument();

    openCraftBtn.focus();
    fireEvent.click(openCraftBtn);

    const craftBook = within(screen.getByRole('dialog', { name: /Dụng cụ học tập handmade/i }));
    expect(craftBook.getByText(/Bìa sách/i)).toBeInTheDocument();
    expect(craftBook.getByText(/5 món handmade/i)).toBeInTheDocument();

    const clockEntry = craftBook.getByRole('button', { name: /Đồng hồ sinh hoạt bằng đĩa giấy/i });
    expect(
      craftBook.getByRole('button', { name: /Thẻ tranh giao tiếp sinh hoạt/i })
    ).toBeInTheDocument();
    expect(
      craftBook.getByRole('button', { name: /Bảng ghép nắp chai màu sắc/i })
    ).toBeInTheDocument();
    expect(craftBook.getByRole('button', { name: /Chai cảm giác lấp lánh/i })).toBeInTheDocument();
    expect(craftBook.getByRole('button', { name: /Thanh kẹp gỗ lịch trình/i })).toBeInTheDocument();

    fireEvent.click(clockEntry);
    expect(craftBook.getByText(/Trang 1\/5/i)).toBeInTheDocument();
    expect(craftBook.getByText(/Vật liệu:/i)).toBeInTheDocument();
    expect(craftBook.getAllByRole('img')).toHaveLength(1);
    expect(craftBook.getByText(/Chia 3 vùng Sáng – Trưa – Tối/i)).toBeInTheDocument();
    expect(craftBook.getByText(/Bước 1/i)).toBeInTheDocument();
    expect(craftBook.getByText(/Bước 2/i)).toBeInTheDocument();
    expect(craftBook.getByText(/Bước 3/i)).toBeInTheDocument();

    fireEvent.click(craftBook.getByRole('button', { name: /Trang sau/i }));
    expect(craftBook.getByText(/Trang 2\/5/i)).toBeInTheDocument();
    expect(craftBook.getByText(/Thẻ tranh giao tiếp sinh hoạt/i)).toBeInTheDocument();
    expect(craftBook.getAllByRole('img')).toHaveLength(1);

    fireEvent.click(craftBook.getByRole('button', { name: /Trang trước/i }));
    expect(craftBook.getByText(/Trang 1\/5/i)).toBeInTheDocument();

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(openCraftBtn).toHaveFocus();
  });

  it('keeps HomePage in neutral rainbow styling without boy/girl 3D showcase overrides', () => {
    const { container } = render(
      <HomePage onOpenProfileEditor={vi.fn()} onExploreMaterials={vi.fn()} />
    );

    expect(container.querySelector('[data-child-gender]')).toBeNull();
    expect(screen.queryByTestId('home-hero-3d-boy')).not.toBeInTheDocument();
    expect(screen.queryByTestId('home-hero-3d-girl')).not.toBeInTheDocument();
  });

  it('expands the animated support showcase with 4 pastel pillars when toggled', () => {
    render(<HomePage onOpenProfileEditor={vi.fn()} onExploreMaterials={vi.fn()} />);

    const toggleBtn = screen.getByRole('button', { name: /Cùng Con hỗ trợ gia đình thế nào\?/i });
    expect(toggleBtn).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByText('Phân loại theo tuổi & hồ sơ con')).not.toBeInTheDocument();

    fireEvent.click(toggleBtn);
    expect(toggleBtn).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('Phân loại theo tuổi & hồ sơ con')).toBeInTheDocument();
    expect(screen.getByText('Dịu giác quan, ít chữ')).toBeInTheDocument();
    expect(screen.getByText('Tách riêng Góc bố mẹ & Góc của con')).toBeInTheDocument();
    expect(screen.getByText('Nền tảng tham khảo chuẩn y khoa')).toBeInTheDocument();
  });

  it('displays the 16:9 video cover with primary "Xem video" and secondary "Đọc cẩm nang", plays only on parent action, and pauses on close', () => {
    const playSpy = vi
      .spyOn(HTMLMediaElement.prototype, 'play')
      .mockImplementation(() => Promise.resolve());
    const pauseSpy = vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {});

    render(<HomePage onExploreMaterials={vi.fn()} onOpenProfileEditor={vi.fn()} />);

    const card = within(screen.getByRole('region', { name: 'Định hình kiến thức phổ tự kỷ' }));
    const coverButton = card.getByRole('button', { name: /Mở video Hiểu đúng về phổ tự kỷ/i });
    const coverImg = within(coverButton).getByRole('img');
    expect(coverImg).toHaveAttribute(
      'src',
      expect.stringContaining('hieu-dung-ve-pho-tu-ky-video-cover.png')
    );

    const watchButton = card.getByRole('button', { name: 'Xem video' });
    const readGuideButton = card.getByRole('button', { name: 'Đọc cẩm nang' });
    expect(watchButton).toHaveClass('btn-primary');
    expect(readGuideButton).toHaveClass('btn-secondary');
    expect(document.querySelector('video')).toBeNull();

    // Open via primary "Xem video" button
    watchButton.focus();
    fireEvent.click(watchButton);

    const dialog = screen.getByRole('dialog', { name: 'Video: Hiểu đúng về phổ tự kỷ' });
    const video = dialog.querySelector('video');
    expect(video).not.toBeNull();
    expect(video).toHaveAttribute('controls');
    expect(video).not.toHaveAttribute('autoplay');
    expect(video).toHaveAttribute('src', '/videos/hieu-dung-ve-pho-tu-ky.mp4');
    expect(video).toHaveAttribute(
      'poster',
      expect.stringContaining('hieu-dung-ve-pho-tu-ky-video-cover.png')
    );
    // Avoid overlapping custom play button with iOS/Android native video center play control
    expect(within(dialog).queryByRole('button', { name: /Phát video/i })).not.toBeInTheDocument();
    expect(playSpy).not.toHaveBeenCalled();

    // Parent triggers native playback control, then closes dialog -> pauses & stops video
    fireEvent.play(video!);
    video!.currentTime = 18;

    fireEvent.click(within(dialog).getByRole('button', { name: 'Đóng' }));
    expect(pauseSpy).toHaveBeenCalled();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(watchButton).toHaveFocus();

    // Open via clicking the 16:9 cover image -> close via Escape
    pauseSpy.mockClear();
    coverButton.focus();
    fireEvent.click(coverButton);
    expect(
      screen.getByRole('dialog', { name: 'Video: Hiểu đúng về phổ tự kỷ' })
    ).toBeInTheDocument();
    expect(playSpy).not.toHaveBeenCalled();

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(pauseSpy).toHaveBeenCalled();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(coverButton).toHaveFocus();
  });

  it('does not trigger bottom scroll popups while the autism video dialog is open', () => {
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
    vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {});

    const onCompanionPopupShown = vi.fn();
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
        onExploreMaterials={vi.fn()}
        onOpenProfileEditor={vi.fn()}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: 'Xem video' }));
    vi.stubGlobal('scrollY', 200);
    fireEvent.scroll(window);
    act(() => {
      callbacks[callbacks.length - 1]?.([{ isIntersecting: true } as IntersectionObserverEntry]);
    });

    expect(onCompanionPopupShown).not.toHaveBeenCalled();
    expect(
      screen.getByRole('dialog', { name: 'Video: Hiểu đúng về phổ tự kỷ' })
    ).toBeInTheDocument();
  });
});
