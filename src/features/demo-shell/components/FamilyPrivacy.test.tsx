import { fireEvent, render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { App } from '@/App';

const stateKey = 'app-cau-vong-demo-state-v3';

describe('Family privacy & mode boundaries on a shared device', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('restores family stars cleanly after reloading and keeps parent settings hidden in Child Mode', () => {
    localStorage.setItem(
      stateKey,
      JSON.stringify({
        schemaVersion: 4,
        activeMode: 'parent',
        parentTab: 'today',
        onboardingState: { step: 'completed', completed: true },
        stars: 47,
      })
    );
    const view = render(<App />);
    expect(screen.getByText('47 sao')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Sang Góc của con/i }));
    expect(screen.queryByRole('button', { name: /Cài đặt phụ huynh/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('navigation')).not.toBeInTheDocument();

    view.unmount();
    render(<App />);
    expect(screen.getAllByText('47 sao').length).toBeGreaterThanOrEqual(1);
  });

  it('requires parent gate confirmation before returning from Child Mode to Parent Mode', () => {
    localStorage.setItem(
      stateKey,
      JSON.stringify({
        schemaVersion: 4,
        activeMode: 'child',
        onboardingState: { step: 'completed', completed: true },
      })
    );
    render(<App />);
    expect(screen.queryByRole('navigation')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Dành cho bố mẹ/i }));
    const gate = screen.getByRole('dialog', { name: /Mở Góc bố mẹ\?/i });
    fireEvent.click(within(gate).getByRole('button', { name: /Quay lại/i }));
    expect(screen.queryByRole('navigation')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Dành cho bố mẹ/i }));
    fireEvent.click(
      within(screen.getByRole('dialog', { name: /Mở Góc bố mẹ\?/i })).getByRole('button', {
        name: 'Mở',
      })
    );
    expect(screen.getByRole('navigation', { name: /Menu điều hướng chính/i })).toBeInTheDocument();
  });

  it('prints from a standalone card sheet without mounting private parent content', () => {
    localStorage.setItem(
      stateKey,
      JSON.stringify({
        schemaVersion: 4,
        activeMode: 'parent',
        parentTab: 'today',
        onboardingState: { step: 'completed', completed: true },
      })
    );
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /^Cài đặt$/i }));
    fireEvent.click(screen.getByRole('button', { name: /Thiết lập thẻ “Con cần…”/i }));
    fireEvent.click(screen.getByRole('button', { name: /Bản in thẻ/i }));
    expect(screen.getByRole('dialog', { name: /Bản in bộ thẻ/ })).toBeInTheDocument();
    expect(screen.queryByRole('navigation')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Đóng' }));
    expect(screen.getByRole('navigation', { name: /Menu điều hướng chính/i })).toBeInTheDocument();
  });
});
