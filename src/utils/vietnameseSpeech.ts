/**
 * Shared Vietnamese audio & Web Speech helper for Rainbow Demo.
 * Uses pre-generated native Vietnamese MP3 clips first so devices without
 * Windows/OS vi-VN TTS voices never fall back to an English voice.
 */
import { VIETNAMESE_AUDIO_MANIFEST } from './vietnameseAudioManifest';

export interface SpeakVietnameseOptions {
  enabled?: boolean;
  rate?: number;
  pitch?: number;
  volume?: number;
}

export type ActivitySpeechPhase = 'prep' | 'child' | 'resting' | 'child-done' | 'parent-log';

export type ActivitySpeechEvent =
  | {
      type: 'toggle-on';
      phase: ActivitySpeechPhase;
      isChildOnlyMode: boolean;
      title: string;
      parentInstruction: string;
      childPrepPrompt: string;
      childPrompt: string;
      activeChildCue?: string;
      childOutcomeStatus?: 'finished' | 'stopped-early';
    }
  | {
      type: 'replay-child';
      activeChildCue: string;
    }
  | {
      type: 'start-child';
      childPrompt: string;
      stepTitle?: string;
      stepCaption?: string;
      turnActor?: 'child' | 'parent';
      targetLabel?: string;
    }
  | {
      type: 'start-real-objects';
    }
  | {
      type: 'choice-selected';
      optionLabel: string;
    }
  | {
      type: 'choice-offscreen';
    }
  | {
      type: 'match-correct';
      targetLabel: string;
    }
  | {
      type: 'match-wrong';
    }
  | {
      type: 'match-switch-target';
      targetLabel: string;
    }
  | {
      type: 'guide-step';
      stepIndex: number;
      stepTitle: string;
      stepCaption: string;
    }
  | {
      type: 'guide-complete';
      stepTitle: string;
      stepCaption: string;
    }
  | {
      type: 'turn-switch';
      nextTurn: 'child' | 'parent';
    }
  | {
      type: 'pause-rest';
    }
  | {
      type: 'resume-play';
      activePrompt: string;
    }
  | {
      type: 'complete-child';
      isChildOnlyMode: boolean;
      outcomeStatus: 'finished' | 'stopped-early';
    };

const PREFERRED_VI_VOICE_KEYWORDS = [
  'hoaimy',
  'google tiếng việt',
  'linh',
  'namminh',
  'vietnam',
  'vi-vn',
];

function scoreVietnameseVoice(voice: SpeechSynthesisVoice): number {
  const normalizedLang = (voice.lang || '').toLowerCase().replace('_', '-');
  const normalizedName = (voice.name || '').toLowerCase();

  let score = 0;
  if (normalizedLang === 'vi-vn') {
    score += 100;
  } else if (normalizedLang.startsWith('vi')) {
    score += 60;
  } else if (normalizedName.includes('vietnam') || normalizedName.includes('tiếng việt')) {
    score += 40;
  } else {
    return 0;
  }

  for (let i = 0; i < PREFERRED_VI_VOICE_KEYWORDS.length; i += 1) {
    if (normalizedName.includes(PREFERRED_VI_VOICE_KEYWORDS[i]!)) {
      score += 30 - i * 3;
      break;
    }
  }

  if (normalizedName.includes('natural') || normalizedName.includes('online')) {
    score += 15;
  }

  return score;
}

/**
 * Picks the best available Vietnamese voice from browser speechSynthesis voices.
 */
export function selectVietnameseVoice(
  voices: readonly SpeechSynthesisVoice[]
): SpeechSynthesisVoice | null {
  let bestVoice: SpeechSynthesisVoice | null = null;
  let bestScore = 0;

  for (const voice of voices) {
    const score = scoreVietnameseVoice(voice);
    if (score > bestScore) {
      bestScore = score;
      bestVoice = voice;
    }
  }

  return bestVoice;
}

let voicesListenerAttached = false;
let activeAudioElement: HTMLAudioElement | null = null;

