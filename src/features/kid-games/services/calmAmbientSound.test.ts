import { describe, expect, it, vi } from 'vitest';
import { createCalmAmbientController } from './calmAmbientSound';

function createMockAudioContext() {
  const createGain = vi.fn(() => ({
    gain: {
      value: 0,
      setValueAtTime: vi.fn(),
      linearRampToValueAtTime: vi.fn(),
      setTargetAtTime: vi.fn(),
      cancelScheduledValues: vi.fn(),
    },
    connect: vi.fn(),
    disconnect: vi.fn(),
  }));

  const createOscillator = vi.fn(() => ({
    type: 'sine' as OscillatorType,
    frequency: { value: 0, setValueAtTime: vi.fn() },
    connect: vi.fn(),
    start: vi.fn(),
    stop: vi.fn(),
    disconnect: vi.fn(),
  }));

  const createBiquadFilter = vi.fn(() => ({
    type: 'lowpass' as BiquadFilterType,
    frequency: { value: 0, setValueAtTime: vi.fn() },
    Q: { value: 0 },
    connect: vi.fn(),
    disconnect: vi.fn(),
  }));

  const createBuffer = vi.fn((_channels: number, length: number) => ({
    getChannelData: () => new Float32Array(length),
  }));

  const createBufferSource = vi.fn(() => ({
    buffer: null as unknown,
    loop: false,
    connect: vi.fn(),
    start: vi.fn(),
    stop: vi.fn(),
    disconnect: vi.fn(),
  }));

  return {
    state: 'running' as AudioContextState,
    currentTime: 0,
    sampleRate: 44100,
    destination: {},
    resume: vi.fn(() => Promise.resolve()),
    createGain,
    createOscillator,
    createBiquadFilter,
    createBuffer,
    createBufferSource,
  };
}

describe('calmAmbientSound', () => {
  it('handles missing AudioContext gracefully without throwing', () => {
    const controller = createCalmAmbientController(() => null);
    expect(controller.start()).toBe(false);
    expect(controller.isPlaying()).toBe(false);
    expect(() => controller.setDucking(true)).not.toThrow();
    expect(() => controller.stop()).not.toThrow();
  });

  it('starts alpha-wave & gentle ocean swell graph and stops cleanly on mute', () => {
    const mockCtx = createMockAudioContext();
    const controller = createCalmAmbientController(() => mockCtx as unknown as AudioContext);

    expect(controller.start()).toBe(true);
    expect(controller.isPlaying()).toBe(true);
    expect(mockCtx.createOscillator).toHaveBeenCalled();
    expect(mockCtx.createGain).toHaveBeenCalled();

    // Idempotent start does not recreate oscillators
    const oscCallsBefore = mockCtx.createOscillator.mock.calls.length;
    expect(controller.start()).toBe(true);
    expect(mockCtx.createOscillator.mock.calls.length).toBe(oscCallsBefore);

    controller.setDucking(true);
    controller.setDucking(false);

    controller.stop();
    expect(controller.isPlaying()).toBe(false);
  });
});
