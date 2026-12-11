interface AmbientAudioNodes {
  masterGain: GainNode;
  oscillators: OscillatorNode[];
  noiseSource: AudioBufferSourceNode | null;
  disconnectables: AudioNode[];
}

export interface CalmAmbientController {
  start: () => boolean;
  stop: () => void;
  setDucking: (ducked: boolean) => void;
  isPlaying: () => boolean;
}

const BASE_MASTER_GAIN = 0.055;
const DUCKED_MASTER_GAIN = 0.018;

let browserAudioContext: AudioContext | null = null;

function getBrowserAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') {
    return null;
  }
  const win = window as Window & { webkitAudioContext?: typeof AudioContext };
  const AudioCtx = window.AudioContext ?? win.webkitAudioContext;
  if (!AudioCtx) {
    return null;
  }
  try {
    if (!browserAudioContext) {
      browserAudioContext = new AudioCtx();
    }
    return browserAudioContext;
  } catch {
    return null;
  }
}

/**
 * Generates a gentle, sensory-friendly Alpha-wave (10 Hz slow harmonic beat)
 * blended with an ultra-soft filtered ocean breeze swell for Child Mode.
 * Pure Web Audio synthesis with graceful fallback when AudioContext is unavailable.
 */
export function createCalmAmbientController(
  resolveContext: () => AudioContext | null = getBrowserAudioContext
): CalmAmbientController {
  let activeNodes: AmbientAudioNodes | null = null;
  let activeCtx: AudioContext | null = null;
  let playing = false;
  let ducked = false;

  const stop = () => {
    playing = false;
    if (!activeNodes) {
      return;
    }
    const nodes = activeNodes;
    activeNodes = null;

    try {
      const now = activeCtx?.currentTime ?? 0;
      nodes.masterGain.gain.cancelScheduledValues(now);
      nodes.masterGain.gain.setValueAtTime(nodes.masterGain.gain.value, now);
      nodes.masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.18);
    } catch {
      // Safe cleanup in restricted audio environments
    }

    for (const osc of nodes.oscillators) {
      try {
        osc.stop();
        osc.disconnect();
      } catch {
        // Ignore already stopped oscillators
      }
    }
    if (nodes.noiseSource) {
      try {
        nodes.noiseSource.stop();
        nodes.noiseSource.disconnect();
      } catch {
        // Ignore already stopped noise source
      }
    }
    for (const node of nodes.disconnectables) {
      try {
        node.disconnect();
      } catch {
        // Ignore disconnect errors
      }
    }
  };

  const setDucking = (nextDucked: boolean) => {
    ducked = nextDucked;
    if (!activeNodes || !activeCtx) {
      return;
    }
    const target = ducked ? DUCKED_MASTER_GAIN : BASE_MASTER_GAIN;
    try {
      activeNodes.masterGain.gain.setTargetAtTime(target, activeCtx.currentTime, 0.2);
    } catch {
      // Ignore audio automation error
    }
  };

  const start = (): boolean => {
    const ctx = resolveContext();
    if (!ctx) {
      return false;
    }
    activeCtx = ctx;

    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }

    if (playing && activeNodes) {
      return true;
    }

    try {
      const now = ctx.currentTime;
      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(0.0001, now);
      masterGain.gain.linearRampToValueAtTime(
        ducked ? DUCKED_MASTER_GAIN : BASE_MASTER_GAIN,
        now + 0.9
      );
      masterGain.connect(ctx.destination);

      // Warm alpha-wave harmonic pad: 220 Hz + 230 Hz subtle 10 Hz gentle beat + 330 Hz warm fifth
      const padFilter = ctx.createBiquadFilter();
      padFilter.type = 'lowpass';
      padFilter.frequency.setValueAtTime(520, now);
      padFilter.connect(masterGain);

      const padGain = ctx.createGain();
      padGain.gain.setValueAtTime(0.55, now);
      padGain.connect(padFilter);

      const osc1 = ctx.createOscillator();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(220, now);

      const osc2 = ctx.createOscillator();
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(230, now);

      const osc3 = ctx.createOscillator();
      osc3.type = 'sine';
      osc3.frequency.setValueAtTime(329.63, now);

      const osc3Gain = ctx.createGain();
      osc3Gain.gain.setValueAtTime(0.28, now);

      osc1.connect(padGain);
      osc2.connect(padGain);
      osc3.connect(osc3Gain);
      osc3Gain.connect(padGain);

      // Ultra-soft ocean wave swell (slow 0.14 Hz LFO modulating filtered soft noise)
      const disconnectables: AudioNode[] = [masterGain, padFilter, padGain, osc3Gain];
      const oscillators: OscillatorNode[] = [osc1, osc2, osc3];
      let noiseSource: AudioBufferSourceNode | null = null;

      if (typeof ctx.createBuffer === 'function' && typeof ctx.createBufferSource === 'function') {
        const bufferLength = Math.max(1, Math.floor(ctx.sampleRate * 2));
        const noiseBuffer = ctx.createBuffer(1, bufferLength, ctx.sampleRate);
        const channelData = noiseBuffer.getChannelData(0);
        let lastOut = 0;
        for (let i = 0; i < bufferLength; i += 1) {
          const white = Math.random() * 2 - 1;
          lastOut = (lastOut + 0.02 * white) / 1.02;
          channelData[i] = lastOut * 2.2;
        }

        noiseSource = ctx.createBufferSource();
        noiseSource.buffer = noiseBuffer;
        noiseSource.loop = true;

        const waveFilter = ctx.createBiquadFilter();
        waveFilter.type = 'lowpass';
        waveFilter.frequency.setValueAtTime(280, now);

        const waveGain = ctx.createGain();
        waveGain.gain.setValueAtTime(0.32, now);

        const lfo = ctx.createOscillator();
        lfo.type = 'sine';
        lfo.frequency.setValueAtTime(0.14, now);
        const lfoGain = ctx.createGain();
        lfoGain.gain.setValueAtTime(0.16, now);

        lfo.connect(lfoGain);
        lfoGain.connect(waveGain.gain);

        noiseSource.connect(waveFilter);
        waveFilter.connect(waveGain);
        waveGain.connect(masterGain);

        noiseSource.start(now);
        lfo.start(now);
        oscillators.push(lfo);
        disconnectables.push(waveFilter, waveGain, lfoGain);
      }

      osc1.start(now);
      osc2.start(now);
      osc3.start(now);

      activeNodes = {
        masterGain,
        oscillators,
        noiseSource,
        disconnectables,
      };
      playing = true;
      return true;
    } catch {
      stop();
      return false;
    }
  };

  return {
    start,
    stop,
    setDucking,
    isPlaying: () => playing,
  };
}

export const childCalmAmbientSound = createCalmAmbientController();
