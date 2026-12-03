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
  Sparkles,
  X,
} from 'lucide-react';
import { DOMAIN_ILLUSTRATIONS } from '@/assets/illustrations';
import { getActivityByMaterialId } from '@/features/activities';
import {
  PROBLEM_DOMAINS,
  RECOMMENDATION_RULES,
  isReferenceOnlyMaterial,
  type ProblemId,
} from '@/features/assessment';
import { Badge, Button, Card, CategoryIcon, ImeInput, Modal } from '@/components/ui';
import type { MaterialFeedbackValue } from '@/types/parentJourney';
import {
  LEARNING_MATERIALS,
  MATERIAL_VIDEO_TESTS,
  getMaterialCardCopy,
} from '../data/solutions.data';
import type { LearningMaterial, SolutionsContext } from '../types/solution.types';
import { LearningMaterialDetail } from './LearningMaterialDetail';

export interface SolutionsRoadmapPayload {
  problemIds: ProblemId[];
  materialIds: string[];
}

export interface SolutionsViewProps {
  context?: SolutionsContext;
  selectedProblemIds: ProblemId[];
  observedSymptoms?: string[];
  hasConfirmedCapabilities?: boolean;
  childName?: string;
  viewedMaterialIds: string[];
  completedVideoIds?: string[];
  passedMaterialQuizIds?: string[];
  savedMaterialIds?: string[];
  materialFeedback?: Record<string, MaterialFeedbackValue>;
  initialFilterProblem?: 'all' | ProblemId | 'saved';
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

function getMatchedSymptomsForMaterial(
  materialId: string,
  observedSymptomSet: Set<string>
): string[] {
  if (observedSymptomSet.size === 0) {
    return [];
  }
  const matched = new Set<string>();
  for (const rule of RECOMMENDATION_RULES) {
    if (!rule.materialIds.includes(materialId)) {
      continue;
    }
    for (const tag of rule.symptomTags) {
      if (observedSymptomSet.has(tag)) {
        matched.add(tag);
      }
    }
  }
  return Array.from(matched);
}

/**
 * Full 22-material parent learning library open to guests and active parents.
 */
export function SolutionsView({
  context = 'personalized',
  selectedProblemIds,
  observedSymptoms = [],
  hasConfirmedCapabilities = false,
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
  const [filterProblem, setFilterProblem] = useState<'all' | ProblemId | 'saved'>(
    initialFilterProblem
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [localCompletedIds, setLocalCompletedIds] = useState<string[]>([]);
  const [localPassedIds, setLocalPassedIds] = useState<string[]>([]);
  const [activeMaterial, setActiveMaterial] = useState<LearningMaterial | null>(null);
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  useEffect(() => {
    setFilterProblem(initialFilterProblem);
  }, [initialFilterProblem]);

  const observedSymptomSet = new Set(observedSymptoms);
  const selectedProblemSet = new Set(selectedProblemIds);
  const completedVideoSet = new Set([...completedVideoIds, ...localCompletedIds]);
  const passedQuizSet = new Set([...passedMaterialQuizIds, ...localPassedIds]);
  const savedSet = new Set(savedMaterialIds);

  const getFeedbackScore = (materialId: string): number => {
    const feedback = materialFeedback[materialId];
    if (feedback === 'relevant') return 1;
    if (feedback === 'not-relevant') return -10;
    return 0;
  };

  const sortedMaterials = [...LEARNING_MATERIALS].sort((a, b) => {
    const aSymptom = getMatchedSymptomsForMaterial(a.id, observedSymptomSet).length > 0 ? 2 : 0;
    const bSymptom = getMatchedSymptomsForMaterial(b.id, observedSymptomSet).length > 0 ? 2 : 0;
    const aProblem = selectedProblemSet.has(a.problemId) ? 1 : 0;
    const bProblem = selectedProblemSet.has(b.problemId) ? 1 : 0;
    const aFeedback = getFeedbackScore(a.id);
    const bFeedback = getFeedbackScore(b.id);
    return bSymptom + bProblem + bFeedback - (aSymptom + aProblem + aFeedback);
  });

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const visibleMaterials = sortedMaterials.filter((item) => {
    if (filterProblem === 'saved') {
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

  const childDisplayName = childName?.trim() || 'con';
  const recommendationBasisLabel =
    selectedProblemIds.length > 0
      ? hasConfirmedCapabilities
        ? 'Theo thông tin đã chia sẻ'
        : 'Theo mối quan tâm'
      : 'Khám phá';

  return (
    <section aria-label="Giải pháp và học liệu hỗ trợ" className="solutions-view">
      <div className="solutions-header">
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
          {observedSymptoms.length > 0 ? (
            <p className="solutions-header__sub">Ưu tiên theo dấu hiệu của {childDisplayName}.</p>
          ) : null}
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
            const count = LEARNING_MATERIALS.filter((item) => item.problemId === problem.id).length;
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

      {visibleMaterials.length === 0 ? (
        <Card>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
            Không tìm thấy học liệu phù hợp bộ lọc hiện tại.
          </p>
          <div>
            <Button
              variant="secondary"
              onClick={() => {
                setFilterProblem('all');
                setSearchQuery('');
              }}
            >
              Xóa bộ lọc
            </Button>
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
          const matchedSymptoms = getMatchedSymptomsForMaterial(material.id, observedSymptomSet);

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

              {matchedSymptoms.length > 0 ? (
                <div className="solution-card__symptom-match">
                  <Sparkles size={13} color="#b45309" aria-hidden="true" />
                  <span>
                    <strong>Khớp dấu hiệu của {childDisplayName}:</strong>{' '}
                    {matchedSymptoms.join(', ')}
                  </span>
                </div>
              ) : null}

              <p className="solution-card__summary">{cardCopy.shortDescription}</p>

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
            <strong style={{ fontSize: '0.96rem' }}>Câu hỏi củng cố sau bài đã mở</strong>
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
              : 'Xem và điều chỉnh kế hoạch dựa trên nhu cầu và mục tiêu bạn đã xác nhận.'}
          </p>
        </div>
        <div className="solutions-roadmap-cta__actions">
          <Button variant="secondary" onClick={onBack}>
            {context === 'discovery' ? 'Về Trang chủ' : 'Về Hôm nay'}
          </Button>
          <Button onClick={handleTriggerPersonalizedAction}>
            {context === 'discovery' ? 'Tìm gợi ý cho con' : 'Lên lộ trình rèn luyện cùng con'}
            <ArrowRight size={16} aria-hidden="true" />
          </Button>
        </div>
      </Card>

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
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                    <HelpCircle size={16} color="#0284c7" aria-hidden="true" />
                    <strong>
                      Câu hỏi củng cố kiến thức ({activeQuizQuestions.length} câu · Tùy chọn)
                    </strong>
                  </div>
                  {isActiveQuizPassed ? <Badge tone="success">Đã qua (2/2)</Badge> : null}
                </div>
                <p
                  style={{
                    fontSize: '0.8rem',
                    color: 'var(--text-secondary)',
                    margin: '0.25rem 0',
                  }}
                >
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
