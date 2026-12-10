import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Award,
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Pin,
  Play,
  Search,
  SlidersHorizontal,
  Sparkles,
  X,
} from 'lucide-react';
import { type ProblemId } from '@/features/assessment';
import { Badge, Button, Card, ImeInput, PlayfulSticker, ZdogIcon3D } from '@/components/ui';
import type { AutismSupportLevel, ChildAgeGroup, ChildCapabilities } from '@/types/care';
import type { MaterialFeedbackValue } from '@/types/parentJourney';
import { STUDY_TOPICS } from '../data/studyTopics.data';
import { UNIFIED_LESSONS } from '../data/unifiedLessons.data';
import {
  evaluateUnifiedLessonSuitability,
  getChildFocusTags,
  type MaterialSuitabilityResult,
} from '../services/materialSuitability';
import { resolveChildStudyAge } from '../services/studyCatalog';
import {
  clearStudyLesson,
  openStudyLesson,
  readStudyCatalogPosition,
  type StudyCatalogFilterTab,
} from '../services/studyLessonRoute';
import {
  computeUnifiedProgress,
  consolidateSavedLessonIds,
  lessonMatchesAge,
  lessonMatchesSearch,
  resolveUnifiedLessonTarget,
  scoreLessonSearchMatch,
} from '../services/unifiedCatalog';
import {
  useStudyCatalogController,
  type StudyCatalogConfig,
} from '../services/useStudyCatalogController';
import type { SolutionsContext, StudyTopicId } from '../types/solution.types';
import type { UnifiedLesson } from '../types/studyLesson.types';
import { CuteFunnel3DIcon } from './CuteFunnel3DIcon';
import { StudyLessonRouteView } from './StudyCatalog';
import { StudyIcon3D } from './StudyIcon3D';
import { StudyLessonPage } from './StudyLessonPage';
import { TopicFilterModal } from './TopicFilterModal';

export interface SolutionsRoadmapPayload {
  problemIds: ProblemId[];
  materialIds: string[];
}

export type SolutionsFilterKey = 'suitable' | 'pinned' | 'all' | 'saved' | StudyTopicId;

