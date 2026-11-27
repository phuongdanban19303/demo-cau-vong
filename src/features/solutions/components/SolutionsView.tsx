import { useState } from 'react';
import { BookOpen, CheckCircle2, Clock, Film, Layers, Play } from 'lucide-react';
import { PROBLEM_DOMAINS, type ProblemId } from '@/features/assessment';
import { Badge, Button, Card, CategoryIcon, Modal } from '@/components/ui';
import { LEARNING_MATERIALS } from '../data/solutions.data';
import type { LearningMaterial } from '../types/solution.types';
import { LearningMaterialDetail } from './LearningMaterialDetail';

export interface SolutionsViewProps {
  selectedProblemIds: ProblemId[];
  viewedMaterialIds: string[];
  onMarkViewed: (materialId: string) => void;
  onBack: () => void;
  onNext: () => void;
}

export function SolutionsView({
  selectedProblemIds,
  viewedMaterialIds,
  onMarkViewed,
  onBack,
  onNext,
}: SolutionsViewProps) {
  const [filterProblem, setFilterProblem] = useState<'all' | ProblemId>('all');
  const [activeMaterial, setActiveMaterial] = useState<LearningMaterial | null>(null);

  const relevantMaterials = LEARNING_MATERIALS.filter((item) =>
    selectedProblemIds.includes(item.problemId)
  );
  const visibleMaterials =
    filterProblem === 'all'
      ? relevantMaterials
      : relevantMaterials.filter((item) => item.problemId === filterProblem);

  const handleOpenMaterial = (material: LearningMaterial) => {
    setActiveMaterial(material);
    onMarkViewed(material.id);
  };

  return (
    <section
      aria-label="Giải pháp và học liệu hỗ trợ"
      style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}
    >
      <div className="section-header">
        <div>
          <h2>
            <BookOpen size={22} aria-hidden="true" />
            Bước 2: Kho Giải pháp &amp; Học liệu Chuyên sâu
          </h2>
          <p>Video mô phỏng, quy trình Nên/Tránh và bộ thẻ trực quan theo từng vấn đề đã chọn.</p>
        </div>
        <Badge tone="success">
          <CheckCircle2 size={14} aria-hidden="true" />
          Đã xem {viewedMaterialIds.length}/{relevantMaterials.length}
        </Badge>
      </div>

      <div className="pill-group" role="group" aria-label="Lọc học liệu theo vấn đề">
        <button
          type="button"
          className={`pill-btn ${filterProblem === 'all' ? 'pill-btn--active' : ''}`}
          onClick={() => setFilterProblem('all')}
        >
          Tất cả ({relevantMaterials.length})
        </button>
        {selectedProblemIds.map((problemId) => {
          const problem = PROBLEM_DOMAINS.find((p) => p.id === problemId);
          return (
            <button
              key={problemId}
              type="button"
              className={`pill-btn ${filterProblem === problemId ? 'pill-btn--active' : ''}`}
              onClick={() => setFilterProblem(problemId)}
            >
              <CategoryIcon name={problemId} size={14} />
              {problem?.shortTitle ?? problemId}
            </button>
          );
        })}
      </div>

      <div className="grid-2">
        {visibleMaterials.map((material) => {
          const problem = PROBLEM_DOMAINS.find((p) => p.id === material.problemId);
          const isViewed = viewedMaterialIds.includes(material.id);

          return (
            <Card key={material.id} selected={isViewed} className={`domain-${material.problemId}`}>
              <div className="material-thumb">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                  <div className="material-thumb__icon">
                    <CategoryIcon name={material.problemId} size={18} />
                  </div>
                  <div>
                    <div
                      style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--domain-color)' }}
                    >
                      {problem?.shortTitle ?? material.problemId}
                    </div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>
                      {material.methodTag}
                    </div>
                  </div>
                </div>
                <Badge tone={isViewed ? 'success' : 'neutral'}>
                  {isViewed ? 'Đã xem' : `Video ${material.video.duration}`}
                </Badge>
              </div>

              <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>{material.title}</h3>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                {material.summary}
              </p>

              <div className="chip-list">
                <span className="chip">
                  <Film
                    size={13}
                    style={{ verticalAlign: 'middle', marginRight: 4 }}
                    aria-hidden="true"
                  />
                  {material.video.chapters.length} mốc video
                </span>
                <span className="chip">
                  <Clock
                    size={13}
                    style={{ verticalAlign: 'middle', marginRight: 4 }}
                    aria-hidden="true"
                  />
                  {material.durationLabel}
                </span>
                <span className="chip">
                  <Layers
                    size={13}
                    style={{ verticalAlign: 'middle', marginRight: 4 }}
                    aria-hidden="true"
                  />
                  {material.visualCards.length} thẻ trực quan
                </span>
              </div>

              <div style={{ marginTop: 'auto', paddingTop: '0.25rem' }}>
                <Button onClick={() => handleOpenMaterial(material)}>
                  <Play size={15} aria-hidden="true" />
                  Mở học liệu
                </Button>
              </div>
            </Card>
          );
        })}
      </div>

      <div className="step-footer">
        <Button variant="secondary" onClick={onBack}>
          Quay lại Bước 1
        </Button>
        <Button onClick={onNext}>Lên Thời khóa biểu</Button>
      </div>

      <Modal
        isOpen={Boolean(activeMaterial)}
        title={activeMaterial?.title ?? ''}
        onClose={() => setActiveMaterial(null)}
      >
        {activeMaterial ? (
          <LearningMaterialDetail key={activeMaterial.id} material={activeMaterial} />
        ) : null}
      </Modal>
    </section>
  );
}
