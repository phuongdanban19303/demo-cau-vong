import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { PersonalizationPrompt } from './PersonalizationPrompt';

describe('PersonalizationPrompt', () => {
  it('allows highlighting topic chips without calling onAccept until Chia sẻ thêm is clicked, and wires snooze/disable', () => {
    const onAccept = vi.fn();
    const onSnooze = vi.fn();
    const onDismissForever = vi.fn();

    render(
      <PersonalizationPrompt
        isOpen={true}
        onAccept={onAccept}
        onSnooze={onSnooze}
        onDismissForever={onDismissForever}
      />
    );

    const commChip = screen.getByRole('button', { name: /Giao tiếp & Xã hội/i });
    fireEvent.click(commChip);
    expect(commChip).toHaveAttribute('aria-pressed', 'true');
    // Chip click alone must NOT commit concernIds
    expect(onAccept).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: /Để sau/i }));
    expect(onSnooze).toHaveBeenCalledTimes(1);
    expect(onAccept).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: /Không hỏi lại/i }));
    expect(onDismissForever).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: /Chia sẻ thêm/i }));
    expect(onAccept).toHaveBeenCalledWith(['communication']);
  });
});
