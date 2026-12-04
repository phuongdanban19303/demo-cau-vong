import { useState } from 'react';
import {
  Baby,
  CheckCircle2,
  Edit3,
  LogOut,
  Mail,
  Phone,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  UserCircle2,
} from 'lucide-react';
import {
  calculateChildAgeFromBirthDate,
  formatIsoDateForDisplay,
  getAgeGroupLabel,
} from '@/features/auth';
import {
  ParentRewardsManager,
  type ActiveRewardGrant,
  type RewardAppConfig,
  type RewardAppId,
  type RewardRedemptionRecord,
  type StarTransaction,
} from '@/features/rewards';
import { QuickNeedSettingsCard, type QuickNeedCardId } from '@/features/quick-need';
import {
  AnimatedSceneBanner,
  Badge,
  Button,
  Card,
  MascotAvatar,
  Modal,
  getChildGenderLabel,
} from '@/components/ui';
import type { ChildProfile, ParentAccountProfile } from '@/types/care';

export interface ParentSettingsViewProps {
  parentProfile?: ParentAccountProfile;
  childProfile: ChildProfile;
  hasCompletedProfile: boolean;
  stars: number;
  rewardConfigs: Record<RewardAppId, RewardAppConfig>;
  activeRewardGrants: Partial<Record<RewardAppId, ActiveRewardGrant>>;
  rewardRedemptions: RewardRedemptionRecord[];
  starTransactions: StarTransaction[];
  quickNeedPriorityIds: QuickNeedCardId[];
  quickNeedSoundEnabled: boolean;
  canSignOut: boolean;
  subPage?: SettingsSubPage;
  onChangeSubPage?: (subPage: SettingsSubPage) => void;
  onEditProfile: () => void;
  onSignOut: () => void;
  onSaveRewardConfig: (appId: RewardAppId, config: RewardAppConfig) => void;
  onTopUpDemoStars: () => void;
  onChangeQuickNeedSettings: (next: {
    priorityIds: QuickNeedCardId[];
    soundEnabled: boolean;
  }) => void;
  onOpenQuickNeedPrint: () => void;
  onOpenSos: () => void;
  onResetFamilyData: () => void;
}

export type SettingsSubPage = 'main' | 'rewards' | 'quick-need';

