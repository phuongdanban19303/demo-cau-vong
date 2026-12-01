import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ACTIVITIES, getActivityById } from '../data/activities.data';
import { ActivitySession } from './ActivitySession';

describe('ActivitySession - Con muốn chơi gì?', () => {
  const activity = ACTIVITIES.find((item) => item.id === 'comm-what-to-play')!;

  it('shows parent preparation screen first with items, instruction, two card previews, and sound off by default', () => {
    render(
      <ActivitySession
        activity={activity}
        sessionId="sess-1"
        source="skills"
        onSaveLog={vi.fn()}
        onExit={vi.fn()}
        onOpenProgress={vi.fn()}
      />
    );

    expect(screen.getByRole('heading', { name: /Con muốn chơi gì\?/i })).toBeInTheDocument();
    expect(screen.getByText(/1 quả bóng quen thuộc/i)).toBeInTheDocument();
    expect(screen.getByText(/1 chiếc ô tô đồ chơi/i)).toBeInTheDocument();
    expect(screen.getByText(/Đặt quả bóng và chiếc ô tô/i)).toBeInTheDocument();
    expect(screen.getByAltText(/Bóng/i)).toBeInTheDocument();
    expect(screen.getByAltText(/Ô tô/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Âm thanh: Đang tắt/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Bắt đầu cùng con/i })).toBeInTheDocument();
  });

  it('transitions to child screen with two valid cards, highlights tapped choice, and pre-fills parent log', () => {
    const onSaveLog = vi.fn();
    render(
      <ActivitySession
        activity={activity}
        sessionId="sess-2"
        source="solutions"
        onSaveLog={onSaveLog}
        onExit={vi.fn()}
        onOpenProgress={vi.fn()}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /Bắt đầu cùng con/i }));

    expect(screen.getByRole('heading', { name: /Con muốn chơi gì\?/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Con muốn nghỉ/i })).toBeInTheDocument();

    const carCard = screen.getByRole('button', { name: /^Ô tô/i });
    fireEvent.click(carCard);
    expect(carCard).toHaveAttribute('aria-pressed', 'true');

    fireEvent.click(screen.getByRole('button', { name: /Chuyển sang bước phụ huynh/i }));
    expect(screen.getByText(/đưa đúng món đồ thật/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Chiếc ô tô/i })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
    expect(screen.getByRole('button', { name: /Chạm thẻ trên màn hình/i })).toHaveAttribute(
      'aria-pressed',
      'true'
    );

    fireEvent.click(screen.getByRole('button', { name: /Lưu kết quả/i }));
    expect(onSaveLog).toHaveBeenCalledTimes(1);
    expect(onSaveLog).toHaveBeenCalledWith(
      expect.objectContaining({
        id: 'sess-2',
        activityId: 'comm-what-to-play',
        supportLevel: 'independent',
        summaryText: 'Con tự chạm thẻ Ô tô',
      })
    );
  });

  it('supports off-screen pointing/speaking choice and keeps session id when saving twice', () => {
    const onSaveLog = vi.fn();
    render(
      <ActivitySession
        activity={activity}
        sessionId="sess-3"
        source="roadmap"
        taskId="w1-communication-1"
        onSaveLog={onSaveLog}
        onExit={vi.fn()}
        onOpenProgress={vi.fn()}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /Bắt đầu cùng con/i }));
    fireEvent.click(screen.getByRole('button', { name: /Con chỉ vào đồ thật/i }));

    fireEvent.click(screen.getByRole('button', { name: /Quả bóng/i }));
    fireEvent.click(screen.getByRole('button', { name: /Chỉ đồ thật/i }));
    fireEvent.click(screen.getByRole('button', { name: /Con tự làm/i }));

    expect(screen.getByText(/Con tự chỉ quả bóng/i)).toBeInTheDocument();

    const saveBtn = screen.getByRole('button', { name: /Lưu kết quả/i });
    fireEvent.click(saveBtn);
    fireEvent.click(saveBtn);

    expect(onSaveLog).toHaveBeenCalledWith(
      expect.objectContaining({
        id: 'sess-3',
        taskId: 'w1-communication-1',
        summaryText: 'Con tự chỉ quả bóng',
        supportLevel: 'independent',
      })
    );
  });

  it('lets child pause via Con muốn nghỉ and either resume or log Chưa thực hiện', () => {
    const onSaveLog = vi.fn();
    render(
      <ActivitySession
        activity={activity}
        sessionId="sess-4"
        source="skills"
        onSaveLog={onSaveLog}
        onExit={vi.fn()}
        onOpenProgress={vi.fn()}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /Bắt đầu cùng con/i }));
    fireEvent.click(screen.getByRole('button', { name: /Con muốn nghỉ/i }));

    expect(screen.getByText(/nghỉ một chút/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Tiếp tục chơi/i }));
    expect(screen.getByRole('button', { name: /^Bóng/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Con muốn nghỉ/i }));
    fireEvent.click(screen.getByRole('button', { name: /Ghi nhận & kết thúc buổi/i }));

    expect(screen.getByRole('button', { name: /Chưa thực hiện/i })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
    fireEvent.click(screen.getByRole('button', { name: /Lưu kết quả/i }));
    expect(onSaveLog).toHaveBeenCalledWith(
      expect.objectContaining({
        id: 'sess-4',
        supportLevel: 'not-done',
      })
    );
  });
});

