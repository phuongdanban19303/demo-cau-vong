import { useEffect } from 'react';

interface SavedScrollStyles {
  htmlOverflow: string;
  htmlOverscrollBehavior: string;
  bodyOverflow: string;
  bodyOverscrollBehavior: string;
  bodyPaddingRight: string;
}

let activeLockCount = 0;
let savedStyles: SavedScrollStyles | null = null;

function acquireBodyScrollLock(): void {
  if (typeof document === 'undefined' || typeof window === 'undefined') {
    return;
  }

  const docEl = document.documentElement;
  const body = document.body;
  if (!body) {
    return;
  }

  if (activeLockCount === 0) {
    savedStyles = {
      htmlOverflow: docEl.style.overflow,
      htmlOverscrollBehavior: docEl.style.overscrollBehavior,
      bodyOverflow: body.style.overflow,
      bodyOverscrollBehavior: body.style.overscrollBehavior,
      bodyPaddingRight: body.style.paddingRight,
    };

    const scrollbarWidth = window.innerWidth - docEl.clientWidth;
    const hasVerticalScrollbar =
      docEl.clientWidth > 0 &&
      docEl.scrollHeight > docEl.clientHeight &&
      scrollbarWidth > 0 &&
      scrollbarWidth < 64;

    if (hasVerticalScrollbar) {
      const computedPaddingRight =
        Number.parseFloat(window.getComputedStyle(body).paddingRight) || 0;
      body.style.paddingRight = `${computedPaddingRight + scrollbarWidth}px`;
    }

    docEl.style.overflow = 'hidden';
    docEl.style.overscrollBehavior = 'none';
    body.style.overflow = 'hidden';
    body.style.overscrollBehavior = 'none';
  }

  activeLockCount += 1;
}

function releaseBodyScrollLock(): void {
  if (activeLockCount === 0 || typeof document === 'undefined') {
    return;
  }

  activeLockCount -= 1;
  if (activeLockCount === 0 && savedStyles) {
    const docEl = document.documentElement;
    const body = document.body;
    docEl.style.overflow = savedStyles.htmlOverflow;
    docEl.style.overscrollBehavior = savedStyles.htmlOverscrollBehavior;
    if (body) {
      body.style.overflow = savedStyles.bodyOverflow;
      body.style.overscrollBehavior = savedStyles.bodyOverscrollBehavior;
      body.style.paddingRight = savedStyles.bodyPaddingRight;
    }
    savedStyles = null;
  }
}

/**
 * Reference-counted background page scroll lock for modals, sheets, and popups.
 */
export function useBodyScrollLock(locked: boolean): void {
  useEffect(() => {
    if (!locked) {
      return;
    }
    acquireBodyScrollLock();
    return () => {
      releaseBodyScrollLock();
    };
  }, [locked]);
}
