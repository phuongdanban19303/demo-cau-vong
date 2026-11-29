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
  fallbackAudioTexts?: string[];
  queue?: boolean;
  protectMs?: number;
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
let sharedAudioContext: AudioContext | null = null;
let speechQueue: Array<{ text: string; options: SpeakVietnameseOptions }> = [];
let speechProtectedUntilMs = 0;
let pendingWebSpeech: {
  text: string;
  rate: number;
  pitch: number;
  volume: number;
} | null = null;

function isJsdomEnvironment(): boolean {
  return typeof navigator !== 'undefined' && /jsdom/i.test(navigator.userAgent);
}

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined' || isJsdomEnvironment()) {
    return null;
  }
  const win = window as Window & { webkitAudioContext?: typeof AudioContext };
  const AudioCtx = window.AudioContext ?? win.webkitAudioContext;
  if (typeof AudioCtx !== 'function') {
    return null;
  }
  if (!sharedAudioContext || sharedAudioContext.state === 'closed') {
    sharedAudioContext = new AudioCtx();
  }
  if (sharedAudioContext.state === 'suspended') {
    void sharedAudioContext.resume().catch(() => {
      // Ignore autoplay resume rejection when called without a recent gesture.
    });
  }
  return sharedAudioContext;
}

/**
 * Unlocks browser Web Audio playback on a caregiver click/tap so scheduled countdown
 * chimes can play cleanly when milestones arrive.
 */
export function unlockSpeechAudio(): void {
  getAudioContext();
}

/**
 * Checks whether the current browser exposes a Vietnamese SpeechSynthesis voice.
 */
export function hasVietnameseSpeechVoice(): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return false;
  }
  const synth = window.speechSynthesis;
  if (!synth || typeof synth.getVoices !== 'function') {
    return false;
  }
  return selectVietnameseVoice(synth.getVoices()) !== null;
}

/**
 * Plays a soft, sensory-friendly chime via Web Audio API so countdown reminders
 * remain audible even when the OS/browser lacks a Vietnamese TTS voice pack.
 */
export function playGentleTransitionChime(
  kind: 'warning' | 'expired' | 'preview' = 'warning'
): void {
  const ctx = getAudioContext();
  if (!ctx) {
    return;
  }

  try {
    const now = ctx.currentTime;
    const notes =
      kind === 'expired'
        ? [523.25, 659.25, 783.99] // C5 -> E5 -> G5 calm rising chime
        : [523.25, 659.25]; // C5 -> E5 soft 2-note chime

    notes.forEach((freq, idx) => {
      const start = now + idx * 0.17;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.11, start + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.36);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.38);
    });
  } catch {
    // Ignore Web Audio errors on restricted devices.
  }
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
      const updatedVoices = synth.getVoices();
      const loadedViVoice = selectVietnameseVoice(updatedVoices);
      if (loadedViVoice && pendingWebSpeech) {
        const queued = pendingWebSpeech;
        pendingWebSpeech = null;
        speakWithVerifiedVoice(queued.text, loadedViVoice, queued);
      } else if (updatedVoices.length > 0 && !loadedViVoice) {
        pendingWebSpeech = null;
      }
    });
  }

  const voices = synth.getVoices();
  return {
    voices,
    viVoice: selectVietnameseVoice(voices),
    hasGetVoices: true,
  };
}

function drainSpeechQueue(): void {
  if (speechQueue.length === 0) {
    return;
  }
  const next = speechQueue.shift()!;
  speakVietnamese(next.text, { ...next.options, queue: false });
}

function isSpeechCurrentlyPlaying(): boolean {
  if (activeAudioElement) {
    return true;
  }
  if (
    !isJsdomEnvironment() &&
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    window.speechSynthesis?.speaking
  ) {
    return true;
  }
  return false;
}