describe('ActivitySession - Tìm chiếc tất giống nhau', () => {
  const sockActivity = ACTIVITIES.find((item) => item.id === 'cog-match-socks')!;

  it('shows sample in basket, swaps answer positions accurately, allows retry on wrong sock, and pairs matching socks side by side', () => {
    const onSaveLog = vi.fn();
    render(
      <ActivitySession
        activity={sockActivity}
        sessionId="sess-sock-1"
        source="skills"
        onSaveLog={onSaveLog}
        onExit={vi.fn()}
        onOpenProgress={vi.fn()}
      />
    );

    expect(screen.getByRole('heading', { name: /Tìm chiếc tất giống nhau/i })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Bắt đầu cùng con/i }));

    expect(
      screen.getByRole('heading', { name: /Con tìm chiếc giống mẫu nhé/i })
    ).toBeInTheDocument();
    expect(screen.getByText(/Mẫu trong giỏ/i)).toBeInTheDocument();

    // Swap positions of the two answer cards and confirm order actually flipped
    const beforeButtons = screen
      .getAllByRole('button', { name: /Tất /i })
      .map((btn) => btn.textContent);
    expect(beforeButtons[0]).toContain('Tất sọc xanh');
    const swapBtn = screen.getByRole('button', { name: /Đổi vị trí đáp án/i });
    fireEvent.click(swapBtn);
    const afterButtons = screen
      .getAllByRole('button', { name: /Tất /i })
      .map((btn) => btn.textContent);
    expect(afterButtons[0]).toContain('Tất chấm vàng');

    // Sample defaults to 'sock-blue-stripe' (Tất sọc xanh). Tap wrong sock first ('Tất chấm vàng')
    fireEvent.click(screen.getByRole('button', { name: /Tất chấm vàng/i }));
    expect(screen.getByText(/thử lại nhé/i)).toBeInTheDocument();
    expect(screen.getByText(/^Mẫu trong giỏ$/i)).toBeInTheDocument();

    // Retry in the same turn by tapping the matching sock ('Tất sọc xanh')
    fireEvent.click(screen.getByRole('button', { name: /Tất sọc xanh/i }));
    expect(screen.getByText(/Thành một đôi rồi!/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Chuyển sang bước phụ huynh/i }));
    fireEvent.click(screen.getByRole('button', { name: /Lưu kết quả/i }));

    expect(onSaveLog).toHaveBeenCalledWith(
      expect.objectContaining({
        id: 'sess-sock-1',
        activityId: 'cog-match-socks',
        activityTitle: 'Tìm chiếc tất giống nhau',
      })
    );
  });

  it('supports Chơi bằng tất thật mode with parent observation confirmation and deduplicated save', () => {
    const onSaveLog = vi.fn();
    render(
      <ActivitySession
        activity={sockActivity}
        sessionId="sess-sock-2"
        source="skills"
        onSaveLog={onSaveLog}
        onExit={vi.fn()}
        onOpenProgress={vi.fn()}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /Chơi bằng tất thật/i }));
    expect(screen.getByRole('button', { name: /Chơi bằng tất thật/i })).toHaveAttribute(
      'aria-pressed',
      'true'
    );

    fireEvent.click(
      screen.getByRole('button', { name: /Xác nhận đã quan sát con ghép đôi tất thật/i })
    );
    fireEvent.click(screen.getByRole('button', { name: /Có gợi ý/i }));

    const saveBtn = screen.getByRole('button', { name: /Lưu kết quả/i });
    fireEvent.click(saveBtn);
    fireEvent.click(saveBtn);

    expect(onSaveLog).toHaveBeenCalledWith(
      expect.objectContaining({
        id: 'sess-sock-2',
        activityId: 'cog-match-socks',
        supportLevel: 'prompted',
        playMode: 'real-objects',
      })
    );
  });
});

