import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { ArrowLeft, CircleCheck, Sparkles } from 'lucide-react';
import { getActivityByMaterialId } from '@/features/activities';
import { Button } from '@/components/ui';
import type { MaterialFeedbackValue } from '@/types/parentJourney';
import { STUDY_LESSONS } from '../data/studyLessons';
import { getMaterialCardCopy } from '../data/solutions.data';
import { filterStudyLessons } from '../services/studyCatalog';
import {
  readStudyCatalogPosition,
  returnToStudyCatalog,
  useStudyLessonId,
} from '../services/studyLessonRoute';
import type {
  LearningMaterial,
  SolutionsContext,
  VideoQuizQuestion,
} from '../types/solution.types';
import { LearningMaterialDetail } from './LearningMaterialDetail';
import { MaterialQuizPanel } from './MaterialQuizPanel';
import { StudyLessonPage, type StudyAttempt } from './StudyLessonPage';
import styles from './StudyCatalog.module.css';

const COMPLETE_LESSONS = filterStudyLessons(STUDY_LESSONS, 'all', 'all');
const FIRST_ATTEMPT: StudyAttempt = { answers: {}, checked: false };

export interface StudyCatalogConfig {
  workspaceKey: string;
  ageInMonths?: number;
  onPassed?: (id: string) => void;
  onReturnToCatalog: () => void;
}

export function useStudyCatalogController(config?: StudyCatalogConfig) {
  const workspaceKey = config?.workspaceKey ?? 'default';
  const lessonId = useStudyLessonId();
  const [attempts, setAttempts] = useState<Record<string, StudyAttempt>>({});
  const [passedHere, setPassedHere] = useState<string[]>([]);
  const catalogRef = useRef<HTMLElement>(null);
  const pageRef = useRef<HTMLDivElement>(null);
  const recordedView = useRef<string | null>(null);
  const isReturning = useRef(false);

  const lesson = COMPLETE_LESSONS.find((item) => item.id === lessonId);

  useLayoutEffect(() => {
    isReturning.current = false;
    if (lessonId !== null) {
      if (window.scrollY !== 0) window.scrollTo({ top: 0, behavior: 'instant' });
      pageRef.current
        ?.querySelector<HTMLElement>('[data-study-title]')
        ?.focus({ preventScroll: true });
      return;
    }
    const previous = readStudyCatalogPosition(workspaceKey);
    if (!previous) return;
    if (window.scrollY !== previous.scrollY) {
      window.scrollTo({ top: previous.scrollY, behavior: 'instant' });
    }
    const previousCard = catalogRef.current?.querySelector<HTMLElement>(
      `[data-lesson-id="${previous.lessonId}"]`
    );
    previousCard?.focus({ preventScroll: true });
  }, [lessonId, workspaceKey]);

  return {
    workspaceKey,
    lessonId,
    lesson,
    attempts,
    setAttempts,
    passedHere,
    setPassedHere,
    catalogRef,
    pageRef,
    recordedView,
    isReturning,
  };
}

export interface MaterialLessonPageProps {
  material: LearningMaterial;
  context: SolutionsContext;
  isSaved: boolean;
  feedback?: MaterialFeedbackValue;
  isVideoCompleted: boolean;
  isReadingCompleted: boolean;
  isQuizPassed: boolean;
  quizQuestions: VideoQuizQuestion[];
  quizAnswers: Record<number, number>;
  quizSubmitted: boolean;
  onSelectQuizOption: (questionIdx: number, optionIdx: number) => void;
  onSubmitQuiz: () => void;
  onRetryQuiz: () => void;
  onToggleSaved?: () => void;
  onMaterialFeedback?: (value: MaterialFeedbackValue) => void;
  onRequestPersonalization?: () => void;
  onVideoComplete: () => void;
  onReadingComplete: () => void;
  onStartActivity?: (activityId: string) => void;
  onBack: () => void;
}

