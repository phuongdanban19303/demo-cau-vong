import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { WorkspaceTransferSummary } from '../types/auth.types';
import { DemoAccountView } from './DemoAccountView';

const emptySummary: WorkspaceTransferSummary = {
  hasData: false,
  stage: null,
  concernCount: 0,
  materialCount: 0,
  taskCount: 0,
  stars: 0,
  isActivated: false,
};

const activeSummary: WorkspaceTransferSummary = {
  hasData: true,
  childName: 'Bé Bông',
  stage: 'assessed',
  concernCount: 1,
  materialCount: 5,
  taskCount: 12,
  stars: 4,
  isActivated: true,
};

describe('DemoAccountView', () => {
  it('displays parent account details, child birth date & age group, logout, and confirmed data reset', () => {
    const onSignOut = vi.fn();
    const onResetCurrentWorkspace = vi.fn();
    const onOpenUnderstand = vi.fn();

    render(
      <DemoAccountView
        session={{ accountId: 'demo-parent-a', signedInAt: '2026-12-03T09:00:00Z' }}
        guestSummary={emptySummary}
        accountSummaries={{
          'demo-parent-a': activeSummary,
          'demo-parent-b': emptySummary,
        }}
        currentSummary={activeSummary}
        parentProfile={{
          name: 'Mẹ Minh Anh',
          phone: '0912345678',
          email: 'minhanh@cauvong.demo',
        }}
        childName="Bé Bông"
        childBirthDate="2023-06-15"
        childAgeGroup="2-4"
        onSignOut={onSignOut}
        onResetCurrentWorkspace={onResetCurrentWorkspace}
        onOpenUnderstand={onOpenUnderstand}
      />
    );

    expect(screen.getByRole('heading', { name: /Mẹ Minh Anh/i })).toBeInTheDocument();
    expect(screen.getByText(/0912345678/)).toBeInTheDocument();
    expect(screen.getByText(/minhanh@cauvong\.demo/)).toBeInTheDocument();
    expect(screen.getByText(/15\/06\/2023/)).toBeInTheDocument();
    expect(screen.getByText(/Từ 2 đến dưới 4 tuổi/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Mở Hiểu con/i }));
    expect(onOpenUnderstand).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: /Đăng xuất/i }));
    expect(onSignOut).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: /Xóa dữ liệu tài khoản/i }));
    const confirmRegion = screen.getByRole('region', { name: /Xác nhận xóa dữ liệu/i });
    fireEvent.click(within(confirmRegion).getByRole('button', { name: /Xác nhận xóa dữ liệu/i }));
    expect(onResetCurrentWorkspace).toHaveBeenCalledTimes(1);
  });
});
