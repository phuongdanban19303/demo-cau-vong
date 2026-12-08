import { useLayoutEffect, useRef } from 'react';
import { readStudyCatalogPosition, useStudyLessonId } from '../services/studyLessonRoute';

export interface StudyCatalogConfig {
  workspaceKey: string;
  ageInMonths?: number;
  onPassed?: (id: string) => void;
  onReturnToCatalog: () => void;
}

export function useStudyCatalogController(config?: StudyCatalogConfig) {
  const workspaceKey = config?.workspaceKey ?? 'default';
  const lessonId = useStudyLessonId();
  const catalogRef = useRef<HTMLElement>(null);
  const pageRef = useRef<HTMLDivElement>(null);
  const recordedView = useRef<string | null>(null);
  const isReturning = useRef(false);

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
    catalogRef,
    pageRef,
    recordedView,
    isReturning,
  };
}
