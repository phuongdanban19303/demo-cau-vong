import { useSyncExternalStore } from 'react';
import type { StudyAge, StudyGroup } from '../types/studyLesson.types';

const LESSON_KEY = 'bai';
const ROUTE_CHANGED = 'study-lesson-route-changed';

export type StudyCatalogFilterTab = 'suitable' | 'pinned' | 'all';

export interface StudyCatalogPosition {
  workspaceKey: string;
  age?: StudyAge | 'all';
  group?: StudyGroup | 'all';
  filterTopic?: string;
  filterTab?: StudyCatalogFilterTab;
  selectedTopics?: string[];
  savedOnly?: boolean;
  searchQuery?: string;
  page?: number;
  lessonId: string;
  scrollY: number;
}

function readStudyLessonId() {
  return new URL(window.location.href).searchParams.get(LESSON_KEY);
}

function subscribe(onChange: () => void) {
  window.addEventListener('popstate', onChange);
  window.addEventListener(ROUTE_CHANGED, onChange);
  return () => {
    window.removeEventListener('popstate', onChange);
    window.removeEventListener(ROUTE_CHANGED, onChange);
  };
}

export function useStudyLessonId() {
  return useSyncExternalStore(subscribe, readStudyLessonId);
}

export function studyLessonHref(lessonId?: string) {
  const url = new URL(window.location.href);
  if (lessonId) {
    url.searchParams.set(LESSON_KEY, lessonId);
  } else {
    url.searchParams.delete(LESSON_KEY);
  }
  return url.pathname + url.search + url.hash;
}

export function readStudyCatalogPosition(workspaceKey: string): StudyCatalogPosition | null {
  const position: StudyCatalogPosition | undefined = window.history.state?.studyCatalogPosition;
  return position?.workspaceKey === workspaceKey ? position : null;
}

export function openStudyLesson(position: StudyCatalogPosition) {
  const catalogState = { ...window.history.state, studyCatalogPosition: position };
  window.history.replaceState(catalogState, '');
  window.history.pushState(
    { ...catalogState, fromStudyCatalog: true },
    '',
    studyLessonHref(position.lessonId)
  );
  window.dispatchEvent(new Event(ROUTE_CHANGED));
}

export function clearStudyLesson() {
  const routeActive = readStudyLessonId() !== null;
  const state = { ...window.history.state };
  if (!routeActive && !state.studyCatalogPosition) return;
  delete state.studyCatalogPosition;
  delete state.fromStudyCatalog;
  window.history.replaceState(state, '', studyLessonHref());
  window.dispatchEvent(new Event(ROUTE_CHANGED));
}

export function returnToStudyCatalog() {
  if (window.history.state?.fromStudyCatalog) {
    window.history.back();
  } else {
    clearStudyLesson();
  }
}
