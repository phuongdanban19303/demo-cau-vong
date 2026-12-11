let sfxAudioContext: AudioContext | null = null;

function getSfxContext(): AudioContext | null {
  if (typeof window === 'undefined') {
    return null;
  }
  const win = window as Window & { webkitAudioContext?: typeof AudioContext };
  const AudioCtx = window.AudioContext ?? win.webkitAudioContext;
  if (!AudioCtx) {
    return null;
  }
  try {
    if (!sfxAudioContext) {
      sfxAudioContext = new AudioCtx();
    }
    if (sfxAudioContext.state === 'suspended') {
      void sfxAudioContext.resume().catch(() => {});
    }
    return sfxAudioContext;
  } catch {
    return null;
  }
}

function playSoftTone(
  ctx: AudioContext,
  startOffset: number,
  frequency: number,
  duration: number,
  peakGain: number,
  type: OscillatorType = 'sine',
  endFrequency?: number
): void {
  const now = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(frequency, now);
  if (endFrequency !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(endFrequency, now + duration);
  }

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(peakGain, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

/** Gentle bubbly pop when flipping a 3D card */
export function playFlipPop(): void {
  const ctx = getSfxContext();
  if (!ctx) return;
  try {
    playSoftTone(ctx, 0, 340, 0.11, 0.09, 'sine', 540);
  } catch {
    // Graceful no-op in unsupported environments
  }
}

/** Sparkly pastel chime when two cards match */
export function playMatchChime(): void {
  const ctx = getSfxContext();
  if (!ctx) return;
  try {
    playSoftTone(ctx, 0, 523.25, 0.22, 0.09, 'triangle');
    playSoftTone(ctx, 0.08, 659.25, 0.24, 0.09, 'triangle');
    playSoftTone(ctx, 0.16, 783.99, 0.34, 0.11, 'sine');
  } catch {
    // Graceful no-op
  }
}

/** Ultra-soft neutral woody tap when cards do not match (never harsh) */
export function playMismatchGentle(): void {
  const ctx = getSfxContext();
  if (!ctx) return;
  try {
    playSoftTone(ctx, 0, 280, 0.14, 0.055, 'sine', 235);
  } catch {
    // Graceful no-op
  }
}

/** Warm pastel victory harp fanfare on completing the board */
export function playVictoryFanfare(): void {
  const ctx = getSfxContext();
  if (!ctx) return;
  try {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      playSoftTone(ctx, idx * 0.1, freq, 0.42, 0.1, 'triangle');
    });
  } catch {
    // Graceful no-op
  }
}

/** Gentle cheerful wooden toy train whistle ("tu tu!") */
export function playTrainWhistle(): void {
  const ctx = getSfxContext();
  if (!ctx) return;
  try {
    // Soft two-note warm wooden flute chord ("tuu - tuuu!")
    playSoftTone(ctx, 0, 440, 0.16, 0.065, 'sine');
    playSoftTone(ctx, 0, 554.37, 0.16, 0.05, 'triangle');
    playSoftTone(ctx, 0.2, 440, 0.28, 0.075, 'sine');
    playSoftTone(ctx, 0.2, 554.37, 0.28, 0.06, 'triangle');
    playSoftTone(ctx, 0.2, 659.25, 0.28, 0.045, 'sine');
  } catch {
    // Graceful no-op
  }
}

const MUSICAL_SCALE_FREQS = [
  523.25, // C5 (Đô)
  587.33, // D5 (Rê)
  659.25, // E5 (Mi)
  698.46, // F5 (Fa)
  783.99, // G5 (Sol)
  880.0, // A5 (La)
  987.77, // B5 (Si)
  1046.5, // C6 (Đố)
  1174.66, // D6 (Rế)
  1318.51, // E6 (Mí)
];

/** Plays a soft ascending marimba-like scale note when popping counting bubbles */
export function playScaleNote(stepIndex: number): void {
  const ctx = getSfxContext();
  if (!ctx) return;
  const safeIdx = Math.max(0, Math.min(stepIndex, MUSICAL_SCALE_FREQS.length - 1));
  const freq = MUSICAL_SCALE_FREQS[safeIdx]!;
  try {
    playSoftTone(ctx, 0, freq, 0.26, 0.095, 'triangle');
    playSoftTone(ctx, 0, freq * 2, 0.12, 0.025, 'sine');
  } catch {
    // Graceful no-op
  }
}