describe('ActivitySession - Vận động tinh và thô', () => {
  const fineActivity = ACTIVITIES.find((item) => item.id === 'motor-fine-sticker')!;
  const grossActivity = ACTIVITIES.find((item) => item.id === 'motor-gross-roll-ball')!;

  it('shows Tinh badge, navigates and reviews peel/place photos, and logs Bố bóc sẵn một góc, con tự dán', () => {
    const onSaveLog = vi.fn();
    render(
      <ActivitySession
        activity={fineActivity}
        sessionId="sess-fine-1"
        source="skills"
        onSaveLog={onSaveLog}
        onExit={vi.fn()}
        onOpenProgress={vi.fn()}
      />
    );

    expect(screen.getByText(/^Tinh$/i)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Dán hình vào ô/i })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Bắt đầu cùng con/i }));

    expect(screen.getByRole('heading', { name: /Bước 1: Bóc hình/i })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Xem ảnh tiếp theo/i }));
    expect(screen.getByRole('heading', { name: /Bước 2: Dán vào ô/i })).toBeInTheDocument();

    // Support reviewing previous photo
    fireEvent.click(screen.getByRole('button', { name: /Xem lại ảnh trước/i }));
    expect(screen.getByRole('heading', { name: /Bước 1: Bóc hình/i })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Xem ảnh tiếp theo/i }));

    fireEvent.click(screen.getByRole('button', { name: /Chuyển sang bước phụ huynh/i }));

    // Record separate support levels: peel = Có gợi ý, place = Con tự làm
    const peelGroup = screen.getByRole('group', { name: /Mức hỗ trợ động tác bóc hình/i });
    const placeGroup = screen.getByRole('group', { name: /Mức hỗ trợ động tác dán vào ô/i });
    fireEvent.click(peelGroup.querySelectorAll('button')[1]!);
    fireEvent.click(placeGroup.querySelectorAll('button')[0]!);

    expect(screen.getByText(/Bố bóc sẵn một góc, con tự dán/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Lưu kết quả/i }));

    expect(onSaveLog).toHaveBeenCalledWith(
      expect.objectContaining({
        id: 'sess-fine-1',
        activityId: 'motor-fine-sticker',
        activityBadge: 'Tinh',
        summaryText: expect.stringMatching(/Bố bóc sẵn một góc, con tự dán/i),
      })
    );
  });

  it('allows logging Chưa thực hiện even after viewing all step photos', () => {
    const onSaveLog = vi.fn();
    render(
      <ActivitySession
        activity={fineActivity}
        sessionId="sess-fine-2"
        source="skills"
        onSaveLog={onSaveLog}
        onExit={vi.fn()}
        onOpenProgress={vi.fn()}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /Bắt đầu cùng con/i }));
    fireEvent.click(screen.getByRole('button', { name: /Xem ảnh tiếp theo/i }));
    fireEvent.click(screen.getByRole('button', { name: /Chuyển sang bước phụ huynh/i }));
    fireEvent.click(screen.getByRole('button', { name: /Đánh dấu cả buổi: Chưa thực hiện/i }));
    fireEvent.click(screen.getByRole('button', { name: /Lưu kết quả/i }));

    expect(onSaveLog).toHaveBeenCalledWith(
      expect.objectContaining({
        id: 'sess-fine-2',
        supportLevel: 'not-done',
      })
    );
  });

  it('shows Thô badge and eye-level ball roll guide, and records rolling towards basket without reaching', () => {
    const onSaveLog = vi.fn();
    render(
      <ActivitySession
        activity={grossActivity}
        sessionId="sess-gross-1"
        source="skills"
        onSaveLog={onSaveLog}
        onExit={vi.fn()}
        onOpenProgress={vi.fn()}
      />
    );

    expect(screen.getByText(/^Thô$/i)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Lăn bóng tới rổ/i })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Bắt đầu cùng con/i }));

    expect(
      screen.getByRole('heading', { name: /Con lăn bóng về phía rổ nhé/i })
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Chuyển sang bước phụ huynh/i }));

    fireEvent.click(screen.getByRole('button', { name: /Bóng lăn về phía rổ \(chưa tới đích\)/i }));
    fireEvent.click(screen.getByRole('button', { name: /Con tự làm/i }));

    const saveBtn = screen.getByRole('button', { name: /Lưu kết quả/i });
    fireEvent.click(saveBtn);
    fireEvent.click(saveBtn);

    expect(onSaveLog).toHaveBeenCalledWith(
      expect.objectContaining({
        id: 'sess-gross-1',
        activityId: 'motor-gross-roll-ball',
        activityBadge: 'Thô',
        supportLevel: 'independent',
        summaryText: expect.stringMatching(/chưa tới đích/i),
      })
    );
  });
});

