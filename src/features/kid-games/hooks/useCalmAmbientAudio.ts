import { useEffect } from 'react';
import { childCalmAmbientSound } from '../services/calmAmbientSound';

export interface UseCalmAmbientAudioOptions {
  /** Only play ambient sound while inside Child Mode */
  active: boolean;
  /** User toggle for ambient sound (defaults to true in Child Mode) */
  enabled: boolean;
  /** Global calm silence / quiet mode override */
  mutedByCalmSilence?: boolean;
}

/**
 * Manages the gentle Alpha-wave + ocean-swell ambient audio for Child Mode.
 * Auto-starts smoothly when allowed and gracefully unlocks on the first user gesture
 * if browser autoplay policy initially suspends Web Audio.
 */
export function useCalmAmbientAudio({
  active,
  enabled,
  mutedByCalmSilence = false,
}: UseCalmAmbientAudioOptions): void {
  const shouldPlay = active && enabled && !mutedByCalmSilence;

  useEffect(() => {
    if (!shouldPlay) {
      childCalmAmbientSound.stop();
      return;
    }

    const tryStart = () => {
      childCalmAmbientSound.start();
    };

    tryStart();

    if (typeof window === 'undefined') {
      return () => {
        childCalmAmbientSound.stop();
      };
    }

    const handleFirstGesture = () => {
      tryStart();
    };

    window.addEventListener('pointerdown', handleFirstGesture, { passive: true });
    window.addEventListener('keydown', handleFirstGesture, { passive: true });

    return () => {
      window.removeEventListener('pointerdown', handleFirstGesture);
      window.removeEventListener('keydown', handleFirstGesture);
      childCalmAmbientSound.stop();
    };
  }, [shouldPlay]);
}
