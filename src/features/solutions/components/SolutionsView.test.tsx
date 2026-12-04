import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { LEARNING_MATERIALS, MATERIAL_VIDEO_TESTS } from '../data/solutions.data';
import { SolutionsView } from './SolutionsView';

describe('SolutionsView', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('shows all 22 materials open to guests with 7 problem filters, saved filter, and Xóa bộ lọc empty state', () => {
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

    expect(screen.getAllByRole('button', { name: /Mở học liệu/i })).toHaveLength(22);
    expect(screen.getByText(/^Khám phá$/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Tất cả \(22\)/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Đã lưu \(1\)/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Giao tiếp & Xã hội \(3\)/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Hành vi lặp lại \(4\)/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Xử lý giác quan \(2\)/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Ăn uống & Tiêu hóa \(4\)/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Cảm xúc & Giấc ngủ \(4\)/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Ồn ào & Mạnh tay \(3\)/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Tự làm đau \(2\)/i })).toBeInTheDocument();

    // Does not pretend there are real expert videos
    expect(screen.getAllByText(/Bài minh họa/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.queryByRole('button', { name: /Bắt đầu cùng con/i })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Đã lưu \(1\)/i }));
    expect(screen.getAllByRole('button', { name: /Mở học liệu/i })).toHaveLength(1);

    fireEvent.click(screen.getByRole('button', { name: /Tất cả \(22\)/i }));
    fireEvent.change(screen.getByPlaceholderText(/Tìm học liệu/i), {
      target: { value: 'khong-co-ket-qua-nao' },
    });
    expect(screen.queryByRole('button', { name: /Mở học liệu/i })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Xóa bộ lọc/i }));
    expect(screen.getAllByRole('button', { name: /Mở học liệu/i })).toHaveLength(22);

    fireEvent.change(screen.getByPlaceholderText(/Tìm học liệu/i), {
      target: { value: 'Bristol' },
    });
    expect(screen.getAllByRole('button', { name: /Mở học liệu/i })).toHaveLength(1);
    fireEvent.click(screen.getByRole('button', { name: /Xóa từ khóa tìm kiếm/i }));
    expect(screen.getAllByRole('button', { name: /Mở học liệu/i })).toHaveLength(22);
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

  it('provides 5-question quizzes for every one of the 22 materials', () => {
    expect(LEARNING_MATERIALS).toHaveLength(22);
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
  });

  it('opens modal with Bài minh họa timeline, relevance feedback, save toggle, and optional quiz without forcing roadmap fallback', () => {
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
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByLabelText(/Minh họa bài học nhóm/i)).toBeInTheDocument();
    expect(screen.getByText(/00:00 \/ 02:15/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Phát bài minh họa/i }));
    expect(screen.getByRole('button', { name: /Tạm dừng/i })).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(40_000);
    });
    expect(screen.getByText(/00:40 \/ 02:15/i)).toBeInTheDocument();

    // Save & optional relevance feedback
    fireEvent.click(screen.getByRole('button', { name: /Lưu bài/i }));
    expect(onToggleSaved).toHaveBeenCalledWith('sol-comm-1');

    const feedbackGroup = screen.getByRole('group', { name: /Nội dung có gần nhu cầu/i });
    fireEvent.click(within(feedbackGroup).getByRole('button', { name: /^Có$/i }));
    expect(onMaterialFeedback).toHaveBeenCalledWith('sol-comm-1', 'relevant');

    // Close without completing quiz: notifies close with completed: false
    fireEvent.click(screen.getByRole('button', { name: /Đóng/i }));
    expect(onMaterialClose).toHaveBeenCalledWith({
      materialId: 'sol-comm-1',
      completed: false,
    });

    // Request personalization CTA does NOT call buildRoadmap or guess communication/repetitive
    fireEvent.click(screen.getByRole('button', { name: /Tìm gợi ý cho con/i }));
    expect(onRequestPersonalization).toHaveBeenCalledTimes(1);
    expect(onBuildRoadmap).not.toHaveBeenCalled();
  });

  it('unlocks optional 2-question parent knowledge quiz after completion and supports personalized Bắt đầu cùng con', () => {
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

    fireEvent.click(screen.getByRole('button', { name: /Giao tiếp & Xã hội \(3\)/i }));
    fireEvent.click(screen.getAllByRole('button', { name: /Mở học liệu/i })[0]!);

    expect(
      screen.queryByRole('region', { name: /Câu hỏi củng cố kiến thức/i })
    ).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Đã học xong/i }));
    expect(onMarkVideoCompleted).toHaveBeenCalledWith('sol-comm-1');

    const quizSection = screen.getByRole('region', { name: /Câu hỏi củng cố kiến thức/i });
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
    expect(
      within(quizSection).queryByRole('button', { name: /Kiểm tra kết quả/i })
    ).not.toBeInTheDocument();
    expect(onPassVideoQuiz).toHaveBeenCalledWith('sol-comm-1');

    fireEvent.click(screen.getByRole('button', { name: /Đóng/i }));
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

    const titles = screen.getAllByRole('heading', { level: 3 }).map((el) => el.textContent);
    expect(titles[titles.length - 1]).toMatch(/Chơi 3 lượt/i);

    fireEvent.click(screen.getAllByRole('button', { name: /Mở học liệu/i })[titles.length - 1]!);
    const dialog = screen.getByRole('dialog');
    expect(within(dialog).getByText(/đẩy xuống cuối danh sách/i)).toBeInTheDocument();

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

    expect(within(screen.getByRole('dialog')).getByText(/giữ nguyên vị trí/i)).toBeInTheDocument();
  });

  it('shows a dedicated Phù hợp với <childName> filter tab by default in personalized mode and displays suitability explanation below cards and in detail view', () => {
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

    // Dedicated suitable filter tab is active by default and filters to matching courses (3 communication materials)
    const suitableTab = screen.getByRole('button', { name: /Phù hợp với Bé Bí \(3\)/i });
    expect(suitableTab).toBeInTheDocument();
    expect(suitableTab).toHaveClass('pill-btn--active');
    expect(screen.getAllByRole('button', { name: /Mở học liệu/i })).toHaveLength(3);

    // Suitability explanation text is displayed underneath cards
    expect(screen.getAllByText(/Phù hợp.*Bé Bí:/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText(/Chậm nói \/ nhại lời/i).length).toBeGreaterThanOrEqual(1);

    // Opening lesson detail also shows why it fits the child
    fireEvent.click(screen.getAllByRole('button', { name: /Mở học liệu/i })[0]!);
    const dialog = screen.getByRole('dialog');
    expect(within(dialog).getByText(/Vì sao phù hợp với Bé Bí/i)).toBeInTheDocument();
    fireEvent.click(within(dialog).getByRole('button', { name: /Đóng/i }));

    // Switching to Tất cả (22) reveals the full 22-course library
    fireEvent.click(screen.getByRole('button', { name: /Tất cả \(22\)/i }));
    expect(screen.getAllByRole('button', { name: /Mở học liệu/i })).toHaveLength(22);

    // Personalized CTA omits Về Hôm nay and hides when training symptom survey is completed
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
    expect(screen.queryByRole('button', { name: /Về Hôm nay/i })).not.toBeInTheDocument();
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
});
