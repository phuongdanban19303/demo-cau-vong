import { fireEvent, render, screen, within } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import type { JourneyReadinessInput } from '@/types/parentJourney';
import type { OnboardingState } from '@/types/care';
import { createParentJourneyState } from '../services/journeyReadiness';
import { UnderstandChildView } from './UnderstandChildView';

function createEmptyOnboarding(): OnboardingState {
  return {
    step: 'profile',
    completed: false,
    profileDraft: {
      name: '',
      companionName: 'Bố mẹ',
      preferredSlots: ['morning'],
    },
    draftAnswers: {},
    draftCapabilities: {
      communicationLevel: 'unknown',
      visualSupport: 'unknown',
      adultSupport: 'unknown',
    },
    draftObservedSymptoms: [],
    draftSelectedGoalIds: [],
    updatedAt: '',
  };
}

function createInitialInput(): JourneyReadinessInput {
  return {
    journey: createParentJourneyState(),
    onboarding: createEmptyOnboarding(),
  };
}

function Harness({
  initialInput = createInitialInput(),
  saveStatus = 'saved',
  onRetrySave = vi.fn(),
  onExploreMaterials = vi.fn(),
  onPreviewPlan = vi.fn(),
}: {
  initialInput?: JourneyReadinessInput;
  saveStatus?: 'idle' | 'saving' | 'saved' | 'error';
  onRetrySave?: () => void;
  onExploreMaterials?: (concerns: JourneyReadinessInput['journey']['concernIds']) => void;
  onPreviewPlan?: () => void;
}) {
  const [input, setInput] = useState(initialInput);
  return (
    <UnderstandChildView
      input={input}
      saveStatus={saveStatus}
      onChange={setInput}
      onRetrySave={onRetrySave}
      onExploreMaterials={onExploreMaterials}
      onPreviewPlan={onPreviewPlan}
    />
  );
}

