import {
  BookOpen,
  CheckCircle2,
  Clock,
  FastForward,
  HelpCircle,
  Play,
  Sparkles,
  Video,
  X,
} from 'lucide-react';
import { useEffect } from 'react';
import type { LearningPathNode, PathClusterTone } from '../types/learningPath.types';
import { PathGlyph3D } from './PathGlyph3D';
import styles from './LearningPathPage.module.css';

interface PathLessonSheetProps {
  node: LearningPathNode | null;
  tone: PathClusterTone;
  clusterTitle: string;
  onClose: () => void;
  onStartLesson: (node: LearningPathNode) => void;
  onSkipLesson?: (node: LearningPathNode) => void;
}

export function PathLessonSheet({
  node,
  tone,
  clusterTitle,
  onClose,
  onStartLesson,
  onSkipLesson,
}: PathLessonSheetProps) {
  useEffect(() => {
    if (!node) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [node, onClose]);

  if (!node) return null;

  const isCompleted = node.status === 'completed';
  const isSkipped = node.status === 'skipped';

  return (
    <div
      className={styles.sheetBackdrop}
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        className={`${styles.sheetCard} ${styles[`sheetTone_${tone}`]}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="learning-path-sheet-title"
      >
        <button type="button" className={styles.sheetCloseBtn} onClick={onClose} aria-label="Đóng">
          <X size={18} />
        </button>

        <div className={styles.sheetHero}>
          <div className={`${styles.sheetIconOrb} ${styles[`tone_${tone}`]}`}>
            <PathGlyph3D glyph={node.glyph} size={42} />
          </div>
          <div className={styles.sheetHeroText}>
            <span className={styles.sheetClusterTag}>{clusterTitle}</span>
            <h3 id="learning-path-sheet-title" className={styles.sheetTitle}>
              {node.lesson.title}
            </h3>
            <div className={styles.sheetMetaRow}>
              <span className={styles.sheetMetaPill}>
                <Clock size={13} aria-hidden="true" />
                {node.lesson.durationLabel}
              </span>
              {node.fitReason ? (
                <span className={styles.sheetFitPill}>
                  <Sparkles size={13} aria-hidden="true" />
                  {node.fitReason}
                </span>
              ) : null}
            </div>
          </div>
        </div>

        <div className={styles.sheetProgressRow} aria-label="Tiến độ bài học">
          <span
            className={`${styles.sheetStepChip} ${node.videoDone ? styles.sheetStepChipDone : ''}`}
          >
            {node.videoDone ? <CheckCircle2 size={14} /> : <Video size={14} />}
            Video
          </span>
          <span
            className={`${styles.sheetStepChip} ${node.readingDone ? styles.sheetStepChipDone : ''}`}
          >
            {node.readingDone ? <CheckCircle2 size={14} /> : <BookOpen size={14} />}
            Đọc
          </span>
          <span
            className={`${styles.sheetStepChip} ${node.quizDone ? styles.sheetStepChipDone : ''}`}
          >
            {node.quizDone ? <CheckCircle2 size={14} /> : <HelpCircle size={14} />}
            Quiz
          </span>
        </div>

        <button
          type="button"
          className={styles.sheetPrimaryBtn}
          onClick={() => onStartLesson(node)}
        >
          <Play size={18} fill="currentColor" aria-hidden="true" />
          <span>{isCompleted ? 'Ôn lại bài học' : 'Học ngay'}</span>
        </button>

        {!isCompleted && onSkipLesson ? (
          <button type="button" className={styles.sheetSkipBtn} onClick={() => onSkipLesson(node)}>
            <FastForward size={15} aria-hidden="true" />
            <span>{isSkipped ? 'Bỏ đánh dấu · Học lại bài này' : 'Con đã làm tốt · Bỏ qua'}</span>
          </button>
        ) : null}
      </div>
    </div>
  );
}
