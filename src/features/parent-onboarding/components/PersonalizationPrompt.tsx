import { useState } from 'react';
import { PROBLEM_DOMAINS } from '@/features/assessment';
import { Button, Modal } from '@/components/ui';
import type { ProblemId } from '@/types/care';

export interface PersonalizationPromptProps {
  isOpen: boolean;
  initialConcerns?: ProblemId[];
  onAccept: (selectedConcerns: ProblemId[]) => void;
  onSnooze: () => void;
  onDismissForever: () => void;
}

export function PersonalizationPrompt({
  isOpen,
  initialConcerns = [],
  onAccept,
  onSnooze,
  onDismissForever,
}: PersonalizationPromptProps) {
  const [draftConcerns, setDraftConcerns] = useState<ProblemId[]>(initialConcerns);

  const toggleConcern = (id: ProblemId) => {
    setDraftConcerns((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <Modal isOpen={isOpen} variant="sheet" title="Muốn nhận gợi ý sát con hơn?" onClose={onSnooze}>
      <div className="personalization-prompt-body">
        <p className="understand-hint">
          Chọn nhanh nhóm bạn đang quan tâm hoặc chuyển thẳng sang Hiểu con (có thể bỏ qua ngay).
        </p>

        <div className="concern-chip-grid" role="group" aria-label="Chọn nhanh mối quan tâm">
          {PROBLEM_DOMAINS.map((domain) => {
            const active = draftConcerns.includes(domain.id);
            return (
              <button
                key={domain.id}
                type="button"
                aria-pressed={active}
                className={`pill-btn pill-btn--sm ${active ? 'pill-btn--active' : ''}`}
                onClick={() => toggleConcern(domain.id)}
              >
                {domain.shortTitle}
              </button>
            );
          })}
        </div>

        <div className="personalization-prompt-actions">
          <Button onClick={() => onAccept(draftConcerns)}>Chia sẻ thêm</Button>
          <Button variant="secondary" onClick={onSnooze}>
            Để sau
          </Button>
          <Button variant="secondary" onClick={onDismissForever}>
            Không hỏi lại
          </Button>
        </div>
      </div>
    </Modal>
  );
}
