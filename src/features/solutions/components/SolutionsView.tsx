import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Award,
  Bookmark,
  BookmarkCheck,
  BookOpen,
  CheckCircle2,
  Clock,
  Film,
  HelpCircle,
  Play,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sparkles,
  X,
} from 'lucide-react';
import { DOMAIN_ILLUSTRATIONS } from '@/assets/illustrations';
import { getActivityByMaterialId } from '@/features/activities';
import { PROBLEM_DOMAINS, isReferenceOnlyMaterial, type ProblemId } from '@/features/assessment';
import {
  AnimatedSceneBanner,
  Badge,
  Button,
  Card,
  CategoryIcon,
  ImeInput,
  Modal,
} from '@/components/ui';
import type { AutismSupportLevel, ChildAgeGroup, ChildCapabilities } from '@/types/care';
import type { MaterialFeedbackValue } from '@/types/parentJourney';
import {
  LEARNING_MATERIALS,
  MATERIAL_VIDEO_TESTS,
  getMaterialCardCopy,
} from '../data/solutions.data';
import { evaluateMaterialSuitability, getChildFocusTags } from '../services/materialSuitability';
import type { LearningMaterial, SolutionsContext } from '../types/solution.types';
import { LearningMaterialDetail } from './LearningMaterialDetail';

export interface SolutionsRoadmapPayload {
  problemIds: ProblemId[];
  materialIds: string[];
}

export type SolutionsFilterKey = 'suitable' | 'all' | 'saved' | ProblemId;

export interface SolutionsViewProps {
  context?: SolutionsContext;
  selectedProblemIds: ProblemId[];
  observedSymptoms?: string[];
  selectedGoalIds?: string[];
  childAgeGroup?: ChildAgeGroup;
  autismSupportLevel?: AutismSupportLevel;
  capabilities?: ChildCapabilities;
  hasConfirmedCapabilities?: boolean;
  hasCompletedTrainingSurvey?: boolean;
  childName?: string;
  viewedMaterialIds: string[];
  completedVideoIds?: string[];
  passedMaterialQuizIds?: string[];
  savedMaterialIds?: string[];
  materialFeedback?: Record<string, MaterialFeedbackValue>;
  initialFilterProblem?: SolutionsFilterKey;
  onMarkViewed: (materialId: string) => void;
  onMarkVideoCompleted?: (materialId: string) => void;
  onPassVideoQuiz?: (materialId: string) => void;
  onToggleSaved?: (materialId: string) => void;
  onMaterialFeedback?: (materialId: string, value: MaterialFeedbackValue) => void;
  onRequestPersonalization?: () => void;
  onMaterialClose?: (meta: { materialId: string; completed: boolean }) => void;
  onBuildRoadmap?: (payload: SolutionsRoadmapPayload) => void;
  onStartActivity?: (activityId: string) => void;
  onBack: () => void;
  onNext: () => void;
}

/**
 * Full 22-material parent learning library with child-specific suitability filtering
 * and unified mobile-first views across library, detail, demo playback, and quiz.
 */