function speakWithVerifiedVoice(
  trimmed: string,
  viVoice: SpeechSynthesisVoice | null,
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
    const utterance = new window.SpeechSynthesisUtterance(trimmed);
    utterance.lang = 'vi-VN';
    utterance.rate = rate;
    utterance.pitch = pitch;
    utterance.volume = volume;
    if (viVoice) {
      utterance.voice = viVoice;
    }
    utterance.onend = () => drainSpeechQueue();
    utterance.onerror = () => drainSpeechQueue();
    window.speechSynthesis.speak(utterance);
  } catch {
    // Ignore speech synthesis errors on unsupported environments.
  }
}

function speakViaWebSpeech(
  trimmed: string,
  opts: Required<Pick<SpeakVietnameseOptions, 'rate' | 'pitch' | 'volume'>>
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
    // Never let an English system voice (e.g. Microsoft David/Zira) butcher Vietnamese text,
    // including during initial Chrome load when getVoices() synchronously returns [].
    if (hasGetVoices && !viVoice) {
      if (voices.length === 0) {
        pendingWebSpeech = { text: trimmed, ...opts };
      }
      return;
    }

    speakWithVerifiedVoice(trimmed, viVoice, opts);
  } catch {
    // Ignore speech synthesis errors on unsupported environments.
  }
}

/**
 * Immediately stops any active Vietnamese audio clip or speech synthesis output.
 */
export function stopVietnameseSpeech(force = false): void {
  if (!force && Date.now() < speechProtectedUntilMs) {
    return;
  }
  speechProtectedUntilMs = 0;
  pendingWebSpeech = null;
  speechQueue = [];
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

function tryPlayAudioClip(
  audioUrl: string,
  volume: number,
  onPlaybackFailure?: () => void
): boolean {
  if (typeof window === 'undefined' || typeof window.Audio !== 'function' || isJsdomEnvironment()) {
    return false;
  }

  try {
    const audio = new window.Audio(audioUrl);
    audio.volume = volume;
    audio.playbackRate = 1;
    activeAudioElement = audio;
    audio.addEventListener?.('ended', () => {
      if (activeAudioElement === audio) {
        activeAudioElement = null;
      }
      drainSpeechQueue();
    });
    const playPromise = audio.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      void playPromise.catch(() => {
        if (activeAudioElement === audio) {
          activeAudioElement = null;
        }
        onPlaybackFailure?.();
      });
    }
    return true;
  } catch {
    activeAudioElement = null;
    return false;
  }
}

/**
 * Speaks short Vietnamese guidance gently:
 * 1) Plays native Vietnamese MP3 clip if available (real browser),
 * 2) Otherwise uses browser SpeechSynthesis when a Vietnamese voice exists,
 * 3) Or falls back to a matching native Vietnamese MP3 from fallbackAudioTexts on devices without vi-VN SAPI voices.
 */
export function speakVietnamese(text: string, options: SpeakVietnameseOptions = {}): void {
  const {
    enabled = true,
    rate = 0.92,
    pitch = 1,
    volume = 0.85,
    fallbackAudioTexts,
    queue = false,
    protectMs = 0,
  } = options;
  const trimmed = text.trim();
  if (!enabled || !trimmed) {
    return;
  }

  if (queue && isSpeechCurrentlyPlaying()) {
    speechQueue.push({ text: trimmed, options });
    return;
  }

  if (!queue) {
    stopVietnameseSpeech(true);
  }
  if (protectMs > 0) {
    speechProtectedUntilMs = Date.now() + protectMs;
  }

  const audioUrl = resolveVietnameseAudioUrl(trimmed);
  if (
    audioUrl &&
    tryPlayAudioClip(audioUrl, volume, () => speakViaWebSpeech(trimmed, { rate, pitch, volume }))
  ) {
    return;
  }

  if (!hasVietnameseSpeechVoice() && Array.isArray(fallbackAudioTexts)) {
    for (const candidate of fallbackAudioTexts) {
      const fallbackUrl = resolveVietnameseAudioUrl(candidate);
      if (fallbackUrl && tryPlayAudioClip(fallbackUrl, volume)) {
        return;
      }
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
