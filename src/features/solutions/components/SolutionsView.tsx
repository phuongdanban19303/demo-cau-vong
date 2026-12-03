import { useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  Film,
  HelpCircle,
  Layers,
  Play,
  RotateCcw,
  Search,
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
import { Badge, Button, Card, CategoryIcon, ImeInput, Modal } from '@/components/ui';
import { LEARNING_MATERIALS, MATERIAL_VIDEO_TESTS } from '../data/solutions.data';
import type { LearningMaterial } from '../types/solution.types';
import { LearningMaterialDetail } from './LearningMaterialDetail';

export interface SolutionsRoadmapPayload {
  problemIds: ProblemId[];
  materialIds: string[];
}

export interface SolutionsViewProps {
  selectedProblemIds: ProblemId[];
  observedSymptoms?: string[];
  childName?: string;
  viewedMaterialIds: string[];
  completedVideoIds?: string[];
  passedMaterialQuizIds?: string[];
  onMarkViewed: (materialId: string) => void;
  onMarkVideoCompleted?: (materialId: string) => void;
  onPassVideoQuiz?: (materialId: string) => void;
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
 * Full 14-video parent learning library with problem-domain filtering, keyword search,
 * per-video 2-question quizzes unlocked upon watching, and automatic roadmap generation.
 */
export function SolutionsView({
  selectedProblemIds,
  observedSymptoms = [],
  childName,
  viewedMaterialIds,
  completedVideoIds = [],
  passedMaterialQuizIds = [],
  onMarkViewed,
  onMarkVideoCompleted,
  onPassVideoQuiz,
  onBuildRoadmap,
  onStartActivity,
  onBack,
  onNext,
}: SolutionsViewProps) {
  const [filterProblem, setFilterProblem] = useState<'all' | ProblemId>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [localCompletedIds, setLocalCompletedIds] = useState<string[]>([]);
  const [localPassedIds, setLocalPassedIds] = useState<string[]>([]);
  const [activeMaterial, setActiveMaterial] = useState<LearningMaterial | null>(null);
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  const observedSymptomSet = new Set(observedSymptoms);
  const selectedProblemSet = new Set(selectedProblemIds);
  const completedVideoSet = new Set([...completedVideoIds, ...localCompletedIds]);
  const passedQuizSet = new Set([...passedMaterialQuizIds, ...localPassedIds]);

  // Prioritize symptom matches & selected problem focus at the top while keeping all 14 materials accessible
  const sortedMaterials = [...LEARNING_MATERIALS].sort((a, b) => {
    const aSymptom = getMatchedSymptomsForMaterial(a.id, observedSymptomSet).length > 0 ? 2 : 0;
    const bSymptom = getMatchedSymptomsForMaterial(b.id, observedSymptomSet).length > 0 ? 2 : 0;
    const aProblem = selectedProblemSet.has(a.problemId) ? 1 : 0;
    const bProblem = selectedProblemSet.has(b.problemId) ? 1 : 0;
    return bSymptom + bProblem - (aSymptom + aProblem);
  });

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const visibleMaterials = sortedMaterials.filter((item) => {
    if (filterProblem !== 'all' && item.problemId !== filterProblem) {
      return false;
    }
    if (!normalizedQuery) {
      return true;
    }
    const domain = PROBLEM_DOMAINS.find((d) => d.id === item.problemId);
    const haystack = [
      item.title,
      item.summary,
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

  const handleTriggerBuildRoadmap = () => {
    if (!onBuildRoadmap) {
      onNext();
      return;
    }
    const studiedMaterialIds = Array.from(
      new Set([
        ...Array.from(passedQuizSet),
        ...Array.from(completedVideoSet),
        ...viewedMaterialIds,
      ])
    );
    const derivedFromMaterials = studiedMaterialIds
      .map((id) => LEARNING_MATERIALS.find((m) => m.id === id)?.problemId)
      .filter((id): id is ProblemId => Boolean(id));
    const derivedProblems = Array.from(
      new Set([
        ...derivedFromMaterials,
        ...(filterProblem !== 'all' ? [filterProblem] : []),
        ...selectedProblemIds,
      ])
    );
    const targetProblems: ProblemId[] =
      derivedProblems.length > 0 ? derivedProblems : ['communication', 'repetitive'];

    onBuildRoadmap({
      problemIds: targetProblems,
      materialIds: studiedMaterialIds,
    });
  };

  const childDisplayName = childName?.trim() || 'con';

  return (
    <section aria-label="Giải pháp và học liệu hỗ trợ" className="solutions-view">
      <div className="solutions-header">
        <div className="solutions-header__title-wrap">
          <h2>
            <BookOpen size={20} aria-hidden="true" />
            Kho Video &amp; Bài giảng cho Bé
          </h2>
          <p>
            {observedSymptoms.length > 0
              ? `Ưu tiên theo dấu hiệu của ${childDisplayName}.`
              : `Lọc theo vấn đề của ${childDisplayName}, xem xong làm bài test nhé.`}
          </p>
        </div>
        <div className="solutions-progress-badges">
          <Badge tone="info">
            <CheckCircle2 size={14} aria-hidden="true" />
            <span>
              Đã học {completedVideoSet.size}/{LEARNING_MATERIALS.length} video
            </span>
          </Badge>
          <Badge tone="success" className="solutions-viewed-badge">
            <Award size={14} aria-hidden="true" />
            <span>
              Đạt test {passedQuizSet.size}/{LEARNING_MATERIALS.length}
            </span>
          </Badge>
        </div>
      </div>

      <div className="solutions-search-row">
        <div className="solutions-search-box">
          <Search size={16} color="#64748b" aria-hidden="true" />
          <ImeInput
            type="text"
            className="solutions-search-input"
            aria-label="Tìm video theo vấn đề"
            placeholder="Tìm video theo vấn đề của con..."
            value={searchQuery}
            onValueChange={setSearchQuery}
          />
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

      {visibleMaterials.length === 0 ? (
        <Card>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
            Không tìm thấy video khớp từ khóa. Hãy xóa ô tìm kiếm hoặc chọn nhóm khác.
          </p>
          <div>
            <Button
              variant="secondary"
              onClick={() => {
                setFilterProblem('all');
                setSearchQuery('');
              }}
            >
              Xem tất cả {LEARNING_MATERIALS.length} video
            </Button>
          </div>
        </Card>
      ) : null}

      <div className="grid-2 solutions-cards-grid">
        {visibleMaterials.map((material) => {
          const problem = PROBLEM_DOMAINS.find((p) => p.id === material.problemId);
          const isViewed = viewedMaterialIds.includes(material.id);
          const isCompleted = completedVideoSet.has(material.id);
          const isPassed = passedQuizSet.has(material.id);
          const linkedActivity = getActivityByMaterialId(material.id);
          const referenceOnly = isReferenceOnlyMaterial(material.id) && !linkedActivity;
          const matchingRule = RECOMMENDATION_RULES.find((rule) =>
            rule.materialIds.includes(material.id)
          );
          const matchedSymptoms = getMatchedSymptomsForMaterial(material.id, observedSymptomSet);

          const statusLabel = isPassed
            ? 'Đã đạt test (2/2)'
            : isCompleted
              ? 'Đã học · Chưa test'
              : isViewed
                ? 'Đã xem · Chưa test'
                : referenceOnly
                  ? 'Tài liệu tham khảo'
                  : material.methodTag;

          const statusTone = isPassed
            ? 'success'
            : isCompleted || isViewed || referenceOnly
              ? 'warning'
              : 'neutral';

          return (
            <Card
              key={material.id}
              selected={isPassed}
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
                    <Badge tone={statusTone}>{statusLabel}</Badge>
                  </div>
                  <h3 className="solution-card__title">{material.title}</h3>
                  <div className="solution-card__meta">
                    <span className="solution-card__meta-item">
                      <Film size={12} aria-hidden="true" />
                      Video {material.video.duration}
                    </span>
                    <span className="solution-card__meta-item">
                      <Clock size={12} aria-hidden="true" />
                      {material.durationLabel}
                    </span>
                    <span className="solution-card__meta-item">
                      <Layers size={12} aria-hidden="true" />2 câu test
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

              <p className="solution-card__summary">{material.summary}</p>
              {matchingRule ? (
                <p className="solution-card__rationale">Vì sao gợi ý: {matchingRule.rationale}</p>
              ) : null}

              <div className="solution-card__actions">
                <Button
                  variant="secondary"
                  className="solution-card__action-btn"
                  onClick={() => handleOpenMaterial(material)}
                >
                  <Play size={15} aria-hidden="true" />
                  {isPassed ? 'Xem lại & Test' : 'Mở học liệu'}
                </Button>
                {onStartActivity && linkedActivity ? (
                  <Button
                    className="solution-card__action-btn"
                    onClick={() => onStartActivity(linkedActivity.id)}
                  >
                    <Sparkles size={15} aria-hidden="true" />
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
            <strong style={{ fontSize: '0.96rem' }}>Bài test theo video đã học</strong>
            <Badge tone="info">
              {passedQuizSet.size}/{studiedMaterials.length} đạt test
            </Badge>
          </div>
          <div className="solutions-studied-chips">
            {studiedMaterials.map((m) => {
              const passed = passedQuizSet.has(m.id);
              return (
                <button
                  key={m.id}
                  type="button"
                  className={`pill-btn pill-btn--sm ${passed ? 'pill-btn--active' : ''}`}
                  onClick={() => handleOpenMaterial(m)}
                >
                  {passed ? '✓ Đạt: ' : 'Làm test: '}
                  {m.title}
                </button>
              );
            })}
          </div>
        </Card>
      ) : null}

      <Card className="solutions-roadmap-cta-card">
        <div className="solutions-roadmap-cta__copy">
          <strong>Bước tiếp theo: Lộ trình rèn luyện cải thiện cùng {childDisplayName}</strong>
          <p>
            Hệ thống tự gợi ý lịch tập từ các vấn đề đang lọc &amp; video bạn đã học (bạn có thể
            chỉnh sửa tự do).
          </p>
        </div>
        <div className="solutions-roadmap-cta__actions">
          <Button variant="secondary" onClick={onBack}>
            Về Hôm nay
          </Button>
          <Button onClick={handleTriggerBuildRoadmap}>
            Lên lộ trình rèn luyện cùng con
            <ArrowRight size={16} aria-hidden="true" />
          </Button>
        </div>
      </Card>

      <Modal
        isOpen={Boolean(activeMaterial)}
        title={activeMaterial?.title ?? ''}
        onClose={() => {
          setActiveMaterial(null);
          setQuizAnswers({});
          setQuizSubmitted(false);
        }}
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

            <LearningMaterialDetail
              key={activeMaterial.id}
              material={activeMaterial}
              onVideoComplete={() => handleCompleteVideo(activeMaterial.id)}
            />

            {!isActiveVideoCompleted ? (
              <div className="solution-quiz-lock">
                <div>
                  <strong>Hoàn thành video để mở bài test 2 câu</strong>
                  <p>Xem hết video mô phỏng hoặc bấm nút bên cạnh khi bạn đã nắm nội dung.</p>
                </div>
                <Button onClick={() => handleCompleteVideo(activeMaterial.id)}>
                  <CheckCircle2 size={15} aria-hidden="true" />
                  Đã xem xong — Làm bài test
                </Button>
              </div>
            ) : (
              <section className="solution-quick-quiz" aria-label="Bài test kiểm tra bài học">
                <div className="solution-quick-quiz__head">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                    <HelpCircle size={16} color="#0284c7" aria-hidden="true" />
                    <strong>Bài test bài học ({activeQuizQuestions.length} câu)</strong>
                  </div>
                  {isActiveQuizPassed ? <Badge tone="success">Đạt bài test (2/2)</Badge> : null}
                </div>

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
                      ? `Đạt bài test (${quizCorrectCount}/${activeQuizQuestions.length}) — Bạn đã sẵn sàng thực hành cùng con!`
                      : `Đúng ${quizCorrectCount}/${activeQuizQuestions.length} câu — Hãy xem lại gợi ý và chọn lại đáp án đúng nhé.`}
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
