import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import {
  NeedRequestsSection,
  QUICK_NEED_CARDS,
  QuickNeedOverlay,
  QuickNeedPrintModal,
  QuickNeedSettingsCard,
} from './index';

describe('QuickNeed ("Con cần…")', () => {
  it('renders 5 distinct cards with parent-selected 1-2 priority cards first, optional sound, and functional actions', () => {
    const speakMock = vi.fn();
    Object.defineProperty(window, 'speechSynthesis', {
      value: { speak: speakMock, cancel: vi.fn() },
      configurable: true,
    });

    const onPauseActivity = vi.fn();
    const onStopActivity = vi.fn();
    const onQuietChoice = vi.fn();
    const onClose = vi.fn();

    render(
      <QuickNeedOverlay
        open
        priorityIds={['too-loud', 'rest']}
        soundEnabled={false}
        inActivitySession
        onClose={onClose}
        onPauseActivity={onPauseActivity}
        onStopActivity={onStopActivity}
        onQuietChoice={onQuietChoice}
      />
    );

    expect(QUICK_NEED_CARDS).toHaveLength(5);
    const buttons = screen.getAllByRole('button', { name: /Chọn thẻ:/i });
    expect(buttons[0]).toHaveAccessibleName(/Ồn quá/i);
    expect(buttons[1]).toHaveAccessibleName(/Nghỉ/i);

    // Selecting Ồn quá shows stay or go to quiet room choices without playing auto audio
    fireEvent.click(screen.getByRole('button', { name: /Chọn thẻ: Ồn quá/i }));
    expect(speakMock).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: /Ở lại chỗ này/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Sang góc yên tĩnh/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Sang góc yên tĩnh/i }));
    expect(onQuietChoice).toHaveBeenCalledWith('quiet-room');
    expect(screen.queryByText(/Đã ghi nhận/)).not.toBeInTheDocument();

    // Selecting Đau reports to adult without medical diagnosis
    fireEvent.click(screen.getByRole('button', { name: /Chọn lại thẻ khác/i }));
    fireEvent.click(screen.getByRole('button', { name: /Chọn thẻ: Đau/i }));
    expect(screen.getByText(/Con có thể chỉ chỗ đau/i)).toBeInTheDocument();
    expect(screen.queryByText(/Lưu ý cho người lớn/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/chẩn đoán|kết luận y khoa/i)).not.toBeInTheDocument();

    // Selecting Nghỉ pauses activity; Dừng ends with recorded participation
    fireEvent.click(screen.getByRole('button', { name: /Chọn lại thẻ khác/i }));
    fireEvent.click(screen.getByRole('button', { name: /Chọn thẻ: Nghỉ/i }));
    expect(onPauseActivity).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: /Chọn thẻ: Dừng/i }));
    expect(onStopActivity).toHaveBeenCalledTimes(1);
  });

  it('caps parent priority selection to 1-2 cards and opens printable card sheet', () => {
    const onChangeSettings = vi.fn();
    render(
      <div>
        <QuickNeedSettingsCard
          priorityIds={['rest', 'too-loud']}
          soundEnabled={false}
          onChangeSettings={onChangeSettings}
        />
        <QuickNeedPrintModal open onClose={vi.fn()} />
      </div>
    );

    fireEvent.click(screen.getByRole('button', { name: /Ưu tiên thẻ Đau/i }));
    expect(onChangeSettings).toHaveBeenCalledWith(
      expect.objectContaining({
        priorityIds: ['too-loud', 'pain'],
      })
    );

    const printSheet = screen.getByRole('dialog', { name: /Bản in bộ thẻ Con cần/i });
    for (const card of QUICK_NEED_CARDS) {
      expect(printSheet).toHaveTextContent(card.label);
    }
  });

  it('supports compact 1-button mode in QuickNeedSettingsCard to navigate to editor', () => {
    const onOpenEditor = vi.fn();
    render(
      <QuickNeedSettingsCard
        priorityIds={['rest', 'too-loud']}
        soundEnabled={false}
        onChangeSettings={vi.fn()}
        displayMode="compact"
        onOpenEditor={onOpenEditor}
      />
    );

    expect(screen.queryByRole('button', { name: /Ưu tiên thẻ Đau/i })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Thiết lập thẻ “Con cần…”/i }));
    expect(onOpenEditor).toHaveBeenCalledTimes(1);
  });

  it('hides Parent NeedRequestsSection when empty and shows polished request cards when present', () => {
    const onSupport = vi.fn();
    const onOpenAbc = vi.fn();

    const { rerender } = render(
      <NeedRequestsSection
        requests={[]}
        onSupport={onSupport}
        onOpenAbc={onOpenAbc}
        onDraftResult={vi.fn()}
      />
    );
    expect(screen.queryByRole('region', { name: 'Con vừa cần hỗ trợ' })).not.toBeInTheDocument();

    rerender(
      <NeedRequestsSection
        onDraftResult={vi.fn()}
        requests={[
          {
            id: 'req-1',
            cardId: 'pain',
            createdAt: '2026-11-29T10:00:00.000Z',
            context: 'Từ Góc của con',
          },
        ]}
        onSupport={onSupport}
        onOpenAbc={onOpenAbc}
      />
    );
    expect(screen.getByRole('region', { name: 'Con vừa cần hỗ trợ' })).toBeInTheDocument();
    expect(screen.getByText('1 yêu cầu chờ bố mẹ hỗ trợ')).toBeInTheDocument();
    expect(screen.getByText('Đau')).toBeInTheDocument();

    // When all requests are supported, history starts collapsed into a compact bar
    const { container } = render(
      <NeedRequestsSection
        onDraftResult={vi.fn()}
        requests={[
          {
            id: 'req-done',
            cardId: 'help',
            createdAt: '2026-11-29T10:00:00.000Z',
            supportedAt: '2026-11-29T10:01:00.000Z',
            context: 'Góc của con',
            result: 'xong',
          },
        ]}
        onSupport={onSupport}
        onOpenAbc={onOpenAbc}
      />
    );
    const detailsEl = container.querySelector('details.need-requests-history');
    expect(detailsEl).not.toHaveAttribute('open');
    fireEvent.click(screen.getByText('Đã hỗ trợ (1)'));
    expect(detailsEl).toHaveAttribute('open');
    expect(screen.getByText('xong')).toBeInTheDocument();
  });

  it('speaks Vietnamese cue for QuickNeed cards when soundEnabled=true and keeps playing past session pause', () => {
    const speakMock = vi.fn();
    const cancelMock = vi.fn();
    const viVoice = { name: 'Google Tiếng Việt', lang: 'vi-VN' } as SpeechSynthesisVoice;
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
        getVoices: () => [viVoice],
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      },
      configurable: true,
    });

    const onPauseActivity = vi.fn();
    render(
      <QuickNeedOverlay
        open
        priorityIds={['rest', 'too-loud']}
        soundEnabled
        inActivitySession
        onClose={vi.fn()}
        onPauseActivity={onPauseActivity}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /Chọn thẻ: Giúp con/i }));
    expect(speakMock).toHaveBeenLastCalledWith(
      expect.objectContaining({
        text: 'Con cần người lớn hỗ trợ',
      })
    );
    fireEvent.click(screen.getByRole('button', { name: /Đọc lại/i }));
    expect(speakMock).toHaveBeenLastCalledWith(
      expect.objectContaining({
        text: 'Con cần người lớn hỗ trợ',
      })
    );

    fireEvent.click(screen.getByRole('button', { name: /Chọn lại thẻ khác/i }));
    fireEvent.click(screen.getByRole('button', { name: /Chọn thẻ: Nghỉ/i }));
    expect(onPauseActivity).toHaveBeenCalledTimes(1);
    expect(speakMock).toHaveBeenLastCalledWith(
      expect.objectContaining({
        text: 'Con muốn nghỉ một chút',
      })
    );
  });
});
