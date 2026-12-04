import { useState } from 'react';
import { createPortal } from 'react-dom';
import { MotionConfig, motion } from 'framer-motion';
import {
  ArrowRight,
  BookOpen,
  CalendarRange,
  Check,
  CheckCircle2,
  Sparkles,
  TrendingDown,
  TrendingUp,
  X,
} from 'lucide-react';
import { Badge, Button, Card, Modal } from '@/components/ui';
import { getActivityById, getAgePracticeLessons, PRACTICE_AGE_GROUPS } from '@/features/activities';
import { getAgeGroupLabel } from '@/features/auth';
import type { ChildAgeGroup } from '@/types/care';
import type { PracticeAssessment, PracticeSuggestion } from '../services/practiceLevel';
import styles from './AgePracticeCards.module.css';

export function AgePracticeCatalog({
  level,
  onStartActivity,
}: {
  level: ChildAgeGroup;
  onStartActivity: (activityId: string) => void;
}) {
  return (
    <Card role="region" aria-label="Bài tập theo độ tuổi" className={styles.panel}>
      <div className={styles.heading}>
        <h2>Bài tập theo độ tuổi</h2>
        <Badge tone="info">Mức luyện tập · {getAgeGroupLabel(level)}</Badge>
      </div>
      <div className={styles.lessonGrid}>
        {getAgePracticeLessons(level).map((lesson) => {
          const activity = getActivityById(lesson.activityId);
          return (
            <button
              key={lesson.activityId}
              type="button"
              className={styles.lesson}
              onClick={() => onStartActivity(lesson.activityId)}
            >
              {activity ? <img src={activity.childImage} alt="" /> : null}
              <strong>{lesson.title}</strong>
              <span>{lesson.caption}</span>
            </button>
          );
        })}
      </div>
    </Card>
  );
}

export function ScheduleAgePractice({
  level,
  onOpenChildPractice,
}: {
  level: ChildAgeGroup;
  onOpenChildPractice?: () => void;
}) {
  return (
    <Card role="region" aria-label="Gợi ý lịch tập theo độ tuổi" className={styles.panel}>
      <div className={styles.heading}>
        <div>
          <h2>Gợi ý lịch tập theo độ tuổi</h2>
          <Badge tone="info">Mức luyện tập · {getAgeGroupLabel(level)}</Badge>
        </div>
        {onOpenChildPractice ? (
          <Button variant="secondary" onClick={onOpenChildPractice}>
            <BookOpen size={15} aria-hidden="true" />
            Mở bài tập của con
          </Button>
        ) : null}
      </div>
    </Card>
  );
}

type PromptTone = 'up' | 'down' | 'neutral';

function getPracticePromptText(assessment: PracticeAssessment): {
  title: string;
  reason: string;
  badge: string;
  tone: PromptTone;
} {
  switch (assessment.kind) {
    case 'collecting':
      return {
        title: 'Theo dõi mức luyện tập',
        reason: `Đã tính ${assessment.count}/3 buổi kỹ năng ở mức hiện tại.`,
        badge: `${assessment.count}/3 buổi`,
        tone: 'neutral',
      };
    case 'steady':
      return {
        title: 'Giữ mức luyện tập hiện tại',
        reason: `Trong 3 buổi gần nhất, ${assessment.independentCount} buổi chủ động tốt, ${assessment.promptedCount} buổi làm cùng bố mẹ và ${assessment.notDoneCount} buổi còn khó.`,
        badge: 'Giữ nhịp',
        tone: 'neutral',
      };
    case 'limit':
      return assessment.direction === 'up'
        ? {
            title: 'Con làm tốt ở mức cao nhất',
            reason: 'Con chủ động tốt trong 3 buổi. Tiếp tục luyện ở mức này.',
            badge: 'Mức cao nhất',
            tone: 'up',
          }
        : {
            title: 'Con đang ở mức dễ nhất',
            reason: 'Con còn gặp khó trong 3 buổi. Bố mẹ có thể chia bài thành bước nhỏ hơn.',
            badge: 'Nhịp nhẹ nhàng',
            tone: 'down',
          };
    case 'suggestion':
      return assessment.suggestion.direction === 'up'
        ? {
            title: 'Thử bài khó hơn?',
            reason: 'Con chủ động tốt trong 3 buổi được bố mẹ ghi nhận ở mức này.',
            badge: 'Tăng độ khó',
            tone: 'up',
          }
        : {
            title: 'Thử bài dễ hơn?',
            reason: 'Bố mẹ ghi nhận con còn gặp khó trong 3 buổi ở mức này.',
            badge: 'Giảm độ khó',
            tone: 'down',
          };
  }
}

