import type { PropsWithChildren } from 'react';
import { Button } from './Button';

export interface ModalProps extends PropsWithChildren {
  isOpen: boolean;
  title: string;
  onClose: () => void;
}

export function Modal({ isOpen, title, onClose, children }: ModalProps) {
  if (!isOpen) {
    return null;
  }

  return (
    <div className="ui-modal-backdrop" role="dialog" aria-modal="true" aria-label={title}>
      <div className="ui-modal">
        <div className="ui-modal__header no-print">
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
