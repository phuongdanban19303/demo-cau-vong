import { useEffect, useId, useRef, useState, type PointerEvent } from 'react';
import { ArrowRight } from 'lucide-react';
import { APP_ILLUSTRATIONS } from '@/assets/illustrations';
import spectrumBanner from '@/assets/illustrations/welcome-banners/01-pho-tu-ky.webp';
import parentBanner from '@/assets/illustrations/welcome-banners/02-cung-con-giup-bo-me.webp';
import gettingStartedBanner from '@/assets/illustrations/welcome-banners/03-cach-bat-dau.webp';
import { Button } from '@/components/ui';
import styles from '@/features/auth/components/WelcomeStory.module.css';
import { getMotionPreference } from '@/features/auth/services/motionPreference';

interface WelcomeStoryProps {
  onContinue: () => void;
}

const SCENE_DURATION_MS = 4000;

const SCENES = [
  {
    title: 'Phổ tự kỷ là gì?',
    summary: 'Khác biệt phát triển, với nhu cầu hỗ trợ đa dạng.',
    src: spectrumBanner,
    alt: 'Hai trẻ xếp khối và dùng thẻ hình theo cách riêng khi chơi cùng mẹ.',
    tone: 'lavender',
  },
  {
    title: 'Cho bố mẹ có con tự kỷ',
    summary: 'Hiểu con và tìm bài tập phù hợp.',
    src: parentBanner,
    alt: 'Mẹ chọn bài tập trên máy tính bảng và cùng con chơi với thẻ hình.',
    tone: 'peach',
  },
  {
    title: 'Bắt đầu thế nào?',
    summary: 'Tạo hồ sơ, chọn bài tập và theo dõi lịch.',
    src: gettingStartedBanner,
    alt: 'Ba biểu tượng hồ sơ, bài tập và lịch theo thứ tự sử dụng.',
    tone: 'mint',
  },
] as const;

export function WelcomeStory({ onContinue }: WelcomeStoryProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [heldPointer, setHeldPointer] = useState<number | null>(null);
  const [hasKeyboardFocus, setHasKeyboardFocus] = useState(false);
  const remainingTime = useRef(SCENE_DURATION_MS);
  const holdHintId = useId();
  const isPaused = heldPointer !== null || hasKeyboardFocus;
  const currentScene = SCENES[activeIndex]!;

  useEffect(() => {
    const preference = getMotionPreference();
    if (preference?.matches) {
      onContinue();
      return;
    }

    const skipForReducedMotion = (event: MediaQueryListEvent) => {
      if (event.matches) {
        onContinue();
      }
    };
    preference?.addEventListener?.('change', skipForReducedMotion);
    return () => preference?.removeEventListener?.('change', skipForReducedMotion);
  }, [onContinue]);

  useEffect(() => {
    if (isPaused) {
      return;
    }

    const startedAt = performance.now();
    let didAdvance = false;
    const timer = window.setTimeout(() => {
      didAdvance = true;
      remainingTime.current = SCENE_DURATION_MS;
      if (activeIndex === SCENES.length - 1) {
        onContinue();
      } else {
        setActiveIndex(activeIndex + 1);
      }
    }, remainingTime.current);

    return () => {
      window.clearTimeout(timer);
      if (!didAdvance) {
        remainingTime.current = Math.max(
          0,
          remainingTime.current - (performance.now() - startedAt)
        );
      }
    };
  }, [activeIndex, isPaused, onContinue]);

  const startHold = (event: PointerEvent<HTMLElement>) => {
    if (event.button !== 0 || heldPointer !== null) {
      return;
    }
    event.currentTarget.setPointerCapture?.(event.pointerId);
    setHeldPointer(event.pointerId);
  };

  const releaseHold = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerId === heldPointer) {
      setHeldPointer(null);
    }
  };

  return (
    <section
      className={styles.screen}
      data-tone={currentScene.tone}
      aria-label="Giới thiệu Cùng Con"
    >
      <header className={styles.brand}>
        <img src={APP_ILLUSTRATIONS.mascot} alt="" width={34} height={34} />
        <span>Cùng Con</span>
      </header>

      <section
        className={styles.story}
        aria-label={currentScene.title}
        aria-describedby={holdHintId}
        tabIndex={0}
        data-tone={currentScene.tone}
        data-paused={isPaused || undefined}
        onPointerDown={startHold}
        onPointerUp={releaseHold}
        onPointerCancel={releaseHold}
        onPointerLeave={releaseHold}
        onLostPointerCapture={releaseHold}
        onContextMenu={(event) => {
          if (heldPointer !== null) {
            event.preventDefault();
          }
        }}
        onFocus={(event) => setHasKeyboardFocus(event.currentTarget.matches(':focus-visible'))}
        onBlur={() => setHasKeyboardFocus(false)}
      >
        <div className={styles.visual}>
          {SCENES.map((scene, index) => (
            <img
              key={scene.src}
              className={styles.frame}
              src={scene.src}
              alt={scene.alt}
              aria-hidden={index !== activeIndex || undefined}
              data-active={index === activeIndex || undefined}
              data-tone={scene.tone}
              draggable={false}
              fetchPriority={index === 0 ? 'high' : undefined}
            />
          ))}
        </div>

        <div className={styles.caption}>
          <h1>{currentScene.title}</h1>
          <p>{currentScene.summary}</p>
        </div>

        <div className={styles.progress} aria-hidden="true">
          {SCENES.map((scene, index) => (
            <span
              key={scene.src}
              data-active={index === activeIndex || undefined}
              data-complete={index < activeIndex || undefined}
            />
          ))}
        </div>
        <p id={holdHintId} className={styles.holdHint}>
          {isPaused ? 'Đang tạm dừng' : 'Nhấn giữ để đọc'}
        </p>
      </section>

      <footer className={styles.actions}>
        <Button variant="secondary" className={styles.skip} onClick={onContinue}>
          Bỏ qua
          <ArrowRight size={17} aria-hidden="true" />
        </Button>
      </footer>
    </section>
  );
}
