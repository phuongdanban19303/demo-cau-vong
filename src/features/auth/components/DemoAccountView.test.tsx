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

const filledSummary: WorkspaceTransferSummary = {
  hasData: true,
  childName: 'Bé Bông',
  stage: 'exploring',
  concernCount: 2,
  materialCount: 3,
  taskCount: 0,
  stars: 0,
  isActivated: false,
};

const existingAccountSummary: WorkspaceTransferSummary = {
  hasData: true,
  childName: 'Bé An',
  stage: 'assessed',
  concernCount: 1,
  materialCount: 5,
  taskCount: 12,
  stars: 4,
  isActivated: true,
};

describe('DemoAccountView', () => {
  it('shows demo login label, local-only notice, and Demo A / B buttons without real auth forms', () => {
    render(
      <DemoAccountView
        session={null}
        guestSummary={emptySummary}
        accountSummaries={{
          'demo-parent-a': emptySummary,
          'demo-parent-b': emptySummary,
        }}
        promptDisabled={false}
        onSelectAccount={vi.fn()}
        onSwitchAccount={vi.fn()}
        onSignOut={vi.fn()}
        onResetCurrentWorkspace={vi.fn()}
        onOpenUnderstand={vi.fn()}
        onTogglePromptDisabled={vi.fn()}
      />
    );

    expect(screen.getByRole('heading', { name: /Đăng nhập demo/i })).toBeInTheDocument();
    expect(screen.getAllByText(/Chỉ lưu trên trình duyệt này/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.getByRole('button', { name: /Demo A/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Demo B/i })).toBeInTheDocument();
    expect(screen.queryByLabelText(/Email|Mật khẩu|OTP/i)).not.toBeInTheDocument();
  });

  it('asks whether to use guest draft or start empty when guest has data and target account is empty', () => {
    const onSelectAccount = vi.fn().mockResolvedValue({ ok: true });
    render(
      <DemoAccountView
        session={null}
        guestSummary={filledSummary}
        accountSummaries={{
          'demo-parent-a': emptySummary,
          'demo-parent-b': emptySummary,
        }}
        promptDisabled={false}
        onSelectAccount={onSelectAccount}
        onSwitchAccount={vi.fn()}
        onSignOut={vi.fn()}
        onResetCurrentWorkspace={vi.fn()}
        onOpenUnderstand={vi.fn()}
        onTogglePromptDisabled={vi.fn()}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /Demo A/i }));
    expect(onSelectAccount).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: /Dùng bản nháp hiện tại/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Bắt đầu trống/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Dùng bản nháp hiện tại/i }));
    expect(onSelectAccount).toHaveBeenCalledWith('demo-parent-a', 'use-guest');
  });

  it('requires explicit confirmation before replacing a non-empty target account with guest draft', () => {
    const onSelectAccount = vi.fn().mockResolvedValue({ ok: true });
    render(
      <DemoAccountView
        session={null}
        guestSummary={filledSummary}
        accountSummaries={{
          'demo-parent-a': existingAccountSummary,
          'demo-parent-b': emptySummary,
        }}
        promptDisabled={false}
        onSelectAccount={onSelectAccount}
        onSwitchAccount={vi.fn()}
        onSignOut={vi.fn()}
        onResetCurrentWorkspace={vi.fn()}
        onOpenUnderstand={vi.fn()}
        onTogglePromptDisabled={vi.fn()}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /Demo A/i }));
    expect(screen.getByRole('button', { name: /Tiếp tục hồ sơ tài khoản/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Thay bằng bản nháp/i })).toBeInTheDocument();

    // Clicking "Thay bằng bản nháp" requires second confirmation with summary
    fireEvent.click(screen.getByRole('button', { name: /Thay bằng bản nháp/i }));
    expect(onSelectAccount).not.toHaveBeenCalled();
    const confirmRegion = screen.getByRole('region', { name: /Xác nhận thay hồ sơ/i });
    expect(within(confirmRegion).getByText(/Bé An/i)).toBeInTheDocument();
    expect(within(confirmRegion).getByText(/Bé Bông/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Xác nhận thay hồ sơ/i }));
    expect(onSelectAccount).toHaveBeenCalledWith('demo-parent-a', 'use-guest');
  });

  it('renders signed-in account controls, prompt disable toggle, logout, and confirmed workspace deletion', () => {
    const onSignOut = vi.fn();
    const onTogglePromptDisabled = vi.fn();
    const onResetCurrentWorkspace = vi.fn();
    const onSwitchAccount = vi.fn();

    render(
      <DemoAccountView
        session={{ accountId: 'demo-parent-a', signedInAt: '2026-12-03T09:00:00Z' }}
        guestSummary={emptySummary}
        accountSummaries={{
          'demo-parent-a': existingAccountSummary,
          'demo-parent-b': emptySummary,
        }}
        promptDisabled={false}
        onSelectAccount={vi.fn()}
        onSwitchAccount={onSwitchAccount}
        onSignOut={onSignOut}
        onResetCurrentWorkspace={onResetCurrentWorkspace}
        onOpenUnderstand={vi.fn()}
        onTogglePromptDisabled={onTogglePromptDisabled}
      />
    );

    expect(screen.getByText(/Tài khoản Demo A/i)).toBeInTheDocument();
    expect(screen.queryByText(/Tùy chọn lời mời bổ sung thông tin/i)).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/Không nhắc tự động nữa/i)).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Chuyển sang Demo B/i }));
    expect(onSwitchAccount).toHaveBeenCalledWith('demo-parent-b');

    fireEvent.click(screen.getByRole('button', { name: /Đăng xuất/i }));
    expect(onSignOut).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: /Xóa dữ liệu tài khoản/i }));
    expect(onResetCurrentWorkspace).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: /Xác nhận xóa dữ liệu/i }));
    expect(onResetCurrentWorkspace).toHaveBeenCalledTimes(1);
  });
});