function resolveFromLevel(
  suggestion: PracticeSuggestion,
  currentLevel?: ChildAgeGroup
): ChildAgeGroup | undefined {
  if (currentLevel) {
    return currentLevel;
  }
  const targetIndex = PRACTICE_AGE_GROUPS.indexOf(suggestion.target);
  return PRACTICE_AGE_GROUPS[targetIndex + (suggestion.direction === 'up' ? -1 : 1)];
}

export function PracticeLevelPrompt({
  assessment,
  currentLevel,
  currentWeek,
  onDismissNotice,
  onReview,
}: {
  assessment: PracticeAssessment;
  currentLevel?: ChildAgeGroup;
  currentWeek?: number;
  onDismissNotice?: () => void;
  onReview: (suggestion: PracticeSuggestion, accept: boolean) => void;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const suggestion = assessment.kind === 'suggestion' ? assessment.suggestion : null;
  const promptMeta = getPracticePromptText(assessment);
  const fromLevel = suggestion ? resolveFromLevel(suggestion, currentLevel) : currentLevel;
  const fromLabel = fromLevel ? getAgeGroupLabel(fromLevel) : undefined;
  const targetLabel = suggestion ? getAgeGroupLabel(suggestion.target) : undefined;
  const weekScopeLabel = currentWeek
    ? `Kể từ Tuần ${currentWeek} trở đi`
    : 'Kể từ tuần học hiện tại trở đi';

  const DirectionIcon =
    suggestion?.direction === 'up'
      ? TrendingUp
      : suggestion?.direction === 'down'
        ? TrendingDown
        : Sparkles;

  const toneClass =
    promptMeta.tone === 'up'
      ? styles.toneUp
      : promptMeta.tone === 'down'
        ? styles.toneDown
        : styles.toneNeutral;

  const cardInner = (
    <Card
      role="region"
      aria-label="Gợi ý điều chỉnh mức luyện tập"
      className={[styles.notice, toneClass, onDismissNotice ? styles.floatingCard : '']
        .filter(Boolean)
        .join(' ')}
    >
      <div className={styles.noticeTop}>
        <motion.span
          className={styles.iconBadge}
          aria-hidden="true"
          animate={{ y: [0, -3, 0], scale: [1, 1.06, 1] }}
          transition={{ duration: 0.9, repeat: 2, repeatDelay: 0.45, ease: 'easeInOut' }}
        >
          <DirectionIcon size={18} />
        </motion.span>

        <div role={onDismissNotice ? 'status' : undefined} className={styles.noticeCopy}>
          <div className={styles.noticeTitleRow}>
            <h2>{promptMeta.title}</h2>
            <span className={styles.directionChip}>{promptMeta.badge}</span>
          </div>
          <p>{promptMeta.reason}</p>
        </div>

        {onDismissNotice ? (
          <button
            type="button"
            className={styles.dismissBtn}
            aria-label="Đóng thông báo luyện tập"
            onClick={onDismissNotice}
          >
            <X size={16} aria-hidden="true" />
          </button>
        ) : null}
      </div>

      {suggestion ? (
        <div className={styles.noticeFooter}>
          {fromLabel && targetLabel ? (
            <div className={styles.levelTrail}>
              <span>{fromLabel}</span>
              <ArrowRight size={13} aria-hidden="true" />
              <strong>{targetLabel}</strong>
            </div>
          ) : (
            <span />
          )}
          <motion.div whileHover={{ y: -1 }} whileTap={{ scale: 0.97 }}>
            <Button
              className={promptMeta.tone === 'up' ? styles.ctaUp : styles.ctaDown}
              onClick={() => setIsOpen(true)}
            >
              Xem gợi ý
              <ArrowRight size={14} aria-hidden="true" />
            </Button>
          </motion.div>
        </div>
      ) : null}
    </Card>
  );

  const floatingOrInline = onDismissNotice ? (
    <MotionConfig reducedMotion="user">
      <motion.div
        className={styles.floatingWrap}
        initial={{ opacity: 0, y: 22, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: 'spring', stiffness: 360, damping: 26, mass: 0.85 }}
      >
        {cardInner}
      </motion.div>
    </MotionConfig>
  ) : (
    <MotionConfig reducedMotion="user">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
      >
        {cardInner}
      </motion.div>
    </MotionConfig>
  );

  return (
    <>
      {onDismissNotice ? createPortal(floatingOrInline, document.body) : floatingOrInline}
      {suggestion ? (
        <Modal
          isOpen={isOpen}
          title={promptMeta.title}
          variant="sheet"
          onClose={() => setIsOpen(false)}
        >
          <MotionConfig reducedMotion="user">
            <div className={styles.confirmSheet}>
              <div className={`${styles.confirmCompareCard} ${toneClass}`}>
                <span className={styles.directionChip}>
                  {suggestion.direction === 'up'
                    ? 'Nâng mức lộ trình gợi ý'
                    : 'Giảm mức lộ trình nhẹ hơn'}
                </span>
                <div className={styles.confirmCompareRow}>
                  <div className={styles.confirmLevelBox}>
                    <small>Mức hiện tại</small>
                    <strong>{fromLabel ?? 'Mức đang tập'}</strong>
                  </div>
                  <motion.div
                    className={styles.confirmArrow}
                    aria-hidden="true"
                    animate={{ x: [0, 4, 0] }}
                    transition={{ duration: 0.9, repeat: 2, repeatDelay: 0.35, ease: 'easeInOut' }}
                  >
                    <ArrowRight size={18} />
                  </motion.div>
                  <div className={`${styles.confirmLevelBox} ${styles.confirmLevelBoxTarget}`}>
                    <small>Mức mới</small>
                    <strong>{targetLabel}</strong>
                  </div>
                </div>
              </div>

              <div className={styles.confirmScopeCard}>
                <div className={styles.confirmScopeItem}>
                  <CalendarRange size={16} aria-hidden="true" />
                  <p>
                    <strong>{weekScopeLabel}</strong>: Các bài gợi ý ở Góc của con và buổi sắp tới
                    trong Lịch tập chuyển sang mức mới.
                  </p>
                </div>
                <div className={styles.confirmScopeItem}>
                  <CheckCircle2 size={16} aria-hidden="true" />
                  <p>
                    <strong>Giữ nguyên buổi đã tập và điểm sao</strong>: Lịch sử thực hành và ví sao
                    hiện tại không bị thay đổi.
                  </p>
                </div>
              </div>

              <div className={styles.confirmActions}>
                <Button
                  variant="secondary"
                  onClick={() => {
                    onReview(suggestion, false);
                    setIsOpen(false);
                  }}
                >
                  Giữ mức hiện tại
                </Button>
                <Button
                  className={promptMeta.tone === 'up' ? styles.ctaUp : styles.ctaDown}
                  onClick={() => {
                    onReview(suggestion, true);
                    setIsOpen(false);
                  }}
                >
                  <Check size={15} aria-hidden="true" />
                  Áp dụng mức mới
                </Button>
              </div>
            </div>
          </MotionConfig>
        </Modal>
      ) : null}
    </>
  );
}
