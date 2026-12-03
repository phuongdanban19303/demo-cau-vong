import type { ReactNode } from 'react';
import { BookOpen, CalendarDays, Home, Settings, Smile, Sparkles } from 'lucide-react';
import { APP_ILLUSTRATIONS } from '@/assets/illustrations';
import { getAgeGroupLabel } from '@/features/auth';
import { Badge, Button, PlayfulSticker } from '@/components/ui';
import type { ChildAgeGroup } from '@/types/care';
import type { ParentNavigationMode } from '../services/parentNavigation';
import type { ParentNavTab, ParentTab } from '../types/familyState.types';

export interface ParentMobileShellProps {
  stars: number;
  childName?: string;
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
  { id: 'schedule', label: 'Lịch tập', icon: CalendarDays },
  { id: 'settings', label: 'Cài đặt', icon: Settings },
];

export function ParentMobileShell({
  stars,
  childName,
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

  const subtitle = childName?.trim()
    ? `Đồng hành cùng ${childName.trim()}`
    : 'Đồng hành cùng con mỗi ngày';

  return (
    <main className="app-shell mobile-parent-shell">
      <header
        className={`app-header mobile-parent-header mobile-parent-header--compact ${
          isDiscovery ? 'mobile-parent-header--discovery' : 'mobile-parent-header--active'
        }`}
      >
        <div className="mobile-header-top mobile-header-top--balanced">
          <div className="topbar__brand">
            <img
              src={APP_ILLUSTRATIONS.mascot}
              alt="Linh vật App Cầu Vồng"
              className="brand-mascot"
            />
            <div className="topbar__title">
              <h1>App Cầu Vồng</h1>
              <p>{subtitle}</p>
            </div>
          </div>

          <div className="mobile-header-meta mobile-header-meta--right">
            {ageGroupText ? (
              <Badge tone="info" className="mobile-age-pill">
                {ageGroupText}
              </Badge>
            ) : null}

            {!isDiscovery || hasCompletedProfile ? (
              <Badge tone="warning" className="mobile-stars-badge">
                <PlayfulSticker name="star" size={14} />
                {stars} sao
              </Badge>
            ) : null}

            {onSwitchToChild ? (
              <Button
                variant="secondary"
                className="mobile-child-switch-btn mobile-header-pill-btn"
                onClick={onSwitchToChild}
              >
                <Smile size={15} aria-hidden="true" />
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
        </div>
      </header>

      <div className="mobile-parent-content">{children}</div>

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
                  <Icon size={20} aria-hidden="true" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </nav>
      ) : null}
    </main>
  );
}