function isJsdomEnvironment(): boolean {
  return typeof navigator !== 'undefined' && /jsdom/i.test(navigator.userAgent);
}

/**
 * Looks up a pre-generated Vietnamese MP3 URL for an exact standard phrase.
 */
export function resolveVietnameseAudioUrl(text: string): string | undefined {
  return VIETNAMESE_AUDIO_MANIFEST[text.trim()];
}

function getSpeechSynthesisVoices(): {
  voices: readonly SpeechSynthesisVoice[];
  viVoice: SpeechSynthesisVoice | null;
  hasGetVoices: boolean;
} {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return { voices: [], viVoice: null, hasGetVoices: false };
  }
  const synth = window.speechSynthesis;
  if (!synth || typeof synth.getVoices !== 'function') {
    return { voices: [], viVoice: null, hasGetVoices: false };
  }

  if (!voicesListenerAttached && typeof synth.addEventListener === 'function') {
    voicesListenerAttached = true;
    synth.addEventListener('voiceschanged', () => {
      synth.getVoices();
    });
  }

  const voices = synth.getVoices();
  return {
    voices,
    viVoice: selectVietnameseVoice(voices),
    hasGetVoices: true,
  };
}

function speakViaWebSpeech(
  trimmed: string,
  { rate, pitch, volume }: Required<Pick<SpeakVietnameseOptions, 'rate' | 'pitch' | 'volume'>>
): void {
  if (
    typeof window === 'undefined' ||
    !('speechSynthesis' in window) ||
    typeof window.SpeechSynthesisUtterance !== 'function'
  ) {
    return;
  }

  try {
    const { voices, viVoice, hasGetVoices } = getSpeechSynthesisVoices();
    // Never let an English system voice (e.g. Microsoft David/Zira) butcher Vietnamese text.
    if (hasGetVoices && voices.length > 0 && !viVoice) {
      return;
    }

    const utterance = new window.SpeechSynthesisUtterance(trimmed);
    utterance.lang = 'vi-VN';
    utterance.rate = rate;
    utterance.pitch = pitch;
    utterance.volume = volume;
    if (viVoice) {
      utterance.voice = viVoice;
    }

    window.speechSynthesis.speak(utterance);
  } catch {
    // Ignore speech synthesis errors on unsupported environments.
  }
}

/**
 * Immediately stops any active Vietnamese audio clip or speech synthesis output.
 */
export function stopVietnameseSpeech(): void {
  if (activeAudioElement) {
    try {
      activeAudioElement.pause();
      activeAudioElement.currentTime = 0;
    } catch {
      // Ignore audio element stop errors.
    }
    activeAudioElement = null;
  }

  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return;
  }
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignore speech synthesis errors on unsupported environments.
  }
}

/**
 * Speaks short Vietnamese guidance gently:
 * 1) Plays native Vietnamese MP3 clip if available (real browser),
 * 2) Otherwise uses browser SpeechSynthesis ONLY when a Vietnamese voice exists (or voices aren't loaded yet).
 */
export function speakVietnamese(text: string, options: SpeakVietnameseOptions = {}): void {
  const { enabled = true, rate = 0.92, pitch = 1, volume = 0.85 } = options;
  const trimmed = text.trim();
  if (!enabled || !trimmed) {
    return;
  }

  stopVietnameseSpeech();

  const audioUrl = resolveVietnameseAudioUrl(trimmed);
  if (
    audioUrl &&
    typeof window !== 'undefined' &&
    typeof window.Audio === 'function' &&
    !isJsdomEnvironment()
  ) {
    try {
      const audio = new window.Audio(audioUrl);
      audio.volume = volume;
      audio.playbackRate = 1;
      activeAudioElement = audio;
      audio.addEventListener?.('ended', () => {
        if (activeAudioElement === audio) {
          activeAudioElement = null;
        }
      });
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        void playPromise.catch(() => {
          if (activeAudioElement === audio) {
            activeAudioElement = null;
          }
          speakViaWebSpeech(trimmed, { rate, pitch, volume });
        });
      }
      return;
    } catch {
      activeAudioElement = null;
    }
  }

  speakViaWebSpeech(trimmed, { rate, pitch, volume });
}

