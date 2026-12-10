import { Sparkles } from 'lucide-react';
import type { LearningPathRecommendation } from '../types/learningPath.types';
import { PathGlyph3D } from './PathGlyph3D';
import styles from './LearningPathPage.module.css';

interface PathRecommendStripProps {
  recommendations: readonly LearningPathRecommendation[];
  childName?: string;
  onSelect: (rec: LearningPathRecommendation) => void;
}

export function PathRecommendStrip({
  recommendations,
  childName,
  onSelect,
}: PathRecommendStripProps) {
  if (recommendations.length === 0) return null;
  const trimmedName = childName?.trim();

  return (
    <section className={styles.recommendSection} aria-label="Gợi ý học thêm phù hợp với bé">
      <div className={styles.recommendHeader}>
        <Sparkles size={15} className={styles.recommendedSpark} aria-hidden="true" />
        <h3 className={styles.recommendHeading}>
          {trimmedName ? `Gợi ý thêm cho ${trimmedName}` : 'Gợi ý học thêm'}
        </h3>
      </div>

      <div className={styles.recommendGrid}>
        {recommendations.map((rec) => (
          <button
            key={rec.node.lesson.id}
            type="button"
            className={styles.recommendCard}
            onClick={() => onSelect(rec)}
            aria-label={`Gợi ý thêm: ${rec.node.shortLabel} (${rec.reasonTag})`}
          >
            <span className={`${styles.recommendOrb} ${styles[`tone_${rec.tone}`]}`}>
              <PathGlyph3D glyph={rec.node.glyph} size={28} />
            </span>
            <strong className={styles.recommendLabel}>{rec.node.shortLabel}</strong>
            <span
              className={`${styles.recommendTag} ${
                rec.source === 'checkin' ? styles.recommendTagCheckIn : ''
              }`}
            >
              {rec.reasonTag}
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}
