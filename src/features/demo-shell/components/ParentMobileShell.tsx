import type { ReactNode } from 'react';
import { BookOpen, CalendarDays, Home, Settings, Smile, Sparkles } from 'lucide-react';
import { MotionConfig, motion } from 'framer-motion';
import { APP_ILLUSTRATIONS } from '@/assets/illustrations';
import { getAgeGroupLabel } from '@/features/auth';
import {
  Badge,
  Button,
  GenderParentNavIcon,
  MascotAvatar,
  PlayfulSticker,
  ZdogIcon3D,
  getChildGenderLabel,
  type ParentNavIconId,
} from '@/components/ui';
import type { ChildAgeGroup, ChildGender } from '@/types/care';
import type { ParentNavigationMode } from '../services/parentNavigation';
import type { ParentNavTab, ParentTab } from '../types/familyState.types';

export interface ParentMobileShellProps {
  stars: number;
  childName?: string;
  childGender?: ChildGender;
  childAgeGroup?: ChildAgeGroup;
  hasCompletedProfile?: boolean;
  activeTab: ParentTab;
  navigationMode?: ParentNavigationMode;
  accountLabel?: string;
  isPreviewingHome?: boolean;
  hideBottomNav?: boolean;
  onSelectTab: (tab: ParentNavTab) => void;
  onOpenProfileEditor?: () => void;
  onOpenHome?: () => void;
  onOpenUnderstand?: () => void;
  onOpenAccount?: () => void;
  onReturnToday?: () => void;
  onSwitchToChild?: () => void;
  onOpenSos: () => void;
  onOpenSettings: () => void;
  children: ReactNode;
}

const MOBILE_NAV_TABS: Array<{ id: ParentNavTab; label: string; icon: typeof Home }> = [
  { id: 'home', label: 'Trang chủ', icon: Home },
  { id: 'materials', label: 'Góc Học Tập', icon: BookOpen },
  { id: 'schedule', label: 'Lịch học', icon: CalendarDays },
  { id: 'settings', label: 'Cài đặt', icon: Settings },
];

export function ParentMobileShell({
  stars,
  childName,
  childGender,
  childAgeGroup,
  hasCompletedProfile = false,
  activeTab,
  navigationMode = 'active',
  hideBottomNav = false,
  onSelectTab,
  onOpenProfileEditor,
  onSwitchToChild,
  children,
}: ParentMobileShellProps) {
  const isDiscovery = navigationMode === 'discovery';
  const ageGroupText = getAgeGroupLabel(childAgeGroup);
  const genderText = getChildGenderLabel(childGender);
  const showStars = !isDiscovery || hasCompletedProfile;
  const trimmedChildName = childName?.trim();

  return (
    <MotionConfig reducedMotion="user">
      <main
        className="app-shell mobile-parent-shell mobile-parent-shell--vivid"
        data-child-gender={childGender}
      >
        <div className="mobile-shell-ambient" aria-hidden="true">
          <span className="mobile-shell-blob mobile-shell-blob--sky" />
          <span className="mobile-shell-blob mobile-shell-blob--mint" />
        </div>
        <header className="app-header mobile-parent-header mobile-parent-header--compact">
          <div className="mobile-header-top mobile-header-top--balanced">
            <div className="topbar__brand">
              {childGender ? (
                <MascotAvatar gender={childGender} size={38} className="brand-mascot-3d" />
              ) : (
                <img src={APP_ILLUSTRATIONS.mascot} alt="" className="brand-mascot" />
              )}
              <div className="topbar__title">
                <h1>Cùng Con</h1>
                {trimmedChildName ? <p>Đồng hành cùng {trimmedChildName}</p> : null}
              </div>
            </div>

            {ageGroupText || genderText || showStars ? (
              <div className="mobile-header-meta mobile-header-meta--status">
                {genderText ? (
                  <Badge tone="neutral" className="mobile-gender-pill">
                    {genderText}
                  </Badge>
                ) : null}
                {ageGroupText ? (
                  <Badge tone="info" className="mobile-age-pill">
                    {ageGroupText}
                  </Badge>
                ) : null}
                {showStars ? (
                  <Badge tone="warning" className="mobile-stars-badge">
                    <PlayfulSticker name="star" size={14} />
                    {stars} sao
                  </Badge>
                ) : null}
              </div>
            ) : null}

            {onSwitchToChild ? (
              <Button
                variant="secondary"
                className="mobile-child-switch-btn mobile-header-pill-btn"
                onClick={onSwitchToChild}
              >
                {childGender ? (
                  <ZdogIcon3D
                    name={childGender === 'boy' ? 'boy-superhero' : 'girl-princess'}
                    size={18}
                    animated={false}
                  />
                ) : (
                  <Smile size={15} aria-hidden="true" />
                )}
                <span>{isDiscovery ? 'Vào Góc của con' : 'Sang Góc của con'}</span>
              </Button>
            ) : onOpenProfileEditor ? (
              <Button
                variant="secondary"
                className="mobile-header-pill-btn mobile-profile-pill-btn"
                onClick={onOpenProfileEditor}
              >
                <Sparkles size={14} aria-hidden="true" />
                <span>Hoàn tất hồ sơ</span>
              </Button>
            ) : null}
          </div>
        </header>

        <div className="mobile-parent-content">
          <motion.div
            key={activeTab}
            className="mobile-parent-tab-stage"
            initial={{ opacity: 0.94 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.14, ease: 'easeOut' }}
          >
            {children}
          </motion.div>
        </div>

        {!hideBottomNav ? (
          <nav className="bottom-nav no-print" aria-label="Menu điều hướng chính">
            <div className="bottom-nav__inner">
              {MOBILE_NAV_TABS.map((item) => {
                const isActive = activeTab === item.id;
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-current={isActive ? 'page' : undefined}
                    className={`bottom-nav__item ${isActive ? 'bottom-nav__item--active' : ''}`}
                    onClick={() => onSelectTab(item.id)}
                  >
                    {childGender ? (
                      <GenderParentNavIcon
                        id={item.id as ParentNavIconId}
                        gender={childGender}
                        active={isActive}
                        size={22}
                      />
                    ) : (
                      <Icon size={20} aria-hidden="true" />
                    )}
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </nav>
        ) : null}
      </main>
    </MotionConfig>
  );
}