describe('ActivitySession - Tự lập cá nhân: Cất giày khi về nhà', () => {
  const shoesActivity = ACTIVITIES.find((item) => item.id === 'self-care-shoes')!;

  it('steps through 3 shoe photos to neat shelf finale without auto-marking any step done', () => {
    render(
      <ActivitySession
        activity={shoesActivity}
        sessionId="sess-shoes-1"
        source="skills"
        onSaveLog={vi.fn()}
        onExit={vi.fn()}
        onOpenProgress={vi.fn()}
      />
    );

    expect(screen.getByRole('heading', { name: /Cất giày khi về nhà/i })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Bắt đầu cùng con/i }));

    expect(screen.getByRole('heading', { name: /^Tháo giày$/i })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Sang bước kế tiếp/i }));

    expect(screen.getByRole('heading', { name: /^Xếp thành đôi$/i })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Xem lại/i }));
    expect(screen.getByRole('heading', { name: /^Tháo giày$/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Sang bước kế tiếp/i }));
    fireEvent.click(screen.getByRole('button', { name: /Sang bước kế tiếp/i }));
    expect(screen.getByRole('heading', { name: /^Đặt lên kệ$/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Sang bước kế tiếp/i }));
    expect(screen.getByText(/Đôi giày đã nằm ngay ngắn trên kệ/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Chuyển sang bước phụ huynh/i }));

    // Advancing through photos must NOT auto-mark any step as Con tự làm; all start Chưa thực hiện
    for (const label of [
      /Mức hỗ trợ tháo giày/i,
      /Mức hỗ trợ xếp thành đôi/i,
      /Mức hỗ trợ đặt lên kệ/i,
    ]) {
      const group = screen.getByRole('group', { name: label });
      const buttons = group.querySelectorAll('button');
      expect(buttons[0]).toHaveAttribute('aria-pressed', 'false');
      expect(buttons[2]).toHaveAttribute('aria-pressed', 'true');
    }
  });

  it('records mixed per-step support when resting before step 3 and saves one log', () => {
    const onSaveLog = vi.fn();
    render(
      <ActivitySession
        activity={shoesActivity}
        sessionId="sess-shoes-2"
        source="skills"
        onSaveLog={onSaveLog}
        onExit={vi.fn()}
        onOpenProgress={vi.fn()}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /Bắt đầu cùng con/i }));
    fireEvent.click(screen.getByRole('button', { name: /Sang bước kế tiếp/i }));

    // Rest before Đặt lên kệ
    fireEvent.click(screen.getByRole('button', { name: /Con muốn nghỉ/i }));
    fireEvent.click(screen.getByRole('button', { name: /Ghi nhận & kết thúc buổi/i }));

    const takeoffGroup = screen.getByRole('group', { name: /Mức hỗ trợ tháo giày/i });
    const pairGroup = screen.getByRole('group', { name: /Mức hỗ trợ xếp thành đôi/i });
    fireEvent.click(takeoffGroup.querySelectorAll('button')[0]!); // Con tự làm
    fireEvent.click(pairGroup.querySelectorAll('button')[1]!); // Có gợi ý
    // Đặt lên kệ remains Chưa thực hiện

    const saveBtn = screen.getByRole('button', { name: /Lưu kết quả/i });
    fireEvent.click(saveBtn);
    fireEvent.click(saveBtn);

    expect(onSaveLog).toHaveBeenCalledWith(
      expect.objectContaining({
        id: 'sess-shoes-2',
        activityId: 'self-care-shoes',
        stepSummaries: [
          { id: 'takeoff', label: 'Tháo giày', supportLevel: 'independent' },
          { id: 'pair', label: 'Xếp thành đôi', supportLevel: 'prompted' },
          { id: 'rack', label: 'Đặt lên kệ', supportLevel: 'not-done' },
        ],
      })
    );
  });
});

