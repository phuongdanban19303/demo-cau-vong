import { useCallback, useEffect, useState } from 'react';
import {
  BookOpenCheck,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { speakVietnamese, stopVietnameseSpeech } from '@/utils/vietnameseSpeech';
import { formatStoryText } from '../services/socialStoryUtils';
import type { SocialStory } from '../types/socialStory.types';
import styles from './SocialStoryReader.module.css';

export interface SocialStoryReaderProps {
  story: SocialStory;
  childName?: string;
  onClose: () => void;
  onComplete?: (storyId: string) => void;
}

export function SocialStoryReader({
  story,
  childName,
  onClose,
  onComplete,
}: SocialStoryReaderProps) {
  const [pageIndex, setPageIndex] = useState(0);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isCompletedView, setIsCompletedView] = useState(false);

  const totalPages = story.pages.length;
  const currentPage = story.pages[pageIndex] ?? story.pages[0];
  const safeChildName = childName?.trim() || 'Con';
  const formattedText = currentPage ? formatStoryText(currentPage.textTemplate, safeChildName) : '';
  const isFirstPage = pageIndex === 0;
  const isLastPage = pageIndex >= totalPages - 1;

  const stopReading = useCallback(() => {
    stopVietnameseSpeech();
    setIsSpeaking(false);
  }, []);

  useEffect(() => {
    stopReading();
    return () => {
      stopVietnameseSpeech();
    };
  }, [pageIndex, isCompletedView, stopReading]);

  const handleClose = useCallback(() => {
    stopReading();
    onClose();
  }, [onClose, stopReading]);

  const handlePrev = useCallback(() => {
    setIsCompletedView(false);
    setPageIndex((prev) => Math.max(0, prev - 1));
  }, []);

  const handleNext = useCallback(() => {
    if (pageIndex < totalPages - 1) {
      setPageIndex((prev) => prev + 1);
      return;
    }
    stopReading();
    setIsCompletedView(true);
    onComplete?.(story.id);
  }, [onComplete, pageIndex, stopReading, story.id, totalPages]);

  const handleToggleReadAloud = () => {
    if (isSpeaking) {
      stopReading();
      return;
    }
    if (!currentPage) {
      return;
    }
    const textToSpeak = `${currentPage.title}. ${formattedText}`;
    setIsSpeaking(true);
    speakVietnamese(textToSpeak, { enabled: true, rate: 0.92 });
  };

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        handleClose();
      } else if (!isCompletedView && event.key === 'ArrowRight') {
        handleNext();
      } else if (!isCompletedView && event.key === 'ArrowLeft' && pageIndex > 0) {
        handlePrev();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleClose, handleNext, handlePrev, isCompletedView, pageIndex]);

  const handleRestart = () => {
    setIsCompletedView(false);
    setPageIndex(0);
  };

  return (
    <div
      className={styles.overlay}
      role="dialog"
      aria-modal="true"
      aria-label={`Đọc truyện xã hội: ${story.title}`}
    >
      <header className={styles.topBar}>
        <button
          type="button"
          className={styles.closeBtn}
          onClick={handleClose}
          aria-label="Đóng trình đọc truyện"
        >
          <X size={20} aria-hidden="true" />
          <span>Đóng</span>
        </button>

        <div className={styles.headerMeta}>
          <span className={styles.storyName}>{story.title}</span>
          {!isCompletedView ? (
            <span className={styles.pageCounter}>
              Trang {pageIndex + 1} / {totalPages}
            </span>
          ) : null}
        </div>

        {!isCompletedView ? (
          <button
            type="button"
            className={`${styles.speakBtn} ${isSpeaking ? styles.speakBtnActive : ''}`}
            onClick={handleToggleReadAloud}
            aria-pressed={isSpeaking}
          >
            {isSpeaking ? (
              <>
                <VolumeX size={18} aria-hidden="true" />
                <span>Dừng đọc</span>
              </>
            ) : (
              <>
                <Volume2 size={18} aria-hidden="true" />
                <span>Đọc to</span>
              </>
            )}
          </button>
        ) : (
          <div className={styles.topSpacer} aria-hidden="true" />
        )}
      </header>

      <main className={styles.stage}>
        {isCompletedView ? (
          <div className={styles.completeCard}>
            <div className={styles.completeBadge} aria-hidden="true">
              <Sparkles size={32} />
            </div>
            <h2 className={styles.completeTitle}>{safeChildName} đã đọc xong câu chuyện!</h2>
            <p className={styles.completeDesc}>
              Bố mẹ hãy ôm nhẹ hoặc khen {safeChildName} vì đã cùng lắng nghe câu chuyện “
              {story.title}”. Có thể đọc lại trước tình huống 15 phút để con thêm yên tâm.
            </p>
            <div className={styles.completeActions}>
              <button type="button" className={styles.secondaryBtn} onClick={handleRestart}>
                <RotateCcw size={18} aria-hidden="true" />
                <span>Đọc lại từ đầu</span>
              </button>
              <button type="button" className={styles.primaryBtn} onClick={handleClose}>
                <BookOpenCheck size={18} aria-hidden="true" />
                <span>Về thư viện truyện</span>
              </button>
            </div>
          </div>
        ) : currentPage ? (
          <article className={`${styles.pageCard} ${styles[`tone_${currentPage.accentTone}`]}`}>
            <div className={styles.artFrame}>
              <img
                src={story.coverImage}
                alt={`${story.title} — ${currentPage.title}`}
                className={styles.artImage}
              />
              <span className={styles.stepPill}>{currentPage.stepLabel}</span>
              <span className={styles.cuePill}>{currentPage.cueBadge}</span>
            </div>

            <div className={styles.textBlock}>
              <h2 className={styles.pageTitle}>{currentPage.title}</h2>
              <p className={styles.pageText}>{formattedText}</p>
            </div>

            <div className={styles.dots} role="tablist" aria-label="Tiến độ các trang truyện">
              {story.pages.map((page, idx) => (
                <button
                  key={page.id}
                  type="button"
                  role="tab"
                  aria-selected={idx === pageIndex}
                  aria-label={`Trang ${idx + 1}: ${page.title}`}
                  className={`${styles.dot} ${idx === pageIndex ? styles.dotActive : ''} ${
                    idx < pageIndex ? styles.dotVisited : ''
                  }`}
                  onClick={() => setPageIndex(idx)}
                />
              ))}
            </div>
          </article>
        ) : null}
      </main>

      {!isCompletedView ? (
        <footer className={styles.bottomBar}>
          <button
            type="button"
            className={styles.navSecondary}
            onClick={handlePrev}
            disabled={isFirstPage}
          >
            <ChevronLeft size={20} aria-hidden="true" />
            <span>Trang trước</span>
          </button>

          <button type="button" className={styles.navPrimary} onClick={handleNext}>
            {isLastPage ? (
              <>
                <BookOpenCheck size={20} aria-hidden="true" />
                <span>Hoàn thành truyện</span>
              </>
            ) : (
              <>
                <span>Trang tiếp</span>
                <ChevronRight size={20} aria-hidden="true" />
              </>
            )}
          </button>
        </footer>
      ) : null}
    </div>
  );
}
