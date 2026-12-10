import { ArrowRight, Sparkles, Star } from 'lucide-react';
import mascotExploreImg from '@/assets/illustrations/learning-path/mascot-explore.jpg';
import styles from './LearningPathPage.module.css';

export interface LearningPathEntryCardProps {
  childName?: string;
  completedCount: number;
  totalCount: number;
  nextClusterTitle?: string;
  nextLessonLabel?: string;
  variant?: 'home' | 'compact';
  onOpen: () => void;
}

export function LearningPathEntryCard({
  childName,
  completedCount,
  totalCount,
  nextClusterTitle,
  nextLessonLabel,
  variant = 'home',
  onOpen,
}: LearningPathEntryCardProps) {
  const safeTotal = Math.max(1, totalCount);
  const progressPct = Math.min(100, Math.round((completedCount / safeTotal) * 100));
  const trimmedName = childName?.trim();

  if (variant === 'compact') {
    return (
      <button
        type="button"
        className={styles.entryCompactCard}
        onClick={onOpen}
        aria-label="Mở bản đồ Cây Lộ Trình học tập"
      >
        <img src={mascotExploreImg} alt="" className={styles.entryCompactMascot} />
        <div className={styles.entryCompactBody}>
          <span className={styles.entryCompactTitle}>
            <Sparkles size={14} aria-hidden="true" />
            Cây Lộ Trình {trimmedName ? `của ${trimmedName}` : '3D'}
          </span>
          <span className={styles.entryCompactSub}>
            {nextLessonLabel ? `Tiếp: ${nextLessonLabel}` : `${completedCount}/${totalCount} bài`}
          </span>
        </div>
        <span className={styles.entryCompactArrow} aria-hidden="true">
          <ArrowRight size={17} />
        </span>
      </button>
    );
  }

  return (
    <button
      type="button"
      className={styles.entryHomeCard}
      onClick={onOpen}
      aria-label="Mở Cây Lộ Trình học tập cho bố mẹ"
    >
      <div className={styles.entryHomeVisual}>
        <img src={mascotExploreImg} alt="" className={styles.entryHomeMascot} />
      </div>

      <div className={styles.entryHomeContent}>
        <div className={styles.entryHomeTopRow}>
          <span className={styles.entryHomeBadge}>
            <Star size={12} fill="currentColor" aria-hidden="true" />
            {completedCount}/{totalCount}
          </span>
          {nextClusterTitle ? (
            <span className={styles.entryHomeCluster}>{nextClusterTitle}</span>
          ) : null}
        </div>

        <strong className={styles.entryHomeTitle}>
          {trimmedName ? `Cây lộ trình của ${trimmedName}` : 'Cây lộ trình đồng hành'}
        </strong>

        {nextLessonLabel ? (
          <span className={styles.entryHomeNext}>Tiếp theo: {nextLessonLabel}</span>
        ) : null}

        <div className={styles.entryHomeProgressTrack} aria-hidden="true">
          <span className={styles.entryHomeProgressFill} style={{ width: `${progressPct}%` }} />
        </div>
      </div>

      <span className={styles.entryHomeCta} aria-hidden="true">
        <ArrowRight size={18} />
      </span>
    </button>
  );
}