describe('ActivitySession - Chơi cùng nhau: Bóng đến lượt ai?', () => {
  const turnActivity = ACTIVITIES.find((item) => item.id === 'social-turn-ball')!;

  it('shows only the active turn card when child starts and swaps on Đổi lượt', () => {
    render(
      <ActivitySession
        activity={turnActivity}
        sessionId="sess-turn-1"
        source="skills"
        onSaveLog={vi.fn()}
        onExit={vi.fn()}
        onOpenProgress={vi.fn()}
      />
    );

    expect(screen.getByRole('heading', { name: /Bóng đến lượt ai\?/i })).toBeInTheDocument();
    const starterGroup = screen.getByRole('group', { name: /Chọn người bắt đầu/i });
    fireEvent.click(starterGroup.querySelectorAll('button')[0]!); // Lượt con

    fireEvent.click(screen.getByRole('button', { name: /Bắt đầu cùng con/i }));

    expect(screen.getByText(/^Lượt con$/i)).toBeInTheDocument();
    expect(screen.queryByText(/^Lượt bố\/mẹ$/i)).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Đổi lượt/i }));
    expect(screen.getByText(/^Lượt bố\/mẹ$/i)).toBeInTheDocument();
    expect(screen.queryByText(/^Lượt con$/i)).not.toBeInTheDocument();
  });

  it('allows parent to start, preserves turn across pause/resume, and saves observation once', () => {
    const onSaveLog = vi.fn();
    render(
      <ActivitySession
        activity={turnActivity}
        sessionId="sess-turn-2"
        source="skills"
        onSaveLog={onSaveLog}
        onExit={vi.fn()}
        onOpenProgress={vi.fn()}
      />
    );

    const starterGroup = screen.getByRole('group', { name: /Chọn người bắt đầu/i });
    fireEvent.click(starterGroup.querySelectorAll('button')[1]!); // Lượt bố/mẹ
    fireEvent.click(screen.getByRole('button', { name: /Bắt đầu cùng con/i }));

    expect(screen.getByText(/^Lượt bố\/mẹ$/i)).toBeInTheDocument();

    // Pause and resume — must still be Lượt bố/mẹ
    fireEvent.click(screen.getByRole('button', { name: /Con muốn nghỉ/i }));
    fireEvent.click(screen.getByRole('button', { name: /Tiếp tục chơi/i }));
    expect(screen.getByText(/^Lượt bố\/mẹ$/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Đổi lượt/i }));
    expect(screen.getByText(/^Lượt con$/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Kết thúc trò chơi/i }));

    fireEvent.click(screen.getByRole('button', { name: /Xác nhận đã quan sát con tham gia/i }));
    fireEvent.click(screen.getByRole('button', { name: /Có gợi ý/i }));
    const noteInput = screen.getByLabelText(/Quan sát của bố mẹ/i);
    fireEvent.change(noteInput, {
      target: { value: 'Con lăn bóng lại cho mẹ sau một lần nhắc' },
    });

    const saveBtn = screen.getByRole('button', { name: /Lưu kết quả/i });
    fireEvent.click(saveBtn);
    fireEvent.click(saveBtn);

    expect(onSaveLog).toHaveBeenCalledWith(
      expect.objectContaining({
        id: 'sess-turn-2',
        activityId: 'social-turn-ball',
        activityBadge: 'Luân phiên',
        supportLevel: 'prompted',
        summaryText: expect.stringMatching(/Con lăn bóng lại cho mẹ sau một lần nhắc/i),
      })
    );
  });
});

