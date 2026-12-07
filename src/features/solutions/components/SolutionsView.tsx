import { useEffect, useState, type MouseEvent } from 'react';
import {
  ArrowRight,
  Award,
  Bookmark,
  BookmarkCheck,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Film,
  Play,
  Search,
  SlidersHorizontal,
  Sparkles,
  X,
} from 'lucide-react';
import { DOMAIN_ILLUSTRATIONS } from '@/assets/illustrations';
import { getActivityByMaterialId } from '@/features/activities';
import { isReferenceOnlyMaterial, type ProblemId } from '@/features/assessment';
import { Badge, Button, Card, ImeInput, PlayfulSticker, ZdogIcon3D } from '@/components/ui';
import type { AutismSupportLevel, ChildAgeGroup, ChildCapabilities } from '@/types/care';
import type { MaterialFeedbackValue } from '@/types/parentJourney';
import { SHEET_EXERCISES, SHEET_EXERCISE_QUIZZES } from '../data/sheetExercises.data';
import {
  LEARNING_MATERIALS,
  MATERIAL_VIDEO_TESTS,
  getMaterialCardCopy,
} from '../data/solutions.data';
import { STUDY_TOPICS } from '../data/studyTopics.data';
import {
  evaluateMaterialSuitability,
  getChildFocusTags,
  type MaterialSuitabilityResult,
} from '../services/materialSuitability';
import { filterStudyLessons, resolveChildStudyAge, STUDY_GROUPS } from '../services/studyCatalog';
import {
  clearStudyLesson,
  openStudyLesson,
  readStudyCatalogPosition,
  studyLessonHref,
} from '../services/studyLessonRoute';
import type { LearningMaterial, SolutionsContext, StudyTopicId } from '../types/solution.types';
import type { StudyLesson } from '../types/studyLesson.types';
import { CuteFunnel3DIcon } from './CuteFunnel3DIcon';
import {
  COMPLETE_STUDY_LESSONS,
  MaterialLessonPage,
  StudyLessonRouteView,
  useStudyCatalogController,
  type MaterialLessonPageProps,
  type StudyCatalogConfig,
} from './StudyCatalog';
import { StudyIcon3D } from './StudyIcon3D';
import { TopicFilterModal } from './TopicFilterModal';

export interface SolutionsRoadmapPayload {
  problemIds: ProblemId[];
  materialIds: string[];
}

export type SolutionsFilterKey = 'suitable' | 'all' | 'saved' | StudyTopicId;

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

const ALL_MATERIALS: LearningMaterial[] = [...LEARNING_MATERIALS, ...SHEET_EXERCISES];
const ALL_QUIZZES = { ...MATERIAL_VIDEO_TESTS, ...SHEET_EXERCISE_QUIZZES };
const PAGE_SIZE = 6;

