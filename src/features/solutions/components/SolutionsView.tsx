import { useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Film,
  Layers,
  Play,
  Sparkles,
} from 'lucide-react';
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

const INITIAL_VISIBLE_LIMIT = 5;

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
  const [showAllItems, setShowAllItems] = useState(false);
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

  const filterProblemIds = showAllCatalog
    ? PROBLEM_DOMAINS.map((domain) => domain.id)
    : selectedProblemIds;
  const activeFilter =
    filterProblem !== 'all' && !filterProblemIds.includes(filterProblem) ? 'all' : filterProblem;
  const visibleMaterials =
    activeFilter === 'all'
      ? relevantMaterials
      : relevantMaterials.filter((item) => item.problemId === activeFilter);

  const shouldCapList =
    activeFilter === 'all' && !showAllCatalog && visibleMaterials.length > INITIAL_VISIBLE_LIMIT;
  const displayedMaterials =
    shouldCapList && !showAllItems
      ? visibleMaterials.slice(0, INITIAL_VISIBLE_LIMIT)
      : visibleMaterials;

  const handleOpenMaterial = (material: LearningMaterial) => {
    setActiveMaterial(material);
    onMarkViewed(material.id);
  };

  return (
    <section aria-label="Giải pháp và học liệu hỗ trợ" className="solutions-view">
      <div className="solutions-header">
        <div className="solutions-header__title-wrap">
          <h2>
            <BookOpen size={20} aria-hidden="true" />
            Bước 2: Kho Giải pháp &amp; Học liệu cho Bé
          </h2>
          <p>Video demo ~2 phút và hướng dẫn thực hành dễ áp dụng cùng con.</p>
        </div>
        <Badge tone="success" className="solutions-viewed-badge">
          <CheckCircle2 size={14} aria-hidden="true" />
          <span>
            Đã xem {viewedRelevantCount}/{relevantTotalCount}
          </span>
        </Badge>
      </div>

      <div className="solutions-context-bar">
        <span className="solutions-context-bar__label">
          {selectedProblemIds.length === 0
            ? 'Chưa chọn nhóm hỗ trợ ở Bước 1'
            : showAllCatalog
              ? `Đang xem toàn bộ kho học liệu (${LEARNING_MATERIALS.length} bài)`
              : `Đang hiển thị học liệu theo Bước 1 (${selectedProblemIds.length} nhóm)`}
        </span>
        <div className="solutions-context-bar__actions">
          {LEARNING_MATERIALS.length > relevantTotalCount ? (
            <Button
              variant="secondary"
              className="solutions-compact-btn"
              onClick={() => setShowAllCatalog((prev) => !prev)}
            >
              {showAllCatalog ? 'Chỉ xem bài phù hợp' : 'Xem thêm học liệu khác'}
            </Button>
          ) : null}
          <Button variant="secondary" className="solutions-compact-btn" onClick={onBack}>
            Điều chỉnh ở Bước 1
          </Button>
        </div>
      </div>

      <div className="solutions-filter-bar" role="group" aria-label="Lọc học liệu theo vấn đề">
        <button
          type="button"
          className={`pill-btn pill-btn--sm solutions-filter-pill ${activeFilter === 'all' ? 'pill-btn--active' : ''}`}
          onClick={() => setFilterProblem('all')}
        >
          Tất cả ({relevantMaterials.length})
        </button>
        {filterProblemIds.map((problemId) => {
          const problem = PROBLEM_DOMAINS.find((p) => p.id === problemId);
          const count = relevantMaterials.filter((item) => item.problemId === problemId).length;
          return (
            <button
              key={problemId}
              type="button"
              className={`pill-btn pill-btn--sm solutions-filter-pill ${activeFilter === problemId ? 'pill-btn--active' : ''}`}
              onClick={() => setFilterProblem(problemId)}
            >
              <CategoryIcon name={problemId} size={13} />
              <span>
                {problem?.shortTitle ?? problemId} ({count})
              </span>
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

      <div className="grid-2 solutions-cards-grid">
        {displayedMaterials.map((material) => {
          const problem = PROBLEM_DOMAINS.find((p) => p.id === material.problemId);
          const isViewed = viewedMaterialIds.includes(material.id);
          const linkedActivity = getActivityByMaterialId(material.id);
          const referenceOnly = isReferenceOnlyMaterial(material.id) && !linkedActivity;
          const matchingRule = RECOMMENDATION_RULES.find((rule) =>
            rule.materialIds.includes(material.id)
          );

          return (
            <Card
              key={material.id}
              selected={isViewed}
              className={`solution-card domain-${material.problemId}`}
            >
              <div className="solution-card__head">
                <img
                  src={DOMAIN_ILLUSTRATIONS[material.problemId]}
                  alt={material.title}
                  className="solution-card__thumb"
                />
                <div className="solution-card__head-info">
                  <div className="solution-card__badges">
                    <Badge tone="info">
                      <CategoryIcon name={material.problemId} size={12} />
                      {problem?.shortTitle ?? material.problemId}
                    </Badge>
                    <Badge tone={isViewed ? 'success' : referenceOnly ? 'warning' : 'neutral'}>
                      {isViewed
                        ? 'Đã xem'
                        : referenceOnly
                          ? 'Tài liệu tham khảo'
                          : material.methodTag}
                    </Badge>
                  </div>
                  <h3 className="solution-card__title">{material.title}</h3>
                  <div className="solution-card__meta">
                    <span>
                      <Film size={12} aria-hidden="true" />
                      Video {material.video.duration}
                    </span>
                    <span>·</span>
                    <span>
                      <Clock size={12} aria-hidden="true" />
                      {material.durationLabel}
                    </span>
                    <span>·</span>
                    <span>
                      <Layers size={12} aria-hidden="true" />
                      {material.visualCards.length} thẻ hình
                    </span>
                  </div>
                </div>
              </div>

              <p className="solution-card__summary">{material.summary}</p>
              {matchingRule ? (
                <p className="solution-card__rationale">Vì sao gợi ý: {matchingRule.rationale}</p>
              ) : null}

              <div className="solution-card__actions">
                <Button variant="secondary" onClick={() => handleOpenMaterial(material)}>
                  <Play size={15} aria-hidden="true" />
                  Mở học liệu
                </Button>
                {onStartActivity && linkedActivity ? (
                  <Button onClick={() => onStartActivity(linkedActivity.id)}>
                    <Sparkles size={15} aria-hidden="true" />
                    Bắt đầu cùng con
                  </Button>
                ) : null}
              </div>
            </Card>
          );
        })}
      </div>

      {shouldCapList ? (
        <Button
          variant="secondary"
          className="solutions-expand-btn"
          aria-expanded={showAllItems}
          onClick={() => setShowAllItems((prev) => !prev)}
        >
          {showAllItems ? (
            <>
              <ChevronUp size={16} aria-hidden="true" />
              Thu gọn bớt
            </>
          ) : (
            <>
              <ChevronDown size={16} aria-hidden="true" />
              Xem thêm {visibleMaterials.length - INITIAL_VISIBLE_LIMIT} học liệu
            </>
          )}
        </Button>
      ) : null}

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
