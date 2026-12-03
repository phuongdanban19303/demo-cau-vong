import { useEffect, useRef, useState } from 'react';
import { ONBOARDING_SLIDES } from '@/assets/illustrations';

export interface OnboardingCarouselProps {
  onStartRegister: () => void;
  onStartLogin: () => void;
}

const AUTO_ADVANCE_MS = 4000;
const SWIPE_THRESHOLD_PX = 40;

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function OnboardingCarousel({ onStartRegister, onStartLogin }: OnboardingCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartXRef = useRef<number | null>(null);

  const totalSlides = ONBOARDING_SLIDES.length;

  useEffect(() => {
    if (isPaused || prefersReducedMotion()) {
      return;
    }
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % totalSlides);
    }, AUTO_ADVANCE_MS);
    return () => {
      window.clearInterval(timer);
    };
  }, [isPaused, totalSlides, activeIndex]);

  const goToSlide = (nextIndex: number) => {
    const normalized = ((nextIndex % totalSlides) + totalSlides) % totalSlides;
    setActiveIndex(normalized);
  };

  const handleTouchStart = (clientX: number) => {
    touchStartXRef.current = clientX;
    setIsPaused(true);
  };

  const handleTouchEnd = (clientX: number) => {
    const startX = touchStartXRef.current;
    touchStartXRef.current = null;
    setIsPaused(false);
    if (startX === null) {
      return;
    }
    const delta = clientX - startX;
    if (Math.abs(delta) >= SWIPE_THRESHOLD_PX) {
      if (delta < 0) {
        goToSlide(activeIndex + 1);
      } else {
        goToSlide(activeIndex - 1);
      }
    }
  };

  const currentSlide = ONBOARDING_SLIDES[activeIndex] ?? ONBOARDING_SLIDES[0]!;

  return (
    <section className="mobile-onboarding-screen" aria-label="Giới thiệu ứng dụng Cầu Vồng">
      <div
        className="mobile-onboarding-stage"
        onTouchStart={(e) => {
          const touch = e.touches[0];
          if (touch) {
            handleTouchStart(touch.clientX);
          }
        }}
        onTouchEnd={(e) => {
          const touch = e.changedTouches[0];
          if (touch) {
            handleTouchEnd(touch.clientX);
          }
        }}
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        <div
          className="mobile-onboarding-slide-frame"
          role="tabpanel"
          aria-label={`Slide ${activeIndex + 1} trên ${totalSlides}: ${currentSlide.title}`}
        >
          <img
            src={currentSlide.src}
            alt={currentSlide.alt}
            className="mobile-onboarding-slide-img"
            draggable={false}
          />
        </div>
      </div>

      <footer className="mobile-onboarding-footer">
        <div className="mobile-onboarding-dots" role="tablist" aria-label="Chọn slide giới thiệu">
          {ONBOARDING_SLIDES.map((slide, index) => {
            const isSelected = index === activeIndex;
            return (
              <button
                key={slide.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                aria-label={`Slide ${index + 1}: ${slide.title}`}
                className={`mobile-onboarding-dot ${isSelected ? 'is-active' : ''}`}
                onClick={() => goToSlide(index)}
              />
            );
          })}
        </div>

        <button type="button" className="mobile-onboarding-primary-cta" onClick={onStartRegister}>
          Bắt đầu ngay
        </button>

        <button type="button" className="mobile-onboarding-secondary-cta" onClick={onStartLogin}>
          Đã có tài khoản
        </button>
      </footer>
    </section>
  );
}
