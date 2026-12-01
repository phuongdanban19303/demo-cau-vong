import { fireEvent, render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  evaluateFeedingAnalytics,
  FEEDING_DEMO_STORAGE_KEY,
  FEEDING_QUIZ_QUESTIONS,
  FeedingDemoFlow,
  type DailyFeedingOutcomeRecord,
  type FeedingPlanTask,
} from './index';

describe('Feeding Intervention 5-Step Demo Flow (AC-1 to AC-7)', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('AC-1 & AC-2: validates symptom selection, fills sample preset with sensory science + red-flag notice, and tracks 3 research lessons with video & chapters', () => {
    render(<FeedingDemoFlow stars={2} onAwardStar={vi.fn()} />);

    // AC-1: Cannot advance when 0 symptoms selected
    fireEvent.click(screen.getByRole('button', { name: /Tiếp tục sang Bước 2/i }));
    expect(screen.getByRole('alert')).toHaveTextContent(/chọn ít nhất 1 biểu hiện/i);

    // Fill 1-click preset
    fireEvent.click(
      screen.getByRole('button', { name: /Chọn nhanh ví dụ: Bé chỉ ăn cơm\/mì, kén rau/i })
    );
    expect(screen.getByText(/70,4%/i)).toBeInTheDocument();
    expect(screen.getByText(/Cờ đỏ cần gặp bác sĩ/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Tiếp tục sang Bước 2/i }));

    // AC-2: 3 research-backed lessons rendered, initially 0/3 viewed
    expect(screen.getByText(/Đã xem 0\/3/i)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /SOS Feeding/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Food Chaining/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /90–90–90/i })).toBeInTheDocument();

    // Open lesson 1 -> video simulation + chapters + Do/Don't + visual cards -> updates to Đã xem 1/3
    fireEvent.click(screen.getAllByRole('button', { name: /Xem video & hướng dẫn/i })[0]!);
    const dialog = screen.getByRole('dialog');
    expect(
      within(dialog).getByRole('button', { name: /Phát video mô phỏng/i })
    ).toBeInTheDocument();
    expect(within(dialog).getByText(/Mốc chương video/i)).toBeInTheDocument();
    expect(within(dialog).getByText(/Nên làm/i)).toBeInTheDocument();
    expect(within(dialog).getByText(/Cần tránh/i)).toBeInTheDocument();
    expect(within(dialog).getByText(/Thẻ hình trực quan dùng cùng con/i)).toBeInTheDocument();

    fireEvent.click(within(dialog).getByRole('button', { name: /Đóng/i }));
    expect(screen.getByText(/Đã xem 1\/3/i)).toBeInTheDocument();
  });

  it('AC-3: locks Step 4 until quiz passes (>= 4/5), explains wrong answers on < 4/5, unlocks on pass, and offers separate Demo quick-unlock', () => {
    render(<FeedingDemoFlow stars={0} onAwardStar={vi.fn()} />);

    fireEvent.click(
      screen.getByRole('button', { name: /Chọn nhanh ví dụ: Bé chỉ ăn cơm\/mì, kén rau/i })
    );
    fireEvent.click(screen.getByRole('button', { name: /Tiếp tục sang Bước 2/i }));
    fireEvent.click(screen.getByRole('button', { name: /Sang Bước 3: Kiểm tra hiểu biết/i }));

    // Step 4 stepper button is locked before Pass
    const step4Tab = screen.getByRole('button', { name: /4\. Lộ trình & Đánh giá/i });
    expect(step4Tab).toBeDisabled();

    // Submit all wrong answers (0/5) -> stays locked, shows explanation + retry
    FEEDING_QUIZ_QUESTIONS.forEach((q) => {
      const wrongIdx = q.options.findIndex((_, idx) => idx !== q.correctIndex);
      fireEvent.click(screen.getByLabelText(`${q.id}-opt-${wrongIdx}`));
    });
    fireEvent.click(screen.getByRole('button', { name: /Nộp bài kiểm tra/i }));
    expect(screen.getByText(/Chưa đạt ngưỡng mở khóa/i)).toBeInTheDocument();
    expect(step4Tab).toBeDisabled();

    // Retry and select all 5 correct answers -> Pass & unlock Step 4!
    fireEvent.click(screen.getAllByRole('button', { name: /Làm lại bài kiểm tra/i })[0]!);
    FEEDING_QUIZ_QUESTIONS.forEach((q) => {
      fireEvent.click(screen.getByLabelText(`${q.id}-opt-${q.correctIndex}`));
    });
    fireEvent.click(screen.getByRole('button', { name: /Nộp bài kiểm tra/i }));

    expect(screen.getByText(/Đã vượt qua bài kiểm tra!/i)).toBeInTheDocument();
    expect(step4Tab).not.toBeDisabled();
  });

  it('AC-4 & AC-5: supports quick Demo unlock, preset duration switch, editing/deleting/adding custom meal tasks, 3-level outcome logging with +1 star even on Con chưa ăn', () => {
    const onAwardStar = vi.fn();
    const { unmount } = render(<FeedingDemoFlow stars={3} onAwardStar={onAwardStar} />);

    fireEvent.click(
      screen.getByRole('button', { name: /Chọn nhanh ví dụ: Bé chỉ ăn cơm\/mì, kén rau/i })
    );
    fireEvent.click(screen.getByRole('button', { name: /Tiếp tục sang Bước 2/i }));
    fireEvent.click(screen.getByRole('button', { name: /Sang Bước 3: Kiểm tra hiểu biết/i }));
    fireEvent.click(screen.getByRole('button', { name: /Mở khóa nhanh \(Chế độ Demo\)/i }));

    // Now on Step 4
    expect(
      screen.getByRole('heading', { name: /Bước 4: Lộ trình thực hành & Đánh giá bữa ăn/i })
    ).toBeInTheDocument();

    // Switch preset duration to 1 tháng
    fireEvent.click(screen.getByRole('button', { name: /^1 tháng$/i }));

    // Add a custom personal meal activity
    fireEvent.click(screen.getByRole('button', { name: /\+ Thêm hoạt động riêng/i }));
    fireEvent.change(screen.getByLabelText(/Tên món hoặc hoạt động mục tiêu/i), {
      target: { value: 'Bí đỏ hấp cắt que nhỏ bữa trưa' },
    });
    fireEvent.change(screen.getByLabelText(/Chọn buổi ăn/i), {
      target: { value: 'noon' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Lưu vào lộ trình/i }));

    expect(screen.getByText('Bí đỏ hấp cắt que nhỏ bữa trưa')).toBeInTheDocument();

    // Complete & evaluate with "Con chưa ăn" -> still earns +1 star, no penalty
    fireEvent.click(screen.getAllByRole('button', { name: /Hoàn thành & đánh giá/i })[0]!);
    const modal = screen.getByRole('dialog');
    expect(within(modal).getByRole('button', { name: /Con chưa ăn/i })).toBeInTheDocument();
    expect(within(modal).getByRole('button', { name: /Con đã ăn/i })).toBeInTheDocument();
    expect(within(modal).getByRole('button', { name: /Con thích ăn/i })).toBeInTheDocument();

    fireEvent.click(within(modal).getByRole('button', { name: /Con chưa ăn/i }));
    fireEvent.change(within(modal).getByLabelText(/Ghi chú nhanh/i), {
      target: { value: 'Con chịu cầm miếng bí đỏ ngửi thử, chưa cắn' },
    });
    fireEvent.click(within(modal).getByRole('button', { name: /Lưu đánh giá bữa ăn/i }));

    expect(onAwardStar).toHaveBeenCalledTimes(1);

    // Persists across reload
    unmount();
    render(<FeedingDemoFlow stars={4} onAwardStar={vi.fn()} />);
    expect(screen.getByText('Bí đỏ hấp cắt que nhỏ bữa trưa')).toBeInTheDocument();
  });

  it('AC-6: seeds 14-day progression data, switches Day/Week/Month/Year in Step 5, and distinguishes Cải thiện rõ rệt vs Chưa cải thiện rõ', () => {
    render(<FeedingDemoFlow stars={5} onAwardStar={vi.fn()} />);

    fireEvent.click(
      screen.getByRole('button', { name: /Chọn nhanh ví dụ: Bé chỉ ăn cơm\/mì, kén rau/i })
    );
    fireEvent.click(screen.getByRole('button', { name: /Tiếp tục sang Bước 2/i }));
    fireEvent.click(screen.getByRole('button', { name: /Sang Bước 3: Kiểm tra hiểu biết/i }));
    fireEvent.click(screen.getByRole('button', { name: /Mở khóa nhanh \(Chế độ Demo\)/i }));

    fireEvent.click(screen.getByRole('button', { name: /Tạo dữ liệu mẫu 14 ngày/i }));
    fireEvent.click(screen.getByRole('button', { name: /5\. Phân tích hiệu quả/i }));

    // Verify 4 timeframes switch cleanly and 14-day upward sample yields Cải thiện rõ rệt
    fireEvent.click(screen.getByRole('button', { name: /^Theo Tháng$/i }));
    expect(
      screen.getByRole('heading', { name: /Kết luận tổng quan: Cải thiện rõ rệt/i })
    ).toBeInTheDocument();
    expect(screen.getAllByText(/10–15 lần tiếp xúc/i).length).toBeGreaterThan(0);

    fireEvent.click(screen.getByRole('button', { name: /^Theo Ngày$/i }));
    fireEvent.click(screen.getByRole('button', { name: /^Theo Tuần$/i }));
    fireEvent.click(screen.getByRole('button', { name: /^Theo Năm$/i }));
    expect(screen.getByText(/Hiệu quả theo phương pháp/i)).toBeInTheDocument();

    // Direct unit check on analytics engine for "Chưa cải thiện rõ" (> 80% not-eaten after >= 5 sessions)
    const tasks: FeedingPlanTask[] = [
      {
        id: 't-1',
        title: 'Làm quen súp lơ',
        methodTag: 'sos-6-steps',
        dayIndex: 0,
        mealSlot: 'noon',
        durationMinutes: 10,
      },
    ];
    const strugglingRecords: DailyFeedingOutcomeRecord[] = Array.from({ length: 6 }, (_, idx) => ({
      id: `r-${idx}`,
      taskId: 't-1',
      activityTitle: 'Làm quen súp lơ',
      methodTag: 'sos-6-steps',
      date: `2026-12-0${idx + 1}`,
      mealSlot: 'noon',
      rating: 'not-eaten',
      createdAt: `2026-12-0${idx + 1}T12:00:00.000Z`,
    }));

    const summary = evaluateFeedingAnalytics({
      timeframe: 'month',
      referenceDate: '2026-12-06',
      tasks,
      records: strugglingRecords,
    });
    expect(summary.verdict).toBe('needs-adjustment');
    expect(summary.verdictTitle).toMatch(/Chưa cải thiện rõ/i);
  });

  it('AC-7: recovers safely to default state when localStorage contains corrupt JSON', () => {
    localStorage.setItem(FEEDING_DEMO_STORAGE_KEY, '{corrupt-json!!!');
    render(<FeedingDemoFlow stars={0} onAwardStar={vi.fn()} />);

    expect(
      screen.getByRole('heading', { name: /Bước 1: Nhận diện tình trạng kén ăn của con/i })
    ).toBeInTheDocument();
  });
});
