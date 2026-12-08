import { useEffect } from 'react';
import { ArrowLeft } from 'lucide-react';
import { returnToStudyCatalog } from '../services/studyLessonRoute';
import type { useStudyCatalogController } from '../services/useStudyCatalogController';
import { StudyLessonPage, type StudyLessonPageProps } from './StudyLessonPage';
import styles from './StudyCatalog.module.css';

interface StudyLessonRouteViewProps {
  lessonId: string;
  onViewed: (id: string) => void;
  onReturnToCatalog: () => void;
  controller: ReturnType<typeof useStudyCatalogController>;
  lessonPage?: Omit<StudyLessonPageProps, 'onBack'>;
}

export function StudyLessonRouteView({
  lessonId,
  onViewed,
  onReturnToCatalog,
  controller,
  lessonPage,
}: StudyLessonRouteViewProps) {
  const { pageRef, recordedView, isReturning } = controller;

  useEffect(() => {
    const activeId = lessonPage?.lesson.id;
    if (activeId && recordedView.current !== activeId) {
      onViewed(activeId);
    }
    recordedView.current = activeId ?? null;
  }, [lessonPage?.lesson.id, onViewed, recordedView]);

  function handleBack() {
    if (isReturning.current) return;
    isReturning.current = true;
    onReturnToCatalog();
    returnToStudyCatalog();
  }

  return (
    <div ref={pageRef}>
      {lessonPage ? (
        <StudyLessonPage {...lessonPage} onBack={handleBack} />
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
