import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Modal } from './Modal';

describe('Modal bottom-sheet swipe-down', () => {
  it('slides up as a bottom sheet and closes when dragged down >= 80px, staying open if dragged < 80px', () => {
    const onClose = vi.fn();
    render(
      <Modal isOpen title="Đánh giá buổi tập" variant="sheet" onClose={onClose}>
        <p>Nội dung đánh giá</p>
      </Modal>
    );

    const dialog = screen.getByRole('dialog', { name: /Đánh giá buổi tập/i });
    expect(dialog).toHaveClass('ui-modal-backdrop--sheet');
    const sheet = dialog.querySelector('.ui-modal--sheet');
    expect(sheet).toBeInTheDocument();

    const handle = screen.getByTestId('modal-sheet-drag-handle');

    // Drag down 40px (< 80px) -> does not close
    fireEvent.mouseDown(handle, { clientY: 100 });
    fireEvent.mouseMove(window, { clientY: 140 });
    fireEvent.mouseUp(window, { clientY: 140 });
    expect(onClose).not.toHaveBeenCalled();

    // Touch swipe down 95px (>= 80px) -> closes!
    fireEvent.touchStart(handle, { touches: [{ clientY: 100 }] });
    fireEvent.touchMove(window, { touches: [{ clientY: 195 }] });
    fireEvent.touchEnd(window, { changedTouches: [{ clientY: 195 }] });
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
