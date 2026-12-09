import {
  useEffect,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
  type PropsWithChildren,
  type TouchEvent as ReactTouchEvent,
} from 'react';
import { MotionConfig, motion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import { useBodyScrollLock } from '@/hooks/useBodyScrollLock';
import { Button } from './Button';

export interface ModalProps extends PropsWithChildren {
  isOpen: boolean;
  title: string;
  onClose: () => void;
  onBack?: () => void;
  onBackdropClose?: () => void;
  variant?: 'center' | 'sheet';
  className?: string;
}

const SHEET_DISMISS_THRESHOLD_PX = 80;
const FOCUSABLE_SELECTOR =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

function getFocusableElements(container: HTMLElement | null): HTMLElement[] {
  if (!container) {
    return [];
  }
  return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR));
}

function extractClientY(
  event:
    | PointerEvent
    | MouseEvent
    | TouchEvent
    | ReactPointerEvent<HTMLElement>
    | ReactMouseEvent<HTMLElement>
    | ReactTouchEvent<HTMLElement>
): number | null {
  if ('touches' in event) {
    const touch = event.touches[0] ?? event.changedTouches[0];
    return touch && Number.isFinite(touch.clientY) ? touch.clientY : null;
  }
  if ('clientY' in event && typeof event.clientY === 'number' && Number.isFinite(event.clientY)) {
    return event.clientY;
  }
  return null;
}

function canScrollElementInDirection(el: HTMLElement, deltaX: number, deltaY: number): boolean {
  const style = window.getComputedStyle(el);

  if (deltaY !== 0) {
    const isScrollableY =
      (style.overflowY === 'auto' || style.overflowY === 'scroll') &&
      el.scrollHeight > el.clientHeight;
    if (isScrollableY) {
      if (deltaY < 0 && el.scrollTop > 0) {
        return true;
      }
      if (deltaY > 0 && el.scrollTop + el.clientHeight < el.scrollHeight - 1) {
        return true;
      }
    }
  }

  if (deltaX !== 0) {
    const isScrollableX =
      (style.overflowX === 'auto' || style.overflowX === 'scroll') &&
      el.scrollWidth > el.clientWidth;
    if (isScrollableX) {
      if (deltaX < 0 && el.scrollLeft > 0) {
        return true;
      }
      if (deltaX > 0 && el.scrollLeft + el.clientWidth < el.scrollWidth - 1) {
        return true;
      }
    }
  }

  return false;
}

function hasScrollableAncestorInDirection(
  target: EventTarget | null,
  boundaryEl: HTMLElement,
  deltaX: number,
  deltaY: number
): boolean {
  let current: HTMLElement | null =
    target instanceof HTMLElement ? target : target instanceof Node ? target.parentElement : null;

  while (current && current !== boundaryEl) {
    if (canScrollElementInDirection(current, deltaX, deltaY)) {
      return true;
    }
    current = current.parentElement;
  }

  return false;
}

