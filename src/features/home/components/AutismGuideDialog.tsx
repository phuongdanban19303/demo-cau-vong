import { useId, useState } from 'react';
import { ChevronDown, ExternalLink } from 'lucide-react';
import { Modal } from '@/components/ui';
import styles from '@/features/home/components/AutismGuideDialog.module.css';
import {
  AUTISM_GUIDE_CHAPTERS,
  AUTISM_GUIDE_REFERENCES,
} from '@/features/home/data/autismGuide.data';

interface AutismGuideDialogProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AutismGuideDialog({ isOpen, onClose }: AutismGuideDialogProps) {
  const guideId = useId();
  const [activeChapter, setActiveChapter] = useState<string | null>(null);

  return (
    <Modal
      isOpen={isOpen}
      title="Hiểu đúng về phổ tự kỷ"
      variant="sheet"
      className={styles.modal}
      onClose={() => {
        setActiveChapter(null);
        onClose();
      }}
    >
      <div className={styles.guide}>
        <p className={styles.intro}>
          Chọn phần bố mẹ muốn đọc. Mỗi phần có một ví dụ trong sinh hoạt.
        </p>
        <div className={styles.chapters}>
          {AUTISM_GUIDE_CHAPTERS.map((chapter) => {
            const isExpanded = activeChapter === chapter.id;
            const panelId = `${guideId}-${chapter.id}`;
            return (
              <section className={styles.chapter} key={chapter.id}>
                <h3>
                  <button
                    type="button"
                    aria-expanded={isExpanded}
                    aria-controls={panelId}
                    onClick={() => setActiveChapter(isExpanded ? null : chapter.id)}
                  >
                    {chapter.title}
                    <ChevronDown size={18} aria-hidden="true" />
                  </button>
                </h3>
                <div className={styles.chapterBody} id={panelId} hidden={!isExpanded}>
                  {chapter.paragraphs.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                  <div className={styles.example}>
                    <strong>Ví dụ ở nhà</strong>
                    <p>{chapter.example}</p>
                  </div>
                </div>
              </section>
            );
          })}
        </div>
        <div className={styles.references}>
          <strong>Nguồn tham khảo</strong>
          {AUTISM_GUIDE_REFERENCES.map((source) => (
            <a key={source.url} href={source.url} target="_blank" rel="noopener noreferrer">
              {source.label}
              <ExternalLink size={14} aria-hidden="true" />
            </a>
          ))}
        </div>
      </div>
    </Modal>
  );
}
