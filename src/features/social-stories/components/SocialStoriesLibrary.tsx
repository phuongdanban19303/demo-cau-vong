import { useMemo, useState } from 'react';
import { BookOpen, CheckCircle2, Info, PlayCircle, Sparkles } from 'lucide-react';
import { Modal } from '@/components/ui';
import { SOCIAL_STORIES } from '../data/socialStories.data';
import { filterSocialStories } from '../services/socialStoryUtils';
import type { SocialStory, SocialStoryFilter } from '../types/socialStory.types';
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
  const completedCount = SOCIAL_STORIES.filter((s) => completedSet.has(s.id)).length;
  const safeChildName = childName?.trim() || 'bé';

  return (
    <section className={styles.wrapper} aria-label="Thư viện Truyện Xã Hội">
      <div className={styles.heroCard}>
        <div className={styles.heroHeader}>
          <div className={styles.heroBadge}>
            <Sparkles size={15} aria-hidden="true" />
            <span>Truyện Xã Hội 4–5 tranh</span>
          </div>
          <span className={styles.progressPill}>
            Đã đọc {completedCount}/{SOCIAL_STORIES.length} truyện
          </span>
        </div>

        <h2 className={styles.heroTitle}>Chuẩn bị tâm lý êm dịu cùng {safeChildName}</h2>
        <p className={styles.heroDesc}>
          Đọc trước 15–30 phút để con biết điều gì sắp diễn ra và cách giữ bình tĩnh.
        </p>

        <div className={styles.filterRow} role="tablist" aria-label="Lọc truyện xã hội theo chủ đề">
          {FILTER_OPTIONS.map((option) => {
            const selected = activeFilter === option.id;
            return (
              <button
                key={option.id}
                type="button"
                role="tab"
                aria-selected={selected}
                className={`${styles.filterChip} ${selected ? styles.filterChipActive : ''}`}
                onClick={() => setActiveFilter(option.id)}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className={styles.grid}>
        {visibleStories.map((story) => {
          const isCompleted = completedSet.has(story.id);
          const isPracticeVideo = Boolean(story.practiceVideoSrc);
          return (
            <article
              key={story.id}
              className={`${styles.storyCard} ${styles[`card_${story.accentTone}`]}`}
            >
              <button
                type="button"
                className={styles.coverButton}
                onClick={() => setReadingStory(story)}
                aria-label={
                  isPracticeVideo
                    ? `Xem video thực hành ${story.title}`
                    : `Đọc truyện ${story.title}`
                }
              >
                <img src={story.coverImage} alt={story.title} className={styles.coverImage} />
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

                <div className={styles.cardActions}>
                  <button
                    type="button"
                    className={styles.readBtn}
                    onClick={() => setReadingStory(story)}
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
                  </button>
                  <button
                    type="button"
                    className={styles.tipBtn}
                    onClick={() => setTipStory(story)}
                    aria-label={`Mẹo bố mẹ cho truyện ${story.title}`}
                  >
                    <Info size={16} aria-hidden="true" />
                    <span>Mẹo bố mẹ</span>
                  </button>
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

      <Modal
        isOpen={Boolean(tipStory)}
        title={
          tipStory
            ? tipStory.practiceVideoSrc
              ? `Mẹo thực hành: ${tipStory.title}`
              : `Mẹo đọc: ${tipStory.title}`
            : 'Mẹo cho bố mẹ'
        }
        onClose={() => setTipStory(null)}
      >
        {tipStory ? (
          <div className={styles.tipModalBody}>
            <p className={styles.tipLead}>{tipStory.parentPrepTip}</p>
            {tipStory.practiceVideoSrc ? (
              <ul className={styles.tipList}>
                <li>Ngồi ngang tầm mắt cùng con và xem trước 1–2 lần trước khi đi cắt tóc thật.</li>
                <li>
                  Khi hiện thẻ “Chơi cùng An!”, bố mẹ làm mẫu ngay cùng con (vẫy tay, khoác khăn,
                  giơ tay dừng, đếm 1–2–3).
                </li>
                <li>Có thể bấm Tạm dừng bất cứ lúc nào nếu con muốn tập thêm một nhịp.</li>
              </ul>
            ) : (
              <ul className={styles.tipList}>
                <li>Ngồi ngang tầm mắt, giữ giọng chậm ấm và chỉ tay vào từng tranh.</li>
                <li>Không ép con trả lời ngay; chỉ cần con nhìn tranh vài giây đã là tiến bộ.</li>
                <li>Có thể bấm nút “Đọc to” trong trình đọc nếu bố mẹ muốn máy đọc mẫu.</li>
              </ul>
            )}
            <button
              type="button"
              className={styles.modalReadBtn}
              onClick={() => {
                const target = tipStory;
                setTipStory(null);
                setReadingStory(target);
              }}
            >
              {tipStory.practiceVideoSrc ? (
                <>
                  <PlayCircle size={17} aria-hidden="true" />
                  <span>Xem video thực hành cùng {safeChildName}</span>
                </>
              ) : (
                <>
                  <BookOpen size={17} aria-hidden="true" />
                  <span>Mở đọc ngay cùng {safeChildName}</span>
                </>
              )}
            </button>
          </div>
        ) : null}
      </Modal>
    </section>
  );
}
