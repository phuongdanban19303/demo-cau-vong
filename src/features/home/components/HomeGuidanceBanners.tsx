import { useEffect, useId, useRef, useState } from 'react';
import behaviorImage from '@/assets/illustrations/home-guidance-v3/01-hieu-hanh-vi.webp';
import communicationImage from '@/assets/illustrations/home-guidance-v3/02-ho-tro-giao-tiep.webp';
import healthImage from '@/assets/illustrations/home-guidance-v3/03-cham-soc-suc-khoe.webp';
import orientationImage from '@/assets/illustrations/home-guidance-v3/04-hieu-ve-pho-tu-ky.webp';
import companionImage from '@/assets/illustrations/home-guidance-v3/05-dong-hanh-cung-con.webp';
import styles from '@/features/home/components/HomeGuidanceBanners.module.css';

interface HomeGuidanceBannersProps {
  onUnderstand: () => void;
  onCommunication: () => void;
  onHealth: () => void;
  onOrientation: () => void;
  onCompanion: () => void;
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
    alt: 'Hiểu hành vi của con. Yếu tố khởi phát, biểu hiện và cách hỗ trợ. Mẹ lắng nghe con ở góc yên tĩnh.',
    action: 'onUnderstand',
    tone: 'lavender',
  },
  {
    title: 'Hỗ trợ giao tiếp',
    src: communicationImage,
    alt: 'Hỗ trợ giao tiếp. Chơi tương tác, cử chỉ và thẻ hình AAC. Mẹ và con cùng chơi với thẻ hình.',
    action: 'onCommunication',
    tone: 'sky',
  },
  {
    title: 'Chăm sóc sức khỏe',
    src: healthImage,
    alt: 'Chăm sóc sức khỏe. Giấc ngủ, dinh dưỡng và thăm khám. Bác sĩ trò chuyện với mẹ và bé.',
    action: 'onHealth',
    tone: 'mint',
  },
  {
    title: 'Hiểu về phổ tự kỷ',
    src: orientationImage,
    alt: 'Hiểu về phổ tự kỷ. Hiểu khác biệt, lắng nghe và đồng hành. Hai trẻ chơi theo cách riêng bên mẹ.',
    action: 'onOrientation',
    tone: 'peach',
  },
  {
    title: 'Đồng hành cùng con',
    src: companionImage,
    alt: 'Đồng hành cùng con. Học liệu theo độ tuổi và nhu cầu của con. Bố và con cùng xem sách tranh.',
    action: 'onCompanion',
    tone: 'rose',
  },
] as const;

export function HomeGuidanceBanners({ autoRotate = true, ...actions }: HomeGuidanceBannersProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const descriptionId = useId();
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const suppressPointerClickUntil = useRef(0);
  const banner = BANNERS[activeIndex]!;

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
        data-tone={banner.tone}
        aria-label={`Tìm hiểu: ${banner.title}`}
        aria-describedby={descriptionId}
        onClick={(event) => {
          if (event.detail > 0 && performance.now() < suppressPointerClickUntil.current) {
            return;
          }
          actions[banner.action]();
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
