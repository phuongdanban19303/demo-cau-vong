import { useMemo, useState } from 'react';
import { MotionConfig, motion } from 'framer-motion';
import {
  BookOpen,
  CheckCircle2,
  Film,
  Lightbulb,
  Play,
  PlayCircle,
  Sparkles,
  Star,
} from 'lucide-react';
import { ZdogIcon3D } from '@/components/ui';
import { SOCIAL_STORIES } from '../data/socialStories.data';
import { filterSocialStories } from '../services/socialStoryUtils';
import type { SocialStory, SocialStoryFilter } from '../types/socialStory.types';
import { ParentPracticeTipModal } from './ParentPracticeTipModal';
import { SocialStoryReader } from './SocialStoryReader';
import styles from './SocialStoriesLibrary.module.css';

export interface SocialStoriesLibraryProps {
  childName?: string;
  completedStoryIds?: string[];
  onCompleteStory?: (storyId: string) => void;
}

const FILTER_OPTIONS: Array<{ id: SocialStoryFilter; label: string }> = [
  { id: 'all', label: 'Tất cả' },
  { id: 'sensory', label: 'Giác quan' },
  { id: 'routine', label: 'Sinh hoạt' },
  { id: 'social', label: 'Xã hội' },
];

export function SocialStoriesLibrary({
  childName,
  completedStoryIds = [],
  onCompleteStory,
}: SocialStoriesLibraryProps) {
  const [activeFilter, setActiveFilter] = useState<SocialStoryFilter>('all');
  const [readingStory, setReadingStory] = useState<SocialStory | null>(null);
  const [tipStory, setTipStory] = useState<SocialStory | null>(null);

  const visibleStories = useMemo(
    () => filterSocialStories(SOCIAL_STORIES, activeFilter),
    [activeFilter]
  );

  const completedSet = useMemo(() => new Set(completedStoryIds), [completedStoryIds]);
  const totalStories = SOCIAL_STORIES.length;
  const completedCount = SOCIAL_STORIES.filter((s) => completedSet.has(s.id)).length;
  const allPracticeVideos = SOCIAL_STORIES.every((s) => Boolean(s.practiceVideoSrc));
  const progressPercent = totalStories > 0 ? Math.round((completedCount / totalStories) * 100) : 0;
  const safeChildName = childName?.trim() || 'bé';

  const openStory = (story: SocialStory) => {
    setTipStory(null);
    setReadingStory(story);
  };

  return (
    <MotionConfig reducedMotion="user">
      <section className={styles.wrapper} aria-label="Thư viện Truyện Xã Hội">
        <div className={styles.heroCard}>
          <span className={`${styles.heroOrb} ${styles.heroOrbLeft}`} aria-hidden="true" />
          <span className={`${styles.heroOrb} ${styles.heroOrbRight}`} aria-hidden="true" />

          <div className={styles.heroHeader}>
            <div className={styles.heroBadge}>
              {allPracticeVideos ? (
                <Film size={14} aria-hidden="true" />
              ) : (
                <Sparkles size={14} aria-hidden="true" />
              )}
              <span>{allPracticeVideos ? 'Video Truyện Xã Hội' : 'Truyện Xã Hội 4–5 tranh'}</span>
            </div>
            <span className={styles.progressPill}>
              <Star size={13} className={styles.progressStar} aria-hidden="true" />
              <span>
                {allPracticeVideos
                  ? `Đã xem ${completedCount}/${totalStories} video`
                  : `Đã đọc ${completedCount}/${totalStories} truyện`}
              </span>
            </span>
          </div>

          <div className={styles.heroMainRow}>
            <div className={styles.heroCopy}>
              <h2 className={styles.heroTitle}>Chuẩn bị tâm lý êm dịu cùng {safeChildName}</h2>
              <p className={styles.heroDesc}>
                {allPracticeVideos
                  ? 'Xem video và thực hành cùng con trước 15–30 phút để bé biết điều sắp diễn ra và giữ bình tĩnh.'
                  : 'Đọc trước 15–30 phút để con biết điều gì sắp diễn ra và cách giữ bình tĩnh.'}
              </p>
            </div>

            <div className={styles.heroVisual} aria-hidden="true">
              <div className={styles.heroVisualPedestal}>
                <ZdogIcon3D name="social-video-stage" size={66} interactive />
              </div>
            </div>
          </div>

          <div className={styles.progressTrack} aria-hidden="true">
            <div
              className={styles.progressFill}
              style={{ width: `${Math.max(progressPercent, completedCount > 0 ? 12 : 0)}%` }}
            />
          </div>

          <div
            className={styles.filterRow}
            role="tablist"
            aria-label="Lọc truyện xã hội theo chủ đề"
          >
            {FILTER_OPTIONS.map((option) => {
              const selected = activeFilter === option.id;
              return (
                <motion.button
                  key={option.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  whileTap={{ scale: 0.96 }}
                  className={`${styles.filterChip} ${selected ? styles.filterChipActive : ''}`}
                  onClick={() => setActiveFilter(option.id)}
                >
                  {option.label}
                </motion.button>
              );
            })}
          </div>
        </div>

        <div className={styles.grid}>
          {visibleStories.map((story) => {
            const isCompleted = completedSet.has(story.id);
            const isPracticeVideo = Boolean(story.practiceVideoSrc);
            const chapters = story.practiceChapters ?? [];
            return (
              <article
                key={story.id}
                className={`${styles.storyCard} ${styles[`card_${story.accentTone}`]}`}
              >
                <button
                  type="button"
                  className={styles.coverButton}
                  onClick={() => openStory(story)}
                  aria-label={
                    isPracticeVideo
                      ? `Xem video thực hành ${story.title}`
                      : `Đọc truyện ${story.title}`
                  }
                >
                  <img src={story.coverImage} alt={story.title} className={styles.coverImage} />
                  <span className={styles.coverVignette} aria-hidden="true" />
                  {isPracticeVideo ? (
                    <span className={styles.playOrb3D} aria-hidden="true">
                      <Play size={22} fill="currentColor" className={styles.playOrbIcon} />
                    </span>
                  ) : null}
                  <span className={styles.categoryTag}>{story.categoryLabel}</span>
                  <span className={styles.pageTag}>
                    {isPracticeVideo
                      ? `Video thực hành • ${story.durationLabel}`
                      : `${story.pages.length} tranh • ${story.durationLabel}`}
                  </span>
                  {isCompleted ? (
                    <span className={styles.doneTag}>
                      <CheckCircle2 size={14} aria-hidden="true" />
                      <span>{isPracticeVideo ? 'Đã xem' : 'Đã đọc'}</span>
                    </span>
                  ) : null}
                </button>

                <div className={styles.cardBody}>
                  <h3 className={styles.cardTitle}>{story.title}</h3>
                  <p className={styles.cardSummary}>{story.shortSummary}</p>

                  {isPracticeVideo && chapters.length > 0 ? (
                    <div className={styles.chapterPreviewRow} aria-hidden="true">
                      {chapters.map((chapter) => (
                        <span key={chapter.id} className={styles.chapterPreviewChip}>
                          <span>{chapter.icon}</span>
                          <span>{chapter.label}</span>
                        </span>
                      ))}
                    </div>
                  ) : null}

                  <div className={styles.cardActions}>
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.98 }}
                      className={styles.readBtn}
                      onClick={() => openStory(story)}
                    >
                      {isPracticeVideo ? (
                        <>
                          <PlayCircle size={17} aria-hidden="true" />
                          <span>Xem video thực hành</span>
                        </>
                      ) : (
                        <>
                          <BookOpen size={17} aria-hidden="true" />
                          <span>Đọc cùng con</span>
                        </>
                      )}
                    </motion.button>
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.97 }}
                      className={styles.tipBtn}
                      onClick={() => setTipStory(story)}
                      aria-label={`Mẹo bố mẹ cho truyện ${story.title}`}
                    >
                      <Lightbulb size={16} className={styles.tipBtnIcon} aria-hidden="true" />
                      <span>Mẹo bố mẹ</span>
                    </motion.button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {readingStory ? (
          <SocialStoryReader
            story={readingStory}
            childName={childName}
            onClose={() => setReadingStory(null)}
            onComplete={(storyId) => onCompleteStory?.(storyId)}
          />
        ) : null}

        <ParentPracticeTipModal
          story={tipStory}
          childName={safeChildName}
          onClose={() => setTipStory(null)}
          onLaunchStory={openStory}
        />
      </section>
    </MotionConfig>
  );
}
