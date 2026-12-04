import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { DEFAULT_REWARD_CONFIGS } from '@/features/rewards';
import { ParentSettingsView, type ParentSettingsViewProps } from './ParentSettingsView';

function createProps(overrides?: Partial<ParentSettingsViewProps>): ParentSettingsViewProps {
  return {
    parentProfile: {
      name: 'Bố Trung',
      phone: '0868920271',
      email: 'trung8d2005@gmail.com',
    },
    childProfile: {
      name: 'Bé Bí',
      birthDate: '2024-01-03',
      ageGroup: '2-4',
      companionName: 'Bố Trung',
      preferredSlots: ['morning'],
    },
    hasCompletedProfile: false,
    stars: 0,
    rewardConfigs: DEFAULT_REWARD_CONFIGS,
    activeRewardGrants: {},
    rewardRedemptions: [],
    starTransactions: [],
    quickNeedPriorityIds: ['rest', 'too-loud'],
    quickNeedSoundEnabled: false,
    canSignOut: true,
    onEditProfile: vi.fn(),
    onSignOut: vi.fn(),
    onSaveRewardConfig: vi.fn(),
    onTopUpDemoStars: vi.fn(),
    onChangeQuickNeedSettings: vi.fn(),
    onOpenQuickNeedPrint: vi.fn(),
    onOpenSos: vi.fn(),
    onResetFamilyData: vi.fn(),
    ...overrides,
  };
}

describe('ParentSettingsView', () => {
  it('places Đăng xuất at the very bottom (outside the parent card) and requires confirmation before calling onSignOut', () => {
    const onSignOut = vi.fn();
    render(<ParentSettingsView {...createProps({ onSignOut })} />);

    // Parent info card should not contain Đăng xuất button
    const parentCard = screen.getByRole('heading', { name: 'Bố Trung' }).closest('.ui-card');
    expect(parentCard).not.toBeNull();
    expect(
      within(parentCard as HTMLElement).queryByRole('button', { name: /Đăng xuất/i })
    ).not.toBeInTheDocument();

    // Đăng xuất button is at the end of the settings list (after SOS / reset actions)
    const allButtons = screen.getAllByRole('button');
    const lastButton = allButtons[allButtons.length - 1];
    expect(lastButton).toHaveAccessibleName(/Đăng xuất/i);

    // Clicking Đăng xuất opens confirmation dialog without signing out immediately
    fireEvent.click(lastButton!);
    expect(onSignOut).not.toHaveBeenCalled();

    const confirmDialog = screen.getByRole('dialog', { name: /Xác nhận đăng xuất/i });
    expect(confirmDialog).toBeInTheDocument();

    // Cancel keeps session intact
    fireEvent.click(within(confirmDialog).getByRole('button', { name: /Hủy/i }));
    expect(onSignOut).not.toHaveBeenCalled();
    expect(screen.queryByRole('dialog', { name: /Xác nhận đăng xuất/i })).not.toBeInTheDocument();

    // Confirm invokes onSignOut
    fireEvent.click(screen.getByRole('button', { name: /Đăng xuất/i }));
    const confirmDialogAgain = screen.getByRole('dialog', { name: /Xác nhận đăng xuất/i });
    fireEvent.click(within(confirmDialogAgain).getByRole('button', { name: /Đăng xuất/i }));
    expect(onSignOut).toHaveBeenCalledTimes(1);
  });

  it('renders Bảng giao tiếp nhanh as a single button that navigates to its sub-page and back', () => {
    const onOpenQuickNeedPrint = vi.fn();
    render(<ParentSettingsView {...createProps({ onOpenQuickNeedPrint })} />);

    // Main Settings page does not show inline Quick Need card toggles or print button
    expect(screen.queryByRole('button', { name: /Ưu tiên thẻ Đau/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Bản in thẻ/i })).not.toBeInTheDocument();

    // Single CTA button opens the Quick Need sub-page
    fireEvent.click(screen.getByRole('button', { name: /Thiết lập thẻ “Con cần…”/i }));

    expect(screen.getByRole('button', { name: /Quay lại cài đặt/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Ưu tiên thẻ Đau/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Bản in thẻ “Con cần…”/i }));
    expect(onOpenQuickNeedPrint).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: /Quay lại cài đặt/i }));
    expect(screen.getByRole('button', { name: /Chỉnh sửa hồ sơ/i })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Ưu tiên thẻ Đau/i })).not.toBeInTheDocument();
  });

  it('navigates into Quản lý giờ giải trí sub-page and back without modal stacking', () => {
    render(<ParentSettingsView {...createProps()} />);

    fireEvent.click(screen.getByRole('button', { name: /Cấu hình giờ giải trí/i }));
    expect(screen.getByRole('button', { name: /Quay lại cài đặt/i })).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Quay lại cài đặt/i }));
    expect(screen.getByRole('button', { name: /Chỉnh sửa hồ sơ/i })).toBeInTheDocument();
  });

  it('requires confirmation before calling onResetFamilyData', () => {
    const onResetFamilyData = vi.fn();
    render(<ParentSettingsView {...createProps({ onResetFamilyData })} />);

    fireEvent.click(screen.getByRole('button', { name: /Đặt lại dữ liệu ban đầu/i }));
    expect(onResetFamilyData).not.toHaveBeenCalled();

    const confirmDialog = screen.getByRole('dialog', { name: /Xác nhận đặt lại dữ liệu/i });
    fireEvent.click(within(confirmDialog).getByRole('button', { name: /Hủy/i }));
    expect(onResetFamilyData).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: /Đặt lại dữ liệu ban đầu/i }));
    const confirmDialogAgain = screen.getByRole('dialog', { name: /Xác nhận đặt lại dữ liệu/i });
    fireEvent.click(within(confirmDialogAgain).getByRole('button', { name: /Đặt lại dữ liệu/i }));
    expect(onResetFamilyData).toHaveBeenCalledTimes(1);
  });

  it('shows read-only child gender badge without inline gender switcher buttons outside profile editor', () => {
    render(
      <ParentSettingsView
        {...createProps({
          childProfile: {
            name: 'Bé Bí',
            birthDate: '2024-01-03',
            ageGroup: '2-4',
            gender: 'boy',
            companionName: 'Bố Trung',
            preferredSlots: ['morning'],
          },
        })}
      />
    );

    expect(screen.getByText('Bé trai')).toBeInTheDocument();
    expect(screen.queryByRole('group', { name: /Chọn giới tính của bé/i })).not.toBeInTheDocument();
    expect(screen.queryByText(/Giao diện & icon 3D theo giới tính/i)).not.toBeInTheDocument();
  });
});
