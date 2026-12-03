import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { LEARNING_MATERIALS, MATERIAL_VIDEO_TESTS } from '../data/solutions.data';
import { SolutionsView } from './SolutionsView';

describe('SolutionsView', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('shows all 22 videos covering all 7 research problem filters by default even without prior survey problems', () => {
    render(
      <SolutionsView
        selectedProblemIds={[]}
        viewedMaterialIds={[]}
        completedVideoIds={[]}
        passedMaterialQuizIds={[]}
        onMarkViewed={vi.fn()}
        onMarkVideoCompleted={vi.fn()}
        onPassVideoQuiz={vi.fn()}
        onBuildRoadmap={vi.fn()}
        onBack={vi.fn()}
        onNext={vi.fn()}
      />
    );

    expect(screen.getAllByRole('button', { name: /Mở học liệu/i })).toHaveLength(22);
    expect(screen.getByRole('button', { name: /Tất cả \(22\)/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Giao tiếp & Xã hội \(3\)/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Hành vi lặp lại \(4\)/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Xử lý giác quan \(2\)/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Ăn uống & Tiêu hóa \(4\)/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Cảm xúc & Giấc ngủ \(4\)/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Ồn ào & Mạnh tay \(3\)/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Tự làm đau \(2\)/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Ồn ào & Mạnh tay \(3\)/i }));
    expect(screen.getAllByRole('button', { name: /Mở học liệu/i })).toHaveLength(3);

    fireEvent.click(screen.getByRole('button', { name: /Tự làm đau \(2\)/i }));
    expect(screen.getAllByRole('button', { name: /Mở học liệu/i })).toHaveLength(2);

    fireEvent.click(screen.getByRole('button', { name: /Tất cả \(22\)/i }));
    fireEvent.change(screen.getByPlaceholderText(/Tìm video theo vấn đề/i), {
      target: { value: 'Bristol' },
    });
    expect(screen.getAllByRole('button', { name: /Mở học liệu/i })).toHaveLength(1);
    expect(screen.getByText(/Nhật ký Tiêu hóa \(Thang Bristol\)/i)).toBeInTheDocument();
  });

  it('provides 2-question video quizzes for every single one of the 22 research-backed videos', () => {
    expect(LEARNING_MATERIALS).toHaveLength(22);
    for (const material of LEARNING_MATERIALS) {
      const questions = MATERIAL_VIDEO_TESTS[material.id];
      expect(questions).toBeDefined();
      expect(questions).toHaveLength(2);
      for (const q of questions!) {
        expect(q.options.length).toBeGreaterThanOrEqual(3);
        expect(q.correctIndex).toBeGreaterThanOrEqual(0);
        expect(q.correctIndex).toBeLessThan(q.options.length);
      }
    }
  });

  it('opens modal with 2-minute video player that plays timeline, switches chapter scenes, and narrates each chapter in Vietnamese', () => {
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
    render(
      <SolutionsView
        selectedProblemIds={['communication']}
        viewedMaterialIds={[]}
        completedVideoIds={[]}
        passedMaterialQuizIds={[]}
        onMarkViewed={onMarkViewed}
        onMarkVideoCompleted={vi.fn()}
        onPassVideoQuiz={vi.fn()}
        onBuildRoadmap={vi.fn()}
        onBack={vi.fn()}
        onNext={vi.fn()}
      />
    );

    fireEvent.click(screen.getAllByRole('button', { name: /Mở học liệu/i })[0]!);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByLabelText(/Minh họa video demo nhóm/i)).toBeInTheDocument();
    expect(screen.getByText(/00:00 \/ 02:15/i)).toBeInTheDocument();

    const playBtn = screen.getByRole('button', { name: /Phát video mô phỏng/i });
    fireEvent.click(playBtn);
    expect(screen.getByRole('button', { name: /Tạm dừng/i })).toBeInTheDocument();
    expect(speakMock).toHaveBeenLastCalledWith(
      expect.objectContaining({
        text: expect.stringMatching(/Chuẩn bị không gian 1-1/i),
      })
    );

    act(() => {
      vi.advanceTimersByTime(40_000);
    });
    expect(screen.getByText(/00:40 \/ 02:15/i)).toBeInTheDocument();
    expect(speakMock).toHaveBeenLastCalledWith(
      expect.objectContaining({
        text: expect.stringMatching(/3 lượt chơi tạo hứng thú/i),
      })
    );

    expect(screen.getByText(/Mốc thời gian video/i)).toBeInTheDocument();
    expect(screen.getByText(/Nên làm/i)).toBeInTheDocument();
    expect(screen.getByText(/Cần tránh/i)).toBeInTheDocument();
    expect(onMarkViewed).toHaveBeenCalled();
  });

  it('unlocks per-video 2-question test after video completion, scores pass/retry, and passes learned problems to roadmap builder', () => {
    const onMarkVideoCompleted = vi.fn();
    const onPassVideoQuiz = vi.fn();
    const onBuildRoadmap = vi.fn();

    render(
      <SolutionsView
        selectedProblemIds={[]}
        viewedMaterialIds={[]}
        completedVideoIds={[]}
        passedMaterialQuizIds={[]}
        onMarkViewed={vi.fn()}
        onMarkVideoCompleted={onMarkVideoCompleted}
        onPassVideoQuiz={onPassVideoQuiz}
        onBuildRoadmap={onBuildRoadmap}
        onStartActivity={vi.fn()}
        onBack={vi.fn()}
        onNext={vi.fn()}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /Giao tiếp & Xã hội \(3\)/i }));
    fireEvent.click(screen.getAllByRole('button', { name: /Mở học liệu/i })[0]!);

    // Quiz locked behind "Đã xem xong — Làm bài test" until completed
    expect(
      screen.queryByRole('region', { name: /Bài test kiểm tra bài học/i })
    ).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Đã xem xong — Làm bài test/i }));
    expect(onMarkVideoCompleted).toHaveBeenCalledWith('sol-comm-1');

    const quizSection = screen.getByRole('region', { name: /Bài test kiểm tra bài học/i });
    const groups = within(quizSection).getAllByRole('group');
    expect(groups).toHaveLength(2);

    const firstQuiz = MATERIAL_VIDEO_TESTS['sol-comm-1']!;
    fireEvent.click(
      within(groups[0]!).getByRole('button', {
        name: firstQuiz[0]!.options[firstQuiz[0]!.correctIndex]!,
      })
    );
    fireEvent.click(
      within(groups[1]!).getByRole('button', {
        name: firstQuiz[1]!.options[firstQuiz[1]!.correctIndex]!,
      })
    );
    fireEvent.click(within(quizSection).getByRole('button', { name: /Kiểm tra kết quả/i }));

    expect(within(quizSection).getByText(/Đạt bài test \(2\/2\) —/i)).toBeInTheDocument();
    expect(onPassVideoQuiz).toHaveBeenCalledWith('sol-comm-1');

    fireEvent.click(screen.getByRole('button', { name: /Đóng/i }));
    fireEvent.click(screen.getByRole('button', { name: /Lên lộ trình rèn luyện cùng con/i }));
    expect(onBuildRoadmap).toHaveBeenCalledWith(
      expect.objectContaining({
        problemIds: expect.arrayContaining(['communication']),
      })
    );
  });

  it('triggers onStartActivity when clicking Bắt đầu cùng con on linked communication material and prioritizes observed symptoms', () => {
    const onStartActivity = vi.fn();
    render(
      <SolutionsView
        selectedProblemIds={['feeding-gi']}
        observedSymptoms={['Kén ăn theo màu/vị']}
        childName="Bé Bi"
        viewedMaterialIds={[]}
        completedVideoIds={[]}
        passedMaterialQuizIds={[]}
        onMarkViewed={vi.fn()}
        onMarkVideoCompleted={vi.fn()}
        onPassVideoQuiz={vi.fn()}
        onBuildRoadmap={vi.fn()}
        onStartActivity={onStartActivity}
        onBack={vi.fn()}
        onNext={vi.fn()}
      />
    );

    expect(
      screen.getAllByText((_, el) =>
        Boolean(
          el?.classList.contains('solution-card__symptom-match') &&
          /Khớp dấu hiệu của Bé Bi:\s*Kén ăn theo màu\/vị/i.test(el.textContent ?? '')
        )
      ).length
    ).toBeGreaterThanOrEqual(1);

    fireEvent.click(screen.getAllByRole('button', { name: /Bắt đầu cùng con/i })[0]!);
    expect(onStartActivity).toHaveBeenCalled();
  });
});
