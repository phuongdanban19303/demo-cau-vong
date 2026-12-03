import { useEffect, useId, useRef, useState } from 'react';
import behaviorImage from '@/assets/illustrations/home-guidance-v2/01-hieu-hanh-vi.png';
import communicationImage from '@/assets/illustrations/home-guidance-v2/02-ho-tro-giao-tiep.png';
import healthImage from '@/assets/illustrations/home-guidance-v2/03-cham-soc-suc-khoe.png';
import styles from '@/features/home/components/HomeGuidanceBanners.module.css';

interface HomeGuidanceBannersProps {
  onUnderstand: () => void;
  onCommunication: () => void;
  onHealth: () => void;
  autoRotate?: boolean;
}

const AUTO_ROTATE_MS = 4500;

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

const BANNERS = [
  {
    title: 'Hiểu hành vi của con',
    src: behaviorImage,
    alt: 'Hiểu hành vi của con. Yếu tố khởi phát, biểu hiện của trẻ, nhu cầu hỗ trợ. Mẹ giúp bé tìm không gian yên tĩnh.',
  },
  {
    title: 'Hỗ trợ giao tiếp',
    src: communicationImage,
    alt: 'Hỗ trợ giao tiếp. Chơi tương tác, cử chỉ, thẻ hình AAC. Mẹ cùng bé dùng thẻ hình để bày tỏ lựa chọn.',
  },
  {
    title: 'Chăm sóc sức khỏe',
    src: healthImage,
    alt: 'Chăm sóc sức khỏe. Giấc ngủ, dinh dưỡng, khám sức khỏe. Bác sĩ minh họa trò chuyện cùng mẹ và bé.',
  },
] as const;

export function HomeGuidanceBanners({
  onUnderstand,
  onCommunication,
  onHealth,
  autoRotate = true,
}: HomeGuidanceBannersProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const descriptionId = useId();
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const suppressPointerClickUntil = useRef(0);
  const banner = BANNERS[activeIndex]!;
  const actions = [onUnderstand, onCommunication, onHealth];

  useEffect(() => {
    if (!autoRotate || isPaused || prefersReducedMotion()) {
      return;
    }
    const timer = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % BANNERS.length);
    }, AUTO_ROTATE_MS);
    return () => {
      window.clearInterval(timer);
    };
  }, [autoRotate, isPaused, activeIndex]);

  return (
    <section
      className={styles.root}
      aria-label="Chủ đề đồng hành"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <button
        type="button"
        className={styles.banner}
        aria-label={`Tìm hiểu: ${banner.title}`}
        aria-describedby={descriptionId}
        onClick={(event) => {
          if (event.detail > 0 && performance.now() < suppressPointerClickUntil.current) {
            return;
          }
          actions[activeIndex]!();
        }}
        onTouchStart={(event) => {
          setIsPaused(true);
          const touch = event.touches[0];
          if (event.touches.length === 1) {
            suppressPointerClickUntil.current = 0;
          }
          touchStart.current =
            event.touches.length === 1 && touch ? { x: touch.clientX, y: touch.clientY } : null;
        }}
        onTouchEnd={(event) => {
          setIsPaused(false);
          const start = touchStart.current;
          touchStart.current = null;
          const end = event.changedTouches[0];
          if (!start || !end) {
            return;
          }
          const deltaX = end.clientX - start.x;
          const deltaY = end.clientY - start.y;
          if (Math.abs(deltaX) < 40 || Math.abs(deltaX) <= Math.abs(deltaY)) {
            return;
          }
          suppressPointerClickUntil.current = performance.now() + 350;
          setActiveIndex(
            (current) => (current + (deltaX < 0 ? 1 : -1) + BANNERS.length) % BANNERS.length
          );
        }}
        onTouchCancel={() => {
          setIsPaused(false);
          touchStart.current = null;
        }}
      >
        <span className={styles.imageFrame}>
          <img
            src={banner.src}
            alt={banner.alt}
            className={styles.image}
            width={1983}
            height={793}
            draggable={false}
          />
        </span>
      </button>
      <span
        id={descriptionId}
        className={styles.visuallyHidden}
        aria-live="polite"
        aria-atomic="true"
      >
        {banner.alt}
      </span>
      <div className={styles.controls} role="group" aria-label="Chọn banner đồng hành">
        {BANNERS.map((item, index) => (
          <button
            key={item.title}
            type="button"
            className={styles.dot}
            aria-label={`Xem banner: ${item.title}`}
            aria-pressed={activeIndex === index}
            onClick={() => {
              suppressPointerClickUntil.current = 0;
              setActiveIndex(index);
            }}
          />
        ))}
      </div>
    </section>
  );
}