function stripRedundantStepPrefix(title: string): string {
  return title.replace(/^Bước\s*\d+\s*:\s*/i, '').trim();
}

/**
 * Builds gentle, child-appropriate Vietnamese phrases for every standard session event.
 */
export function buildActivitySpeechText(event: ActivitySpeechEvent): string {
  switch (event.type) {
    case 'toggle-on': {
      switch (event.phase) {
        case 'prep':
          return event.isChildOnlyMode
            ? `Đã bật âm thanh tiếng Việt. ${event.childPrepPrompt}`
            : `Đã bật âm thanh tiếng Việt. Bài ${event.title}. ${event.parentInstruction}`;
        case 'child':
          return `Đã bật âm thanh tiếng Việt. ${event.activeChildCue ?? event.childPrompt}`;
        case 'resting':
          return 'Không sao đâu, mình nghỉ một chút nhé!';
        case 'child-done':
          return event.childOutcomeStatus === 'stopped-early'
            ? 'Mình nghỉ ngơi nhé!'
            : 'Hoan hô! Con đã chơi rất ngoan!';
        case 'parent-log':
          return 'Đã bật âm thanh tiếng Việt. Mời bố mẹ ghi nhận kết quả cùng con nhé.';
      }
      break;
    }
    case 'replay-child':
      return event.activeChildCue;
    case 'start-child': {
      if (event.stepTitle && event.stepCaption) {
        const cleanTitle = stripRedundantStepPrefix(event.stepTitle);
        return `${event.childPrompt} Bước 1: ${cleanTitle}. ${event.stepCaption}`;
      }
      if (event.turnActor) {
        return `${event.childPrompt} Bây giờ là ${
          event.turnActor === 'child' ? 'lượt con' : 'lượt bố mẹ'
        }.`;
      }
      if (event.targetLabel) {
        return `${event.childPrompt} Mẫu là ${event.targetLabel}.`;
      }
      return event.childPrompt;
    }
    case 'start-real-objects':
      return 'Bây giờ mình chơi bằng tất thật cùng bố mẹ nhé.';
    case 'choice-selected':
      return `Con chọn ${event.optionLabel}`;
    case 'choice-offscreen':
      return 'Bố mẹ đã ghi nhận lựa chọn ngoài màn hình của con nhé.';
    case 'match-correct':
      return `Đúng rồi! Đây là ${event.targetLabel}. Thành một đôi rồi!`;
    case 'match-wrong':
      return 'Chưa đúng rồi, con nhìn lại mẫu rồi thử lại nhé.';
    case 'match-switch-target':
      return `Mẫu mới là ${event.targetLabel}. Con tìm chiếc giống mẫu nhé.`;
    case 'guide-step': {
      const cleanTitle = stripRedundantStepPrefix(event.stepTitle);
      return `Bước ${event.stepIndex + 1}: ${cleanTitle}. ${event.stepCaption}`;
    }
    case 'guide-complete':
      return `Hoan hô! ${event.stepTitle} ${event.stepCaption}`.trim();
    case 'turn-switch':
      return `Đến ${event.nextTurn === 'child' ? 'lượt con' : 'lượt bố mẹ'} nhé.`;
    case 'pause-rest':
      return 'Không sao đâu, mình nghỉ một chút nhé!';
    case 'resume-play':
      return `Mình chơi tiếp nhé. ${event.activePrompt}`;
    case 'complete-child':
      if (!event.isChildOnlyMode) {
        return 'Hoan hô con! Mời bố mẹ ghi nhận kết quả nhé.';
      }
      return event.outcomeStatus === 'finished'
        ? 'Hoan hô! Con đã chơi rất ngoan!'
        : 'Mình nghỉ ngơi nhé!';
  }
  return '';
}