export function SolutionsView({
  context = 'personalized',
  selectedProblemIds,
  observedSymptoms = [],
  selectedGoalIds = [],
  childAgeGroup,
  autismSupportLevel,
  capabilities,
  hasConfirmedCapabilities = false,
  hasCompletedTrainingSurvey = false,
  childName,
  viewedMaterialIds,
  completedVideoIds = [],
  passedMaterialQuizIds = [],
  savedMaterialIds = [],
  materialFeedback = {},
  initialFilterProblem = 'all',
  onMarkViewed,
  onMarkVideoCompleted,
  onPassVideoQuiz,
  onToggleSaved,
  onMaterialFeedback,
  onRequestPersonalization,
  onMaterialClose,
  onBuildRoadmap,
  onStartActivity,
  onBack,
  onNext,
}: SolutionsViewProps) {
  const childDisplayName = childName?.trim() || 'bé';
  const matchInput = {
    selectedProblemIds,
    observedSymptoms,
    selectedGoalIds,
    capabilities,
    autismSupportLevel,
    childAgeGroup,
    materialFeedback,
    childName: childDisplayName,
  };

  const suitabilityById = new Map(
    LEARNING_MATERIALS.map((item) => [item.id, evaluateMaterialSuitability(item, matchInput)])
  );
  const suitableMaterials = LEARNING_MATERIALS.filter(
    (item) => suitabilityById.get(item.id)?.isSuitable
  );
  const hasSuitableTab = context === 'personalized' || suitableMaterials.length > 0;

  const resolveInitialFilter = (requested: SolutionsFilterKey): SolutionsFilterKey => {
    if (requested !== 'all') {
      return requested;
    }
    if (context === 'personalized' && suitableMaterials.length > 0) {
      return 'suitable';
    }
    return 'all';
  };

  const [filterProblem, setFilterProblem] = useState<SolutionsFilterKey>(() =>
    resolveInitialFilter(initialFilterProblem)
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [localCompletedIds, setLocalCompletedIds] = useState<string[]>([]);
  const [localPassedIds, setLocalPassedIds] = useState<string[]>([]);
  const [activeMaterial, setActiveMaterial] = useState<LearningMaterial | null>(null);
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  useEffect(() => {
    setFilterProblem(
      initialFilterProblem !== 'all'
        ? initialFilterProblem
        : context === 'personalized' && suitableMaterials.length > 0
          ? 'suitable'
          : 'all'
    );
  }, [initialFilterProblem, context, suitableMaterials.length]);

  const completedVideoSet = new Set([...completedVideoIds, ...localCompletedIds]);
  const passedQuizSet = new Set([...passedMaterialQuizIds, ...localPassedIds]);
  const savedSet = new Set(savedMaterialIds);

  const sortedMaterials = [...LEARNING_MATERIALS].sort((a, b) => {
    const scoreA = suitabilityById.get(a.id)?.score ?? 0;
    const scoreB = suitabilityById.get(b.id)?.score ?? 0;
    return scoreB - scoreA;
  });

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const visibleMaterials = sortedMaterials.filter((item) => {
    const suitability = suitabilityById.get(item.id);
    if (filterProblem === 'suitable') {
      if (!suitability?.isSuitable) {
        return false;
      }
    } else if (filterProblem === 'saved') {
      if (!savedSet.has(item.id)) {
        return false;
      }
    } else if (filterProblem !== 'all' && item.problemId !== filterProblem) {
      return false;
    }

    if (!normalizedQuery) {
      return true;
    }
    const cardCopy = getMaterialCardCopy(item);
    const domain = PROBLEM_DOMAINS.find((d) => d.id === item.problemId);
    const haystack = [
      item.title,
      item.summary,
      cardCopy.displayTitle,
      cardCopy.shortDescription,
      suitability?.fitSummaryText ?? '',
      item.methodTag,
      domain?.shortTitle ?? '',
      ...(domain?.symptoms ?? []),
      ...item.steps,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(normalizedQuery);
  });

  const handleOpenMaterial = (material: LearningMaterial) => {
    setQuizAnswers({});
    setQuizSubmitted(false);
    setActiveMaterial(material);
    onMarkViewed(material.id);
  };

  const handleCloseActiveMaterial = () => {
    if (activeMaterial) {
      onMaterialClose?.({
        materialId: activeMaterial.id,
        completed: completedVideoSet.has(activeMaterial.id),
      });
    }
    setActiveMaterial(null);
    setQuizAnswers({});
    setQuizSubmitted(false);
  };

  const handleCompleteVideo = (materialId: string) => {
    setLocalCompletedIds((prev) => (prev.includes(materialId) ? prev : [...prev, materialId]));
    onMarkVideoCompleted?.(materialId);
  };

  const activeQuizQuestions = activeMaterial ? (MATERIAL_VIDEO_TESTS[activeMaterial.id] ?? []) : [];
  const isActiveVideoCompleted = activeMaterial ? completedVideoSet.has(activeMaterial.id) : false;
  const isActiveQuizPassed = activeMaterial ? passedQuizSet.has(activeMaterial.id) : false;
  const allQuestionsAnswered =
    activeQuizQuestions.length > 0 &&
    activeQuizQuestions.every((_, idx) => typeof quizAnswers[idx] === 'number');
  const quizCorrectCount = activeQuizQuestions.reduce(
    (sum, q, idx) => (quizAnswers[idx] === q.correctIndex ? sum + 1 : sum),
    0
  );

  const handleSubmitQuiz = () => {
    if (!activeMaterial || !allQuestionsAnswered) {
      return;
    }
    setQuizSubmitted(true);
    if (quizCorrectCount === activeQuizQuestions.length) {
      setLocalPassedIds((prev) =>
        prev.includes(activeMaterial.id) ? prev : [...prev, activeMaterial.id]
      );
      onPassVideoQuiz?.(activeMaterial.id);
    }
  };

  const handleRetryQuiz = () => {
    setQuizAnswers({});
    setQuizSubmitted(false);
  };

  const studiedMaterials = LEARNING_MATERIALS.filter(
    (m) =>
      completedVideoSet.has(m.id) || passedQuizSet.has(m.id) || viewedMaterialIds.includes(m.id)
  );

  const handleTriggerPersonalizedAction = () => {
    if (context === 'discovery') {
      onRequestPersonalization?.();
      return;
    }
    if (onBuildRoadmap) {
      const studiedMaterialIds = Array.from(
        new Set([
          ...Array.from(passedQuizSet),
          ...Array.from(completedVideoSet),
          ...viewedMaterialIds,
        ])
      );
      if (selectedProblemIds.length > 0) {
        onBuildRoadmap({
          problemIds: selectedProblemIds,
          materialIds: studiedMaterialIds,
        });
        return;
      }
    }
    if (onRequestPersonalization) {
      onRequestPersonalization();
      return;
    }
    onNext();
  };

  const focusTags = getChildFocusTags(matchInput);
  const recommendationBasisLabel =
    selectedProblemIds.length > 0 || observedSymptoms.length > 0 || selectedGoalIds.length > 0
      ? hasConfirmedCapabilities
        ? 'Theo thông tin đã chia sẻ'
        : 'Theo mối quan tâm'
      : 'Khám phá';
  const activeSuitability = activeMaterial ? suitabilityById.get(activeMaterial.id) : undefined;

  return (
    <section aria-label="Giải pháp và học liệu hỗ trợ" className="solutions-view">
      <Card className="solutions-hero-card">
        <div className="solutions-header">
          <div className="solutions-header__lead">
            <div className="solutions-header__title-wrap">
              <div className="solutions-header__top-row">
                <h2>
                  <BookOpen size={18} aria-hidden="true" />
                  Thư viện Học liệu
                </h2>
                <Badge tone={selectedProblemIds.length > 0 ? 'success' : 'info'}>
                  {recommendationBasisLabel}
                </Badge>
              </div>
              {observedSymptoms.length > 0 || selectedProblemIds.length > 0 ? (
                <p className="solutions-header__sub">
                  Ưu tiên theo dấu hiệu &amp; nhu cầu của {childDisplayName}.
                </p>
              ) : null}
            </div>
            <AnimatedSceneBanner scene="library" compact />
          </div>
          <div className="solutions-progress-badges">
            <Badge tone="info">
              <CheckCircle2 size={13} aria-hidden="true" />
              <span>
                Đã học {completedVideoSet.size}/{LEARNING_MATERIALS.length} bài
              </span>
            </Badge>
            <Badge tone="success" className="solutions-viewed-badge">
              <Award size={13} aria-hidden="true" />
              <span>
                Củng cố {passedQuizSet.size}/{LEARNING_MATERIALS.length}
              </span>
            </Badge>
          </div>
        </div>

        <div className="solutions-controls">
          <div className="solutions-search-row">
            <div className="solutions-search-box">
              <Search size={15} color="#64748b" aria-hidden="true" />
              <ImeInput
                type="text"
                className="solutions-search-input"
                aria-label="Tìm học liệu theo vấn đề"
                placeholder="Tìm học liệu theo chủ đề hoặc từ khóa..."
                value={searchQuery}
                onValueChange={setSearchQuery}
              />
              {searchQuery.trim().length > 0 ? (
                <button
                  type="button"
                  className="solutions-search-clear"
                  aria-label="Xóa từ khóa tìm kiếm"
                  onClick={() => setSearchQuery('')}
                >
                  <X size={14} aria-hidden="true" />
                </button>
              ) : null}
            </div>
          </div>

          <div className="solutions-filter-bar" role="group" aria-label="Lọc học liệu theo vấn đề">
            {hasSuitableTab ? (
              <button
                type="button"
                className={`pill-btn pill-btn--sm solutions-filter-pill solutions-filter-pill--suitable ${
                  filterProblem === 'suitable' ? 'pill-btn--active' : ''
                }`}
                onClick={() => setFilterProblem('suitable')}
              >
                <Sparkles size={13} aria-hidden="true" />
                <span>
                  Phù hợp với {childDisplayName} ({suitableMaterials.length})
                </span>
              </button>
            ) : null}

            <button
              type="button"
              className={`pill-btn pill-btn--sm solutions-filter-pill ${filterProblem === 'all' ? 'pill-btn--active' : ''}`}
              onClick={() => setFilterProblem('all')}
            >
              Tất cả ({LEARNING_MATERIALS.length})
            </button>
            <button
              type="button"
              className={`pill-btn pill-btn--sm solutions-filter-pill ${filterProblem === 'saved' ? 'pill-btn--active' : ''}`}
              onClick={() => setFilterProblem('saved')}
            >
              <Bookmark size={13} aria-hidden="true" />
              <span>Đã lưu ({savedSet.size})</span>
            </button>
            {PROBLEM_DOMAINS.map((problem) => {
              const count = LEARNING_MATERIALS.filter(
                (item) => item.problemId === problem.id
              ).length;
              return (
                <button
                  key={problem.id}
                  type="button"
                  className={`pill-btn pill-btn--sm solutions-filter-pill ${filterProblem === problem.id ? 'pill-btn--active' : ''}`}
                  onClick={() => setFilterProblem(problem.id)}
                >
                  <CategoryIcon name={problem.id} size={13} />
                  <span>
                    {problem.shortTitle} ({count})
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {filterProblem === 'suitable' && focusTags.length > 0 ? (
          <div className="solutions-focus-strip" aria-label="Dấu hiệu đang dùng để lọc">
            <div className="solutions-focus-strip__top">
              <strong>Đang lọc cho {childDisplayName}:</strong>
              {onRequestPersonalization ? (
                <button
                  type="button"
                  className="solutions-focus-edit-btn"
                  onClick={onRequestPersonalization}
                >
                  <SlidersHorizontal size={12} aria-hidden="true" />
                  Điều chỉnh hồ sơ
                </button>
              ) : null}
            </div>
            <div className="solutions-focus-tags">
              {focusTags.map((tag) => (
                <span key={tag} className="solutions-focus-tag">
                  {tag}
                </span>
              ))}
            </div>
          </div>
        ) : null}
      </Card>

      {visibleMaterials.length === 0 ? (
        <Card className="solutions-empty-card">
          <p className="solutions-empty-card__text">
            {filterProblem === 'suitable'
              ? `Chưa có bài lọc riêng nào cho ${childDisplayName}. Bố mẹ hãy cập nhật hồ sơ hoặc xem toàn bộ 22 học liệu.`
              : 'Không tìm thấy học liệu phù hợp bộ lọc hiện tại.'}
          </p>
          <div className="solutions-empty-card__actions">
            <Button
              variant="secondary"
              onClick={() => {
                setFilterProblem('all');
                setSearchQuery('');
              }}
            >
              Xóa bộ lọc
            </Button>
            {filterProblem === 'suitable' && onRequestPersonalization ? (
              <Button onClick={onRequestPersonalization}>
                <Sparkles size={15} aria-hidden="true" />
                Cập nhật hồ sơ bé
              </Button>
            ) : null}
          </div>
        </Card>
      ) : null}

      <div className="solutions-cards-grid">
        {visibleMaterials.map((material) => {
          const problem = PROBLEM_DOMAINS.find((p) => p.id === material.problemId);
          const cardCopy = getMaterialCardCopy(material);
          const isViewed = viewedMaterialIds.includes(material.id);
          const isCompleted = completedVideoSet.has(material.id);
          const isPassed = passedQuizSet.has(material.id);
          const isSaved = savedSet.has(material.id);
          const linkedActivity = getActivityByMaterialId(material.id);
          const referenceOnly = isReferenceOnlyMaterial(material.id) && !linkedActivity;
          const suitability = suitabilityById.get(material.id);

          const statusLabel = isPassed
            ? 'Đã qua câu hỏi'
            : isCompleted
              ? 'Đã học'
              : isViewed
                ? 'Đang học'
                : referenceOnly
                  ? 'Tài liệu tham khảo'
                  : material.methodTag;

          const statusTone = isPassed
            ? 'success'
            : isCompleted || isViewed || referenceOnly
              ? 'warning'
              : 'neutral';

          const itemFeedback = materialFeedback[material.id];

          return (
            <Card
              key={material.id}
              selected={isPassed}
              className={`solution-card cartoon-card domain-${material.problemId} ${
                itemFeedback === 'not-relevant' ? 'solution-card--not-relevant' : ''
              }`}
            >
              <div className="solution-card__head">
                <img
                  src={DOMAIN_ILLUSTRATIONS[material.problemId]}
                  alt={cardCopy.displayTitle}
                  className="solution-card__thumb"
                />
                <div className="solution-card__head-info">
                  <div className="solution-card__badges">
                    <Badge tone="info">
                      <CategoryIcon name={material.problemId} size={11} />
                      {problem?.shortTitle ?? material.problemId}
                    </Badge>
                    <Badge tone={statusTone}>{statusLabel}</Badge>
                    {itemFeedback === 'relevant' ? <Badge tone="success">Gần nhu cầu</Badge> : null}
                    {itemFeedback === 'not-relevant' ? (
                      <Badge tone="neutral">Chưa phù hợp</Badge>
                    ) : null}
                    {itemFeedback === 'unsure' ? <Badge tone="warning">Chưa rõ</Badge> : null}
                  </div>
                  <h3 className="solution-card__title">{cardCopy.displayTitle}</h3>
                  <div className="solution-card__meta">
                    <span className="solution-card__meta-item">
                      <Film size={11} aria-hidden="true" />
                      Bài minh họa
                    </span>
                    <span className="solution-card__meta-item" aria-hidden="true">
                      ·
                    </span>
                    <span className="solution-card__meta-item">
                      <Clock size={11} aria-hidden="true" />
                      {material.durationLabel}
                    </span>
                  </div>
                </div>
              </div>

              <p className="solution-card__summary">{cardCopy.shortDescription}</p>

              {suitability?.isSuitable ? (
                <div
                  className={`solution-card__suitability ${
                    suitability.matchedSymptoms.length > 0 ? 'solution-card__symptom-match' : ''
                  }`.trim()}
                >
                  <Sparkles size={14} aria-hidden="true" />
                  <span>
                    {suitability.matchedSymptoms.length > 0 ? (
                      <>
                        <strong>Phù hợp · Khớp dấu hiệu của {childDisplayName}:</strong>{' '}
                        {suitability.matchedSymptoms.join(', ')}
                        {suitability.fitSummaryText.includes(' · ')
                          ? ` · ${suitability.fitSummaryText.split(' · ').slice(1).join(' · ')}`
                          : ''}
                      </>
                    ) : (
                      <>
                        <strong>Phù hợp với {childDisplayName}:</strong>{' '}
                        {suitability.fitSummaryText}
                      </>
                    )}
                  </span>
                </div>
              ) : null}

              <div className="solution-card__actions">
                <Button
                  variant="secondary"
                  className="solution-card__action-btn"
                  onClick={() => handleOpenMaterial(material)}
                >
                  <Play size={14} aria-hidden="true" />
                  Mở học liệu
                </Button>
                {onToggleSaved ? (
                  <Button
                    variant="secondary"
                    className="solution-card__save-btn"
                    aria-label={`${isSaved ? 'Bỏ lưu' : 'Lưu'}: ${cardCopy.displayTitle}`}
                    aria-pressed={isSaved}
                    onClick={() => onToggleSaved(material.id)}
                  >
                    {isSaved ? (
                      <BookmarkCheck size={14} aria-hidden="true" />
                    ) : (
                      <Bookmark size={14} aria-hidden="true" />
                    )}
                    <span>{isSaved ? 'Đã lưu' : 'Lưu'}</span>
                  </Button>
                ) : null}
                {context === 'personalized' && onStartActivity && linkedActivity ? (
                  <Button
                    className="solution-card__practice-btn"
                    onClick={() => onStartActivity(linkedActivity.id)}
                  >
                    <Sparkles size={14} aria-hidden="true" />
                    Bắt đầu cùng con
                  </Button>
                ) : null}
              </div>
            </Card>
          );
        })}
      </div>

      {studiedMaterials.length > 0 ? (
        <Card className="solutions-quiz-summary-card">
          <div className="progress-card-head">
            <strong className="solutions-quiz-summary-card__title">
              Câu hỏi củng cố sau bài đã mở
            </strong>
            <Badge tone="info">
              {passedQuizSet.size}/{studiedMaterials.length} đã qua
            </Badge>
          </div>
          <div className="solutions-studied-chips">
            {studiedMaterials.map((m) => {
              const passed = passedQuizSet.has(m.id);
              const copy = getMaterialCardCopy(m);
              return (
                <button
                  key={m.id}
                  type="button"
                  className={`pill-btn pill-btn--sm ${passed ? 'pill-btn--active' : ''}`}
                  onClick={() => handleOpenMaterial(m)}
                >
                  {passed ? '✓ Đã qua: ' : 'Xem lại: '}
                  {copy.displayTitle}
                </button>
              );
            })}
          </div>
        </Card>
      ) : null}

      {context === 'discovery' || !hasCompletedTrainingSurvey ? (
        <Card className="solutions-roadmap-cta-card">
          <div className="solutions-roadmap-cta__copy">
            <strong>
              {context === 'discovery'
                ? 'Muốn nhận gợi ý theo thông tin của con?'
                : `Bước tiếp theo: Lộ trình đồng hành cùng ${childDisplayName}`}
            </strong>
            <p>
              {context === 'discovery'
                ? 'Chia sẻ từng nhóm ngắn ở mục Hiểu con khi gia đình sẵn sàng.'
                : 'Khảo sát nhanh dấu hiệu của bé để tạo lịch học phù hợp.'}
            </p>
          </div>
          <div className="solutions-roadmap-cta__actions">
            {context === 'discovery' ? (
              <Button variant="secondary" onClick={onBack}>
                Về Trang chủ
              </Button>
            ) : null}
            <Button onClick={handleTriggerPersonalizedAction}>
              {context === 'discovery' ? 'Tìm gợi ý cho con' : 'Lên lộ trình rèn luyện cùng con'}
              <ArrowRight size={16} aria-hidden="true" />
            </Button>
          </div>
        </Card>
      ) : null}

      <Modal
        isOpen={Boolean(activeMaterial)}
        variant="sheet"
        title={activeMaterial ? getMaterialCardCopy(activeMaterial).displayTitle : ''}
        onClose={handleCloseActiveMaterial}
      >
        {activeMaterial ? (
          <>
            {context === 'personalized' &&
            onStartActivity &&
            getActivityByMaterialId(activeMaterial.id) ? (
              <div className="material-practice-banner">
                <div className="material-practice-banner__copy">
                  Thực hành ngay bài:{' '}
                  <strong>{getActivityByMaterialId(activeMaterial.id)!.title}</strong>
                </div>
                <Button
                  onClick={() => {
                    const activity = getActivityByMaterialId(activeMaterial.id)!;
                    handleCloseActiveMaterial();
                    onStartActivity(activity.id);
                  }}
                >
                  <Sparkles size={15} aria-hidden="true" />
                  Bắt đầu cùng con
                </Button>
              </div>
            ) : null}

            <LearningMaterialDetail
              key={activeMaterial.id}
              material={activeMaterial}
              childName={childDisplayName}
              suitabilityReason={
                activeSuitability?.isSuitable ? activeSuitability.fitSummaryText : undefined
              }
              isSaved={savedSet.has(activeMaterial.id)}
              feedback={materialFeedback[activeMaterial.id]}
              onToggleSaved={onToggleSaved ? () => onToggleSaved(activeMaterial.id) : undefined}
              onMaterialFeedback={
                onMaterialFeedback ? (val) => onMaterialFeedback(activeMaterial.id, val) : undefined
              }
              onRequestPersonalization={
                onRequestPersonalization
                  ? () => {
                      handleCloseActiveMaterial();
                      onRequestPersonalization();
                    }
                  : undefined
              }
              onVideoComplete={() => handleCompleteVideo(activeMaterial.id)}
            />

            {!isActiveVideoCompleted ? (
              <div className="solution-quiz-lock">
                <div>
                  <strong>Câu hỏi củng cố cho bố mẹ (tùy chọn)</strong>
                  <p>
                    Hoàn thành bài minh họa hoặc bấm nút bên cạnh nếu muốn làm 2 câu hỏi ôn nhanh.
                  </p>
                </div>
                <Button onClick={() => handleCompleteVideo(activeMaterial.id)}>
                  <CheckCircle2 size={15} aria-hidden="true" />
                  Đã học xong — Mở câu hỏi
                </Button>
              </div>
            ) : (
              <section className="solution-quick-quiz" aria-label="Câu hỏi củng cố kiến thức">
                <div className="solution-quick-quiz__head">
                  <div className="solution-quick-quiz__title">
                    <HelpCircle size={16} color="#0284c7" aria-hidden="true" />
                    <strong>
                      Câu hỏi củng cố kiến thức ({activeQuizQuestions.length} câu · Tùy chọn)
                    </strong>
                  </div>
                  {isActiveQuizPassed ? <Badge tone="success">Đã qua (2/2)</Badge> : null}
                </div>
                <p className="solution-quick-quiz__note">
                  Chỉ dùng để bố mẹ tự ôn nội dung, không đánh giá bé và có thể bỏ qua.
                </p>

                {activeQuizQuestions.map((q, qIdx) => {
                  const selectedIdx = quizAnswers[qIdx];
                  return (
                    <div
                      key={q.question}
                      role="group"
                      aria-label={`Câu ${qIdx + 1}`}
                      className="solution-quiz-question"
                    >
                      <p className="solution-quick-quiz__q">
                        Câu {qIdx + 1}: {q.question}
                      </p>
                      <div className="solution-quick-quiz__options">
                        {q.options.map((opt, optIdx) => {
                          const isPicked = selectedIdx === optIdx;
                          const isCorrect = optIdx === q.correctIndex;
                          const feedbackClass =
                            quizSubmitted && isPicked
                              ? isCorrect
                                ? 'solution-quick-quiz__opt--correct'
                                : 'solution-quick-quiz__opt--wrong'
                              : isPicked
                                ? 'pill-btn--active'
                                : '';
                          return (
                            <button
                              key={opt}
                              type="button"
                              aria-pressed={isPicked}
                              className={`solution-quick-quiz__opt ${feedbackClass}`}
                              onClick={() => {
                                setQuizSubmitted(false);
                                setQuizAnswers((prev) => ({ ...prev, [qIdx]: optIdx }));
                              }}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                      {quizSubmitted ? (
                        <p className="solution-quick-quiz__explain" role="status">
                          {selectedIdx === q.correctIndex
                            ? `Chính xác! ${q.explanation}`
                            : `Gợi ý: ${q.explanation}`}
                        </p>
                      ) : null}
                    </div>
                  );
                })}

                <div className="solution-quiz-actions">
                  <Button disabled={!allQuestionsAnswered} onClick={handleSubmitQuiz}>
                    Kiểm tra kết quả
                  </Button>
                  {quizSubmitted && quizCorrectCount < activeQuizQuestions.length ? (
                    <Button variant="secondary" onClick={handleRetryQuiz}>
                      <RotateCcw size={14} aria-hidden="true" />
                      Làm lại
                    </Button>
                  ) : null}
                </div>

                {quizSubmitted ? (
                  <p className="solution-quiz-score" role="status">
                    {quizCorrectCount === activeQuizQuestions.length
                      ? `Hoàn thành (${quizCorrectCount}/${activeQuizQuestions.length}) — Bạn đã nắm trọng tâm bài học.`
                      : `Đúng ${quizCorrectCount}/${activeQuizQuestions.length} câu — Hãy xem lại gợi ý nếu muốn thử lại.`}
                  </p>
                ) : null}
              </section>
            )}
          </>
        ) : null}
      </Modal>
    </section>
  );
}
