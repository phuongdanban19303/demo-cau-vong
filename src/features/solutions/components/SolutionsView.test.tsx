import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SHEET_EXERCISES, SHEET_EXERCISE_QUIZZES } from '../data/sheetExercises.data';
import { LEARNING_MATERIALS, MATERIAL_VIDEO_TESTS } from '../data/solutions.data';
import { SolutionsView } from './SolutionsView';

describe('SolutionsView', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('shows 2 main tabs + 3D multi-topic funnel modal, 6-card pagination, saved filter, and search', () => {
    render(
      <SolutionsView
        context="discovery"
        selectedProblemIds={[]}
        viewedMaterialIds={[]}
        completedVideoIds={[]}
        passedMaterialQuizIds={[]}
        savedMaterialIds={['sol-comm-1']}
        onMarkViewed={vi.fn()}
        onMarkVideoCompleted={vi.fn()}
        onPassVideoQuiz={vi.fn()}
        onToggleSaved={vi.fn()}
        onRequestPersonalization={vi.fn()}
        onBack={vi.fn()}
        onNext={vi.fn()}
      />
    );

    // Only 2 main tabs + cute funnel button on filter bar
    expect(screen.getByRole('button', { name: /Tất cả \(63\)/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Mở bộ lọc chủ đề/i })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Ăn uống & Tiêu hóa/i })).not.toBeInTheDocument();

    // Paginates 6 items per page
    expect(screen.getAllByRole('button', { name: /Mở học liệu/i })).toHaveLength(6);
    expect(screen.getByText(/Trang 1\/11 · 63 học liệu/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Trang 2' }));
    expect(screen.getByText(/Trang 2\/11 · 63 học liệu/i)).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /Mở học liệu/i })).toHaveLength(6);

    // Opens 3D multi-topic filter modal and selects multiple topics simultaneously
    fireEvent.click(screen.getByRole('button', { name: /Mở bộ lọc chủ đề/i }));
    const filterDialog = screen.getByRole('dialog', { name: /Lọc theo chủ đề/i });
    fireEvent.click(within(filterDialog).getByRole('button', { name: /Hiểu lời & Làm theo/i }));
    fireEvent.click(within(filterDialog).getByRole('button', { name: /Ăn uống & Tiêu hóa/i }));
    fireEvent.click(within(filterDialog).getByRole('button', { name: /Áp dụng \(10 bài\)/i }));

    expect(screen.getByText(/Trang 1\/2 · 10 học liệu/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Hiểu lời & Làm theo/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Ăn uống & Tiêu hóa/i })).toBeInTheDocument();

    // Filter saved items inside modal
    fireEvent.click(screen.getByRole('button', { name: /Mở bộ lọc chủ đề/i }));
    const savedModal = screen.getByRole('dialog', { name: /Lọc theo chủ đề/i });
    fireEvent.click(within(savedModal).getByRole('button', { name: /Xóa chọn/i }));
    fireEvent.click(within(savedModal).getByRole('button', { name: /Chỉ xem bài Đã lưu \(1\)/i }));
    fireEvent.click(within(savedModal).getByRole('button', { name: /Áp dụng \(1 bài\)/i }));
    expect(screen.getAllByRole('button', { name: /Mở học liệu/i })).toHaveLength(1);

    // Search & empty state
    fireEvent.click(screen.getByRole('button', { name: /Tất cả \(63\)/i }));
    fireEvent.change(screen.getByPlaceholderText(/Tìm học liệu/i), {
      target: { value: 'khong-co-ket-qua-nao' },
    });
    expect(screen.queryByRole('button', { name: /Mở học liệu/i })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Xóa bộ lọc/i }));
    expect(screen.getAllByRole('button', { name: /Mở học liệu/i })).toHaveLength(6);

    fireEvent.change(screen.getByPlaceholderText(/Tìm học liệu/i), {
      target: { value: 'BT01' },
    });
    expect(screen.getAllByRole('button', { name: /Mở học liệu/i })).toHaveLength(1);
    expect(screen.getByText(/Giao tiếp mắt và mỉm cười/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Xóa từ khóa tìm kiếm/i }));
    expect(screen.getAllByRole('button', { name: /Mở học liệu/i })).toHaveLength(6);
  });

  it('shows data-backed recommendation label (Theo mối quan tâm vs Theo thông tin đã chia sẻ)', () => {
    const { rerender } = render(
      <SolutionsView
        context="discovery"
        selectedProblemIds={['sensory']}
        hasConfirmedCapabilities={false}
        viewedMaterialIds={[]}
        onMarkViewed={vi.fn()}
        onBack={vi.fn()}
        onNext={vi.fn()}
      />
    );
    expect(screen.getByText(/Theo mối quan tâm/i)).toBeInTheDocument();

    rerender(
      <SolutionsView
        context="discovery"
        selectedProblemIds={['sensory']}
        hasConfirmedCapabilities={true}
        viewedMaterialIds={[]}
        onMarkViewed={vi.fn()}
        onBack={vi.fn()}
        onNext={vi.fn()}
      />
    );
    expect(screen.getByText(/Theo thông tin đã chia sẻ/i)).toBeInTheDocument();
  });

  it('provides 5-question quizzes for every one of the 23 materials and 2-question quizzes for all 40 BT01-BT40 sheet exercises', () => {
    expect(LEARNING_MATERIALS).toHaveLength(23);
    for (const material of LEARNING_MATERIALS) {
      const questions = MATERIAL_VIDEO_TESTS[material.id];
      expect(questions).toBeDefined();
      expect(questions).toHaveLength(5);
      for (const q of questions!) {
        expect(q.options.length).toBeGreaterThanOrEqual(3);
        expect(q.correctIndex).toBeGreaterThanOrEqual(0);
        expect(q.correctIndex).toBeLessThan(q.options.length);
      }
    }

    expect(SHEET_EXERCISES).toHaveLength(40);
    const codes = SHEET_EXERCISES.map((item) => item.sourceCode);
    for (let i = 1; i <= 40; i += 1) {
      expect(codes).toContain(`BT${String(i).padStart(2, '0')}`);
    }
    for (const exercise of SHEET_EXERCISES) {
      expect((exercise.displayTitle ?? exercise.title).split(/\s+/).length).toBeLessThanOrEqual(7);
      expect(
        (exercise.shortDescription ?? exercise.summary).split(/\s+/).length
      ).toBeLessThanOrEqual(12);
      const quiz = SHEET_EXERCISE_QUIZZES[exercise.id];
      expect(quiz).toHaveLength(2);
    }
  });

  it('opens modal with 3 synchronized tabs (Video, Bài đọc, Trắc nghiệm), double lock on Quiz, relevance feedback, and save toggle', () => {
    vi.useFakeTimers();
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
        cancel: vi.fn(),
        getVoices: () => [{ name: 'Google Tiếng Việt', lang: 'vi-VN' } as SpeechSynthesisVoice],
        addEventListener: vi.fn(),
      },
      configurable: true,
    });

    const onMarkViewed = vi.fn();
    const onToggleSaved = vi.fn();
    const onMaterialFeedback = vi.fn();
    const onRequestPersonalization = vi.fn();
    const onBuildRoadmap = vi.fn();
    const onMaterialClose = vi.fn();

    render(
      <SolutionsView
        context="discovery"
        selectedProblemIds={[]}
        viewedMaterialIds={[]}
        completedVideoIds={[]}
        passedMaterialQuizIds={[]}
        savedMaterialIds={[]}
        materialFeedback={{}}
        onMarkViewed={onMarkViewed}
        onMarkVideoCompleted={vi.fn()}
        onPassVideoQuiz={vi.fn()}
        onToggleSaved={onToggleSaved}
        onMaterialFeedback={onMaterialFeedback}
        onRequestPersonalization={onRequestPersonalization}
        onBuildRoadmap={onBuildRoadmap}
        onMaterialClose={onMaterialClose}
        onBack={vi.fn()}
        onNext={vi.fn()}
      />
    );

    fireEvent.click(screen.getAllByRole('button', { name: /Mở học liệu/i })[0]!);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Về danh mục/i })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /Video/i })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /Bài đọc/i })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /Trắc nghiệm/i })).toBeInTheDocument();

    expect(screen.getByLabelText(/Minh họa bài học nhóm/i)).toBeInTheDocument();
    expect(screen.getByText(/00:00 \/ 02:15/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Phát bài minh họa/i }));
    expect(screen.getByRole('button', { name: /Tạm dừng/i })).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(40_000);
    });
    expect(screen.getByText(/00:40 \/ 02:15/i)).toBeInTheDocument();

    // Save toggle
    fireEvent.click(screen.getByRole('button', { name: /Lưu bài/i }));
    expect(onToggleSaved).toHaveBeenCalledWith('sol-comm-1');

    // Switching to Trắc nghiệm before completing Video & Bài đọc shows lock
    fireEvent.click(screen.getByRole('tab', { name: /Trắc nghiệm/i }));
    expect(screen.getByText(/Hoàn thành Video và Bài đọc để mở Trắc nghiệm/i)).toBeInTheDocument();

    // Relevance feedback lives inside Bài đọc tab
    fireEvent.click(screen.getByRole('tab', { name: /Bài đọc/i }));
    const feedbackGroup = screen.getByRole('group', { name: /Nội dung có gần nhu cầu/i });
    fireEvent.click(within(feedbackGroup).getByRole('button', { name: /^Có$/i }));
    expect(onMaterialFeedback).toHaveBeenCalledWith('sol-comm-1', 'relevant');

    fireEvent.click(screen.getByRole('button', { name: /Về danh mục/i }));
    expect(onMaterialClose).toHaveBeenCalledWith({
      materialId: 'sol-comm-1',
      completed: false,
    });

    fireEvent.click(screen.getByRole('button', { name: /Tìm gợi ý cho con/i }));
    expect(onRequestPersonalization).toHaveBeenCalledTimes(1);
    expect(onBuildRoadmap).not.toHaveBeenCalled();
  });

  it('unlocks 5-question parent quiz only after BOTH Video and Bài đọc are completed and supports Bắt đầu cùng con', () => {
    const onMarkVideoCompleted = vi.fn();
    const onPassVideoQuiz = vi.fn();
    const onStartActivity = vi.fn();

    render(
      <SolutionsView
        context="personalized"
        selectedProblemIds={['feeding-gi']}
        observedSymptoms={['Kén ăn theo màu/vị']}
        childName="Bé Bi"
        viewedMaterialIds={[]}
        completedVideoIds={[]}
        passedMaterialQuizIds={[]}
        onMarkViewed={vi.fn()}
        onMarkVideoCompleted={onMarkVideoCompleted}
        onPassVideoQuiz={onPassVideoQuiz}
        onStartActivity={onStartActivity}
        onBack={vi.fn()}
        onNext={vi.fn()}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /Mở bộ lọc chủ đề/i }));
    const filterDialog = screen.getByRole('dialog', { name: /Lọc theo chủ đề/i });
    fireEvent.click(within(filterDialog).getByRole('button', { name: /Giao tiếp & Xã hội/i }));
    fireEvent.click(within(filterDialog).getByRole('button', { name: /Áp dụng/i }));

    fireEvent.click(screen.getAllByRole('button', { name: /Mở học liệu/i })[0]!);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    // Complete Video only -> Trắc nghiệm still locked until Bài đọc is completed
    fireEvent.click(screen.getByRole('button', { name: /Đã xem xong Video/i }));
    expect(onMarkVideoCompleted).toHaveBeenCalledWith('sol-comm-1');

    fireEvent.click(screen.getByRole('tab', { name: /Trắc nghiệm/i }));
    expect(screen.getByText(/Hoàn thành Video và Bài đọc để mở Trắc nghiệm/i)).toBeInTheDocument();
    expect(
      screen.queryByRole('region', { name: /Câu hỏi củng cố kiến thức/i })
    ).not.toBeInTheDocument();

    // Now complete Bài đọc -> Quiz unlocks!
    fireEvent.click(screen.getByRole('button', { name: /Mở tab Bài đọc/i }));
    fireEvent.click(screen.getByRole('button', { name: /Đã đọc xong bài/i }));
    fireEvent.click(screen.getByRole('button', { name: /Sang tab Trắc nghiệm/i }));

    const quizSection = screen.getByRole('region', {
      name: /Câu hỏi củng cố kiến thức/i,
    });
    expect(within(quizSection).getAllByRole('tab')).toHaveLength(5);

    const firstQuiz = MATERIAL_VIDEO_TESTS['sol-comm-1']!;
    firstQuiz.forEach((q, idx) => {
      fireEvent.click(
        within(quizSection).getByRole('button', {
          name: q.options[q.correctIndex]!,
        })
      );
      if (idx < firstQuiz.length - 1) {
        fireEvent.click(within(quizSection).getByRole('button', { name: /Câu tiếp/i }));
      }
    });
    fireEvent.click(within(quizSection).getByRole('button', { name: /Kiểm tra kết quả/i }));
    expect(within(quizSection).getByText(/Đã qua \(5\/5\)/i)).toBeInTheDocument();
    expect(within(quizSection).getByRole('button', { name: /Làm lại quiz/i })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /Trắc nghiệm \(Đã hoàn thành\)/i })).toBeInTheDocument();
    expect(onPassVideoQuiz).toHaveBeenCalledWith('sol-comm-1');

    fireEvent.click(screen.getByRole('button', { name: /Về danh mục/i }));
    fireEvent.click(screen.getAllByRole('button', { name: /Bắt đầu cùng con/i })[0]!);
    expect(onStartActivity).toHaveBeenCalled();
  });

  it('shows clear status notes for Chưa phù hợp and Chưa rõ and moves not-relevant materials to the bottom', () => {
    const onMaterialFeedback = vi.fn();

    const { rerender } = render(
      <SolutionsView
        context="discovery"
        selectedProblemIds={['communication']}
        viewedMaterialIds={[]}
        completedVideoIds={[]}
        passedMaterialQuizIds={[]}
        savedMaterialIds={[]}
        materialFeedback={{ 'sol-comm-1': 'not-relevant' }}
        onMarkViewed={vi.fn()}
        onMarkVideoCompleted={vi.fn()}
        onPassVideoQuiz={vi.fn()}
        onToggleSaved={vi.fn()}
        onMaterialFeedback={onMaterialFeedback}
        onBack={vi.fn()}
        onNext={vi.fn()}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /Mở bộ lọc chủ đề/i }));
    const filterDialog = screen.getByRole('dialog', { name: /Lọc theo chủ đề/i });
    fireEvent.click(within(filterDialog).getByRole('button', { name: /Giao tiếp & Xã hội/i }));
    fireEvent.click(within(filterDialog).getByRole('button', { name: /Áp dụng/i }));

    // Go to last page (page 3 of 14 items) where not-relevant sol-comm-1 is pushed
    fireEvent.click(screen.getByRole('button', { name: 'Trang 3' }));
    const titles = screen.getAllByRole('heading', { level: 3 }).map((el) => el.textContent);
    expect(titles[titles.length - 1]).toMatch(/Chơi 3 lượt/i);

    fireEvent.click(screen.getAllByRole('button', { name: /Mở học liệu/i })[titles.length - 1]!);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('tab', { name: /Bài đọc/i }));
    expect(screen.getByText(/đẩy xuống cuối danh sách/i)).toBeInTheDocument();

    rerender(
      <SolutionsView
        context="discovery"
        selectedProblemIds={['communication']}
        viewedMaterialIds={[]}
        completedVideoIds={[]}
        passedMaterialQuizIds={[]}
        savedMaterialIds={[]}
        materialFeedback={{ 'sol-comm-1': 'unsure' }}
        onMarkViewed={vi.fn()}
        onMarkVideoCompleted={vi.fn()}
        onPassVideoQuiz={vi.fn()}
        onToggleSaved={vi.fn()}
        onMaterialFeedback={onMaterialFeedback}
        onBack={vi.fn()}
        onNext={vi.fn()}
      />
    );

    expect(screen.getByText(/giữ nguyên vị trí/i)).toBeInTheDocument();
  });

  it('shows a dedicated Phù hợp với <childName> filter tab by default in personalized mode and displays suitability explanation', () => {
    render(
      <SolutionsView
        context="personalized"
        selectedProblemIds={['communication']}
        observedSymptoms={['Chậm nói / nhại lời']}
        selectedGoalIds={['goal-comm-choice-aac']}
        childAgeGroup="2-4"
        autismSupportLevel="level-2"
        capabilities={{
          communicationLevel: 'gestures-cards',
          visualSupport: 'two-cards',
          adultSupport: 'light-cue',
        }}
        childName="Bé Bí"
        viewedMaterialIds={[]}
        onMarkViewed={vi.fn()}
        onBack={vi.fn()}
        onNext={vi.fn()}
      />
    );

    const suitableTab = screen.getByRole('button', { name: /Phù hợp với Bé Bí \(40\)/i });
    expect(suitableTab).toBeInTheDocument();
    expect(suitableTab).toHaveClass('pill-btn--active');
    expect(screen.getAllByRole('button', { name: /Mở học liệu/i })).toHaveLength(6);
    expect(screen.getByText(/Trang 1\/7 · 40 học liệu/i)).toBeInTheDocument();

    expect(screen.getAllByText(/Phù hợp.*Bé Bí:/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText(/Chậm nói \/ nhại lời/i).length).toBeGreaterThanOrEqual(1);

    fireEvent.click(screen.getAllByRole('button', { name: /Mở học liệu/i })[0]!);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.queryByText(/Vì sao phù hợp với/i)).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Về danh mục/i }));

    fireEvent.click(screen.getByRole('button', { name: /Tất cả \(63\)/i }));
    expect(screen.getByText(/Trang 1\/11 · 63 học liệu/i)).toBeInTheDocument();

    expect(screen.queryByRole('button', { name: /Về Hôm nay/i })).not.toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /Lên lộ trình rèn luyện cùng con/i })
    ).toBeInTheDocument();
  });

  it('hides Bước tiếp theo / Lên lộ trình card when training symptom survey is already completed', () => {
    render(
      <SolutionsView
        context="personalized"
        selectedProblemIds={['communication']}
        observedSymptoms={['Chậm nói / nhại lời']}
        hasCompletedTrainingSurvey={true}
        childName="Bé Bí"
        viewedMaterialIds={[]}
        onMarkViewed={vi.fn()}
        onBack={vi.fn()}
        onNext={vi.fn()}
      />
    );

    expect(screen.queryByText(/Bước tiếp theo: Lộ trình đồng hành/i)).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /Lên lộ trình rèn luyện cùng con/i })
    ).not.toBeInTheDocument();
  });

  it('caps studied review summary to 3 compact rows with Xem thêm / Thu gọn toggle', () => {
    render(
      <SolutionsView
        context="discovery"
        selectedProblemIds={[]}
        viewedMaterialIds={['sol-comm-1', 'sol-comm-2', 'sol-comm-3', 'sol-rep-1', 'sol-rep-2']}
        passedMaterialQuizIds={['sol-comm-1', 'sol-rep-2']}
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

  it('shows compact age label, 2-tab + 3D filter modal, and folds age-matched study lessons into Giao tiếp & Xã hội', () => {
    render(
      <SolutionsView
        studyCatalog={{
          workspaceKey: 'test-ws',
          ageInMonths: 41,
          onReturnToCatalog: vi.fn(),
        }}
        context="personalized"
        selectedProblemIds={['communication']}
        childAgeGroup="2-4"
        childName="Bé Bông"
        viewedMaterialIds={['sol-comm-1']}
        completedVideoIds={['sol-comm-1']}
        passedMaterialQuizIds={['study-xin-do-choi']}
        onMarkViewed={vi.fn()}
        onBack={vi.fn()}
        onNext={vi.fn()}
      />
    );

    expect(screen.queryByRole('button', { name: /Học liệu theo hồ sơ/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Danh mục bài học/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('combobox', { name: /Độ tuổi/i })).not.toBeInTheDocument();
    expect(screen.getByLabelText(/Độ tuổi học liệu cho Bé Bông/i)).toHaveTextContent(
      'Độ tuổi học liệu: Từ 2 đến dưới 4 tuổi'
    );
    const statsGroup = screen.getByLabelText('Thống kê tiến độ học liệu');
    expect(within(statsGroup).getByText('Đã học 2/71')).toBeInTheDocument();
    expect(within(statsGroup).getByText('Đạt quiz 1/71')).toBeInTheDocument();

    // Filter Giao tiếp & Xã hội via 3D funnel modal -> 22 items (3 core + 11 BT + 8 study lessons)
    fireEvent.click(screen.getByRole('button', { name: /Mở bộ lọc chủ đề/i }));
    const filterDialog = screen.getByRole('dialog', { name: /Lọc theo chủ đề/i });
    fireEvent.click(within(filterDialog).getByRole('button', { name: /Giao tiếp & Xã hội/i }));
    fireEvent.click(within(filterDialog).getByRole('button', { name: /Áp dụng \(22 bài\)/i }));

    expect(screen.getByText(/Trang 1\/4 · 22 học liệu/i)).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: /Mở bài học:/i }).length).toBeGreaterThanOrEqual(1);

    fireEvent.click(screen.getAllByRole('button', { name: /Mở học liệu/i })[0]!);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(window.location.search).toMatch(/^\?bai=/);
    expect(screen.getByRole('button', { name: /Về danh mục/i })).toBeInTheDocument();
    window.history.replaceState({}, '', '/');
  });

  it('plays the real Case 2 MP4 video inside Gợi âm ngắn với bong bóng and unlocks its 5-question quiz', () => {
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

    fireEvent.change(screen.getByPlaceholderText(/Tìm học liệu/i), {
      target: { value: 'Gợi âm ngắn với bong bóng' },
    });
    expect(screen.getByText('Gợi âm ngắn với bong bóng')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Mở học liệu/i }));

    const videoEl = screen.getByLabelText(
      /Ca lâm sàng 2: Bé A\., 2 tuổi – chậm nói, chỉ dùng cử chỉ/i
    ) as HTMLVideoElement;
    expect(videoEl.tagName).toBe('VIDEO');
    expect(videoEl.getAttribute('src')).toBeTruthy();

    fireEvent.ended(videoEl);
    expect(onMarkVideoCompleted).toHaveBeenCalledWith('sol-speech-ca2');
    fireEvent.click(screen.getByRole('button', { name: /Sang tab Bài đọc/i }));
    expect(screen.getByText(/Câu chuyện thực hành/i)).toBeInTheDocument();
    expect(screen.queryByText(/đánh thức/i)).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Đã đọc xong bài/i }));
    fireEvent.click(screen.getByRole('button', { name: /Sang tab Trắc nghiệm/i }));

    expect(screen.getByText(/Quiz củng cố kiến thức \(5 câu\)/i)).toBeInTheDocument();
  });

  it('displays sheet exercise reading tab as storybook steps without raw pdf source labels', () => {
    render(
      <SolutionsView
        context="discovery"
        selectedProblemIds={[]}
        viewedMaterialIds={[]}
        onMarkViewed={vi.fn()}
        onBack={vi.fn()}
        onNext={vi.fn()}
      />
    );

    fireEvent.change(screen.getByPlaceholderText(/Tìm học liệu/i), {
      target: { value: 'BT01' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Mở học liệu/i }));
    fireEvent.click(screen.getByRole('tab', { name: /Bài đọc/i }));

    expect(screen.getByText(/Câu chuyện thực hành/i)).toBeInTheDocument();
    expect(screen.getByText(/Bước 1/i)).toBeInTheDocument();
    expect(screen.queryByText(/đánh thức/i)).not.toBeInTheDocument();
  });
});
