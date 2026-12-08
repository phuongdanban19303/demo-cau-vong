import { useEffect, useState } from 'react';
import { MotionConfig, motion } from 'framer-motion';
import { Bookmark, Check, RotateCcw } from 'lucide-react';
import { Button, Modal, PlayfulSticker } from '@/components/ui';
import { STUDY_TOPICS } from '../data/studyTopics.data';
import type { StudyTopicId } from '../types/solution.types';
import { CuteFunnel3DIcon } from './CuteFunnel3DIcon';

export interface TopicFilterModalProps {
  isOpen: boolean;
  selectedTopics: StudyTopicId[];
  savedOnly: boolean;
  savedCount: number;
  topicCounts: Record<StudyTopicId, number>;
  getPreviewCount: (topics: StudyTopicId[], savedOnly: boolean) => number;
  onApply: (next: { topics: StudyTopicId[]; savedOnly: boolean }) => void;
  onClose: () => void;
}

export function TopicFilterModal({
  isOpen,
  selectedTopics,
  savedOnly,
  savedCount,
  topicCounts,
  getPreviewCount,
  onApply,
  onClose,
}: TopicFilterModalProps) {
  const [draftTopics, setDraftTopics] = useState<StudyTopicId[]>(selectedTopics);
  const [draftSavedOnly, setDraftSavedOnly] = useState<boolean>(savedOnly);

  useEffect(() => {
    if (isOpen) {
      setDraftTopics(selectedTopics);
      setDraftSavedOnly(savedOnly);
    }
  }, [isOpen, selectedTopics, savedOnly]);

  const toggleTopic = (id: StudyTopicId) => {
    setDraftTopics((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const previewCount = getPreviewCount(draftTopics, draftSavedOnly);

  return (
    <Modal
      isOpen={isOpen}
      variant="center"
      title="Lọc theo chủ đề"
      className="topic-filter-modal-dialog"
      onClose={onClose}
    >
      <MotionConfig reducedMotion="user">
        <motion.div
          className="topic-filter-modal-body"
          initial={{ opacity: 0, y: 10, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ type: 'spring', stiffness: 320, damping: 24 }}
        >
          <div className="topic-filter-toolbar">
            <button
              type="button"
              className={`topic-filter-saved-toggle ${draftSavedOnly ? 'is-selected' : ''}`}
              aria-pressed={draftSavedOnly}
              onClick={() => setDraftSavedOnly((prev) => !prev)}
            >
              <span className="topic-filter-saved-toggle__lead">
                <Bookmark size={14} aria-hidden="true" />
                <span>Chỉ xem bài Đã lưu ({savedCount})</span>
              </span>
              <span className="topic-filter-check-pill" aria-hidden="true">
                {draftSavedOnly ? <Check size={11} /> : null}
              </span>
            </button>
            <span className="topic-filter-toolbar__hint" aria-hidden="true">
              <CuteFunnel3DIcon size={17} active={draftTopics.length > 0 || draftSavedOnly} />
              <span>{draftTopics.length > 0 ? `Đã chọn ${draftTopics.length}` : 'Chọn nhiều'}</span>
            </span>
          </div>

          <div
            className="topic-filter-3d-grid"
            role="group"
            aria-label="Chọn một hoặc nhiều chủ đề"
          >
            {STUDY_TOPICS.map((topic) => {
              const isSelected = draftTopics.includes(topic.id);
              const count = topicCounts[topic.id] ?? 0;
              return (
                <motion.button
                  key={topic.id}
                  type="button"
                  whileTap={{ scale: 0.97 }}
                  className={`topic-filter-3d-card ${isSelected ? 'is-selected' : ''}`}
                  aria-pressed={isSelected}
                  onClick={() => toggleTopic(topic.id)}
                >
                  <span className="topic-filter-3d-card__sticker" aria-hidden="true">
                    <PlayfulSticker name={topic.id} size={20} />
                  </span>
                  <span className="topic-filter-3d-card__copy">
                    <strong>{topic.shortTitle}</strong>
                    <span>{count} bài</span>
                  </span>
                  <span className="topic-filter-check-pill" aria-hidden="true">
                    {isSelected ? <Check size={11} /> : null}
                  </span>
                </motion.button>
              );
            })}
          </div>

          <div className="topic-filter-modal-footer">
            <Button
              variant="secondary"
              onClick={() => {
                setDraftTopics([]);
                setDraftSavedOnly(false);
              }}
            >
              <RotateCcw size={14} aria-hidden="true" />
              Xóa chọn
            </Button>
            <Button
              onClick={() => {
                onApply({
                  topics: draftTopics,
                  savedOnly: draftSavedOnly,
                });
                onClose();
              }}
            >
              Áp dụng ({previewCount} bài)
            </Button>
          </div>
        </motion.div>
      </MotionConfig>
    </Modal>
  );
}