type CatalogEntry =
  | {
      kind: 'material';
      id: string;
      topicId: StudyTopicId;
      suitability: MaterialSuitabilityResult;
      material: LearningMaterial;
      rankTier: number;
    }
  | {
      kind: 'study-lesson';
      id: string;
      topicId: 'communication';
      isSuitable: boolean;
      score: number;
      lesson: StudyLesson;
      rankTier: number;
    };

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
  const controller = useStudyCatalogController(studyCatalog);
  const childDisplayName = childName?.trim() || 'bé';
  const resolvedAge = resolveChildStudyAge(studyCatalog?.ageInMonths, childAgeGroup);
  const ageLessons = studyCatalog
    ? filterStudyLessons(COMPLETE_STUDY_LESSONS, resolvedAge.studyAge, 'all')
    : [];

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
    materialFeedback,
    childName: childDisplayName,
  };

  const suitabilityById = new Map(
    ALL_MATERIALS.map((item) => [item.id, evaluateMaterialSuitability(item, matchInput)])
  );

  const isCommunicationChild =
    selectedProblemIds.includes('communication') ||
    observedSymptoms.some((s) =>
      ['Ít phản hồi tên gọi', 'Né giao tiếp mắt', 'Chậm nói / nhại lời'].includes(s)
    );

  const allEntries: CatalogEntry[] = [
    ...ALL_MATERIALS.map((material): CatalogEntry => {
      const suitability = suitabilityById.get(material.id)!;
      return {
        kind: 'material',
        id: material.id,
        topicId: material.topicId ?? material.problemId,
        suitability,
        material,
        rankTier: material.sourceCode ? 2 : 0,
      };
    }),
    ...ageLessons.map((lesson): CatalogEntry => {
      const fb = materialFeedback[lesson.id];
      const suitable = fb !== 'not-relevant' && (isCommunicationChild || fb === 'relevant');
      const score =
        fb === 'not-relevant' ? -100 : (isCommunicationChild ? 2 : 0) + (fb === 'relevant' ? 2 : 0);
      return {
        kind: 'study-lesson',
        id: lesson.id,
        topicId: 'communication',
        isSuitable: suitable,
        score,
        lesson,
        rankTier: 1,
      };
    }),
  ];

  const isEntrySuitable = (entry: CatalogEntry) =>
    entry.kind === 'material' ? entry.suitability.isSuitable : entry.isSuitable;
  const getEntryScore = (entry: CatalogEntry) =>
    entry.kind === 'material' ? entry.suitability.score : entry.score;
  const getEntrySortScore = (entry: CatalogEntry) => {
    const base = getEntryScore(entry);
    if (base < 0) return base;
    return base + (entry.rankTier === 0 ? 4 : entry.rankTier === 1 ? 2 : 0);
  };

  const suitableEntries = allEntries.filter(isEntrySuitable);
  const hasSuitableTab = context === 'personalized' || suitableEntries.length > 0;

  const savedPosition = studyCatalog ? readStudyCatalogPosition(controller.workspaceKey) : null;

  const [filterTab, setFilterTab] = useState<'suitable' | 'all'>(() => {
    if (savedPosition?.filterTab) return savedPosition.filterTab;
    if (initialFilterProblem === 'suitable') return 'suitable';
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

  const [currentPage, setCurrentPage] = useState<number>(() => savedPosition?.page ?? 1);
  const [filterModalOpen, setFilterModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [localCompletedIds, setLocalCompletedIds] = useState<string[]>([]);
  const [localCompletedReadingIds, setLocalCompletedReadingIds] = useState<string[]>([]);
  const [localPassedIds, setLocalPassedIds] = useState<string[]>([]);
  const [localActiveMaterialId, setLocalActiveMaterialId] = useState<string | null>(null);
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [showAllStudied, setShowAllStudied] = useState(false);

  const routeMaterial =
    studyCatalog && controller.lessonId !== null
      ? (ALL_MATERIALS.find((item) => item.id === controller.lessonId) ?? null)
      : null;
  const activeMaterial = studyCatalog
    ? routeMaterial
    : localActiveMaterialId
      ? (ALL_MATERIALS.find((item) => item.id === localActiveMaterialId) ?? null)
      : null;

  useEffect(() => {
    setQuizAnswers({});
    setQuizSubmitted(false);
  }, [activeMaterial?.id]);

  const hasStudyCatalog = Boolean(studyCatalog);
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

  const completedVideoSet = new Set([...completedVideoIds, ...localCompletedIds]);
  const passedQuizSet = new Set(
    [...passedMaterialQuizIds, ...localPassedIds].filter((id) =>
      ALL_MATERIALS.some((material) => material.id === id)
    )
  );
  const completedReadingSet = new Set([...localCompletedReadingIds, ...Array.from(passedQuizSet)]);
  const passedStudySet = new Set([...passedMaterialQuizIds, ...controller.passedHere]);
  const learnedCount = allEntries.filter((entry) =>
    entry.kind === 'material'
      ? completedVideoSet.has(entry.id) || passedQuizSet.has(entry.id)
      : Boolean(controller.attempts[entry.id]?.videoCompleted) ||
        completedVideoSet.has(entry.id) ||
        passedStudySet.has(entry.id)
  ).length;
  const passedTotalCount = allEntries.filter((entry) =>
    entry.kind === 'material' ? passedQuizSet.has(entry.id) : passedStudySet.has(entry.id)
  ).length;
  const savedSet = new Set(savedMaterialIds);

  const sortedEntries = [...allEntries].sort((a, b) => {
    const scoreDiff = getEntrySortScore(b) - getEntrySortScore(a);
    if (scoreDiff !== 0) return scoreDiff;
    return a.rankTier - b.rankTier;
  });

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const entryMatchesSearch = (entry: CatalogEntry) => {
    if (!normalizedQuery) return true;
    if (entry.kind === 'material') {
      const m = entry.material;
      const copy = getMaterialCardCopy(m);
      const topic = STUDY_TOPICS.find((t) => t.id === entry.topicId);
      const haystack = [
        m.title,
        m.summary,
        m.sourceCode ?? '',
        m.levelLabel ?? '',
        m.targetSkillLabel ?? '',
        copy.displayTitle,
        copy.shortDescription,
        entry.suitability.fitSummaryText,
        m.methodTag,
        topic?.shortTitle ?? '',
        ...m.steps,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(normalizedQuery);
    }

    const l = entry.lesson;
    const haystack = [
      l.title,
      l.cardTitle ?? '',
      l.goal,
      STUDY_GROUPS[l.group],
      ...l.reading.paragraphs,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(normalizedQuery);
  };

  const hasCustomFilter = selectedTopics.length > 0 || savedOnly;

  const filterEntries = (
    topics: StudyTopicId[],
    onlySaved: boolean,
    tab: 'suitable' | 'all'
  ): CatalogEntry[] => {
    const useCustom = topics.length > 0 || onlySaved;
    return sortedEntries.filter((entry) => {
      if (useCustom) {
        if (onlySaved && !savedSet.has(entry.id)) return false;
        if (topics.length > 0 && !topics.includes(entry.topicId)) return false;
      } else if (tab === 'suitable' && !isEntrySuitable(entry)) {
        return false;
      }
      return entryMatchesSearch(entry);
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

  const handleOpenMaterial = (material: LearningMaterial) => {
    setQuizAnswers({});
    setQuizSubmitted(false);
    onMarkViewed(material.id);
    if (studyCatalog) {
      openStudyLesson({
        workspaceKey: controller.workspaceKey,
        age: resolvedAge.studyAge,
        filterTab,
        selectedTopics,
        savedOnly,
        page: safePage,
        lessonId: material.id,
        scrollY: window.scrollY,
      });
      return;
    }
    setLocalActiveMaterialId(material.id);
  };

  const handleOpenStudyLesson = (event: MouseEvent<HTMLAnchorElement>, id: string) => {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) {
      return;
    }
    event.preventDefault();
    openStudyLesson({
      workspaceKey: controller.workspaceKey,
      age: resolvedAge.studyAge,
      filterTab,
      selectedTopics,
      savedOnly,
      page: safePage,
      lessonId: id,
      scrollY: window.scrollY,
    });
  };

  const handleCloseMaterialById = (materialId: string) => {
    onMaterialClose?.({
      materialId,
      completed: completedVideoSet.has(materialId),
    });
    setLocalActiveMaterialId(null);
    setQuizAnswers({});
    setQuizSubmitted(false);
  };

  const handleCompleteVideo = (materialId: string) => {
    setLocalCompletedIds((prev) => (prev.includes(materialId) ? prev : [...prev, materialId]));
    onMarkVideoCompleted?.(materialId);
  };

  const handleCompleteReading = (materialId: string) => {
    setLocalCompletedReadingIds((prev) =>
      prev.includes(materialId) ? prev : [...prev, materialId]
    );
  };

  const activeQuizQuestions = activeMaterial ? (ALL_QUIZZES[activeMaterial.id] ?? []) : [];
  const isActiveVideoCompleted = activeMaterial
    ? completedVideoSet.has(activeMaterial.id) || passedQuizSet.has(activeMaterial.id)
    : false;
  const isActiveReadingCompleted = activeMaterial
    ? completedReadingSet.has(activeMaterial.id)
    : false;
  const isActiveQuizPassed = activeMaterial ? passedQuizSet.has(activeMaterial.id) : false;
  const allQuestionsAnswered =
    activeQuizQuestions.length > 0 &&
    activeQuizQuestions.every((_, idx) => typeof quizAnswers[idx] === 'number');
  const quizCorrectCount = activeQuizQuestions.reduce(
    (sum, q, idx) => (quizAnswers[idx] === q.correctIndex ? sum + 1 : sum),
    0
  );

  const handleSubmitQuiz = () => {
    if (
      !activeMaterial ||
      !allQuestionsAnswered ||
      !isActiveVideoCompleted ||
      !isActiveReadingCompleted
    ) {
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

  const studiedMaterials = ALL_MATERIALS.filter(
    (m) =>
      completedVideoSet.has(m.id) || passedQuizSet.has(m.id) || viewedMaterialIds.includes(m.id)
  );
  const orderedStudiedMaterials = [...studiedMaterials].sort((a, b) => {
    const aPassed = passedQuizSet.has(a.id) ? 1 : 0;
    const bPassed = passedQuizSet.has(b.id) ? 1 : 0;
    return aPassed - bPassed;
  });
  const STUDIED_PREVIEW_LIMIT = 3;
  const displayedStudiedMaterials = showAllStudied
    ? orderedStudiedMaterials
    : orderedStudiedMaterials.slice(0, STUDIED_PREVIEW_LIMIT);
  const hiddenStudiedCount = Math.max(0, orderedStudiedMaterials.length - STUDIED_PREVIEW_LIMIT);
  const studiedPassCount = studiedMaterials.filter((m) => passedQuizSet.has(m.id)).length;
  const studiedPassPercent =
    studiedMaterials.length > 0
      ? Math.round((studiedPassCount / studiedMaterials.length) * 100)
      : 0;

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
  const activeMaterialPageProps: Omit<MaterialLessonPageProps, 'onBack'> | undefined =
    activeMaterial
      ? {
          material: activeMaterial,
          context,
          isSaved: savedSet.has(activeMaterial.id),
          feedback: materialFeedback[activeMaterial.id],
          isVideoCompleted: isActiveVideoCompleted,
          isReadingCompleted: isActiveReadingCompleted,
          isQuizPassed: isActiveQuizPassed,
          quizQuestions: activeQuizQuestions,
          quizAnswers,
          quizSubmitted,
          onSelectQuizOption: (questionIdx, optionIdx) => {
            setQuizSubmitted(false);
            setQuizAnswers((prev) => ({ ...prev, [questionIdx]: optionIdx }));
          },
          onSubmitQuiz: handleSubmitQuiz,
          onRetryQuiz: handleRetryQuiz,
          onToggleSaved: onToggleSaved ? () => onToggleSaved(activeMaterial.id) : undefined,
          onMaterialFeedback: onMaterialFeedback
            ? (val) => onMaterialFeedback(activeMaterial.id, val)
            : undefined,
          onRequestPersonalization: onRequestPersonalization
            ? () => {
                handleCloseMaterialById(activeMaterial.id);
                if (studyCatalog) {
                  clearStudyLesson();
                }
                onRequestPersonalization();
              }
            : undefined,
          onVideoComplete: () => handleCompleteVideo(activeMaterial.id),
          onReadingComplete: () => handleCompleteReading(activeMaterial.id),
          onStartActivity: onStartActivity
            ? (activityId) => {
                handleCloseMaterialById(activeMaterial.id);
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
        passedIds={passedMaterialQuizIds}
        onViewed={onMarkViewed}
        onPassed={studyCatalog.onPassed}
        onReturnToCatalog={studyCatalog.onReturnToCatalog}
        controller={controller}
        materialPage={activeMaterialPageProps}
        onCloseMaterialPage={handleCloseMaterialById}
      />
    );
  }

  if (activeMaterialPageProps) {
    return (
      <MaterialLessonPage
        {...activeMaterialPageProps}
        onBack={() => handleCloseMaterialById(activeMaterialPageProps.material.id)}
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
                placeholder="Tìm học liệu theo chủ đề, mã BT hoặc từ khóa..."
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
              ? `Chưa có bài lọc riêng nào cho ${childDisplayName}. Bố mẹ hãy cập nhật hồ sơ hoặc xem toàn bộ ${allEntries.length} học liệu.`
              : 'Không tìm thấy học liệu phù hợp bộ lọc hiện tại.'}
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
          if (entry.kind === 'study-lesson') {
            const { lesson } = entry;
            const isPassed = passedStudySet.has(lesson.id);
            const isSaved = savedSet.has(lesson.id);
            return (
              <Card
                key={lesson.id}
                selected={isPassed}
                className="solution-card cartoon-card domain-communication"
              >
                <div className="solution-card__head">
                  <div className="solution-card__thumb-wrap">
                    <img
                      src={lesson.illustration}
                      alt={lesson.cardTitle ?? lesson.title}
                      className="solution-card__thumb solution-card__thumb--contain"
                    />
                    <span className="solution-card__sticker-badge" aria-hidden="true">
                      <PlayfulSticker name="communication" size={22} />
                    </span>
                  </div>
                  <div className="solution-card__head-info">
                    <div className="solution-card__badges">
                      <Badge tone="info">Giao tiếp &amp; Xã hội</Badge>
                      <Badge tone={isPassed ? 'success' : 'warning'}>
                        {isPassed ? 'Đã đạt trắc nghiệm' : STUDY_GROUPS[lesson.group]}
                      </Badge>
                    </div>
                    <h3 className="solution-card__title">{lesson.cardTitle ?? lesson.title}</h3>
                    <div className="solution-card__meta">
                      <span className="solution-card__meta-item">
                        <Film size={11} aria-hidden="true" />
                        Video · Đọc · Quiz
                      </span>
                      <span className="solution-card__meta-item" aria-hidden="true">
                        ·
                      </span>
                      <span className="solution-card__meta-item">{resolvedAge.bracketLabel}</span>
                    </div>
                  </div>
                </div>

                <p className="solution-card__summary">{lesson.goal}</p>

                <div className="solution-card__actions">
                  <a
                    data-lesson-id={lesson.id}
                    href={studyLessonHref(lesson.id)}
                    className="btn btn-secondary solution-card__action-btn solution-card__lesson-link"
                    onClick={(event) => handleOpenStudyLesson(event, lesson.id)}
                  >
                    <BookOpen size={14} aria-hidden="true" />
                    Mở bài học: {lesson.cardTitle ?? lesson.title}
                  </a>
                  {onToggleSaved ? (
                    <Button
                      variant="secondary"
                      className="solution-card__save-btn"
                      aria-label={`${isSaved ? 'Bỏ lưu' : 'Lưu'}: ${lesson.cardTitle ?? lesson.title}`}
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
          }

          const { material, suitability, topicId } = entry;
          const topic = STUDY_TOPICS.find((t) => t.id === topicId);
          const cardCopy = getMaterialCardCopy(material);
          const isViewed = viewedMaterialIds.includes(material.id);
          const isCompleted = completedVideoSet.has(material.id);
          const isPassed = passedQuizSet.has(material.id);
          const isSaved = savedSet.has(material.id);
          const linkedActivity = getActivityByMaterialId(material.id);
          const referenceOnly = isReferenceOnlyMaterial(material.id) && !linkedActivity;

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
                <div className="solution-card__thumb-wrap">
                  <img
                    src={DOMAIN_ILLUSTRATIONS[material.problemId]}
                    alt={cardCopy.displayTitle}
                    className="solution-card__thumb"
                  />
                  <span className="solution-card__sticker-badge" aria-hidden="true">
                    <PlayfulSticker name={topicId} size={22} />
                  </span>
                </div>
                <div className="solution-card__head-info">
                  <div className="solution-card__badges">
                    <Badge tone="info">{topic?.shortTitle ?? material.problemId}</Badge>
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
                      {material.sourceCode ? `Bài tập ${material.sourceCode}` : 'Bài minh họa'}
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

              {suitability.isSuitable ? (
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
                  data-lesson-id={material.id}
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

      {studiedMaterials.length > 0 ? (
        <Card className="solutions-quiz-summary-card">
          <div className="progress-card-head">
            <strong className="solutions-quiz-summary-card__title">Ôn tập bài đã mở</strong>
            <Badge tone="info">
              {studiedPassCount}/{studiedMaterials.length} đã qua
            </Badge>
          </div>
          <div className="solutions-studied-progress-track" aria-hidden="true">
            <div
              className="solutions-studied-progress-fill"
              style={{ width: `${studiedPassPercent}%` }}
            />
          </div>
          <div className="solutions-studied-list">
            {displayedStudiedMaterials.map((m) => {
              const passed = passedQuizSet.has(m.id);
              const copy = getMaterialCardCopy(m);
              return (
                <button
                  key={m.id}
                  type="button"
                  className={`solutions-studied-row ${passed ? 'is-passed' : ''}`}
                  onClick={() => handleOpenMaterial(m)}
                >
                  <span className="solutions-studied-row__icon" aria-hidden="true">
                    {passed ? (
                      <CheckCircle2 size={15} />
                    ) : (
                      <span className="solutions-studied-row__dot" />
                    )}
                  </span>
                  <span className="solutions-studied-row__title">{copy.displayTitle}</span>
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
