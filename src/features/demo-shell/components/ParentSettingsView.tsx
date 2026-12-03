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
import { Badge, Button, Card } from '@/components/ui';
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
  onEditProfile,
  onSignOut,
  onSaveRewardConfig,
  onTopUpDemoStars,
  onChangeQuickNeedSettings,
  onOpenQuickNeedPrint,
  onOpenSos,
  onResetFamilyData,
}: ParentSettingsViewProps) {
  const [rewardsConfiguratorOpen, setRewardsConfiguratorOpen] = useState(false);

  const ageInfo = childProfile.birthDate
    ? calculateChildAgeFromBirthDate(childProfile.birthDate)
    : null;
  const ageGroupLabel = getAgeGroupLabel(ageInfo?.ageGroup ?? childProfile.ageGroup);

  if (rewardsConfiguratorOpen) {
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
          onOpenConfigurator={() => setRewardsConfiguratorOpen(true)}
          onBackFromConfigurator={() => setRewardsConfiguratorOpen(false)}
        />
      </section>
    );
  }

  return (
    <section className="mobile-stack" aria-label="Cài đặt phụ huynh">
      {/* 1. Chỉnh sửa hồ sơ cho con */}
      <Card className="settings-profile-cta-card">
        <div className="progress-card-head">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
            <Baby size={22} color="#0284c7" aria-hidden="true" />
            <div>
              <h2 style={{ fontSize: '1.08rem', fontWeight: 800 }}>
                Hồ sơ của {childProfile.name.trim() || 'bé'}
              </h2>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                {childProfile.birthDate
                  ? `${formatIsoDateForDisplay(childProfile.birthDate)}${
                      ageInfo?.valid && ageInfo.ageLabel ? ` (${ageInfo.ageLabel})` : ''
                    }`
                  : 'Cập nhật thông tin & nhu cầu hỗ trợ của con'}
              </p>
            </div>
          </div>
          <Badge tone={hasCompletedProfile ? 'success' : 'warning'}>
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

        {ageGroupLabel ? (
          <div className="mobile-account-detail-row">
            <span>Nhóm tuổi:</span>
            <Badge tone="info">
              <Sparkles size={13} aria-hidden="true" />
              {ageGroupLabel}
            </Badge>
          </div>
        ) : null}

        <Button onClick={onEditProfile}>
          <Edit3 size={15} aria-hidden="true" />
          Chỉnh sửa hồ sơ
        </Button>
      </Card>

      {/* 2. Tài khoản gia đình & Đăng xuất */}
      <Card>
        <div className="progress-card-head">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
            <UserCircle2 size={22} color="#0284c7" aria-hidden="true" />
            <div>
              <h3 style={{ fontSize: '1rem', fontWeight: 800 }}>
                {parentProfile?.name || 'Tài khoản gia đình'}
              </h3>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                Thông tin phụ huynh đã đăng ký
              </p>
            </div>
          </div>
          {canSignOut ? (
            <Button variant="secondary" onClick={onSignOut}>
              <LogOut size={15} aria-hidden="true" />
              Đăng xuất
            </Button>
          ) : null}
        </div>

        {parentProfile ? (
          <div className="mobile-account-details">
            <div className="mobile-account-detail-row">
              <Phone size={14} aria-hidden="true" />
              <span>SĐT:</span>
              <strong>{parentProfile.phone}</strong>
            </div>
            <div className="mobile-account-detail-row">
              <Mail size={14} aria-hidden="true" />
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
        onOpenConfigurator={() => setRewardsConfiguratorOpen(true)}
        onBackFromConfigurator={() => setRewardsConfiguratorOpen(false)}
      />

      {/* 4. Cài đặt thẻ Con cần & In thẻ */}
      <QuickNeedSettingsCard
        priorityIds={quickNeedPriorityIds}
        soundEnabled={quickNeedSoundEnabled}
        onChangeSettings={onChangeQuickNeedSettings}
        onOpenPrint={onOpenQuickNeedPrint}
      />

      {/* 5. Hỗ trợ an toàn & Đặt lại dữ liệu */}
      <Card>
        <div className="mobile-card-actions" style={{ flexWrap: 'wrap' }}>
          <Button variant="secondary" onClick={onOpenSos}>
            <ShieldAlert size={15} aria-hidden="true" />
            SOS khẩn cấp
          </Button>
          <Button variant="secondary" onClick={onResetFamilyData}>
            <RotateCcw size={15} aria-hidden="true" />
            Đặt lại dữ liệu ban đầu
          </Button>
        </div>
      </Card>
    </section>
  );
}
