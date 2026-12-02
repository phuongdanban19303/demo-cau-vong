import {
  useEffect,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
  type PropsWithChildren,
  type TouchEvent as ReactTouchEvent,
} from 'react';
import { Button } from './Button';

export interface ModalProps extends PropsWithChildren {
  isOpen: boolean;
  title: string;
  onClose: () => void;
  variant?: 'center' | 'sheet';
}

const SHEET_DISMISS_THRESHOLD_PX = 80;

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

export function Modal({ isOpen, title, onClose, variant = 'center', children }: ModalProps) {
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const startYRef = useRef<number | null>(null);
  const currentOffsetRef = useRef(0);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!isOpen) {
      setDragOffset(0);
      setIsDragging(false);
      startYRef.current = null;
      currentOffsetRef.current = 0;
    }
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
        onCloseRef.current();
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
    <div
      className={`ui-modal-backdrop ${isSheet ? 'ui-modal-backdrop--sheet' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        className={`ui-modal ${isSheet ? 'ui-modal--sheet' : ''}`}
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
          <h2>{title}</h2>
          <Button variant="secondary" onClick={onClose} aria-label="Đóng">
            Đóng
          </Button>
        </div>
        <div className="ui-modal__body">{children}</div>
      </div>
    </div>
  );
}
