import { useState } from 'react';
import { BookOpen, CheckCircle2, Clock, Film, Layers, Play, Sparkles } from 'lucide-react';
import { DOMAIN_ILLUSTRATIONS } from '@/assets/illustrations';
import { getActivityByMaterialId } from '@/features/activities';
import {
  PROBLEM_DOMAINS,
  RECOMMENDATION_RULES,
  isReferenceOnlyMaterial,
  type ProblemId,
} from '@/features/assessment';
import { Badge, Button, Card, CategoryIcon, Modal } from '@/components/ui';
import { LEARNING_MATERIALS } from '../data/solutions.data';
import type { LearningMaterial } from '../types/solution.types';
import { LearningMaterialDetail } from './LearningMaterialDetail';

export interface SolutionsViewProps {
  selectedProblemIds: ProblemId[];
  viewedMaterialIds: string[];
  onMarkViewed: (materialId: string) => void;
  onStartActivity?: (activityId: string) => void;
  onBack: () => void;
  onNext: () => void;
}

export function SolutionsView({
  selectedProblemIds,
  viewedMaterialIds,
  onMarkViewed,
  onStartActivity,
  onBack,
  onNext,
}: SolutionsViewProps) {
  const [filterProblem, setFilterProblem] = useState<'all' | ProblemId>('all');
  const [showAllCatalog, setShowAllCatalog] = useState(false);
  const [activeMaterial, setActiveMaterial] = useState<LearningMaterial | null>(null);

  const relevantMaterials =
    selectedProblemIds.length > 0 && !showAllCatalog
      ? LEARNING_MATERIALS.filter((item) => selectedProblemIds.includes(item.problemId))
      : showAllCatalog
        ? LEARNING_MATERIALS
        : [];
  const viewedRelevantCount = LEARNING_MATERIALS.filter(
    (item) => selectedProblemIds.includes(item.problemId) && viewedMaterialIds.includes(item.id)
  ).length;
  const relevantTotalCount = LEARNING_MATERIALS.filter((item) =>
    selectedProblemIds.includes(item.problemId)
  ).length;
  const activeFilter =
    filterProblem !== 'all' && !showAllCatalog && !selectedProblemIds.includes(filterProblem)
      ? 'all'
      : filterProblem;
  const visibleMaterials =
    activeFilter === 'all'
      ? relevantMaterials
      : relevantMaterials.filter((item) => item.problemId === activeFilter);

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
            Bước 2: Kho Giải pháp &amp; Học liệu cho Bé
          </h2>
          <p>Video demo ~2 phút theo từng nhóm, các bước thực hành và thẻ hình dễ áp dụng.</p>
        </div>
        <Badge tone="success">
          <CheckCircle2 size={14} aria-hidden="true" />
          Đã xem {viewedRelevantCount}/{relevantTotalCount}
        </Badge>
      </div>

      <div className="step1-selection-banner">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.45rem',
            flexWrap: 'wrap',
            flex: 1,
          }}
        >
          <strong style={{ fontSize: '0.84rem' }}>Đang hiển thị học liệu theo Bước 1:</strong>
          {selectedProblemIds.length === 0 ? (
            <span style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
              Chưa chọn nhóm hỗ trợ nào
            </span>
          ) : (
            selectedProblemIds.map((problemId) => {
              const problem = PROBLEM_DOMAINS.find((p) => p.id === problemId);
              return (
                <Badge key={problemId} tone="info">
                  <CategoryIcon name={problemId} size={13} />
                  {problem?.shortTitle ?? problemId}
                </Badge>
              );
            })
          )}
        </div>
        <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
          {LEARNING_MATERIALS.length > relevantTotalCount ? (
            <Button variant="secondary" onClick={() => setShowAllCatalog((prev) => !prev)}>
              {showAllCatalog ? 'Chỉ xem bài phù hợp' : 'Xem thêm học liệu khác'}
            </Button>
          ) : null}
          <Button variant="secondary" onClick={onBack}>
            Điều chỉnh ở Bước 1
          </Button>
        </div>
      </div>

      <div className="pill-group" role="group" aria-label="Lọc học liệu theo vấn đề">
        <button
          type="button"
          className={`pill-btn ${activeFilter === 'all' ? 'pill-btn--active' : ''}`}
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
              className={`pill-btn ${activeFilter === problemId ? 'pill-btn--active' : ''}`}
              onClick={() => setFilterProblem(problemId)}
            >
              <CategoryIcon name={problemId} size={14} />
              {problem?.shortTitle ?? problemId}
            </button>
          );
        })}
      </div>

      {visibleMaterials.length === 0 ? (
        <Card>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
            Hãy chọn ít nhất 1 nhóm hỗ trợ ở Bước 1 (Đánh giá) để hệ thống gợi ý bộ học liệu phù hợp
            cho bé.
          </p>
          <div>
            <Button onClick={onBack}>Quay lại Bước 1 để chọn nhóm</Button>
          </div>
        </Card>
      ) : null}

      <div className="grid-2">
        {visibleMaterials.map((material) => {
          const problem = PROBLEM_DOMAINS.find((p) => p.id === material.problemId);
          const isViewed = viewedMaterialIds.includes(material.id);
          const linkedActivity = getActivityByMaterialId(material.id);
          const referenceOnly = isReferenceOnlyMaterial(material.id) && !linkedActivity;
          const matchingRule = RECOMMENDATION_RULES.find((rule) =>
            rule.materialIds.includes(material.id)
          );

          return (
            <Card key={material.id} selected={isViewed} className={`domain-${material.problemId}`}>
              <img
                src={DOMAIN_ILLUSTRATIONS[material.problemId]}
                alt={material.title}
                className="material-cover"
              />

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '0.5rem',
                  flexWrap: 'wrap',
                }}
              >
                <Badge tone="info">
                  <CategoryIcon name={material.problemId} size={13} />
                  {problem?.shortTitle ?? material.problemId}
                </Badge>
                <Badge tone={isViewed ? 'success' : referenceOnly ? 'warning' : 'neutral'}>
                  {isViewed ? 'Đã xem' : referenceOnly ? 'Tài liệu tham khảo' : material.methodTag}
                </Badge>
              </div>

              <h3 style={{ fontSize: '1rem', fontWeight: 800 }}>{material.title}</h3>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                {material.summary}
              </p>
              {matchingRule ? (
                <p style={{ fontSize: '0.8rem', color: '#0369a1', fontWeight: 600 }}>
                  Vì sao gợi ý: {matchingRule.rationale}
                </p>
              ) : null}

              <div className="chip-list">
                <span className="chip">
                  <Film
                    size={13}
                    style={{ verticalAlign: 'middle', marginRight: 4 }}
                    aria-hidden="true"
                  />
                  Video {material.video.duration}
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
                  {material.visualCards.length} thẻ hình
                </span>
              </div>

              <div
                style={{
                  marginTop: 'auto',
                  paddingTop: '0.25rem',
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '0.5rem',
                }}
              >
                <Button variant="secondary" onClick={() => handleOpenMaterial(material)}>
                  <Play size={15} aria-hidden="true" />
                  Mở học liệu
                </Button>
                {onStartActivity && getActivityByMaterialId(material.id) ? (
                  <Button onClick={() => onStartActivity(getActivityByMaterialId(material.id)!.id)}>
                    <Sparkles size={15} aria-hidden="true" />
                    Bắt đầu cùng con
                  </Button>
                ) : null}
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
          <>
            {onStartActivity && getActivityByMaterialId(activeMaterial.id) ? (
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '0.75rem',
                  padding: '0.75rem',
                  borderRadius: '0.85rem',
                  background: '#f0f9ff',
                  border: '1.5px solid #bae6fd',
                }}
              >
                <div style={{ fontSize: '0.86rem', fontWeight: 700 }}>
                  Thực hành ngay bài:{' '}
                  <strong>{getActivityByMaterialId(activeMaterial.id)!.title}</strong>
                </div>
                <Button
                  onClick={() => {
                    const activity = getActivityByMaterialId(activeMaterial.id)!;
                    setActiveMaterial(null);
                    onStartActivity(activity.id);
                  }}
                >
                  <Sparkles size={15} aria-hidden="true" />
                  Bắt đầu cùng con
                </Button>
              </div>
            ) : null}
            <LearningMaterialDetail key={activeMaterial.id} material={activeMaterial} />
          </>
        ) : null}
      </Modal>
    </section>
  );
}