export function ParentSettingsView({
  parentProfile,
  childProfile,
  hasCompletedProfile,
  stars,
  rewardConfigs,
  activeRewardGrants,
  rewardRedemptions,
  starTransactions,
  quickNeedPriorityIds,
  quickNeedSoundEnabled,
  canSignOut,
  subPage,
  onChangeSubPage,
  onEditProfile,
  onSignOut,
  onSaveRewardConfig,
  onTopUpDemoStars,
  onChangeQuickNeedSettings,
  onOpenQuickNeedPrint,
  onOpenSos,
  onResetFamilyData,
}: ParentSettingsViewProps) {
  const [internalSubPage, setInternalSubPage] = useState<SettingsSubPage>('main');
  const activeSubPage = subPage ?? internalSubPage;
  const [signOutConfirmOpen, setSignOutConfirmOpen] = useState(false);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);
  const setActiveSubPage = (next: SettingsSubPage) => {
    if (onChangeSubPage) {
      onChangeSubPage(next);
    } else {
      setInternalSubPage(next);
    }
  };

  const ageInfo = childProfile.birthDate
    ? calculateChildAgeFromBirthDate(childProfile.birthDate)
    : null;
  const ageGroupLabel = getAgeGroupLabel(ageInfo?.ageGroup ?? childProfile.ageGroup);
  const genderLabel = getChildGenderLabel(childProfile.gender);

  if (activeSubPage === 'rewards') {
    return (
      <section className="mobile-stack" aria-label="Quản lý giờ giải trí">
        <ParentRewardsManager
          stars={stars}
          configs={rewardConfigs}
          activeGrants={activeRewardGrants}
          redemptions={rewardRedemptions}
          starTransactions={starTransactions}
          onSaveConfig={onSaveRewardConfig}
          onTopUpDemoStars={onTopUpDemoStars}
          displayMode="configurator"
          onOpenConfigurator={() => setActiveSubPage('rewards')}
          onBackFromConfigurator={() => setActiveSubPage('main')}
        />
      </section>
    );
  }

  if (activeSubPage === 'quick-need') {
    return (
      <QuickNeedSettingsCard
        priorityIds={quickNeedPriorityIds}
        soundEnabled={quickNeedSoundEnabled}
        onChangeSettings={onChangeQuickNeedSettings}
        onOpenPrint={onOpenQuickNeedPrint}
        displayMode="editor"
        onBackFromEditor={() => setActiveSubPage('main')}
      />
    );
  }

  return (
    <section className="mobile-stack settings-page" aria-label="Cài đặt phụ huynh">
      <Card className="settings-hero-banner">
        <div className="settings-hero-banner__copy">
          <strong>Cài đặt gia đình</strong>
          <span>Quản lý hồ sơ, giờ giải trí &amp; thẻ giao tiếp của con.</span>
        </div>
        <AnimatedSceneBanner scene="settings" compact />
      </Card>

      {/* 1. Hồ sơ của bé */}
      <Card className="settings-card settings-card--sky">
        <div className="settings-card__header">
          <div className="settings-card__identity">
            <span className="settings-card__icon settings-card__icon--sky" aria-hidden="true">
              {childProfile.gender ? (
                <MascotAvatar gender={childProfile.gender} size={36} />
              ) : (
                <Baby size={19} />
              )}
            </span>
            <div className="settings-card__title-group">
              <h2 className="settings-card__title">Hồ sơ của {childProfile.name.trim() || 'bé'}</h2>
              <p className="settings-card__subtitle">
                {childProfile.birthDate
                  ? `${formatIsoDateForDisplay(childProfile.birthDate)}${
                      ageInfo?.valid && ageInfo.ageLabel ? ` (${ageInfo.ageLabel})` : ''
                    }`
                  : 'Cập nhật thông tin & nhu cầu hỗ trợ'}
              </p>
            </div>
          </div>
          <Badge
            tone={hasCompletedProfile ? 'success' : 'warning'}
            className="settings-card__badge"
          >
            {hasCompletedProfile ? (
              <>
                <CheckCircle2 size={13} aria-hidden="true" />
                Đã hoàn tất
              </>
            ) : (
              'Chưa hoàn tất'
            )}
          </Badge>
        </div>

        {ageGroupLabel || genderLabel ? (
          <div className="settings-info-box">
            {ageGroupLabel ? (
              <div className="settings-info-row">
                <span>Nhóm tuổi:</span>
                <Badge tone="info">
                  <Sparkles size={13} aria-hidden="true" />
                  {ageGroupLabel}
                </Badge>
              </div>
            ) : null}
            {genderLabel ? (
              <div className="settings-info-row">
                <span>Giới tính:</span>
                <Badge tone="neutral">{genderLabel}</Badge>
              </div>
            ) : null}
          </div>
        ) : null}

        <Button onClick={onEditProfile} className="settings-card__cta">
          <Edit3 size={16} aria-hidden="true" />
          Chỉnh sửa hồ sơ
        </Button>
      </Card>

      {/* 2. Thông tin phụ huynh */}
      <Card className="settings-card">
        <div className="settings-card__header">
          <div className="settings-card__identity">
            <span className="settings-card__icon settings-card__icon--slate" aria-hidden="true">
              <UserCircle2 size={19} />
            </span>
            <div className="settings-card__title-group">
              <h3 className="settings-card__title">
                {parentProfile?.name || 'Tài khoản gia đình'}
              </h3>
              <p className="settings-card__subtitle">Thông tin phụ huynh đã đăng ký</p>
            </div>
          </div>
          <Badge tone="neutral" className="settings-card__badge">
            Phụ huynh
          </Badge>
        </div>

        {parentProfile ? (
          <div className="settings-info-box">
            <div className="settings-info-row">
              <Phone size={15} aria-hidden="true" />
              <span>SĐT:</span>
              <strong>{parentProfile.phone}</strong>
            </div>
            <div className="settings-info-row">
              <Mail size={15} aria-hidden="true" />
              <span>Email:</span>
              <strong>{parentProfile.email}</strong>
            </div>
          </div>
        ) : null}
      </Card>

      {/* 3. Quản lý giờ giải trí */}
      <ParentRewardsManager
        stars={stars}
        configs={rewardConfigs}
        activeGrants={activeRewardGrants}
        redemptions={rewardRedemptions}
        starTransactions={starTransactions}
        onSaveConfig={onSaveRewardConfig}
        onTopUpDemoStars={onTopUpDemoStars}
        displayMode="compact"
        onOpenConfigurator={() => setActiveSubPage('rewards')}
        onBackFromConfigurator={() => setActiveSubPage('main')}
      />

      {/* 4. Bảng giao tiếp nhanh "Con cần..." (1 nút chuyển trang) */}
      <QuickNeedSettingsCard
        priorityIds={quickNeedPriorityIds}
        soundEnabled={quickNeedSoundEnabled}
        onChangeSettings={onChangeQuickNeedSettings}
        onOpenPrint={onOpenQuickNeedPrint}
        displayMode="compact"
        onOpenEditor={() => setActiveSubPage('quick-need')}
      />

      {/* 5. Hỗ trợ an toàn & Đặt lại dữ liệu */}
      <Card className="settings-card">
        <div className="settings-card__header">
          <div className="settings-card__identity">
            <span className="settings-card__icon settings-card__icon--rose" aria-hidden="true">
              <ShieldAlert size={19} />
            </span>
            <div className="settings-card__title-group">
              <h3 className="settings-card__title">Hỗ trợ &amp; Dữ liệu</h3>
              <p className="settings-card__subtitle">An toàn khẩn cấp và đặt lại thiết bị</p>
            </div>
          </div>
        </div>

        <div className="settings-utility-actions">
          <Button variant="secondary" onClick={onOpenSos}>
            <ShieldAlert size={15} aria-hidden="true" />
            SOS khẩn cấp
          </Button>
          <Button variant="secondary" onClick={() => setResetConfirmOpen(true)}>
            <RotateCcw size={15} aria-hidden="true" />
            Đặt lại dữ liệu ban đầu
          </Button>
        </div>
      </Card>

      {/* 6. Nút Đăng xuất ở cuối cùng */}
      {canSignOut ? (
        <div className="settings-signout-footer">
          <Button
            variant="secondary"
            className="settings-signout-btn"
            onClick={() => setSignOutConfirmOpen(true)}
          >
            <LogOut size={16} aria-hidden="true" />
            Đăng xuất
          </Button>
        </div>
      ) : null}

      <Modal
        isOpen={resetConfirmOpen}
        title="Xác nhận đặt lại dữ liệu"
        onClose={() => setResetConfirmOpen(false)}
      >
        <p className="settings-confirm-text">
          Thao tác này sẽ xóa toàn bộ tiến độ, lịch tập đã tạo và đưa hồ sơ về trạng thái ban đầu
          sau khi đăng ký. Bạn có chắc muốn tiếp tục?
        </p>
        <div className="settings-confirm-actions">
          <Button variant="secondary" onClick={() => setResetConfirmOpen(false)}>
            Hủy
          </Button>
          <Button
            variant="danger"
            onClick={() => {
              setResetConfirmOpen(false);
              onResetFamilyData();
            }}
          >
            <RotateCcw size={15} aria-hidden="true" />
            Đặt lại dữ liệu
          </Button>
        </div>
      </Modal>

      <Modal
        isOpen={signOutConfirmOpen}
        title="Xác nhận đăng xuất"
        onClose={() => setSignOutConfirmOpen(false)}
      >
        <p className="settings-confirm-text">
          Bạn có chắc muốn đăng xuất khỏi tài khoản phụ huynh? Hồ sơ và tiến độ của bé vẫn được lưu
          an toàn trên thiết bị.
        </p>
        <div className="settings-confirm-actions">
          <Button variant="secondary" onClick={() => setSignOutConfirmOpen(false)}>
            Hủy
          </Button>
          <Button
            variant="danger"
            onClick={() => {
              setSignOutConfirmOpen(false);
              onSignOut();
            }}
          >
            <LogOut size={15} aria-hidden="true" />
            Đăng xuất
          </Button>
        </div>
      </Modal>
    </section>
  );
}
