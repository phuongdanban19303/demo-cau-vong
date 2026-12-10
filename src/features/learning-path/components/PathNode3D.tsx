import { Check, Play } from 'lucide-react';
import type { LearningPathNode, PathClusterTone } from '../types/learningPath.types';
import { PathGlyph3D } from './PathGlyph3D';
import styles from './LearningPathPage.module.css';

interface PathNode3DProps {
  node: LearningPathNode;
  tone: PathClusterTone;
  onSelect: (node: LearningPathNode) => void;
  buttonRef?: (el: HTMLButtonElement | null) => void;
}

export function PathNode3D({ node, tone, onSelect, buttonRef }: PathNode3DProps) {
  const isCurrent = node.status === 'current';
  const isCompleted = node.status === 'completed';

  return (
    <div className={styles.nodeSlot}>
      {isCurrent ? (
        <span className={styles.currentPill} aria-hidden="true">
          <Play size={11} fill="currentColor" />
          Học tiếp
        </span>
      ) : null}

      <button
        ref={buttonRef}
        type="button"
        className={`${styles.nodeBtn} ${styles[`tone_${tone}`]} ${styles[`status_${node.status}`]}`}
        onClick={() => onSelect(node)}
        aria-label={`${node.shortLabel} — ${
          isCompleted ? 'Đã học' : isCurrent ? 'Bài hiện tại' : 'Sắp tới'
        }`}
        aria-current={isCurrent ? 'step' : undefined}
      >
        {isCurrent ? <span className={styles.currentHalo} aria-hidden="true" /> : null}
        <span className={styles.nodeGloss} aria-hidden="true" />
        <PathGlyph3D glyph={node.glyph} size={34} className={styles.nodeGlyph} />

        {isCompleted ? (
          <span className={styles.completedTick} aria-hidden="true">
            <Check size={13} strokeWidth={3} />
          </span>
        ) : null}
      </button>

      <span className={`${styles.nodeLabel} ${isCurrent ? styles.nodeLabelCurrent : ''}`}>
        {node.shortLabel}
      </span>
    </div>
  );
}
