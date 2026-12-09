import { createEvent, fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Modal } from './Modal';

function ModalHarness() {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <button type="button" onClick={() => setOpen(true)}>
        Mở hộp thoại
      </button>
      <Modal isOpen={open} title="Hộp thoại thử" onClose={() => setOpen(false)}>
        <input aria-label="Ô nhập bên trong" />
        <button type="button" onClick={() => setOpen(false)}>
          Lưu và đóng
        </button>
      </Modal>
    </div>
  );
}

describe('Modal accessibility and scroll lock', () => {
  it('moves initial focus into dialog, closes on Escape, traps Tab/Shift+Tab, and restores focus to trigger on close', () => {
    render(<ModalHarness />);

    const trigger = screen.getByRole('button', { name: /Mở hộp thoại/i });
    trigger.focus();
    expect(document.activeElement).toBe(trigger);

    fireEvent.click(trigger);
    const dialog = screen.getByRole('dialog', { name: /Hộp thoại thử/i });
    expect(dialog.contains(document.activeElement)).toBe(true);

    const closeHeaderBtn = screen.getByRole('button', { name: /^Đóng$/i });
    const innerInput = screen.getByLabelText(/Ô nhập bên trong/i);
    const saveBtn = screen.getByRole('button', { name: /Lưu và đóng/i });

    // Tab from last focusable wraps back to first focusable inside dialog
    saveBtn.focus();
    fireEvent.keyDown(dialog, { key: 'Tab' });
    expect(document.activeElement).toBe(closeHeaderBtn);

    // Shift+Tab from first focusable wraps back to last focusable inside dialog
    closeHeaderBtn.focus();
    fireEvent.keyDown(dialog, { key: 'Tab', shiftKey: true });
    expect(document.activeElement).toBe(saveBtn);

    // Move focus to input and hit Escape -> closes modal and restores trigger focus
    innerInput.focus();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(document.activeElement).toBe(trigger);
  });

  it('locks background page scroll when open and keeps it locked until nested modals all close', () => {
    const outer = render(
      <Modal isOpen={true} title="Hộp thoại ngoài" onClose={() => undefined}>
        <p>Nội dung ngoài</p>
      </Modal>
    );

    expect(document.documentElement.style.overflow).toBe('hidden');
    expect(document.body.style.overflow).toBe('hidden');

    const inner = render(
      <Modal isOpen={true} title="Hộp thoại trong" onClose={() => undefined}>
        <p>Nội dung trong</p>
      </Modal>
    );

    expect(document.documentElement.style.overflow).toBe('hidden');
    expect(document.body.style.overflow).toBe('hidden');

    inner.unmount();

    expect(document.documentElement.style.overflow).toBe('hidden');
    expect(document.body.style.overflow).toBe('hidden');

    outer.unmount();

    expect(document.documentElement.style.overflow).toBe('');
    expect(document.body.style.overflow).toBe('');
  });

  it('blocks wheel and touchmove scrolling outside modal content while allowing scrollable modal body', () => {
    render(
      <Modal isOpen={true} title="Hộp thoại cuộn" onClose={() => undefined}>
        <div data-testid="modal-content">Nội dung dài</div>
      </Modal>
    );

    const backdrop = screen.getByRole('dialog', { name: /Hộp thoại cuộn/i });
    const content = screen.getByTestId('modal-content');
    const modalBody = content.closest('.ui-modal__body') as HTMLElement;
    expect(modalBody).not.toBeNull();

    // Wheeling on backdrop outside the modal box must be prevented
    const backdropWheel = createEvent.wheel(backdrop, { deltaY: 120, cancelable: true });
    fireEvent(backdrop, backdropWheel);
    expect(backdropWheel.defaultPrevented).toBe(true);

    // Touch-dragging on backdrop outside the modal box must be prevented
    const backdropTouchMove = createEvent.touchMove(backdrop, {
      touches: [{ clientX: 100, clientY: 160 }],
      cancelable: true,
    });
    fireEvent(backdrop, backdropTouchMove);
    expect(backdropTouchMove.defaultPrevented).toBe(true);

    // Inside a scrollable modal body, scrolling down when not at bottom is allowed
    const origGetComputedStyle = window.getComputedStyle;
    vi.spyOn(window, 'getComputedStyle').mockImplementation((el) => {
      const base = origGetComputedStyle(el);
      if (el === modalBody) {
        return { ...base, overflowY: 'auto', overflowX: 'visible' } as CSSStyleDeclaration;
      }
      return base;
    });
    Object.defineProperty(modalBody, 'scrollHeight', { value: 600, configurable: true });
    Object.defineProperty(modalBody, 'clientHeight', { value: 250, configurable: true });
    Object.defineProperty(modalBody, 'scrollTop', {
      value: 40,
      writable: true,
      configurable: true,
    });

    const bodyWheelMiddle = createEvent.wheel(content, { deltaY: 80, cancelable: true });
    fireEvent(content, bodyWheelMiddle);
    expect(bodyWheelMiddle.defaultPrevented).toBe(false);

    // At the very top scrolling up, wheel chaining to the background page is blocked
    modalBody.scrollTop = 0;
    const bodyWheelAtTop = createEvent.wheel(content, { deltaY: -80, cancelable: true });
    fireEvent(content, bodyWheelAtTop);
    expect(bodyWheelAtTop.defaultPrevented).toBe(true);

    vi.restoreAllMocks();
  });
});
