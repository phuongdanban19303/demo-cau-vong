import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpenCheck,
  CheckCircle2,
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
  const [activeChapterId, setActiveChapterId] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const isVideoPractice = Boolean(story.practiceVideoSrc);
  const practiceChapters = useMemo(() => story.practiceChapters ?? [], [story.practiceChapters]);
  const starCount = practiceChapters.length;
  const starPhrase = starCount > 0 ? `${starCount} ngôi sao` : 'các bước';
  const totalPages = story.pages.length;
  const currentPage = story.pages[pageIndex] ?? story.pages[0];
  const safeChildName = childName?.trim() || 'Con';
  const formattedText = currentPage ? formatStoryText(currentPage.textTemplate, safeChildName) : '';
  const isFirstPage = pageIndex === 0;
  const isLastPage = pageIndex >= totalPages - 1;

  const stopVideoPlayback = useCallback(() => {
    const video = videoRef.current;
    if (!video) {
      return;
    }
    video.pause();
    try {
      video.currentTime = 0;
    } catch {
      // Ignore seeking before media metadata loads
    }
  }, []);

  const stopReading = useCallback(() => {
    stopVietnameseSpeech();
    setIsSpeaking(false);
  }, []);

  useEffect(() => {
    stopReading();
    return () => {
      stopVietnameseSpeech();
      stopVideoPlayback();
    };
  }, [pageIndex, isCompletedView, stopReading, stopVideoPlayback]);

  const handleClose = useCallback(() => {
    stopReading();
    stopVideoPlayback();
    onClose();
  }, [onClose, stopReading, stopVideoPlayback]);

  const handleCompleteVideo = useCallback(() => {
    stopVideoPlayback();
    setIsCompletedView(true);
    onComplete?.(story.id);
  }, [onComplete, stopVideoPlayback, story.id]);

  const handleJumpChapter = useCallback((chapterId: string, timeSeconds: number) => {
    setActiveChapterId(chapterId);
    const video = videoRef.current;
    if (!video) {
      return;
    }
    try {
      video.currentTime = timeSeconds;
    } catch {
      // Ignore seeking before media metadata loads
    }
    const playPromise = video.play?.();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        // Ignore autoplay rejection in restricted browsers or jsdom
      });
    }
  }, []);

  const handleVideoTimeUpdate = useCallback(() => {
    const video = videoRef.current;
    if (!video || practiceChapters.length === 0) {
      return;
    }
    const current = video.currentTime;
    let matchedId: string | null = null;
    for (const chapter of practiceChapters) {
      if (current >= chapter.timeSeconds - 0.5) {
        matchedId = chapter.id;
      }
    }
    setActiveChapterId(matchedId);
  }, [practiceChapters]);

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
      } else if (!isVideoPractice && !isCompletedView && event.key === 'ArrowRight') {
        handleNext();
      } else if (
        !isVideoPractice &&
        !isCompletedView &&
        event.key === 'ArrowLeft' &&
        pageIndex > 0
      ) {
        handlePrev();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleClose, handleNext, handlePrev, isCompletedView, isVideoPractice, pageIndex]);

  const handleRestart = () => {
    setIsCompletedView(false);
    setPageIndex(0);
    setActiveChapterId(null);
    if (isVideoPractice) {
      stopVideoPlayback();
    }
  };

  return (
    <div
      className={`${styles.overlay} ${isVideoPractice ? styles.overlayVideo : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label={
        isVideoPractice
          ? `Video thực hành cùng con: ${story.title}`
          : `Đọc truyện xã hội: ${story.title}`
      }
    >
      {isVideoPractice && story.practiceStageBg ? (
        <div className={styles.stageBackdrop} aria-hidden="true">
          <img
            src={story.practiceStageBg}
            alt=""
            className={styles.stageBackdropImg}
            data-testid="practice-stage-backdrop"
          />
          <div className={styles.stageBackdropGlow} />
          <span className={`${styles.floatOrnament} ${styles.ornamentStarLeft}`}>★</span>
          <span className={`${styles.floatOrnament} ${styles.ornamentStarRight}`}>✦</span>
          <span className={`${styles.floatOrnament} ${styles.ornamentBubbleLeft}`} />
          <span className={`${styles.floatOrnament} ${styles.ornamentBubbleRight}`} />
        </div>
      ) : null}

      <header className={`${styles.topBar} ${isVideoPractice ? styles.topBarVideo : ''}`}>
        <button
          type="button"
          className={styles.closeBtn}
          onClick={handleClose}
          aria-label={isVideoPractice ? 'Đóng video thực hành' : 'Đóng trình đọc truyện'}
        >
          <X size={20} aria-hidden="true" />
          <span>Đóng</span>
        </button>

        <div className={styles.headerMeta}>
          <span className={styles.storyName}>{story.title}</span>
          {!isCompletedView ? (
            <span className={styles.pageCounter}>
              {isVideoPractice
                ? `Video thực hành • ${story.durationLabel}`
                : `Trang ${pageIndex + 1} / ${totalPages}`}
            </span>
          ) : null}
        </div>

        {!isCompletedView && !isVideoPractice ? (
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

      <main className={`${styles.stage} ${isVideoPractice ? styles.stageVideo : ''}`}>
        {isCompletedView ? (
          <div className={styles.completeCard}>
            <div className={styles.completeBadge} aria-hidden="true">
              <Sparkles size={32} />
            </div>
            <h2 className={styles.completeTitle}>
              {isVideoPractice
                ? `${safeChildName} đã xem và thực hành xong!`
                : `${safeChildName} đã đọc xong câu chuyện!`}
            </h2>
            <p className={styles.completeDesc}>
              {isVideoPractice
                ? `Bố mẹ hãy ôm khen ${safeChildName} vì đã cùng chơi và tập trước ${starPhrase} “${story.title}”. Có thể xem lại trước giờ thực hành 15–20 phút để con thêm yên tâm.`
                : `Bố mẹ hãy ôm nhẹ hoặc khen ${safeChildName} vì đã cùng lắng nghe câu chuyện “${story.title}”. Có thể đọc lại trước tình huống 15 phút để con thêm yên tâm.`}
            </p>
            <div className={styles.completeActions}>
              <button type="button" className={styles.secondaryBtn} onClick={handleRestart}>
                <RotateCcw size={18} aria-hidden="true" />
                <span>{isVideoPractice ? 'Xem lại từ đầu' : 'Đọc lại từ đầu'}</span>
              </button>
              <button type="button" className={styles.primaryBtn} onClick={handleClose}>
                <BookOpenCheck size={18} aria-hidden="true" />
                <span>Về thư viện truyện</span>
              </button>
            </div>
          </div>
        ) : isVideoPractice && story.practiceVideoSrc ? (
          <div className={styles.videoTheater}>
            {practiceChapters.length > 0 ? (
              <div
                className={styles.chapterStrip}
                role="group"
                aria-label={`Chọn nhanh ${starCount} ngôi sao thực hành`}
              >
                {practiceChapters.map((chapter) => {
                  const isActive = activeChapterId === chapter.id;
                  return (
                    <button
                      key={chapter.id}
                      type="button"
                      className={`${styles.chapterChip} ${isActive ? styles.chapterChipActive : ''}`}
                      aria-pressed={isActive}
                      onClick={() => handleJumpChapter(chapter.id, chapter.timeSeconds)}
                    >
                      <span className={styles.chapterIcon} aria-hidden="true">
                        {chapter.icon}
                      </span>
                      <span>{chapter.label}</span>
                    </button>
                  );
                })}
              </div>
            ) : null}

            <article className={`${styles.videoCard} ${styles[`tone_${story.accentTone}`]}`}>
              <div className={styles.videoFrame}>
                <video
                  ref={videoRef}
                  className={styles.videoPlayer}
                  src={story.practiceVideoSrc}
                  poster={story.coverImage}
                  controls
                  playsInline
                  preload="metadata"
                  onTimeUpdate={handleVideoTimeUpdate}
                  onEnded={handleCompleteVideo}
                  aria-label={`Video thực hành ${story.title}`}
                />
              </div>

              <div className={styles.videoCaptionBox}>
                <p className={styles.videoCaption}>
                  Bố mẹ bấm <strong>Tạm dừng</strong> ở mỗi nhịp “Chơi cùng An!” hoặc chạm{' '}
                  {starPhrase} phía trên để tập thêm cùng {safeChildName}.
                </p>
              </div>
            </article>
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
          {isVideoPractice ? (
            <button
              type="button"
              className={`${styles.navPrimary} ${styles.videoDoneBtn}`}
              onClick={handleCompleteVideo}
            >
              <CheckCircle2 size={20} aria-hidden="true" />
              <span>Hoàn thành thực hành</span>
            </button>
          ) : (
            <>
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
            </>
          )}
        </footer>
      ) : null}
    </div>
  );
}