export interface SolutionsViewProps {
  studyCatalog?: StudyCatalogConfig;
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
  completedReadingIds?: string[];
  passedMaterialQuizIds?: string[];
  savedMaterialIds?: string[];
  materialFeedback?: Record<string, MaterialFeedbackValue>;
  initialFilterProblem?: SolutionsFilterKey;
  onMarkViewed: (materialId: string) => void;
  onMarkVideoCompleted?: (materialId: string) => void;
  onMarkReadingCompleted?: (materialId: string) => void;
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

const PAGE_SIZE = 6;

interface CatalogEntry {
  id: string;
  topicId: StudyTopicId;
  lesson: UnifiedLesson;
  suitability: MaterialSuitabilityResult;
}

function buildPageNumbers(currentPage: number, totalPages: number): Array<number | 'ellipsis'> {
  if (totalPages <= 5) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  const pages: Array<number | 'ellipsis'> = [1];
  const start = Math.max(2, currentPage - 1);
  const end = Math.min(totalPages - 1, currentPage + 1);
  if (start > 2) pages.push('ellipsis');
  for (let p = start; p <= end; p += 1) {
    pages.push(p);
  }
  if (end < totalPages - 1) pages.push('ellipsis');
  pages.push(totalPages);
  return pages;
}

export function SolutionsView({
  studyCatalog,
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
  completedReadingIds = [],
  passedMaterialQuizIds = [],
  savedMaterialIds = [],
  materialFeedback = {},
  initialFilterProblem = 'all',
  onMarkViewed,
  onMarkVideoCompleted,
  onMarkReadingCompleted,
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
  const controller = useStudyCatalogController(studyCatalog);
  const childDisplayName = childName?.trim() || 'bé';
  const resolvedAge = resolveChildStudyAge(studyCatalog?.ageInMonths, childAgeGroup);

  const matchInput = {
    selectedProblemIds,
    observedSymptoms,
    selectedGoalIds,
    capabilities,
    autismSupportLevel,
    childAgeGroup:
      childAgeGroup ??
      (resolvedAge.studyAge !== 'all' && resolvedAge.studyAge !== 'over-8'
        ? resolvedAge.studyAge
        : undefined),
    studyAge: resolvedAge.studyAge,
    materialFeedback,
    childName: childDisplayName,
  };

  const ageMatchedLessons = UNIFIED_LESSONS.filter((lesson) =>
    lessonMatchesAge(lesson, resolvedAge.studyAge)
  );

  const allEntries: CatalogEntry[] = ageMatchedLessons.map((lesson) => ({
    id: lesson.id,
    topicId: lesson.topicId,
    lesson,
    suitability: evaluateUnifiedLessonSuitability(lesson, matchInput),
  }));

  const suitableEntries = allEntries.filter((entry) => entry.suitability.isSuitable);
  const hasSuitableTab = context === 'personalized' || suitableEntries.length > 0;

  const savedPosition = studyCatalog ? readStudyCatalogPosition(controller.workspaceKey) : null;

  const [filterTab, setFilterTab] = useState<StudyCatalogFilterTab>(() => {
    if (savedPosition?.filterTab) return savedPosition.filterTab;
    if (initialFilterProblem === 'suitable') return 'suitable';
    if (initialFilterProblem === 'pinned') return 'pinned';
    if (
      initialFilterProblem === 'all' &&
      context === 'personalized' &&
      suitableEntries.length > 0
    ) {
      return 'suitable';
    }
    return 'all';
  });

  const [selectedTopics, setSelectedTopics] = useState<StudyTopicId[]>(() => {
    if (savedPosition?.selectedTopics?.length) {
      return savedPosition.selectedTopics as StudyTopicId[];
    }
    if (
      initialFilterProblem !== 'all' &&
      initialFilterProblem !== 'suitable' &&
      initialFilterProblem !== 'pinned' &&
      initialFilterProblem !== 'saved'
    ) {
      return [initialFilterProblem];
    }
    return [];
  });

  const [savedOnly, setSavedOnly] = useState<boolean>(() => {
    if (typeof savedPosition?.savedOnly === 'boolean') return savedPosition.savedOnly;
    return initialFilterProblem === 'saved';
  });

  const [searchQuery, setSearchQuery] = useState<string>(() => savedPosition?.searchQuery ?? '');
  const [currentPage, setCurrentPage] = useState<number>(() => savedPosition?.page ?? 1);
  const [filterModalOpen, setFilterModalOpen] = useState(false);

  const [localCompletedVideoIds, setLocalCompletedVideoIds] = useState<string[]>([]);
  const [localCompletedReadingIds, setLocalCompletedReadingIds] = useState<string[]>([]);
  const [localPassedIds, setLocalPassedIds] = useState<string[]>([]);
  const [localActiveLessonId, setLocalActiveLessonId] = useState<string | null>(null);
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [showAllStudied, setShowAllStudied] = useState(false);

  const activeRouteTarget =
    studyCatalog && controller.lessonId !== null
      ? resolveUnifiedLessonTarget(controller.lessonId, UNIFIED_LESSONS)
      : !studyCatalog && localActiveLessonId !== null
        ? resolveUnifiedLessonTarget(localActiveLessonId, UNIFIED_LESSONS)
        : null;

  const activeLesson = activeRouteTarget?.lesson ?? null;

  useEffect(() => {
    setQuizAnswers({});
    setQuizSubmitted(false);
  }, [activeLesson?.id]);

  const hasStudyCatalog = Boolean(studyCatalog);
  useEffect(() => {
    if (hasStudyCatalog && controller.lessonId === null) {
      const pos = readStudyCatalogPosition(controller.workspaceKey);
      if (pos) {
        if (pos.filterTab) setFilterTab(pos.filterTab);
        if (pos.selectedTopics) setSelectedTopics(pos.selectedTopics as StudyTopicId[]);
        if (typeof pos.savedOnly === 'boolean') setSavedOnly(pos.savedOnly);
        if (typeof pos.searchQuery === 'string') setSearchQuery(pos.searchQuery);
        if (typeof pos.page === 'number') setCurrentPage(pos.page);
      }
    }
  }, [hasStudyCatalog, controller.lessonId, controller.workspaceKey]);

  useEffect(() => {
    const pos = hasStudyCatalog ? readStudyCatalogPosition(controller.workspaceKey) : null;
    if (pos) return;
    if (initialFilterProblem === 'saved') {
      setFilterTab('all');
      setSelectedTopics([]);
      setSavedOnly(true);
      setCurrentPage(1);
      return;
    }
    if (initialFilterProblem === 'pinned') {
      setFilterTab('pinned');
      setSelectedTopics([]);
      setSavedOnly(false);
      setCurrentPage(1);
      return;
    }
    if (initialFilterProblem !== 'all' && initialFilterProblem !== 'suitable') {
      setFilterTab('all');
      setSelectedTopics([initialFilterProblem]);
      setSavedOnly(false);
      setCurrentPage(1);
      return;
    }
    setFilterTab(
      initialFilterProblem === 'suitable' ||
        (context === 'personalized' && suitableEntries.length > 0)
        ? 'suitable'
        : 'all'
    );
    setSelectedTopics([]);
    setSavedOnly(false);
    setCurrentPage(1);
  }, [
    initialFilterProblem,
    context,
    suitableEntries.length,
    hasStudyCatalog,
    controller.workspaceKey,
  ]);

  const completedVideoSet = new Set([...completedVideoIds, ...localCompletedVideoIds]);
  const passedQuizSet = new Set(
    [...passedMaterialQuizIds, ...localPassedIds].filter((id) =>
      UNIFIED_LESSONS.some((lesson) => lesson.id === id)
    )
  );
  const completedReadingSet = new Set([
    ...completedReadingIds,
    ...localCompletedReadingIds,
    ...Array.from(passedQuizSet),
  ]);

  const { learnedCount, passedCount: passedTotalCount } = computeUnifiedProgress(
    ageMatchedLessons,
    Array.from(completedVideoSet),
    Array.from(completedReadingSet),
    Array.from(passedQuizSet)
  );

  const savedSet = consolidateSavedLessonIds(savedMaterialIds, UNIFIED_LESSONS);

  const sortedEntries = [...allEntries].sort((a, b) => {
    const aPinned = a.lesson.demo.mode === 'video' ? 1 : 0;
    const bPinned = b.lesson.demo.mode === 'video' ? 1 : 0;
    if (bPinned !== aPinned) return bPinned - aPinned;
    return b.suitability.score - a.suitability.score;
  });

  // Always preserve all pinned demo-video lessons regardless of child age filter
  // so parents never lose a pinned sample video when switching child age groups.
  const allPinnedEntries: CatalogEntry[] = UNIFIED_LESSONS.filter(
    (lesson) => lesson.demo.mode === 'video'
  )
    .map((lesson) => ({
      id: lesson.id,
      topicId: lesson.topicId,
      lesson,
      suitability: evaluateUnifiedLessonSuitability(lesson, matchInput),
    }))
    .sort((a, b) => b.suitability.score - a.suitability.score);

  const pinnedEntries = allPinnedEntries;

  const hasCustomFilter = selectedTopics.length > 0 || savedOnly;
  const hasSearchQuery = searchQuery.trim().length > 0;

  const filterEntries = (
    topics: StudyTopicId[],
    onlySaved: boolean,
    tab: StudyCatalogFilterTab
  ): CatalogEntry[] => {
    const useCustom = topics.length > 0 || onlySaved;
    const sortedIds = new Set(sortedEntries.map((entry) => entry.id));
    const searchPool = [
      ...sortedEntries,
      ...pinnedEntries.filter((entry) => !sortedIds.has(entry.id)),
    ];
    const basePool =
      !useCustom && !hasSearchQuery && tab === 'pinned'
        ? pinnedEntries
        : hasSearchQuery && !useCustom
          ? searchPool
          : sortedEntries;

    const matched = basePool.filter((entry) => {
      if (useCustom) {
        if (onlySaved && !savedSet.has(entry.id)) return false;
        if (topics.length > 0 && !topics.includes(entry.topicId)) return false;
      } else if (!hasSearchQuery) {
        if (tab === 'suitable' && !entry.suitability.isSuitable) {
          return false;
        }
        if (tab === 'pinned' && entry.lesson.demo.mode !== 'video') {
          return false;
        }
      }
      return lessonMatchesSearch(entry.lesson, searchQuery);
    });

    if (!hasSearchQuery) {
      return matched;
    }

    // When searching, rank exact title / BT-code / topic matches strictly at the top
    return [...matched].sort((a, b) => {
      const scoreDiff =
        scoreLessonSearchMatch(b.lesson, searchQuery) -
        scoreLessonSearchMatch(a.lesson, searchQuery);
      if (scoreDiff !== 0) return scoreDiff;
      return b.suitability.score - a.suitability.score;
    });
  };

  const matchingEntries = filterEntries(selectedTopics, savedOnly, filterTab);
  const totalPages = Math.max(1, Math.ceil(matchingEntries.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const pagedEntries = matchingEntries.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const topicCounts = Object.fromEntries(
    STUDY_TOPICS.map((topic) => [
      topic.id,
      allEntries.filter((entry) => entry.topicId === topic.id).length,
    ])
  ) as Record<StudyTopicId, number>;

  const activeFilterCount = selectedTopics.length + (savedOnly ? 1 : 0);

  const handleOpenLesson = (lesson: UnifiedLesson) => {
    setQuizAnswers({});
    setQuizSubmitted(false);
    onMarkViewed(lesson.id);
    if (studyCatalog) {
      openStudyLesson({
        workspaceKey: controller.workspaceKey,
        age: resolvedAge.studyAge,
        filterTab,
        selectedTopics,
        savedOnly,
        searchQuery,
        page: safePage,
        lessonId: lesson.id,
        scrollY: window.scrollY,
      });
      return;
    }
    setLocalActiveLessonId(lesson.id);
  };

  const handleCloseLessonById = (lessonId: string) => {
    onMaterialClose?.({
      materialId: lessonId,
      completed: completedVideoSet.has(lessonId),
    });
    setLocalActiveLessonId(null);
    setQuizAnswers({});
    setQuizSubmitted(false);
  };

  const handleCompleteVideo = (lessonId: string) => {
    setLocalCompletedVideoIds((prev) => (prev.includes(lessonId) ? prev : [...prev, lessonId]));
    onMarkVideoCompleted?.(lessonId);
  };

  const handleCompleteReading = (lessonId: string) => {
    setLocalCompletedReadingIds((prev) => (prev.includes(lessonId) ? prev : [...prev, lessonId]));
    onMarkReadingCompleted?.(lessonId);
  };

  const activeQuizQuestions = activeLesson ? activeLesson.quiz : [];
  const isActiveVideoCompleted = activeLesson
    ? completedVideoSet.has(activeLesson.id) || passedQuizSet.has(activeLesson.id)
    : false;
  const isActiveReadingCompleted = activeLesson ? completedReadingSet.has(activeLesson.id) : false;
  const isActiveQuizPassed = activeLesson ? passedQuizSet.has(activeLesson.id) : false;

  const allQuestionsAnswered =
    activeQuizQuestions.length > 0 &&
    activeQuizQuestions.every((_, idx) => typeof quizAnswers[idx] === 'number');
  const quizCorrectCount = activeQuizQuestions.reduce(
    (sum, q, idx) => (quizAnswers[idx] === q.correctIndex ? sum + 1 : sum),
    0
  );

  const handleSubmitQuiz = () => {
    if (
      !activeLesson ||
      !allQuestionsAnswered ||
      !isActiveVideoCompleted ||
      !isActiveReadingCompleted
    ) {
      return;
    }
    setQuizSubmitted(true);
    if (quizCorrectCount === activeQuizQuestions.length) {
      setLocalPassedIds((prev) =>
        prev.includes(activeLesson.id) ? prev : [...prev, activeLesson.id]
      );
      onPassVideoQuiz?.(activeLesson.id);
    }
  };

  const handleRetryQuiz = () => {
    setQuizAnswers({});
    setQuizSubmitted(false);
  };

  const studiedLessons = UNIFIED_LESSONS.filter(
    (lesson) =>
      completedVideoSet.has(lesson.id) ||
      completedReadingSet.has(lesson.id) ||
      passedQuizSet.has(lesson.id) ||
      viewedMaterialIds.includes(lesson.id)
  );
  const orderedStudiedLessons = [...studiedLessons].sort((a, b) => {
    const aPassed = passedQuizSet.has(a.id) ? 1 : 0;
    const bPassed = passedQuizSet.has(b.id) ? 1 : 0;
    return aPassed - bPassed;
  });
  const STUDIED_PREVIEW_LIMIT = 3;
  const displayedStudiedLessons = showAllStudied
    ? orderedStudiedLessons
    : orderedStudiedLessons.slice(0, STUDIED_PREVIEW_LIMIT);
  const hiddenStudiedCount = Math.max(0, orderedStudiedLessons.length - STUDIED_PREVIEW_LIMIT);
  const studiedPassCount = studiedLessons.filter((l) => passedQuizSet.has(l.id)).length;
  const studiedPassPercent =
    studiedLessons.length > 0 ? Math.round((studiedPassCount / studiedLessons.length) * 100) : 0;

  const handleTriggerPersonalizedAction = () => {
    if (context === 'discovery') {
      onRequestPersonalization?.();
      return;
    }
    if (onBuildRoadmap) {
      const studiedIds = Array.from(
        new Set([
          ...Array.from(passedQuizSet),
          ...Array.from(completedVideoSet),
          ...viewedMaterialIds,
        ])
      );
      if (selectedProblemIds.length > 0) {
        onBuildRoadmap({
          problemIds: selectedProblemIds,
          materialIds: studiedIds,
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

  const getFeedbackForLesson = (lesson: UnifiedLesson): MaterialFeedbackValue | undefined =>
    materialFeedback[lesson.id] ??
    lesson.sourceIds.map((sid) => materialFeedback[sid]).find((val) => val !== undefined);

  const activeLessonPageProps =
    activeLesson && activeRouteTarget
      ? {
          lesson: activeLesson,
          initialSection: activeRouteTarget.targetSection,
          initialExampleId: activeRouteTarget.exampleId,
          isSaved: savedSet.has(activeLesson.id),
          feedback: getFeedbackForLesson(activeLesson),
          videoCompleted: isActiveVideoCompleted,
          readingCompleted: isActiveReadingCompleted,
          passed: isActiveQuizPassed,
          quizAnswers,
          quizSubmitted,
          onSelectQuizOption: (questionIdx: number, optionIdx: number) => {
            setQuizSubmitted(false);
            setQuizAnswers((prev) => ({ ...prev, [questionIdx]: optionIdx }));
          },
          onSubmitQuiz: handleSubmitQuiz,
          onRetryQuiz: handleRetryQuiz,
          onVideoComplete: () => handleCompleteVideo(activeLesson.id),
          onReadingComplete: () => handleCompleteReading(activeLesson.id),
          onToggleSaved: onToggleSaved ? () => onToggleSaved(activeLesson.id) : undefined,
          onMaterialFeedback: onMaterialFeedback
            ? (val: MaterialFeedbackValue) => onMaterialFeedback(activeLesson.id, val)
            : undefined,
          onStartActivity: onStartActivity
            ? (activityId: string) => {
                handleCloseLessonById(activeLesson.id);
                if (studyCatalog) {
                  clearStudyLesson();
                }
                onStartActivity(activityId);
              }
            : undefined,
        }
      : undefined;

  const pageNumbers = buildPageNumbers(safePage, totalPages);

  if (studyCatalog && controller.lessonId !== null) {
    return (
      <StudyLessonRouteView
        lessonId={controller.lessonId}
        onViewed={onMarkViewed}
        onReturnToCatalog={studyCatalog.onReturnToCatalog}
        controller={controller}
        lessonPage={activeLessonPageProps}
      />
    );
  }

  if (activeLessonPageProps) {
    return (
      <StudyLessonPage
        {...activeLessonPageProps}
        onBack={() => handleCloseLessonById(activeLessonPageProps.lesson.id)}
      />
    );
  }

  return (
    <section aria-label="Góc Học Tập" ref={controller.catalogRef} className="solutions-view">
      <Card className="solutions-hero-card">
        <div className="solutions-header">
          <div className="solutions-header__lead">
            <div className="solutions-hero-3d-emblem" aria-hidden="true">
              <ZdogIcon3D name="study-corner" size={56} interactive />
            </div>
            <div className="solutions-header__title-wrap">
              <div className="solutions-header__top-row">
                <h2>Kho học liệu cùng con</h2>
                <Badge tone={selectedProblemIds.length > 0 ? 'success' : 'info'}>
                  {recommendationBasisLabel}
                </Badge>
              </div>
              <div
                className="solutions-age-compact-pill"
                aria-label={`Độ tuổi học liệu cho ${childDisplayName}`}
              >
                <StudyIcon3D variant="child-age" size={18} />
                <span>
                  Độ tuổi học liệu: <strong>{resolvedAge.bracketLabel}</strong>
                </span>
              </div>
            </div>
          </div>
          <div className="solutions-progress-badges" aria-label="Thống kê tiến độ học liệu">
            <Badge tone="info">
              <CheckCircle2 size={13} aria-hidden="true" />
              <span>
                Đã học {learnedCount}/{allEntries.length}
              </span>
            </Badge>
            <Badge tone="success" className="solutions-viewed-badge">
              <Award size={13} aria-hidden="true" />
              <span>
                Đạt quiz {passedTotalCount}/{allEntries.length}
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
                placeholder="Tìm bài giảng, tên cũ, không dấu hoặc mã BT..."
                value={searchQuery}
                onValueChange={(value) => {
                  setSearchQuery(value);
                  setCurrentPage(1);
                }}
              />
              {searchQuery.trim().length > 0 ? (
                <button
                  type="button"
                  className="solutions-search-clear"
                  aria-label="Xóa từ khóa tìm kiếm"
                  onClick={() => {
                    setSearchQuery('');
                    setCurrentPage(1);
                  }}
                >
                  <X size={14} aria-hidden="true" />
                </button>
              ) : null}
            </div>
          </div>

          <div className="solutions-filter-row" role="group" aria-label="Lọc học liệu">
            {hasSuitableTab ? (
              <button
                type="button"
                className={`pill-btn pill-btn--sm solutions-filter-pill solutions-filter-pill--suitable ${
                  !hasCustomFilter && filterTab === 'suitable' ? 'pill-btn--active' : ''
                }`}
                onClick={() => {
                  setFilterTab('suitable');
                  setSelectedTopics([]);
                  setSavedOnly(false);
                  setCurrentPage(1);
                }}
              >
                <Sparkles size={13} aria-hidden="true" />
                <span>
                  Phù hợp với {childDisplayName} ({suitableEntries.length})
                </span>
              </button>
            ) : null}

            <button
              type="button"
              className={`pill-btn pill-btn--sm solutions-filter-pill ${
                !hasCustomFilter && filterTab === 'all' ? 'pill-btn--active' : ''
              }`}
              onClick={() => {
                setFilterTab('all');
                setSelectedTopics([]);
                setSavedOnly(false);
                setCurrentPage(1);
              }}
            >
              Tất cả ({allEntries.length})
            </button>

            {pinnedEntries.length > 0 ? (
              <button
                type="button"
                className={`pill-btn pill-btn--sm solutions-filter-pill solutions-filter-pill--pinned ${
                  !hasCustomFilter && filterTab === 'pinned' ? 'pill-btn--active' : ''
                }`}
                onClick={() => {
                  setFilterTab('pinned');
                  setSelectedTopics([]);
                  setSavedOnly(false);
                  setCurrentPage(1);
                }}
              >
                <Pin size={13} aria-hidden="true" />
                <span>Video ghim ({pinnedEntries.length})</span>
              </button>
            ) : null}

            <button
              type="button"
              className={`solutions-funnel-btn ${activeFilterCount > 0 ? 'is-active' : ''}`}
              aria-label="Mở bộ lọc chủ đề"
              aria-expanded={filterModalOpen}
              onClick={() => setFilterModalOpen(true)}
            >
              <CuteFunnel3DIcon size={20} active={activeFilterCount > 0} />
              <span>Lọc</span>
              {activeFilterCount > 0 ? (
                <span className="solutions-funnel-count">{activeFilterCount}</span>
              ) : null}
            </button>
          </div>

          {hasCustomFilter ? (
            <div className="solutions-active-chips" aria-label="Bộ lọc đang áp dụng">
              {savedOnly ? (
                <button
                  type="button"
                  className="solutions-active-chip"
                  onClick={() => {
                    setSavedOnly(false);
                    setCurrentPage(1);
                  }}
                >
                  <span>Đã lưu ({savedSet.size})</span>
                  <X size={12} aria-hidden="true" />
                </button>
              ) : null}
              {selectedTopics.map((topicId) => {
                const topic = STUDY_TOPICS.find((t) => t.id === topicId);
                return (
                  <button
                    key={topicId}
                    type="button"
                    className="solutions-active-chip"
                    onClick={() => {
                      setSelectedTopics((prev) => prev.filter((id) => id !== topicId));
                      setCurrentPage(1);
                    }}
                  >
                    <PlayfulSticker name={topicId} size={15} />
                    <span>{topic?.shortTitle ?? topicId}</span>
                    <X size={12} aria-hidden="true" />
                  </button>
                );
              })}
              <button
                type="button"
                className="solutions-clear-chips-btn"
                onClick={() => {
                  setSelectedTopics([]);
                  setSavedOnly(false);
                  setCurrentPage(1);
                }}
              >
                Xóa lọc
              </button>
            </div>
          ) : null}
        </div>

        {!hasCustomFilter && filterTab === 'suitable' && focusTags.length > 0 ? (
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

      {matchingEntries.length === 0 ? (
        <Card className="solutions-empty-card">
          <p className="solutions-empty-card__text">
            {!hasCustomFilter && filterTab === 'suitable'
              ? `Chưa có bài lọc riêng nào cho ${childDisplayName}. Bố mẹ hãy cập nhật hồ sơ hoặc xem toàn bộ ${allEntries.length} bài giảng.`
              : 'Không tìm thấy bài giảng phù hợp bộ lọc hiện tại.'}
          </p>
          <div className="solutions-empty-card__actions">
            <Button
              variant="secondary"
              onClick={() => {
                setFilterTab('all');
                setSelectedTopics([]);
                setSavedOnly(false);
                setSearchQuery('');
                setCurrentPage(1);
              }}
            >
              Xóa bộ lọc
            </Button>
            {!hasCustomFilter && filterTab === 'suitable' && onRequestPersonalization ? (
              <Button onClick={onRequestPersonalization}>
                <Sparkles size={15} aria-hidden="true" />
                Cập nhật hồ sơ bé
              </Button>
            ) : null}
          </div>
        </Card>
      ) : null}

      <div className="solutions-cards-grid">
        {pagedEntries.map((entry) => {
          const { lesson, suitability, topicId } = entry;
          const topic = STUDY_TOPICS.find((t) => t.id === topicId);
          const isViewed = viewedMaterialIds.includes(lesson.id);
          const isCompleted =
            completedVideoSet.has(lesson.id) || completedReadingSet.has(lesson.id);
          const isPassed = passedQuizSet.has(lesson.id);
          const isSaved = savedSet.has(lesson.id);
          const itemFeedback = getFeedbackForLesson(lesson);

          const statusLabel = isPassed
            ? 'Đã đạt trắc nghiệm'
            : isCompleted
              ? 'Đang hoàn thiện'
              : isViewed
                ? 'Đã mở xem'
                : lesson.methodTag;

          const statusTone = isPassed ? 'success' : isCompleted || isViewed ? 'warning' : 'neutral';

          return (
            <Card
              key={lesson.id}
              selected={isPassed}
              className={`solution-card cartoon-card domain-${lesson.primaryProblemId} ${
                itemFeedback === 'not-relevant' ? 'solution-card--not-relevant' : ''
              }`}
            >
              <div className="solution-card__head">
                <div className="solution-card__thumb-wrap">
                  <img
                    src={lesson.illustration}
                    alt={lesson.title}
                    className="solution-card__thumb solution-card__thumb--contain"
                  />
                  <span className="solution-card__sticker-badge" aria-hidden="true">
                    <PlayfulSticker name={topicId} size={22} />
                  </span>
                </div>
                <div className="solution-card__head-info">
                  <div className="solution-card__badges">
                    <Badge tone="info">{topic?.shortTitle ?? topicId}</Badge>
                    <Badge tone={statusTone}>{statusLabel}</Badge>
                    {lesson.demo.mode === 'video' ? (
                      <Badge tone="info" className="solution-card__pinned-badge">
                        <Pin size={11} aria-hidden="true" />
                        Video mẫu
                      </Badge>
                    ) : null}
                    {itemFeedback === 'relevant' ? <Badge tone="success">Gần nhu cầu</Badge> : null}
                    {itemFeedback === 'not-relevant' ? (
                      <Badge tone="neutral">Chưa phù hợp</Badge>
                    ) : null}
                  </div>
                  <h3 className="solution-card__title">{lesson.title}</h3>
                  <div className="solution-card__meta">
                    <span className="solution-card__meta-item">
                      <Clock size={11} aria-hidden="true" />
                      {lesson.durationLabel}
                    </span>
                  </div>
                </div>
              </div>

              <p className="solution-card__summary">{lesson.shortDescription}</p>

              {suitability.isSuitable ? (
                <div
                  className={`solution-card__suitability ${
                    suitability.matchedSymptoms.length > 0 ? 'solution-card__symptom-match' : ''
                  }`.trim()}
                >
                  <Sparkles size={14} aria-hidden="true" />
                  <span>
                    <strong>Phù hợp:</strong> {suitability.fitSummaryText}
                  </span>
                </div>
              ) : null}

              <div className="solution-card__actions">
                <Button
                  variant="secondary"
                  className="solution-card__action-btn"
                  data-lesson-id={lesson.id}
                  aria-label={`Mở học liệu: ${lesson.title}`}
                  onClick={() => handleOpenLesson(lesson)}
                >
                  <Play size={14} aria-hidden="true" />
                  Mở học liệu
                </Button>
                {onToggleSaved ? (
                  <Button
                    variant="secondary"
                    className="solution-card__save-btn"
                    aria-label={`${isSaved ? 'Bỏ lưu' : 'Lưu'}: ${lesson.title}`}
                    aria-pressed={isSaved}
                    onClick={() => onToggleSaved(lesson.id)}
                  >
                    {isSaved ? (
                      <BookmarkCheck size={14} aria-hidden="true" />
                    ) : (
                      <Bookmark size={14} aria-hidden="true" />
                    )}
                    <span>{isSaved ? 'Đã lưu' : 'Lưu'}</span>
                  </Button>
                ) : null}
              </div>
            </Card>
          );
        })}
      </div>

      {totalPages > 1 ? (
        <nav aria-label="Phân trang học liệu" className="solutions-pagination">
          <div className="solutions-pagination__controls">
            <button
              type="button"
              className="solutions-page-btn"
              aria-label="Trang trước"
              disabled={safePage <= 1}
              onClick={() => setCurrentPage(Math.max(1, safePage - 1))}
            >
              <ChevronLeft size={16} aria-hidden="true" />
            </button>
            {pageNumbers.map((item, idx) =>
              item === 'ellipsis' ? (
                <span key={`e-${idx}`} className="solutions-page-ellipsis" aria-hidden="true">
                  …
                </span>
              ) : (
                <button
                  key={item}
                  type="button"
                  aria-label={`Trang ${item}`}
                  aria-current={item === safePage ? 'page' : undefined}
                  className={`solutions-page-btn ${item === safePage ? 'is-active' : ''}`}
                  onClick={() => setCurrentPage(item)}
                >
                  {item}
                </button>
              )
            )}
            <button
              type="button"
              className="solutions-page-btn"
              aria-label="Trang sau"
              disabled={safePage >= totalPages}
              onClick={() => setCurrentPage(Math.min(totalPages, safePage + 1))}
            >
              <ChevronRight size={16} aria-hidden="true" />
            </button>
          </div>
          <span className="solutions-pagination__summary" role="status">
            Trang {safePage}/{totalPages} · {matchingEntries.length} học liệu
          </span>
        </nav>
      ) : null}

      {studiedLessons.length > 0 ? (
        <Card className="solutions-quiz-summary-card">
          <div className="progress-card-head">
            <strong className="solutions-quiz-summary-card__title">Ôn tập bài đã mở</strong>
            <Badge tone="info">
              {studiedPassCount}/{studiedLessons.length} đã qua
            </Badge>
          </div>
          <div className="solutions-studied-progress-track" aria-hidden="true">
            <div
              className="solutions-studied-progress-fill"
              style={{ width: `${studiedPassPercent}%` }}
            />
          </div>
          <div className="solutions-studied-list">
            {displayedStudiedLessons.map((lesson) => {
              const passed = passedQuizSet.has(lesson.id);
              return (
                <button
                  key={lesson.id}
                  type="button"
                  className={`solutions-studied-row ${passed ? 'is-passed' : ''}`}
                  onClick={() => handleOpenLesson(lesson)}
                >
                  <span className="solutions-studied-row__icon" aria-hidden="true">
                    {passed ? (
                      <CheckCircle2 size={15} />
                    ) : (
                      <span className="solutions-studied-row__dot" />
                    )}
                  </span>
                  <span className="solutions-studied-row__title">{lesson.title}</span>
                  <span className="solutions-studied-row__meta">
                    <span>{passed ? 'Đã qua' : 'Ôn lại'}</span>
                    <ChevronRight size={14} aria-hidden="true" />
                  </span>
                </button>
              );
            })}
          </div>
          {hiddenStudiedCount > 0 ? (
            <button
              type="button"
              className="solutions-studied-more-btn"
              aria-expanded={showAllStudied}
              onClick={() => setShowAllStudied((prev) => !prev)}
            >
              <span>{showAllStudied ? 'Thu gọn' : `Xem thêm ${hiddenStudiedCount} bài`}</span>
              <ChevronDown
                size={14}
                className={showAllStudied ? 'is-rotated' : ''}
                aria-hidden="true"
              />
            </button>
          ) : null}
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

      <TopicFilterModal
        isOpen={filterModalOpen}
        selectedTopics={selectedTopics}
        savedOnly={savedOnly}
        savedCount={savedSet.size}
        topicCounts={topicCounts}
        getPreviewCount={(topics, onlySaved) => filterEntries(topics, onlySaved, filterTab).length}
        onApply={({ topics, savedOnly: nextSavedOnly }) => {
          setSelectedTopics(topics);
          setSavedOnly(nextSavedOnly);
          setCurrentPage(1);
        }}
        onClose={() => setFilterModalOpen(false)}
      />
    </section>
  );
}
