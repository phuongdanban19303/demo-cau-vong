import { MotionConfig, motion } from 'framer-motion';
import { BookOpen, Clock3, PlayCircle, Sparkles } from 'lucide-react';
import { Modal } from '@/components/ui';
import type { SocialStory } from '../types/socialStory.types';
import { ParentTip3DScene } from './ParentTip3DScene';
import styles from './ParentPracticeTipModal.module.css';

export interface ParentPracticeTipModalProps {
  story: SocialStory | null;
  childName: string;
  onClose: () => void;
  onLaunchStory: (story: SocialStory) => void;
}

const DEFAULT_VIDEO_TIPS = [
  'Ngồi ngang tầm mắt cùng con và xem trước 15–20 phút để con làm quen thật êm.',
  'Khi hiện thẻ “Chơi cùng An!”, bố mẹ làm mẫu ngay cùng con ở từng bước.',
  'Có thể bấm Tạm dừng bất cứ lúc nào nếu con muốn tập thêm một nhịp.',
];

const DEFAULT_STATIC_TIPS = [
  'Ngồi ngang tầm mắt, giữ giọng chậm ấm và chỉ tay vào từng tranh.',
  'Không ép con trả lời ngay; chỉ cần con nhìn tranh vài giây đã là tiến bộ.',
  'Có thể bấm nút “Đọc to” trong trình đọc nếu bố mẹ muốn máy đọc mẫu.',
];

export function ParentPracticeTipModal({
  story,
  childName,
  onClose,
  onLaunchStory,
}: ParentPracticeTipModalProps) {
  const isPracticeVideo = Boolean(story?.practiceVideoSrc);
  const tips = story
    ? isPracticeVideo
      ? (story.practiceTips ?? DEFAULT_VIDEO_TIPS)
      : DEFAULT_STATIC_TIPS
    : [];

  const title = story
    ? isPracticeVideo
      ? `Mẹo thực hành: ${story.title}`
      : `Mẹo đọc: ${story.title}`
    : 'Mẹo cho bố mẹ';

  const toneClass = story ? styles[`dialog_${story.accentTone}`] : '';

  return (
    <Modal
      isOpen={Boolean(story)}
      variant="center"
      title={title}
      className={`${styles.dialogBase} ${toneClass}`.trim()}
      onClose={onClose}
    >
      {story ? (
        <MotionConfig reducedMotion="user">
          <div className={styles.body}>
            <div className={styles.stageHero}>
              <ParentTip3DScene storyId={story.id} accentTone={story.accentTone} />
              <span className={styles.stageTopBadge}>
                <Sparkles size={13} aria-hidden="true" />
                <span>{story.categoryLabel}</span>
              </span>
              <span className={styles.stageBottomBadge}>
                {isPracticeVideo
                  ? `Video thực hành • ${story.durationLabel}`
                  : `${story.pages.length} tranh • ${story.durationLabel}`}
              </span>
            </div>

            <motion.div
              className={styles.prepCard}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 320, damping: 24 }}
            >
              <span className={styles.prepTag}>
                <Clock3 size={13} aria-hidden="true" />
                <span>Chuẩn bị cùng {childName}</span>
              </span>
              <p className={styles.prepLead}>{story.parentPrepTip}</p>
            </motion.div>

            <div className={styles.sectionBlock}>
              <div className={styles.sectionHeading}>
                <span>{tips.length} bước đồng hành dịu dàng</span>
              </div>
              <ol className={styles.stepsList}>
                {tips.map((tip, index) => (
                  <motion.li
                    key={tip}
                    data-testid="parent-tip-step-card"
                    className={styles.stepCard}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      type: 'spring',
                      stiffness: 320,
                      damping: 24,
                      delay: index * 0.05,
                    }}
                  >
                    <span
                      className={`${styles.stepOrb} ${styles[`stepOrb_${index % 3}`]}`}
                      aria-hidden="true"
                    >
                      {index + 1}
                    </span>
                    <p className={styles.stepText}>{tip}</p>
                  </motion.li>
                ))}
              </ol>
            </div>

            <div className={styles.ctaStickyWrap}>
              <motion.button
                type="button"
                whileTap={{ scale: 0.985 }}
                className={styles.ctaBtn}
                onClick={() => onLaunchStory(story)}
              >
                {isPracticeVideo ? (
                  <>
                    <PlayCircle size={19} aria-hidden="true" />
                    <span>Xem video thực hành cùng {childName}</span>
                  </>
                ) : (
                  <>
                    <BookOpen size={19} aria-hidden="true" />
                    <span>Mở đọc ngay cùng {childName}</span>
                  </>
                )}
              </motion.button>
            </div>
          </div>
        </MotionConfig>
      ) : null}
    </Modal>
  );
}