describe('ActivitySession - Âm thanh tiếng Việt theo trường hợp chuẩn', () => {
  const sockActivity = ACTIVITIES.find((item) => item.id === 'cog-match-socks')!;
  const shoesActivity = ACTIVITIES.find((item) => item.id === 'self-care-shoes')!;

  it('speaks Vietnamese immediately when enabling sound, uses vi-VN voice, reads standard match/pause/resume/complete prompts, and cancels when disabling', () => {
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

    render(
      <ActivitySession
        activity={sockActivity}
        sessionId="sess-audio-1"
        source="skills"
        onSaveLog={vi.fn()}
        onExit={vi.fn()}
        onOpenProgress={vi.fn()}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /Âm thanh: Đang tắt/i }));
    expect(screen.getByRole('button', { name: /Âm thanh: Đang bật/i })).toBeInTheDocument();
    expect(speakMock).toHaveBeenLastCalledWith(
      expect.objectContaining({
        lang: 'vi-VN',
        voice: viVoice,
        text: expect.stringMatching(/Đã bật âm thanh tiếng Việt.*Tìm chiếc tất giống nhau/i),
      })
    );

    fireEvent.click(screen.getByRole('button', { name: /Bắt đầu cùng con/i }));
    expect(speakMock).toHaveBeenLastCalledWith(
      expect.objectContaining({
        text: expect.stringMatching(/Con tìm chiếc giống mẫu nhé/i),
      })
    );

    // Nghe lại button appears when sound is ON
    fireEvent.click(screen.getByRole('button', { name: /Nghe lại/i }));
    expect(speakMock).toHaveBeenLastCalledWith(
      expect.objectContaining({
        text: expect.stringMatching(/Con tìm chiếc giống mẫu nhé/i),
      })
    );

    // Wrong choice -> gentle retry prompt
    fireEvent.click(screen.getByRole('button', { name: /Tất chấm vàng/i }));
    expect(speakMock).toHaveBeenLastCalledWith(
      expect.objectContaining({
        text: expect.stringMatching(/Chưa đúng rồi.*thử lại nhé/i),
      })
    );

    // Pause and resume
    fireEvent.click(screen.getByRole('button', { name: /Con muốn nghỉ/i }));
    expect(speakMock).toHaveBeenLastCalledWith(
      expect.objectContaining({
        text: expect.stringMatching(/nghỉ một chút nhé/i),
      })
    );
    fireEvent.click(screen.getByRole('button', { name: /Tiếp tục chơi/i }));
    expect(speakMock).toHaveBeenLastCalledWith(
      expect.objectContaining({
        text: expect.stringMatching(/Mình chơi tiếp nhé/i),
      })
    );

    // Correct choice -> praise in Vietnamese
    fireEvent.click(screen.getByRole('button', { name: /Tất sọc xanh/i }));
    expect(speakMock).toHaveBeenLastCalledWith(
      expect.objectContaining({
        text: expect.stringMatching(/Đúng rồi.*Tất sọc xanh/i),
      })
    );

    // Turn off sound -> stops speaking immediately
    const cancelCountBeforeOff = cancelMock.mock.calls.length;
    fireEvent.click(screen.getByRole('button', { name: /Âm thanh: Đang bật/i }));
    expect(cancelMock.mock.calls.length).toBeGreaterThan(cancelCountBeforeOff);
  });

  it('speaks step-by-step and completion captions for multi-step guide activities when sound is enabled', () => {
    const speakMock = vi.fn();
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
        cancel: vi.fn(),
        getVoices: () => [viVoice],
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      },
      configurable: true,
    });

    render(
      <ActivitySession
        activity={shoesActivity}
        sessionId="sess-audio-2"
        source="skills"
        onSaveLog={vi.fn()}
        onExit={vi.fn()}
        onOpenProgress={vi.fn()}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /Âm thanh: Đang tắt/i }));
    fireEvent.click(screen.getByRole('button', { name: /Bắt đầu cùng con/i }));
    expect(speakMock).toHaveBeenLastCalledWith(
      expect.objectContaining({
        text: expect.stringMatching(/Bước 1: Tháo giày/i),
      })
    );

    fireEvent.click(screen.getByRole('button', { name: /Sang bước kế tiếp/i }));
    expect(speakMock).toHaveBeenLastCalledWith(
      expect.objectContaining({
        text: expect.stringMatching(/Bước 2: Xếp thành đôi/i),
      })
    );

    fireEvent.click(screen.getByRole('button', { name: /Sang bước kế tiếp/i }));
    fireEvent.click(screen.getByRole('button', { name: /Sang bước kế tiếp/i }));
    expect(speakMock).toHaveBeenLastCalledWith(
      expect.objectContaining({
        text: expect.stringMatching(/Hoan hô! Đôi giày đã nằm ngay ngắn trên kệ/i),
      })
    );
  });

  it('forwards optional goal measurement, difficultyLabel, and usualSupportCondition on save', () => {
    const choiceActivity = getActivityById('comm-what-to-play')!;
    const onSaveLog = vi.fn();
    render(
      <ActivitySession
        activity={choiceActivity}
        sessionId="sess-measure-1"
        source="roadmap"
        goalId="goal-comm-request"
        goalVersion={2}
        difficultyLabel="Mở rộng"
        usualSupportCondition="Giảm nhắc lời"
        onSaveLog={onSaveLog}
        onExit={vi.fn()}
        onOpenProgress={vi.fn()}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /Bắt đầu cùng con/i }));
    fireEvent.click(screen.getByRole('button', { name: /Con chỉ vào đồ thật/i }));
    fireEvent.click(screen.getByRole('button', { name: /Ghi đo lường kết quả mục tiêu/i }));

    fireEvent.change(screen.getByLabelText('Con tự làm'), { target: { value: '2' } });
    fireEvent.change(screen.getByLabelText('Đạt có hỗ trợ'), { target: { value: '1' } });
    fireEvent.click(screen.getByRole('button', { name: /Lưu kết quả/i }));

    expect(onSaveLog).toHaveBeenCalledWith(
      expect.objectContaining({
        id: 'sess-measure-1',
        goalId: 'goal-comm-request',
        goalVersion: 2,
        difficultyLabel: 'Mở rộng',
        usualSupportCondition: 'Giảm nhắc lời',
        measurement: expect.objectContaining({
          mode: 'counts',
          independent: 2,
          supported: 1,
          notYet: 0,
        }),
      })
    );
  });
});