export function MaterialLessonPage({
  material,
  context,
  isSaved,
  feedback,
  isVideoCompleted,
  isReadingCompleted,
  isQuizPassed,
  quizQuestions,
  quizAnswers,
  quizSubmitted,
  onSelectQuizOption,
  onSubmitQuiz,
  onRetryQuiz,
  onToggleSaved,
  onMaterialFeedback,
  onRequestPersonalization,
  onVideoComplete,
  onReadingComplete,
  onStartActivity,
  onBack,
}: MaterialLessonPageProps) {
  const id = useId();
  const title = getMaterialCardCopy(material).displayTitle;
  const linkedActivity = getActivityByMaterialId(material.id);

  return (
    <article className={styles.lesson} aria-labelledby={`${id}-title`}>
      <button type="button" className={styles.back} onClick={onBack}>
        <ArrowLeft size={18} aria-hidden="true" /> Về danh mục
      </button>
      <header className={styles.lessonHeader}>
        <h2 id={`${id}-title`} tabIndex={-1} data-study-title>
          {title}
        </h2>
        {isQuizPassed ? (
          <p className={styles.passed}>
            <CircleCheck size={17} aria-hidden="true" /> Đã qua câu hỏi
          </p>
        ) : null}
      </header>

      {context === 'personalized' && onStartActivity && linkedActivity ? (
        <div className="material-practice-banner">
          <div className="material-practice-banner__copy">
            Thực hành ngay bài: <strong>{linkedActivity.title}</strong>
          </div>
          <Button
            onClick={() => {
              onStartActivity(linkedActivity.id);
            }}
          >
            <Sparkles size={15} aria-hidden="true" />
            Bắt đầu cùng con
          </Button>
        </div>
      ) : null}

      <div className={styles.panel}>
        <LearningMaterialDetail
          key={`detail-${material.id}`}
          material={material}
          isSaved={isSaved}
          feedback={feedback}
          isVideoCompleted={isVideoCompleted}
          isReadingCompleted={isReadingCompleted}
          isQuizPassed={isQuizPassed}
          onToggleSaved={onToggleSaved}
          onMaterialFeedback={onMaterialFeedback}
          onRequestPersonalization={onRequestPersonalization}
          onVideoComplete={onVideoComplete}
          onReadingComplete={onReadingComplete}
          quizPanel={
            <MaterialQuizPanel
              key={`quiz-${material.id}`}
              questions={quizQuestions}
              answers={quizAnswers}
              submitted={quizSubmitted}
              isPassed={isQuizPassed}
              onSelectOption={onSelectQuizOption}
              onSubmit={onSubmitQuiz}
              onRetry={onRetryQuiz}
            />
          }
        />
      </div>
    </article>
  );
}

interface StudyLessonRouteViewProps {
  lessonId: string;
  passedIds: readonly string[];
  onViewed: (id: string) => void;
  onPassed?: (id: string) => void;
  onReturnToCatalog: () => void;
  controller: ReturnType<typeof useStudyCatalogController>;
  materialPage?: Omit<MaterialLessonPageProps, 'onBack'>;
  onCloseMaterialPage?: (materialId: string) => void;
}

export function StudyLessonRouteView({
  lessonId,
  passedIds,
  onViewed,
  onPassed,
  onReturnToCatalog,
  controller,
  materialPage,
  onCloseMaterialPage,
}: StudyLessonRouteViewProps) {
  const {
    lesson,
    attempts,
    setAttempts,
    passedHere,
    setPassedHere,
    pageRef,
    recordedView,
    isReturning,
  } = controller;

  useEffect(() => {
    const activeId = lesson?.id ?? materialPage?.material.id;
    if (activeId && recordedView.current !== activeId) onViewed(activeId);
    recordedView.current = activeId ?? null;
  }, [lesson, materialPage?.material.id, onViewed, recordedView]);

  function hasPassed(id: string) {
    return passedIds.includes(id) || passedHere.includes(id);
  }

  function handleBack() {
    if (isReturning.current) return;
    isReturning.current = true;
    if (materialPage) {
      onCloseMaterialPage?.(materialPage.material.id);
    }
    onReturnToCatalog();
    returnToStudyCatalog();
  }

  return (
    <div ref={pageRef}>
      {lesson ? (
        <StudyLessonPage
          key={lesson.id}
          lesson={lesson}
          attempt={attempts[lesson.id] ?? FIRST_ATTEMPT}
          passed={hasPassed(lesson.id)}
          onAttempt={(attempt) =>
            setAttempts((previous) => ({ ...previous, [lesson.id]: attempt }))
          }
          onPass={() => {
            if (!hasPassed(lesson.id)) {
              setPassedHere((previous) => [...previous, lesson.id]);
              onPassed?.(lesson.id);
            }
          }}
          onBack={handleBack}
        />
      ) : materialPage ? (
        <MaterialLessonPage {...materialPage} onBack={handleBack} />
      ) : (
        <div className={styles.panel}>
          <button className={styles.back} type="button" onClick={handleBack}>
            <ArrowLeft size={18} aria-hidden="true" /> Về danh mục
          </button>
          <h2 tabIndex={-1} data-study-title>
            Bài học không có sẵn
          </h2>
          <p data-missing-lesson={lessonId} hidden />
        </div>
      )}
    </div>
  );
}

export { COMPLETE_LESSONS as COMPLETE_STUDY_LESSONS };