export function Modal({
  isOpen,
  title,
  onClose,
  onBack,
  onBackdropClose,
  variant = 'center',
  className = '',
  children,
}: ModalProps) {
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const startYRef = useRef<number | null>(null);
  const currentOffsetRef = useRef(0);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const wasOpenRef = useRef(false);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const onDismissRef = useRef(onBackdropClose ?? onClose);
  onDismissRef.current = onBackdropClose ?? onClose;

  useBodyScrollLock(isOpen);

  useEffect(() => {
    if (!isOpen) {
      setDragOffset(0);
      setIsDragging(false);
      startYRef.current = null;
      currentOffsetRef.current = 0;
    }
  }, [isOpen]);

  useEffect(() => {
    if (isOpen && !wasOpenRef.current) {
      wasOpenRef.current = true;
      previousFocusRef.current =
        document.activeElement instanceof HTMLElement ? document.activeElement : null;

      const focusables = getFocusableElements(dialogRef.current);
      if (focusables.length > 0) {
        focusables[0]!.focus();
      } else {
        dialogRef.current?.focus();
      }
    } else if (!isOpen && wasOpenRef.current) {
      wasOpenRef.current = false;
      const prev = previousFocusRef.current;
      previousFocusRef.current = null;
      if (prev && document.contains(prev)) {
        prev.focus();
      }
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        onCloseRef.current();
        return;
      }
      if (event.key !== 'Tab') {
        return;
      }
      const focusables = getFocusableElements(dialogRef.current);
      if (focusables.length === 0) {
        event.preventDefault();
        dialogRef.current?.focus();
        return;
      }
      const first = focusables[0]!;
      const last = focusables[focusables.length - 1]!;
      const active = document.activeElement;
      if (event.shiftKey) {
        if (active === first || !dialogRef.current?.contains(active)) {
          event.preventDefault();
          last.focus();
        }
      } else if (active === last || !dialogRef.current?.contains(active)) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }
    const backdropEl = dialogRef.current;
    if (!backdropEl) {
      return;
    }

    let lastTouchX: number | null = null;
    let lastTouchY: number | null = null;

    const handleWheel = (event: WheelEvent) => {
      if (event.ctrlKey) {
        return;
      }
      if (!hasScrollableAncestorInDirection(event.target, backdropEl, event.deltaX, event.deltaY)) {
        if (event.cancelable) {
          event.preventDefault();
        }
      }
    };

    const handleTouchStart = (event: TouchEvent) => {
      if (event.touches.length === 1) {
        const touch = event.touches[0]!;
        lastTouchX = touch.clientX;
        lastTouchY = touch.clientY;
      } else {
        lastTouchX = null;
        lastTouchY = null;
      }
    };

    const handleTouchMove = (event: TouchEvent) => {
      if (event.touches.length !== 1) {
        return;
      }

      if (event.target === backdropEl) {
        if (event.cancelable) {
          event.preventDefault();
        }
        return;
      }

      const touch = event.touches[0]!;
      const deltaX = lastTouchX !== null ? lastTouchX - touch.clientX : 0;
      const deltaY = lastTouchY !== null ? lastTouchY - touch.clientY : 0;
      lastTouchX = touch.clientX;
      lastTouchY = touch.clientY;

      if (event.target instanceof HTMLElement && event.target.closest('input[type="range"]')) {
        return;
      }

      if (Math.abs(deltaX) > Math.abs(deltaY)) {
        return;
      }

      if (
        deltaY !== 0 &&
        !hasScrollableAncestorInDirection(event.target, backdropEl, 0, deltaY) &&
        event.cancelable
      ) {
        event.preventDefault();
      }
    };

    backdropEl.addEventListener('wheel', handleWheel, { passive: false });
    backdropEl.addEventListener('touchstart', handleTouchStart, { passive: true });
    backdropEl.addEventListener('touchmove', handleTouchMove, { passive: false });

    return () => {
      backdropEl.removeEventListener('wheel', handleWheel);
      backdropEl.removeEventListener('touchstart', handleTouchStart);
      backdropEl.removeEventListener('touchmove', handleTouchMove);
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isDragging || variant !== 'sheet') {
      return;
    }

    const handleMove = (e: PointerEvent | MouseEvent | TouchEvent) => {
      if (startYRef.current === null) {
        return;
      }
      const clientY = extractClientY(e);
      if (clientY === null) {
        return;
      }
      const nextOffset = Math.max(0, clientY - startYRef.current);
      currentOffsetRef.current = nextOffset;
      setDragOffset(nextOffset);
    };

    const handleEnd = (e: PointerEvent | MouseEvent | TouchEvent) => {
      const startY = startYRef.current;
      const endY = extractClientY(e);
      const endOffset = startY !== null && endY !== null ? Math.max(0, endY - startY) : 0;
      const finalOffset = Math.max(currentOffsetRef.current, endOffset);
      startYRef.current = null;
      currentOffsetRef.current = 0;
      setIsDragging(false);
      setDragOffset(0);
      if (finalOffset >= SHEET_DISMISS_THRESHOLD_PX) {
        onDismissRef.current();
      }
    };

    window.addEventListener('pointermove', handleMove, { passive: true });
    window.addEventListener('mousemove', handleMove, { passive: true });
    window.addEventListener('touchmove', handleMove, { passive: true });
    window.addEventListener('pointerup', handleEnd);
    window.addEventListener('mouseup', handleEnd);
    window.addEventListener('touchend', handleEnd);
    window.addEventListener('pointercancel', handleEnd);
    window.addEventListener('touchcancel', handleEnd);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('touchmove', handleMove);
      window.removeEventListener('pointerup', handleEnd);
      window.removeEventListener('mouseup', handleEnd);
      window.removeEventListener('touchend', handleEnd);
      window.removeEventListener('pointercancel', handleEnd);
      window.removeEventListener('touchcancel', handleEnd);
    };
  }, [isDragging, variant]);

  if (!isOpen) {
    return null;
  }

  const isSheet = variant === 'sheet';

  const beginSheetDrag = (
    e:
      | ReactPointerEvent<HTMLDivElement>
      | ReactMouseEvent<HTMLDivElement>
      | ReactTouchEvent<HTMLDivElement>
  ) => {
    if (!isSheet || startYRef.current !== null) {
      return;
    }
    if ((e.target as HTMLElement).closest('button')) {
      return;
    }
    const clientY = extractClientY(e);
    if (clientY === null) {
      return;
    }
    startYRef.current = clientY;
    currentOffsetRef.current = 0;
    setIsDragging(true);
  };

  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        ref={dialogRef}
        tabIndex={-1}
        className={`ui-modal-backdrop ${isSheet ? 'ui-modal-backdrop--sheet' : 'ui-modal-backdrop--center'}`}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.2, ease: 'easeOut' }}
        onClick={(e) => {
          if (e.target === e.currentTarget) {
            (onBackdropClose ?? onClose)();
          }
        }}
      >
        <motion.div
          className={`ui-modal ${isSheet ? 'ui-modal--sheet' : 'ui-modal--center'} ${className}`.trim()}
          initial={isSheet ? { opacity: 0, y: 36 } : { opacity: 0, scale: 0.86, y: 26 }}
          animate={isSheet ? { opacity: 1, y: 0 } : { opacity: 1, scale: 1, y: 0 }}
          transition={
            isSheet
              ? { duration: 0.24, ease: [0.22, 1, 0.36, 1] }
              : { type: 'spring', stiffness: 360, damping: 25, mass: 0.85 }
          }
          style={
            isSheet && dragOffset > 0
              ? {
                  transform: `translateY(${dragOffset}px)`,
                  transition: isDragging ? 'none' : undefined,
                }
              : undefined
          }
        >
          {isSheet ? (
            <div
              className="ui-modal-sheet-handle-bar no-print"
              data-testid="modal-sheet-drag-handle"
              aria-label="Kéo xuống để đóng"
              onPointerDown={beginSheetDrag}
              onMouseDown={beginSheetDrag}
              onTouchStart={beginSheetDrag}
            >
              <span className="ui-modal-sheet-handle-pill" aria-hidden="true" />
            </div>
          ) : null}
          <div
            className="ui-modal__header no-print"
            onPointerDown={isSheet ? beginSheetDrag : undefined}
            onMouseDown={isSheet ? beginSheetDrag : undefined}
            onTouchStart={isSheet ? beginSheetDrag : undefined}
          >
            {onBack ? (
              <button
                type="button"
                className="ui-modal__back-btn"
                onClick={onBack}
                aria-label="Quay lại"
              >
                <ArrowLeft size={16} aria-hidden="true" />
              </button>
            ) : null}
            <h2>{title}</h2>
            <Button variant="secondary" onClick={onClose} aria-label="Đóng">
              Đóng
            </Button>
          </div>
          <div className="ui-modal__body">{children}</div>
        </motion.div>
      </motion.div>
    </MotionConfig>
  );
}
