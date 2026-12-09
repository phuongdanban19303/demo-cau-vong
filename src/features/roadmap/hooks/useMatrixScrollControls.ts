import {
  useCallback,
  useEffect,
  useState,
  type MouseEvent as ReactMouseEvent,
  type RefObject,
} from 'react';

export interface MatrixScrollState {
  isScrollable: boolean;
  canScrollLeft: boolean;
  canScrollRight: boolean;
}

function getHorizontalScrollBehavior(): ScrollBehavior {
  if (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    return 'auto';
  }
  return 'smooth';
}

const PAN_EXCLUDED_SELECTOR =
  'button, a, input, select, textarea, .roadmap-matrix-card__drag-area, .roadmap-matrix-card__grip-btn';

/**
 * Tracks horizontal overflow edges and exposes mouse drag-to-pan, Shift+Wheel,
 * and day-jump helpers for weekly timetable scroll containers.
 */
export function useMatrixScrollControls(
  scrollRef: RefObject<HTMLDivElement | null>,
  activeKey: string | number | boolean
) {
  const [scrollState, setScrollState] = useState<MatrixScrollState>({
    isScrollable: false,
    canScrollLeft: false,
    canScrollRight: false,
  });
  const [activeDayPill, setActiveDayPill] = useState<number | null>(null);
  const [isPanning, setIsPanning] = useState(false);

  const syncScrollState = useCallback(() => {
    const el = scrollRef.current;
    if (!el) {
      return;
    }
    const maxScrollLeft = Math.max(0, Math.round(el.scrollWidth - el.clientWidth));
    const isScrollable = maxScrollLeft > 4;
    const scrollLeft = Math.min(maxScrollLeft, Math.max(0, Math.round(el.scrollLeft)));
    const canScrollLeft = isScrollable && scrollLeft > 4;
    const canScrollRight = isScrollable && scrollLeft < maxScrollLeft - 4;
    setScrollState((prev) =>
      prev.isScrollable === isScrollable &&
      prev.canScrollLeft === canScrollLeft &&
      prev.canScrollRight === canScrollRight
        ? prev
        : { isScrollable, canScrollLeft, canScrollRight }
    );
  }, [scrollRef]);

  useEffect(() => {
    syncScrollState();
    const rafId =
      typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function'
        ? window.requestAnimationFrame(syncScrollState)
        : null;
    window.addEventListener('resize', syncScrollState);
    return () => {
      if (rafId !== null && typeof window.cancelAnimationFrame === 'function') {
        window.cancelAnimationFrame(rafId);
      }
      window.removeEventListener('resize', syncScrollState);
    };
  }, [activeKey, syncScrollState]);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) {
      return;
    }
    const handleWheel = (ev: WheelEvent) => {
      if (!ev.shiftKey || Math.abs(ev.deltaY) === 0 || el.scrollWidth <= el.clientWidth + 4) {
        return;
      }
      ev.preventDefault();
      const maxLeft = Math.max(0, el.scrollWidth - el.clientWidth);
      el.scrollLeft = Math.min(maxLeft, Math.max(0, el.scrollLeft + ev.deltaY));
      setActiveDayPill(null);
      syncScrollState();
    };
    el.addEventListener('wheel', handleWheel, { passive: false });
    return () => el.removeEventListener('wheel', handleWheel);
  }, [activeKey, scrollRef, syncScrollState]);

  const handleMouseDown = useCallback(
    (e: ReactMouseEvent<HTMLDivElement>) => {
      if (e.button !== 0) {
        return;
      }
      const target = e.target as HTMLElement | null;
      if (target?.closest(PAN_EXCLUDED_SELECTOR)) {
        return;
      }
      const el = scrollRef.current;
      if (!el || el.scrollWidth <= el.clientWidth + 4) {
        return;
      }
      const startX = e.clientX;
      const startScrollLeft = el.scrollLeft;
      const maxLeft = Math.max(0, el.scrollWidth - el.clientWidth);
      setActiveDayPill(null);
      setIsPanning(true);

      const handleMouseMove = (moveEv: MouseEvent) => {
        const deltaX = moveEv.clientX - startX;
        el.scrollLeft = Math.min(maxLeft, Math.max(0, startScrollLeft - deltaX));
        syncScrollState();
      };

      const handleMouseUp = () => {
        setIsPanning(false);
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('mouseup', handleMouseUp);
      };

      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    },
    [scrollRef, syncScrollState]
  );

  const scrollToDay = useCallback(
    (dayIndex: number) => {
      const el = scrollRef.current;
      if (!el) {
        return;
      }
      const stickyCol = el.querySelector<HTMLElement>('.roadmap-matrix-slot-col');
      const stickyWidth = stickyCol?.getBoundingClientRect().width || 68;
      const targetCol = el.querySelector<HTMLElement>(`th[data-day-col="${dayIndex}"]`);
      const maxLeft = Math.max(0, el.scrollWidth - el.clientWidth);

      let targetLeft = dayIndex * 110;
      if (targetCol) {
        const scrollerRect = el.getBoundingClientRect();
        const colRect = targetCol.getBoundingClientRect();
        const rawDelta =
          colRect.width > 0
            ? el.scrollLeft + (colRect.left - scrollerRect.left) - stickyWidth
            : Math.max(0, targetCol.offsetLeft - stickyWidth);
        targetLeft = maxLeft > 0 ? Math.min(maxLeft, Math.max(0, rawDelta)) : Math.max(0, rawDelta);
      }

      setActiveDayPill(dayIndex);
      if (typeof el.scrollTo === 'function') {
        el.scrollTo({ left: targetLeft, behavior: getHorizontalScrollBehavior() });
      } else {
        el.scrollLeft = targetLeft;
      }
    },
    [scrollRef]
  );

  return {
    scrollState,
    activeDayPill,
    isPanning,
    syncScrollState,
    handleMouseDown,
    scrollToDay,
  };
}
