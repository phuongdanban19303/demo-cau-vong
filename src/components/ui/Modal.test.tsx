import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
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

describe('Modal accessibility', () => {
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
});
