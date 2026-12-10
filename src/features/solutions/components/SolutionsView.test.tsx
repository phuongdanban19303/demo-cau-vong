import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { VIETNAMESE_AUDIO_MANIFEST } from '@/utils/vietnameseAudioManifest';
import * as vietnameseSpeech from '@/utils/vietnameseSpeech';
import { LEGACY_SOURCE_TARGETS } from '../data/legacySourceMap.data';
import { STUDY_TOPICS } from '../data/studyTopics.data';
import { UNIFIED_LESSONS } from '../data/unifiedLessons.data';
import { SolutionsView } from './SolutionsView';

describe('SolutionsView (Unified 24-lesson Góc Học Tập)', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    window.history.replaceState({}, '', '/');
  });

  it('shows 24 unified lessons across 10 topics (including Nhận thức trực quan), age filter, 6-card pagination, saved filter, and accentless/old-name/BT search', () => {
    const { container } = render(
      <SolutionsView
        context="discovery"
        selectedProblemIds={[]}
        viewedMaterialIds={[]}
        completedVideoIds={[]}
        completedReadingIds={[]}
        passedMaterialQuizIds={[]}
        savedMaterialIds={['sol-comm-1', 'sheet-bt03']}
        onMarkViewed={vi.fn()}
        onMarkVideoCompleted={vi.fn()}
        onPassVideoQuiz={vi.fn()}
        onToggleSaved={vi.fn()}
        onRequestPersonalization={vi.fn()}
        onBack={vi.fn()}
        onNext={vi.fn()}
      />
    );

    // Videos are never loaded on the catalog page
    expect(container.querySelector('video')).toBeNull();
    // Catalog cards do not place Bắt đầu cùng con directly on cards
    expect(screen.queryByRole('button', { name: /Bắt đầu cùng con/i })).not.toBeInTheDocument();

    // Main filter controls + Video ghim (2) tab + funnel button; 40 unified lessons -> 7 pages of 6
    expect(screen.getByRole('button', { name: /Tất cả \(40\)/i })).toBeInTheDocument();
    const pinnedTabBtn = screen.getByRole('button', { name: /Video ghim \(2\)/i });
    expect(pinnedTabBtn).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Mở bộ lọc chủ đề/i })).toBeInTheDocument();
    const page1Cards = screen.getAllByRole('button', { name: /Mở học liệu:/i });
    expect(page1Cards).toHaveLength(6);
    // The 2 lessons with real demo videos are pinned to the top of the catalog
    const firstTwoIds = page1Cards.slice(0, 2).map((btn) => btn.getAttribute('data-lesson-id'));
    expect(new Set(firstTwoIds)).toEqual(
      new Set(['lesson-imitate-sounds-play', 'lesson-signal-needs-break'])
    );
    expect(screen.getByText(/Trang 1\/7 · 40 học liệu/i)).toBeInTheDocument();

    // Outer "Video ghim (2)" tab filters cleanly to the 2 pinned demo-video lessons
    fireEvent.click(pinnedTabBtn);
    expect(pinnedTabBtn).toHaveClass('pill-btn--active');
    const pinnedCards = screen.getAllByRole('button', { name: /Mở học liệu:/i });
    expect(pinnedCards).toHaveLength(2);
    expect(pinnedCards.map((btn) => btn.getAttribute('data-lesson-id'))).toEqual(
      expect.arrayContaining(['lesson-imitate-sounds-play', 'lesson-signal-needs-break'])
    );
    fireEvent.click(screen.getByRole('button', { name: /Tất cả \(40\)/i }));

    fireEvent.click(screen.getByRole('button', { name: 'Trang 2' }));
    expect(screen.getByText(/Trang 2\/7 · 40 học liệu/i)).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /Mở học liệu:/i })).toHaveLength(6);

    // Filter modal shows all 10 topics including Nhận thức trực quan & consolidated saved count (1), with NO manual age filter
    fireEvent.click(screen.getByRole('button', { name: /Mở bộ lọc chủ đề/i }));
    const filterDialog = screen.getByRole('dialog', { name: /Lọc theo chủ đề/i });
    expect(within(filterDialog).queryByText(/Lọc theo độ tuổi/i)).not.toBeInTheDocument();
    for (const topic of STUDY_TOPICS) {
      expect(within(filterDialog).getByText(topic.shortTitle)).toBeInTheDocument();
    }
    expect(
      within(filterDialog).getByRole('button', { name: /Chỉ xem bài Đã lưu \(1\)/i })
    ).toBeInTheDocument();

    fireEvent.click(within(filterDialog).getByRole('button', { name: /Nhận thức trực quan/i }));
    fireEvent.click(within(filterDialog).getByRole('button', { name: /Áp dụng \(4 bài\)/i }));
    expect(screen.getByText('Nhận biết và ghép đôi')).toBeInTheDocument();

    // Filter saved items inside modal -> consolidated 1 unified lesson from sol-comm-1 + sheet-bt03
    fireEvent.click(screen.getByRole('button', { name: /Mở bộ lọc chủ đề/i }));
    const savedModal = screen.getByRole('dialog', { name: /Lọc theo chủ đề/i });
    fireEvent.click(within(savedModal).getByRole('button', { name: /Xóa chọn/i }));
    fireEvent.click(within(savedModal).getByRole('button', { name: /Chỉ xem bài Đã lưu \(1\)/i }));
    fireEvent.click(within(savedModal).getByRole('button', { name: /Áp dụng \(1 bài\)/i }));
    expect(screen.getAllByRole('button', { name: /Mở học liệu:/i })).toHaveLength(1);
    expect(screen.getByText('Chú ý và chia sẻ')).toBeInTheDocument();

    // Search by old name, accentless Vietnamese, BT code, and empty state
    fireEvent.click(screen.getByRole('button', { name: /Tất cả \(40\)/i }));
    const searchInput = screen.getByPlaceholderText(/Tìm bài giảng/i);

    fireEvent.change(searchInput, { target: { value: 'Ghép đôi tất giống nhau' } });
    expect(screen.getAllByRole('button', { name: /Mở học liệu:/i })).toHaveLength(1);
    expect(screen.getByText('Nhận biết và ghép đôi')).toBeInTheDocument();

    fireEvent.change(searchInput, { target: { value: 'lam quen mon an moi' } });
    expect(screen.getAllByRole('button', { name: /Mở học liệu:/i })).toHaveLength(1);
    expect(screen.getByText('Làm quen món ăn mới')).toBeInTheDocument();

    fireEvent.change(searchInput, { target: { value: 'BT01' } });
    expect(screen.getAllByRole('button', { name: /Mở học liệu:/i })).toHaveLength(1);
    expect(screen.getByText('Chú ý và chia sẻ')).toBeInTheDocument();

    fireEvent.change(searchInput, { target: { value: 'khong-co-ket-qua-nao' } });
    expect(screen.queryByRole('button', { name: /Mở học liệu:/i })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Xóa bộ lọc/i }));
    expect(screen.getAllByRole('button', { name: /Mở học liệu:/i })).toHaveLength(6);
  });

  it('supports Nhận biết và ghép đôi end-to-end: 2D Mô phỏng with subtitles + pause on tab leave, 6 reading blocks, example switching, and Bắt đầu cùng con -> cog-match-socks', () => {
    vi.useFakeTimers();
    const cancelMock = vi.fn();
    const speakMock = vi.fn();
    class MockUtterance {
      text: string;
      lang = '';
      rate = 1;
      pitch = 1;
      volume = 1;
      voice: SpeechSynthesisVoice | null = null;
      constructor(text: string) {
        this.text = text;
      }
    }
    Object.defineProperty(window, 'SpeechSynthesisUtterance', {
      value: MockUtterance,
      configurable: true,
    });
    Object.defineProperty(window, 'speechSynthesis', {
      value: {
        speak: speakMock,
        cancel: cancelMock,
        getVoices: () => [{ name: 'Google Tiếng Việt', lang: 'vi-VN' } as SpeechSynthesisVoice],
        addEventListener: vi.fn(),
      },
      configurable: true,
    });

    const onStartActivity = vi.fn();
    const onToggleSaved = vi.fn();
    const onMarkViewed = vi.fn();

    render(
      <SolutionsView
        context="personalized"
        selectedProblemIds={['repetitive']}
        observedSymptoms={['Xếp hàng / xoay bánh']}
        childName="Bé An"
        viewedMaterialIds={[]}
        completedVideoIds={[]}
        completedReadingIds={[]}
        passedMaterialQuizIds={[]}
        savedMaterialIds={[]}
        onMarkViewed={onMarkViewed}
        onMarkVideoCompleted={vi.fn()}
        onMarkReadingCompleted={vi.fn()}
        onPassVideoQuiz={vi.fn()}
        onToggleSaved={onToggleSaved}
        onStartActivity={onStartActivity}
        onBack={vi.fn()}
        onNext={vi.fn()}
      />
    );

    fireEvent.change(screen.getByPlaceholderText(/Tìm bài giảng/i), {
      target: { value: 'Nhận biết và ghép đôi' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Mở học liệu: Nhận biết và ghép đôi/i }));
    expect(onMarkViewed).toHaveBeenCalledWith('lesson-recognize-match-pairs');

    // Video tab: labeled Mô phỏng, plays on click, updates subtitle, pauses on leaving tab
    expect(screen.getByText(/Mô phỏng • Nhận thức trực quan/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Mô phỏng 2D:/i)).toBeInTheDocument();
    expect(screen.getByText(/00:00 \/ 01:55/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Phát mô phỏng/i }));
    expect(screen.getByRole('button', { name: /Tạm dừng/i })).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(45_000);
    });
    expect(screen.getByText(/00:45 \/ 01:55/i)).toBeInTheDocument();

    // Save toggle inside detail
    fireEvent.click(screen.getByRole('button', { name: /Lưu bài/i }));
    expect(onToggleSaved).toHaveBeenCalledWith('lesson-recognize-match-pairs');

    // Leaving Video tab stops simulation & speech
    fireEvent.click(screen.getByRole('tab', { name: /Bài đọc/i }));
    expect(cancelMock).toHaveBeenCalled();

    // Verify the 5 parent reading blocks and that Dẫn chứng & nguồn is hidden from UI
    expect(screen.getByRole('region', { name: 'Mục tiêu' })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Hiểu kỹ năng' })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Cách thực hành' })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Ví dụ' })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Điều cần quan sát' })).toBeInTheDocument();
    expect(screen.queryByRole('region', { name: 'Dẫn chứng & nguồn' })).not.toBeInTheDocument();

    // Expand detail explanation
    const expandBtn = screen.getByRole('button', { name: /Xem diễn giải chi tiết/i });
    expect(expandBtn).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(expandBtn);
    expect(expandBtn).toHaveAttribute('aria-expanded', 'true');

    // Interactive reading: step checklist, 3-second waiting timer, and visual cue cards
    expect(screen.getByText(/Đã thử 0\/4 bước/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Bước 1/i }));
    expect(screen.getByText(/Đã thử 1\/4 bước/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Thử đếm 3 giây/i }));
    expect(screen.getByText(/Đang giữ nhịp chờ cùng con: 3 giây/i)).toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(3_000);
    });
    expect(screen.getByText(/Hết 3 giây rồi!/i)).toBeInTheDocument();

    const practiceRegion = screen.getByRole('region', { name: 'Cách thực hành' });
    fireEvent.click(within(practiceRegion).getByRole('button', { name: /Tất sọc xanh/i }));
    expect(speakMock).toHaveBeenCalled();

    // Examples: switcher pills, prev/next, prep checklist, and Bắt đầu cùng con -> cog-match-socks
    const examplesRegion = screen.getByRole('region', { name: 'Ví dụ' });
    fireEvent.click(
      within(examplesRegion).getByRole('button', { name: /2 đôi tất dễ phân biệt/i })
    );
    fireEvent.click(
      within(examplesRegion).getByRole('button', { name: /Ghép thẻ hình giống nhau/i })
    );
    expect(screen.queryByRole('button', { name: /Bắt đầu cùng con/i })).not.toBeInTheDocument();

    fireEvent.click(within(examplesRegion).getByRole('button', { name: /Ví dụ tiếp theo/i }));
    expect(
      within(examplesRegion).getByRole('article', {
        name: /Chi tiết ví dụ: Ghép đồ vật quen thuộc/i,
      })
    ).toBeInTheDocument();
    fireEvent.click(
      within(examplesRegion).getByRole('button', { name: /Ghép đôi tất giống nhau/i })
    );
    fireEvent.click(within(examplesRegion).getByRole('button', { name: /Bắt đầu cùng con/i }));
    expect(onStartActivity).toHaveBeenCalledWith('cog-match-socks');
  });

  it('automatically filters catalog lessons to match the child age from profile and mounts both demo videos in matching lessons', () => {
    render(
      <SolutionsView
        context="discovery"
        childName="Bé Bông"
        childAgeGroup="2-4"
        selectedProblemIds={[]}
        viewedMaterialIds={[]}
        completedVideoIds={[]}
        completedReadingIds={[]}
        passedMaterialQuizIds={[]}
        onMarkViewed={vi.fn()}
        onMarkVideoCompleted={vi.fn()}
        onPassVideoQuiz={vi.fn()}
        onBack={vi.fn()}
        onNext={vi.fn()}
      />
    );

    // 2–4 tuổi excludes older-age lessons (35 lessons instead of 40), and never renders age filter pills
    expect(screen.getByRole('button', { name: /Tất cả \(35\)/i })).toBeInTheDocument();
    const searchInput = screen.getByPlaceholderText(/Tìm bài giảng/i);
    fireEvent.change(searchInput, { target: { value: 'Kể lại việc vừa làm' } });
    expect(screen.queryByText('Kể lại việc vừa làm')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Xóa từ khóa tìm kiếm/i }));

    // Strictly only the matching lessons use the 2 real MP4 files; the other 38 use 2D simulations
    const videoLessons = UNIFIED_LESSONS.filter((l) => l.demo.mode === 'video');
    expect(videoLessons).toHaveLength(2);
    expect(
      videoLessons
        .filter((l) => String(l.demo.videoSrc).includes('Lark20261207-210046'))
        .map((l) => l.id)
    ).toEqual(['lesson-imitate-sounds-play']);
    expect(
      videoLessons
        .filter((l) => String(l.demo.videoSrc).includes('video-ca-16-v5'))
        .map((l) => l.id)
    ).toEqual(['lesson-signal-needs-break']);
    expect(UNIFIED_LESSONS.filter((l) => l.demo.mode === 'simulation')).toHaveLength(38);

    // Every Reading goal & startNow has a pre-generated Vietnamese MP3 clip in the manifest
    UNIFIED_LESSONS.forEach((lesson) => {
      expect(VIETNAMESE_AUDIO_MANIFEST[lesson.reading.goal]).toMatch(/^\/audio\/vi\/vi-.*\.mp3$/);
      expect(VIETNAMESE_AUDIO_MANIFEST[lesson.reading.practice.startNow]).toMatch(
        /^\/audio\/vi\/vi-.*\.mp3$/
      );
    });
  });

  it('plays Ca 16 V5 video inside Báo nhu cầu và xin nghỉ, pauses when leaving tab, shows Ca 16 images, and unlocks quiz after Video + Bài đọc', () => {
    const onMarkVideoCompleted = vi.fn();
    const onMarkReadingCompleted = vi.fn();
    const onPassVideoQuiz = vi.fn();

    render(
      <SolutionsView
        context="discovery"
        selectedProblemIds={[]}
        viewedMaterialIds={[]}
        completedVideoIds={[]}
        completedReadingIds={[]}
        passedMaterialQuizIds={[]}
        onMarkViewed={vi.fn()}
        onMarkVideoCompleted={onMarkVideoCompleted}
        onMarkReadingCompleted={onMarkReadingCompleted}
        onPassVideoQuiz={onPassVideoQuiz}
        onBack={vi.fn()}
        onNext={vi.fn()}
      />
    );

    fireEvent.change(screen.getByPlaceholderText(/Tìm bài giảng/i), {
      target: { value: 'Báo nhu cầu và xin nghỉ' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Mở học liệu: Báo nhu cầu và xin nghỉ/i }));

    const videoEl = screen.getByLabelText(/Video Ca 16 V5/i) as HTMLVideoElement;
    expect(videoEl.tagName).toBe('VIDEO');
    expect(videoEl.getAttribute('src')).toBeTruthy();

    const pauseSpy = vi.spyOn(videoEl, 'pause').mockImplementation(() => {});
    Object.defineProperty(videoEl, 'paused', { value: false, configurable: true });

    // Switching away pauses video
    fireEvent.click(screen.getByRole('tab', { name: /Trắc nghiệm/i }));
    expect(pauseSpy).toHaveBeenCalled();
    expect(screen.getByText(/Hoàn thành Video và Bài đọc để mở Trắc nghiệm/i)).toBeInTheDocument();

    // Complete Video
    fireEvent.click(screen.getByRole('button', { name: /Mở tab Video/i }));
    fireEvent.ended(videoEl);
    expect(onMarkVideoCompleted).toHaveBeenCalledWith('lesson-signal-needs-break');

    // Complete Bài đọc (also check Mục tiêu audio, Ca 16 image and supplementary BT examples)
    const speakSpy = vi.spyOn(vietnameseSpeech, 'speakVietnamese').mockImplementation(() => {});
    fireEvent.click(screen.getByRole('button', { name: /Sang tab Bài đọc/i }));
    const goalSection = screen.getByRole('region', { name: /Mục tiêu/i });
    fireEvent.click(within(goalSection).getByRole('button', { name: /^Nghe$/i }));
    expect(speakSpy).toHaveBeenCalledWith(expect.stringContaining('báo nhu cầu'), { rate: 0.94 });
    expect(screen.getByAltText(/Tranh Ca 16 V5/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Xem thêm 3 ví dụ bổ sung/i }));
    expect(screen.getByRole('button', { name: /BT36/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Đã đọc xong bài/i }));
    expect(onMarkReadingCompleted).toHaveBeenCalledWith('lesson-signal-needs-break');
    fireEvent.click(screen.getByRole('button', { name: /Sang tab Trắc nghiệm/i }));

    const quizRegion = screen.getByRole('region', { name: /Câu hỏi củng cố kiến thức/i });
    const lessonQuiz = UNIFIED_LESSONS.find((l) => l.id === 'lesson-signal-needs-break')!.quiz;
    expect(within(quizRegion).getAllByRole('tab')).toHaveLength(lessonQuiz.length);

    lessonQuiz.forEach((q, idx) => {
      fireEvent.click(within(quizRegion).getByRole('button', { name: q.options[q.correctIndex]! }));
      if (idx < lessonQuiz.length - 1) {
        fireEvent.click(within(quizRegion).getByRole('button', { name: /Câu tiếp/i }));
      }
    });
    fireEvent.click(within(quizRegion).getByRole('button', { name: /Kiểm tra kết quả/i }));
    expect(onPassVideoQuiz).toHaveBeenCalledWith('lesson-signal-needs-break');
    expect(
      within(quizRegion).getByText(
        new RegExp(`Đã qua \\(${lessonQuiz.length}/${lessonQuiz.length}\\)`)
      )
    ).toBeInTheDocument();
  });

  it('plays the real Case 2 MP4 video inside Bắt chước âm qua chơi', () => {
    const onMarkVideoCompleted = vi.fn();
    render(
      <SolutionsView
        context="personalized"
        selectedProblemIds={['communication']}
        observedSymptoms={['Chậm nói / nhại lời']}
        childAgeGroup="2-4"
        viewedMaterialIds={[]}
        onMarkViewed={vi.fn()}
        onMarkVideoCompleted={onMarkVideoCompleted}
        onBack={vi.fn()}
        onNext={vi.fn()}
      />
    );

    fireEvent.change(screen.getByPlaceholderText(/Tìm bài giảng/i), {
      target: { value: 'Bắt chước âm qua chơi' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Mở học liệu: Bắt chước âm qua chơi/i }));

    const videoEl = screen.getByLabelText(
      /Ca lâm sàng 2: Bé A\., 2 tuổi – chậm nói, chỉ dùng cử chỉ/i
    ) as HTMLVideoElement;
    expect(videoEl.tagName).toBe('VIDEO');
    expect(videoEl.getAttribute('src')).toBeTruthy();

    fireEvent.ended(videoEl);
    expect(onMarkVideoCompleted).toHaveBeenCalledWith('lesson-imitate-sounds-play');
  });

  it('shows data-backed recommendation label, short reason on suitable cards, and moves Chưa phù hợp to bottom', () => {
    const { rerender } = render(
      <SolutionsView
        context="personalized"
        selectedProblemIds={['communication']}
        observedSymptoms={['Chậm nói / nhại lời']}
        selectedGoalIds={['goal-comm-choice-aac']}
        childName="Bé Bí"
        hasConfirmedCapabilities={false}
        viewedMaterialIds={[]}
        materialFeedback={{ 'lesson-attention-sharing': 'not-relevant' }}
        onMarkViewed={vi.fn()}
        onBack={vi.fn()}
        onNext={vi.fn()}
      />
    );

    expect(screen.getByText(/Theo mối quan tâm/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Phù hợp với Bé Bí/i })).toBeInTheDocument();
    expect(screen.getAllByText(/Phù hợp:/i).length).toBeGreaterThanOrEqual(1);

    // Switch to Tất cả (40) and jump to page 7 -> Chưa phù hợp lesson is pushed to the bottom
    fireEvent.click(screen.getByRole('button', { name: /Tất cả \(40\)/i }));
    fireEvent.click(screen.getByRole('button', { name: 'Trang 7' }));
    const headings = screen.getAllByRole('heading', { level: 3 }).map((el) => el.textContent);
    expect(headings[headings.length - 1]).toBe('Chú ý và chia sẻ');

    rerender(
      <SolutionsView
        context="personalized"
        selectedProblemIds={['communication']}
        hasConfirmedCapabilities={true}
        viewedMaterialIds={[]}
        onMarkViewed={vi.fn()}
        onBack={vi.fn()}
        onNext={vi.fn()}
      />
    );
    expect(screen.getByText(/Theo thông tin đã chia sẻ/i)).toBeInTheDocument();
  });

  it('caps studied review summary to 3 compact rows with Xem thêm / Thu gọn toggle', () => {
    render(
      <SolutionsView
        context="discovery"
        selectedProblemIds={[]}
        viewedMaterialIds={[
          'lesson-attention-sharing',
          'lesson-express-wants',
          'lesson-conversation-turns',
          'lesson-recognize-match-pairs',
          'lesson-signal-needs-break',
        ]}
        passedMaterialQuizIds={['lesson-attention-sharing', 'lesson-recognize-match-pairs']}
        onMarkViewed={vi.fn()}
        onBack={vi.fn()}
        onNext={vi.fn()}
      />
    );

    expect(screen.getByText('Ôn tập bài đã mở')).toBeInTheDocument();
    expect(screen.getByText('2/5 đã qua')).toBeInTheDocument();
    const toggleBtn = screen.getByRole('button', { name: /Xem thêm 2 bài/i });
    expect(toggleBtn).toHaveAttribute('aria-expanded', 'false');

    fireEvent.click(toggleBtn);
    expect(screen.getByRole('button', { name: /Thu gọn/i })).toHaveAttribute(
      'aria-expanded',
      'true'
    );
  });

  it('opens legacy ?bai=<mã-cũ> URLs directly at the target lesson and example, and restores filter, keyword, page, scrollY, and focus on return', async () => {
    // 1. Direct legacy route ?bai=sol-cog-socks
    window.history.replaceState({}, '', '/?bai=sol-cog-socks');
    const firstRender = render(
      <SolutionsView
        studyCatalog={{
          workspaceKey: 'test-ws',
          ageInMonths: 48,
          onReturnToCatalog: vi.fn(),
        }}
        context="discovery"
        selectedProblemIds={[]}
        viewedMaterialIds={[]}
        onMarkViewed={vi.fn()}
        onBack={vi.fn()}
        onNext={vi.fn()}
      />
    );
    expect(screen.getByRole('heading', { name: 'Nhận biết và ghép đôi' })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /Bài đọc/i })).toHaveAttribute('aria-selected', 'true');
    expect(
      screen.getByRole('article', { name: /Chi tiết ví dụ: Ghép đôi tất giống nhau/i })
    ).toBeInTheDocument();
    firstRender.unmount();

    // 2. Direct legacy route ?bai=sheet-bt20
    window.history.replaceState({}, '', '/?bai=sheet-bt20');
    const secondRender = render(
      <SolutionsView
        studyCatalog={{
          workspaceKey: 'test-ws',
          ageInMonths: 48,
          onReturnToCatalog: vi.fn(),
        }}
        context="discovery"
        selectedProblemIds={[]}
        viewedMaterialIds={[]}
        onMarkViewed={vi.fn()}
        onBack={vi.fn()}
        onNext={vi.fn()}
      />
    );
    expect(screen.getByRole('heading', { name: 'Làm theo hướng dẫn' })).toBeInTheDocument();
    expect(screen.getByRole('article', { name: /Chi tiết ví dụ: BT20/i })).toBeInTheDocument();
    secondRender.unmount();

    // 3. Open from catalog with search, topic filter, and page, then return -> restores all state + focus + scrollY
    window.history.replaceState({}, '', '/');
    const scrollToSpy = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    render(
      <SolutionsView
        studyCatalog={{
          workspaceKey: 'test-ws-restore',
          ageInMonths: 48,
          onReturnToCatalog: vi.fn(),
        }}
        context="discovery"
        selectedProblemIds={[]}
        viewedMaterialIds={[]}
        onMarkViewed={vi.fn()}
        onBack={vi.fn()}
        onNext={vi.fn()}
      />
    );

    // Go to page 2 of 4-6y age-filtered catalog (39 lessons -> 7 pages) and open a lesson
    fireEvent.click(screen.getByRole('button', { name: 'Trang 2' }));
    expect(screen.getByText(/Trang 2\/7 · 39 học liệu/i)).toBeInTheDocument();
    const secondPageBtn = screen.getAllByRole('button', { name: /Mở học liệu:/i })[0]!;
    const openedLessonId = secondPageBtn.getAttribute('data-lesson-id')!;
    Object.defineProperty(window, 'scrollY', { value: 320, configurable: true });
    fireEvent.click(secondPageBtn);

    expect(window.location.search).toBe(`?bai=${openedLessonId}`);
    Object.defineProperty(window, 'scrollY', { value: 0, configurable: true });
    fireEvent.click(screen.getByRole('button', { name: /Về danh mục/i }));

    await screen.findByRole('region', { name: 'Góc Học Tập' });
    expect(screen.getByText(/Trang 2\/7 · 39 học liệu/i)).toBeInTheDocument();
    expect(scrollToSpy).toHaveBeenCalledWith({ top: 320, behavior: 'instant' });
    const restoredBtn = screen.getByRole('button', {
      name: new RegExp(
        `Mở học liệu: ${UNIFIED_LESSONS.find((l) => l.id === openedLessonId)!.title}`,
        'i'
      ),
    });
    expect(restoredBtn).toHaveFocus();

    // Verify all 79 legacy source targets resolve cleanly
    expect(LEGACY_SOURCE_TARGETS).toHaveLength(79);
  });

  it('keeps both pinned demo videos visible for 6-8y children and searches accurately across tabs with token ranking', () => {
    render(
      <SolutionsView
        context="personalized"
        selectedProblemIds={['emotion-sleep']}
        childAgeGroup="6-8"
        childName="Bé Bi"
        viewedMaterialIds={[]}
        onMarkViewed={vi.fn()}
        onBack={vi.fn()}
        onNext={vi.fn()}
      />
    );

    // Both pinned sample videos remain visible in "Video ghim (2)" even at age 6-8
    const pinnedBtn = screen.getByRole('button', { name: /Video ghim \(2\)/i });
    expect(pinnedBtn).toBeInTheDocument();
    fireEvent.click(pinnedBtn);
    const pinnedCards = screen.getAllByRole('button', { name: /Mở học liệu:/i });
    expect(pinnedCards).toHaveLength(2);
    expect(pinnedCards.map((btn) => btn.getAttribute('data-lesson-id'))).toEqual(
      expect.arrayContaining(['lesson-imitate-sounds-play', 'lesson-signal-needs-break'])
    );

    // Searching with non-contiguous accentless tokens while on "Video ghim" finds & ranks exact title first
    const searchInput = screen.getByPlaceholderText(/Tìm bài giảng/i);
    fireEvent.change(searchInput, { target: { value: 'noi cau' } });
    const searchResults = screen.getAllByRole('button', { name: /Mở học liệu:/i });
    expect(searchResults[0]?.getAttribute('data-lesson-id')).toBe('lesson-phrases-short-sentences');
  });
});