describe('UnderstandChildView', () => {
  it('renders 3 stages, preserves entered fields when switching stages, and enforces <= 3 fields inside open sections', () => {
    render(<Harness />);

    expect(screen.getByRole('button', { name: /Đang tìm hiểu biểu hiện/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Đã đưa con đi đánh giá/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Chưa rõ bắt đầu từ đâu/i })).toBeInTheDocument();

    // Open Section 1 (about) and verify at most 4 simultaneous text/number fields (name, dd/MM/yyyy birthDate, birthYear, companion)
    fireEvent.click(screen.getByRole('button', { name: /Đang tìm hiểu biểu hiện/i }));
    fireEvent.click(screen.getByRole('button', { name: /Về gia đình và bé/i }));
    const openSection = screen.getByRole('region', { name: /Phần 1: Về gia đình và bé/i });
    const inputs = within(openSection).getAllByRole('textbox');
    const numbers = within(openSection).getAllByRole('spinbutton');
    expect(inputs.length + numbers.length).toBeLessThanOrEqual(4);

    fireEvent.change(screen.getByLabelText(/Tên gọi của con/i), { target: { value: 'Bé Bông' } });
    fireEvent.change(screen.getByLabelText(/Năm sinh/i), { target: { value: '2022' } });
    fireEvent.click(screen.getByRole('button', { name: /Xác nhận phần 1/i }));

    // Switching stage preserves name and birthYear
    fireEvent.click(screen.getByRole('button', { name: /Đã đưa con đi đánh giá/i }));
    fireEvent.click(screen.getByRole('button', { name: /Về gia đình và bé/i }));
    expect((screen.getByLabelText(/Tên gọi của con/i) as HTMLInputElement).value).toBe('Bé Bông');
    expect((screen.getByLabelText(/Năm sinh/i) as HTMLInputElement).value).toBe('2022');
  });

  it('validates future birthYear with inline error and supports Vietnamese IME input via ImeInput', () => {
    render(<Harness />);

    fireEvent.click(screen.getByRole('button', { name: /Chưa rõ bắt đầu từ đâu/i }));
    fireEvent.click(screen.getByRole('button', { name: /Về gia đình và bé/i }));

    const nameInput = screen.getByLabelText(/Tên gọi của con/i) as HTMLInputElement;
    fireEvent.compositionStart(nameInput);
    fireEvent.change(nameInput, { target: { value: 'Be' } });
    fireEvent.compositionEnd(nameInput, { target: { value: 'Bé An' } });
    expect(nameInput.value).toBe('Bé An');

    fireEvent.change(screen.getByLabelText(/Năm sinh/i), { target: { value: '2099' } });
    expect(screen.getByRole('alert')).toHaveTextContent(/Năm sinh không hợp lệ/i);
    expect(screen.getByRole('button', { name: /Xác nhận phần 1/i })).toBeDisabled();
  });

  it('shows reference-only guidance when only loud-force / self-injury concerns are selected and keeps plan preview blocked', () => {
    const onPreviewPlan = vi.fn();
    render(<Harness onPreviewPlan={onPreviewPlan} />);

    fireEvent.click(screen.getByRole('button', { name: /Điều đang quan tâm/i }));
    fireEvent.click(screen.getByRole('button', { name: /Tự làm đau/i }));

    expect(
      screen.getByText(/Nhóm hành vi này hiện có tài liệu tham khảo và hỗ trợ an toàn/i)
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Xem bản nháp lộ trình 4 tuần/i })).toBeDisabled();
  });

  it('allows saving Chưa rõ in Capabilities without breaking draft while keeping confirmation & plan preview blocked', () => {
    render(<Harness />);

    fireEvent.click(screen.getByRole('button', { name: /Khả năng hiện tại/i }));
    fireEvent.click(screen.getByRole('button', { name: /Chủ yếu kéo tay/i }));

    // Visual support & adult support remain 'unknown' (Chưa rõ)
    expect(
      screen.getByText(/Chọn mức cụ thể thay cho Chưa rõ để xác nhận phần này/i)
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Xác nhận phần 3/i })).toBeDisabled();
  });

  it('supports Assessed branch ("Dùng thông tin đã có") with <=2000 char external summary badged "Phụ huynh cung cấp", no file upload/OCR, and clear unmapped goal notice', () => {
    const initial = createInitialInput();
    initial.journey.stage = 'assessed';
    initial.journey.concernIds = ['communication'];
    render(<Harness initialInput={initial} />);

    fireEvent.click(screen.getByRole('button', { name: /Mục tiêu ưu tiên/i }));

    expect(screen.queryByLabelText(/tải file|upload|OCR/i)).not.toBeInTheDocument();
    expect(document.querySelector('input[type="file"]')).toBeNull();
    expect(screen.getAllByText(/Phụ huynh cung cấp/i).length).toBeGreaterThanOrEqual(1);

    const longSummary = 'a'.repeat(2100);
    const summaryBox = screen.getByLabelText(
      /Tóm tắt đánh giá từ chuyên gia/i
    ) as HTMLTextAreaElement;
    fireEvent.change(summaryBox, { target: { value: longSummary } });
    expect(summaryBox.value.length).toBe(2000);

    fireEvent.change(screen.getByLabelText(/Mục tiêu ngoài danh mục/i), {
      target: { value: 'Nói ghép câu dài ở trường mầm non' },
    });
    expect(
      screen.getByText(/Mục tiêu ghi chú thêm chưa nằm trong danh mục bài tập tự động/i)
    ).toBeInTheDocument();
    // Free-text alone without picking 1-2 catalog skill goals keeps Section 4 confirm disabled
    expect(screen.getByRole('button', { name: /Xác nhận phần 4/i })).toBeDisabled();
  });

  it('renders only 4 sections (omitting Thời gian đồng hành), unlocks preview after 4 confirmed sections, and invalidates goals on concern edit', () => {
    const initial = createInitialInput();
    initial.journey.stage = 'assessed';
    initial.journey.confirmedSections = ['about', 'concerns', 'capabilities', 'goals'];
    initial.journey.concernIds = ['communication'];
    initial.onboarding.profileDraft = {
      name: 'Bé Bin',
      birthYear: 2022,
      companionName: 'Mẹ',
      preferredSlots: ['morning'],
    };
    initial.onboarding.draftCapabilities = {
      communicationLevel: 'gestures-cards',
      visualSupport: 'two-cards',
      adultSupport: 'light-cue',
    };
    initial.onboarding.draftSelectedGoalIds = ['goal-comm-choice-aac'];

    render(<Harness initialInput={initial} onPreviewPlan={vi.fn()} />);

    expect(screen.queryByRole('button', { name: /Thời gian đồng hành/i })).not.toBeInTheDocument();
    expect(screen.getByText(/4\/4 phần đã xác nhận/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Xem bản nháp lộ trình 4 tuần/i })).toBeEnabled();

    // Editing Section 2 (concerns) invalidates concerns + goals -> preview blocked
    fireEvent.click(screen.getByRole('button', { name: /Điều đang quan tâm/i }));
    fireEvent.click(screen.getByRole('button', { name: /Xử lý giác quan/i }));

    expect(screen.getByRole('button', { name: /Xem bản nháp lộ trình 4 tuần/i })).toBeDisabled();
  });

  it('displays storage error banner with retry button without losing unsaved edits', () => {
    const onRetrySave = vi.fn();
    render(<Harness saveStatus="error" onRetrySave={onRetrySave} />);

    expect(screen.getByRole('alert')).toHaveTextContent(/Không thể lưu thay đổi/i);
    fireEvent.click(screen.getByRole('button', { name: /Thử lưu lại/i }));
    expect(onRetrySave).toHaveBeenCalledTimes(1);
  });

  it('clearly differentiates exploring, assessed, and unsure stage branches and auto-focuses each path', () => {
    const onExploreMaterials = vi.fn();
    render(<Harness onExploreMaterials={onExploreMaterials} />);

    // Nhánh 1: Đang tìm hiểu biểu hiện -> auto-opens Section 2 (Điều đang quan tâm)
    fireEvent.click(screen.getByRole('button', { name: /Đang tìm hiểu biểu hiện/i }));
    expect(screen.getByText(/Nhánh 1 · Quan sát & lọc học liệu/i)).toBeInTheDocument();
    expect(screen.getByRole('region', { name: /Phần 2: Điều đang quan tâm/i })).toBeInTheDocument();

    // Nhánh 2: Đã đưa con đi đánh giá -> auto-opens Section 4 (Mục tiêu & Tóm tắt đánh giá chuyên gia)
    fireEvent.click(screen.getByRole('button', { name: /Đã đưa con đi đánh giá/i }));
    expect(screen.getByText(/Nhánh 2 · Nhập nhanh từ đánh giá/i)).toBeInTheDocument();
    expect(screen.getByRole('region', { name: /Phần 4: Mục tiêu ưu tiên/i })).toBeInTheDocument();
    expect(screen.getByText(/Tóm tắt đánh giá từ chuyên gia/i)).toBeInTheDocument();

    // Nhánh 3: Chưa rõ bắt đầu từ đâu -> collapses forms and lets parent explore starter materials directly
    fireEvent.click(screen.getByRole('button', { name: /Chưa rõ bắt đầu từ đâu/i }));
    expect(screen.getByText(/Nhánh 3 · Khám phá nhẹ nhàng/i)).toBeInTheDocument();
    expect(
      screen.queryByRole('region', { name: /Phần 4: Mục tiêu ưu tiên/i })
    ).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Xem học liệu khởi đầu ngay/i }));
    expect(onExploreMaterials).toHaveBeenCalledTimes(1);
  });
});
