import { describe, expect, it, vi, beforeEach } from 'vitest';
import {
  buildActivitySpeechText,
  resolveVietnameseAudioUrl,
  selectVietnameseVoice,
  speakVietnamese,
  stopVietnameseSpeech,
} from './vietnameseSpeech';

describe('vietnameseSpeech', () => {
  beforeEach(() => {
    stopVietnameseSpeech();
    vi.restoreAllMocks();
  });

  it('prefers Vietnamese voices (vi-VN / vi) over non-Vietnamese default voices', () => {
    const englishVoice = { name: 'Microsoft David', lang: 'en-US' } as SpeechSynthesisVoice;
    const viGenericVoice = { name: 'Vietnamese Female', lang: 'vi' } as SpeechSynthesisVoice;
    const viNaturalVoice = {
      name: 'Microsoft HoaiMy Online (Natural) - Vietnamese',
      lang: 'vi-VN',
    } as SpeechSynthesisVoice;

    expect(selectVietnameseVoice([englishVoice, viGenericVoice, viNaturalVoice])?.name).toBe(
      'Microsoft HoaiMy Online (Natural) - Vietnamese'
    );
    expect(selectVietnameseVoice([englishVoice]) ?? null).toBeNull();
  });

  it('sets lang vi-VN, attaches selected Vietnamese voice, cancels previous speech, and stops on disable', () => {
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
        getVoices: () => [{ name: 'English US', lang: 'en-US' } as SpeechSynthesisVoice, viVoice],
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      },
      configurable: true,
    });

    speakVietnamese('Con chọn Bóng', { enabled: false });
    expect(speakMock).not.toHaveBeenCalled();

    speakVietnamese('Con chọn Bóng', { enabled: true, volume: 0.75 });
    expect(cancelMock).toHaveBeenCalledTimes(1);
    expect(speakMock).toHaveBeenCalledTimes(1);
    const spoken = speakMock.mock.calls[0]![0] as MockUtterance;
    expect(spoken.text).toBe('Con chọn Bóng');
    expect(spoken.lang).toBe('vi-VN');
    expect(spoken.voice).toBe(viVoice);
    expect(spoken.volume).toBe(0.75);

    stopVietnameseSpeech();
    expect(cancelMock).toHaveBeenCalledTimes(2);
  });

  it('plays native Vietnamese MP3 clip in real browser instead of falling back to English voices, and stops cleanly', () => {
    const speakMock = vi.fn();
    const cancelMock = vi.fn();
    const playMock = vi.fn().mockResolvedValue(undefined);
    const pauseMock = vi.fn();

    class MockAudio {
      src: string;
      volume = 1;
      playbackRate = 1;
      currentTime = 0;
      play = playMock;
      pause = pauseMock;
      addEventListener = vi.fn();
      constructor(src: string) {
        this.src = src;
      }
    }

    vi.stubGlobal('navigator', { userAgent: 'Mozilla/5.0 Chrome/130.0.0.0' });
    Object.defineProperty(window, 'Audio', { value: MockAudio, configurable: true });
    Object.defineProperty(window, 'speechSynthesis', {
      value: {
        speak: speakMock,
        cancel: cancelMock,
        getVoices: () => [
          { name: 'Microsoft David Desktop', lang: 'en-US' } as SpeechSynthesisVoice,
        ],
        addEventListener: vi.fn(),
      },
      configurable: true,
    });

    const expectedUrl = resolveVietnameseAudioUrl('Con chọn Bóng');
    expect(expectedUrl).toMatch(/^\/audio\/vi\/vi-[a-f0-9]+\.mp3$/);

    speakVietnamese('Con chọn Bóng', { enabled: true, volume: 0.7 });
    expect(playMock).toHaveBeenCalledTimes(1);
    expect(speakMock).not.toHaveBeenCalled();

    // Unlisted custom text MUST NOT be spoken by an English-only voice
    speakVietnamese('Câu tuỳ chỉnh chưa có clip', { enabled: true });
    expect(pauseMock).toHaveBeenCalled();
    expect(speakMock).not.toHaveBeenCalled();

    // When Chrome returns [] before voiceschanged loads, NEVER immediately speak with null/English voice
    Object.defineProperty(window, 'speechSynthesis', {
      value: {
        speak: speakMock,
        cancel: cancelMock,
        getVoices: () => [],
        addEventListener: vi.fn(),
      },
      configurable: true,
    });
    speakVietnamese('Còn 3 phút nữa mình chuyển sang Ăn cơm nhé.', { enabled: true });
    expect(speakMock).not.toHaveBeenCalled();

    // Dynamic mid-countdown seconds play matching pre-generated Vietnamese MP3 via fallbackAudioTexts
    const exactNowNextUrl = resolveVietnameseAudioUrl(
      'Còn 15 giây nữa mình chuyển sang Ăn cơm nhé.'
    );
    expect(exactNowNextUrl).toMatch(/^\/audio\/vi\/vi-[a-f0-9]+\.mp3$/);

    const playBeforeFallback = playMock.mock.calls.length;
    speakVietnamese('Còn 45 giây nữa mình chuyển sang Ăn cơm nhé.', {
      enabled: true,
      fallbackAudioTexts: [
        'Sắp đến giờ chuyển sang Ăn cơm rồi nhé.',
        'Sắp đến giờ chuyển sang việc tiếp theo rồi nhé.',
      ],
    });
    expect(playMock.mock.calls.length).toBe(playBeforeFallback + 1);

    vi.unstubAllGlobals();
  });

  it('queues concurrent reminders sequentially when queue=true without cutting off the active clip', () => {
    const playMock = vi.fn().mockResolvedValue(undefined);
    const pauseMock = vi.fn();
    const instances: Array<{ src: string; onEnded?: () => void }> = [];

    class MockQueueAudio {
      src: string;
      volume = 1;
      playbackRate = 1;
      currentTime = 0;
      play = playMock;
      pause = pauseMock;
      addEventListener = (event: string, cb: () => void) => {
        if (event === 'ended') {
          this.endedHandler = cb;
        }
      };
      endedHandler?: () => void;
      constructor(src: string) {
        this.src = src;
        instances.push({
          src,
          onEnded: () => this.endedHandler?.(),
        });
      }
    }

    vi.stubGlobal('navigator', { userAgent: 'Mozilla/5.0 Chrome/130.0.0.0' });
    Object.defineProperty(window, 'Audio', { value: MockQueueAudio, configurable: true });
    Object.defineProperty(window, 'speechSynthesis', {
      value: {
        speak: vi.fn(),
        cancel: vi.fn(),
        getVoices: () => [],
        addEventListener: vi.fn(),
        speaking: false,
      },
      configurable: true,
    });

    speakVietnamese('Còn 30 giây để vẽ nhé', { enabled: true, queue: true });
    speakVietnamese('Còn 30 giây để xem hoạt hình nhé', { enabled: true, queue: true });

    // Second clip waits cleanly without pausing/cancelling the first clip
    expect(instances).toHaveLength(1);
    expect(pauseMock).not.toHaveBeenCalled();

    // Finishing the first clip automatically plays the queued second clip
    instances[0]!.onEnded?.();
    expect(instances).toHaveLength(2);
    expect(instances[0]!.src).not.toBe(instances[1]!.src);

    stopVietnameseSpeech();
    vi.unstubAllGlobals();
  });

  it('builds clear Vietnamese phrases for all standard activity cases', () => {
    expect(
      buildActivitySpeechText({
        type: 'toggle-on',
        phase: 'prep',
        isChildOnlyMode: false,
        title: 'Tìm chiếc tất giống nhau',
        parentInstruction: 'Giữ nguyên mẫu trong giỏ để con tự chọn.',
        childPrepPrompt: 'Con sắp chơi tìm tất nhé!',
        childPrompt: 'Con tìm chiếc giống mẫu nhé',
      })
    ).toBe(
      'Đã bật âm thanh tiếng Việt. Bài Tìm chiếc tất giống nhau. Giữ nguyên mẫu trong giỏ để con tự chọn.'
    );

    expect(
      buildActivitySpeechText({
        type: 'start-child',
        childPrompt: 'Con cất giày lên kệ nhé',
        stepTitle: 'Tháo giày',
        stepCaption: 'Con ngồi xuống và tháo từng chiếc giày ra.',
      })
    ).toBe('Con cất giày lên kệ nhé Bước 1: Tháo giày. Con ngồi xuống và tháo từng chiếc giày ra.');

    expect(buildActivitySpeechText({ type: 'choice-selected', optionLabel: 'Ô tô' })).toBe(
      'Con chọn Ô tô'
    );
    expect(buildActivitySpeechText({ type: 'choice-offscreen' })).toBe(
      'Bố mẹ đã ghi nhận lựa chọn ngoài màn hình của con nhé.'
    );
    expect(buildActivitySpeechText({ type: 'match-correct', targetLabel: 'Tất sọc xanh' })).toBe(
      'Đúng rồi! Đây là Tất sọc xanh. Thành một đôi rồi!'
    );
    expect(buildActivitySpeechText({ type: 'match-wrong' })).toBe(
      'Chưa đúng rồi, con nhìn lại mẫu rồi thử lại nhé.'
    );
    expect(
      buildActivitySpeechText({ type: 'match-switch-target', targetLabel: 'Tất chấm vàng' })
    ).toBe('Mẫu mới là Tất chấm vàng. Con tìm chiếc giống mẫu nhé.');
    expect(
      buildActivitySpeechText({
        type: 'guide-step',
        stepIndex: 1,
        stepTitle: 'Xếp thành đôi',
        stepCaption: 'Xếp hai chiếc giày sát cạnh nhau.',
      })
    ).toBe('Bước 2: Xếp thành đôi. Xếp hai chiếc giày sát cạnh nhau.');
    expect(
      buildActivitySpeechText({
        type: 'guide-complete',
        stepTitle: 'Đôi giày đã nằm ngay ngắn trên kệ!',
        stepCaption: 'Giày đã ở đúng chỗ rồi.',
      })
    ).toBe('Hoan hô! Đôi giày đã nằm ngay ngắn trên kệ! Giày đã ở đúng chỗ rồi.');
    expect(buildActivitySpeechText({ type: 'turn-switch', nextTurn: 'child' })).toBe(
      'Đến lượt con nhé.'
    );
    expect(buildActivitySpeechText({ type: 'pause-rest' })).toBe(
      'Không sao đâu, mình nghỉ một chút nhé!'
    );
    expect(
      buildActivitySpeechText({ type: 'resume-play', activePrompt: 'Con tìm chiếc giống mẫu nhé' })
    ).toBe('Mình chơi tiếp nhé. Con tìm chiếc giống mẫu nhé');
    expect(
      buildActivitySpeechText({
        type: 'complete-child',
        isChildOnlyMode: true,
        outcomeStatus: 'finished',
      })
    ).toBe('Hoan hô! Con đã chơi rất ngoan!');
    expect(
      buildActivitySpeechText({
        type: 'complete-child',
        isChildOnlyMode: false,
        outcomeStatus: 'finished',
      })
    ).toBe('Hoan hô con! Mời bố mẹ ghi nhận kết quả nhé.');
  });
});
