import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SolutionsView } from './SolutionsView';

describe('SolutionsView', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('renders illustrated material cards matching Step 1 selections, counts only relevant viewed items, and supports problem filtering', () => {
    render(
      <SolutionsView
        selectedProblemIds={['communication', 'sensory']}
        viewedMaterialIds={['sol-gi-1']}
        onMarkViewed={vi.fn()}
        onBack={vi.fn()}
        onNext={vi.fn()}
      />
    );

    expect(screen.getByText(/Đang hiển thị học liệu theo Bước 1/i)).toBeInTheDocument();
    expect(screen.getByText(/Đã xem 0\/5/i)).toBeInTheDocument();

    const openButtons = screen.getAllByRole('button', { name: /Mở học liệu/i });
    expect(openButtons.length).toBeGreaterThanOrEqual(4);
    expect(screen.getAllByRole('img').length).toBeGreaterThanOrEqual(4);
    expect(screen.queryByText(/Nhật ký Tiêu hóa Bristol/i)).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Xử lý giác quan/i }));
    const filteredButtons = screen.getAllByRole('button', { name: /Mở học liệu/i });
    expect(filteredButtons.length).toBe(2);
  });

  it('opens modal with 2-minute group demo video player that plays timeline, switches chapter scenes, and narrates each chapter in Vietnamese', () => {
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
        onMarkViewed={onMarkViewed}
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
    expect(screen.getByText(/Nhìn mắt mẹ/i)).toBeInTheDocument();
    expect(onMarkViewed).toHaveBeenCalled();
  });

  it('triggers onStartActivity when clicking Bắt đầu cùng con on linked communication material', () => {
    const onStartActivity = vi.fn();
    render(
      <SolutionsView
        selectedProblemIds={['communication']}
        viewedMaterialIds={[]}
        onMarkViewed={vi.fn()}
        onStartActivity={onStartActivity}
        onBack={vi.fn()}
        onNext={vi.fn()}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /Bắt đầu cùng con/i }));
    expect(onStartActivity).toHaveBeenCalledWith('comm-what-to-play');
  });

  it('explains why materials are recommended, marks reference-only guides, and lets parents browse additional catalog items', () => {
    render(
      <SolutionsView
        selectedProblemIds={['feeding-gi']}
        viewedMaterialIds={[]}
        onMarkViewed={vi.fn()}
        onStartActivity={vi.fn()}
        onBack={vi.fn()}
        onNext={vi.fn()}
      />
    );

    expect(screen.getAllByText(/Vì sao gợi ý:/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText(/Tài liệu tham khảo/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByRole('button', { name: /Bắt đầu cùng con/i })).toHaveLength(1);

    fireEvent.click(screen.getByRole('button', { name: /Xem thêm học liệu khác/i }));
    expect(screen.getByText(/Tìm chiếc tất giống nhau/i)).toBeInTheDocument();
  });

  it('caps initial list to 5 cards when all 5 groups (13 materials) are active and expands/collapses on demand without duplicate Step 1 badges', () => {
    render(
      <SolutionsView
        selectedProblemIds={[
          'communication',
          'repetitive',
          'sensory',
          'feeding-gi',
          'emotion-sleep',
        ]}
        viewedMaterialIds={[]}
        onMarkViewed={vi.fn()}
        onStartActivity={vi.fn()}
        onBack={vi.fn()}
        onNext={vi.fn()}
      />
    );

    expect(screen.getByText(/Đang hiển thị học liệu theo Bước 1 \(5 nhóm\)/i)).toBeInTheDocument();
    // Filter buttons show each group once with count, no duplicate static Step 1 badges
    expect(screen.getAllByText(/Giao tiếp & Xã hội/i)).toHaveLength(4); // 1 filter pill + 3 communication cards in first 5

    expect(screen.getAllByRole('button', { name: /Mở học liệu/i })).toHaveLength(5);
    fireEvent.click(screen.getByRole('button', { name: /Xem thêm 9 học liệu/i }));
    expect(screen.getAllByRole('button', { name: /Mở học liệu/i })).toHaveLength(14);

    fireEvent.click(screen.getByRole('button', { name: /Thu gọn bớt/i }));
    expect(screen.getAllByRole('button', { name: /Mở học liệu/i })).toHaveLength(5);
  });

  it('prioritizes lessons matching observed child symptoms, renders Khớp dấu hiệu badge, and includes quick knowledge check inside lesson modal', () => {
    render(
      <SolutionsView
        selectedProblemIds={['communication', 'feeding-gi']}
        observedSymptoms={['Kén ăn theo màu/vị']}
        childName="Bé Bi"
        viewedMaterialIds={[]}
        onMarkViewed={vi.fn()}
        onStartActivity={vi.fn()}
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
    expect(screen.getByText(/Nối chuỗi thực phẩm \(Food Chaining\)/i)).toBeInTheDocument();

    // Matched feeding lesson is prioritized first in list
    const headings = screen.getAllByRole('heading', { level: 3 });
    expect(headings[0]!.textContent).toMatch(/SOS Feeding|Food Chaining/i);

    fireEvent.click(screen.getAllByRole('button', { name: /Mở học liệu/i })[0]!);
    expect(screen.getByText(/Kiểm tra nhanh hiểu đúng/i)).toBeInTheDocument();
  });
});
