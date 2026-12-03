import type { ReactNode } from 'react';
import {
  BarChart3,
  BookOpen,
  CalendarDays,
  Compass,
  HeartHandshake,
  Home,
  Settings,
  ShieldAlert,
  Smile,
  UserCircle2,
} from 'lucide-react';
import { APP_ILLUSTRATIONS } from '@/assets/illustrations';
import { Badge, Button, PlayfulSticker } from '@/components/ui';
import type { ParentNavigationMode } from '../services/parentNavigation';
import type { ParentTab } from '../types/familyState.types';

export interface ParentMobileShellProps {
  stars: number;
  childName?: string;
  activeTab: ParentTab;
  navigationMode?: ParentNavigationMode;
  accountLabel?: string;
  isPreviewingHome?: boolean;
  hideBottomNav?: boolean;
  onSelectTab: (tab: ParentTab) => void;
  onOpenHome?: () => void;
  onOpenUnderstand?: () => void;
  onOpenAccount?: () => void;
  onReturnToday?: () => void;
  onSwitchToChild?: () => void;
  onOpenSos: () => void;
  onOpenSettings: () => void;
  children: ReactNode;
}

const DISCOVERY_TABS: Array<{ id: ParentTab; label: string; icon: typeof Home }> = [
  { id: 'home', label: 'Trang chủ', icon: Compass },
  { id: 'materials', label: 'Học liệu', icon: BookOpen },
  { id: 'understand', label: 'Hiểu con', icon: HeartHandshake },
  { id: 'account', label: 'Tài khoản', icon: UserCircle2 },
];

const ACTIVE_TABS: Array<{ id: ParentTab; label: string; icon: typeof Home }> = [
  { id: 'today', label: 'Hôm nay', icon: Home },
  { id: 'materials', label: 'Học liệu', icon: BookOpen },
  { id: 'schedule', label: 'Lịch tập', icon: CalendarDays },
  { id: 'progress', label: 'Tiến bộ', icon: BarChart3 },
];

export function ParentMobileShell({
  stars,
  childName,
  activeTab,
  navigationMode = 'active',
  accountLabel = 'Khách',
  isPreviewingHome = false,
  hideBottomNav = false,
  onSelectTab,
  onOpenHome,
  onOpenUnderstand,
  onOpenAccount,
  onReturnToday,
  onSwitchToChild,
  onOpenSos,
  onOpenSettings,
  children,
}: ParentMobileShellProps) {
  const isDiscovery = navigationMode === 'discovery';
  const navTabs = isDiscovery ? DISCOVERY_TABS : ACTIVE_TABS;

  const subtitle = isDiscovery
    ? childName?.trim()
      ? `Tạo hồ sơ cho ${childName.trim()}`
      : 'Thiết lập hồ sơ đồng hành cho con'
    : childName?.trim()
      ? `Góc bố mẹ • Đồng hành cùng ${childName.trim()}`
      : 'Góc bố mẹ • Đồng hành cùng con mỗi ngày';

  return (
    <main className="app-shell mobile-parent-shell">
      <header
        className={`app-header mobile-parent-header ${
          isDiscovery ? 'mobile-parent-header--discovery' : 'mobile-parent-header--active'
        }`}
      >
        <div className="mobile-header-bar">
          <div className="mobile-header-top">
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

            <div className="mobile-header-meta">
              {isDiscovery ? (
                <Button
                  variant="secondary"
                  className="mobile-account-pill"
                  onClick={onOpenAccount ?? (() => onSelectTab('account'))}
                  aria-label={`Trạng thái tài khoản: ${accountLabel}`}
                >
                  <UserCircle2 size={15} aria-hidden="true" />
                  <span>{accountLabel}</span>
                </Button>
              ) : (
                <>
                  <Badge tone="warning" className="mobile-stars-badge">
                    <PlayfulSticker name="star" size={15} />
                    {stars} sao
                  </Badge>
                  <Button
                    variant="secondary"
                    className="mobile-settings-btn"
                    onClick={onOpenSettings}
                    aria-label="Cài đặt phụ huynh"
                  >
                    <Settings size={15} aria-hidden="true" />
                    <span>Cài đặt</span>
                  </Button>
                </>
              )}
            </div>
          </div>

          <div className="topbar__actions mobile-topbar-actions">
            <Button variant="danger" className="sos-header-btn" onClick={onOpenSos}>
              <ShieldAlert size={15} aria-hidden="true" />
              SOS khẩn cấp
            </Button>
            {onSwitchToChild ? (
              <Button
                variant="secondary"
                className="mobile-child-switch-btn"
                onClick={onSwitchToChild}
              >
                <Smile size={15} aria-hidden="true" />
                {isDiscovery ? 'Vào Góc của con' : 'Sang Góc của con'}
              </Button>
            ) : null}
          </div>
        </div>

        {!isDiscovery && (onOpenHome || onOpenUnderstand || onOpenAccount || isPreviewingHome) ? (
          <div className="mobile-active-subnav" role="group" aria-label="Lối tắt phụ huynh">
            {isPreviewingHome && onReturnToday ? (
              <Button
                variant="primary"
                className="mobile-subnav-btn mobile-subnav-btn--return"
                onClick={onReturnToday}
              >
                <Home size={14} aria-hidden="true" />
                <span>Về Hôm nay</span>
              </Button>
            ) : null}
            {onOpenHome ? (
              <Button
                variant="secondary"
                className={`mobile-subnav-btn mobile-home-btn ${
                  isPreviewingHome ? 'mobile-subnav-btn--current' : ''
                }`}
                onClick={onOpenHome}
              >
                <Home size={14} aria-hidden="true" />
                <span>Trang chủ</span>
              </Button>
            ) : null}
            {onOpenUnderstand ? (
              <Button
                variant="secondary"
                className={`mobile-subnav-btn ${
                  !isPreviewingHome && activeTab === 'understand'
                    ? 'mobile-subnav-btn--current'
                    : ''
                }`}
                onClick={onOpenUnderstand}
              >
                <HeartHandshake size={14} aria-hidden="true" />
                <span>Hiểu con</span>
              </Button>
            ) : null}
            {onOpenAccount ? (
              <Button
                variant="secondary"
                className={`mobile-subnav-btn ${
                  !isPreviewingHome && activeTab === 'account' ? 'mobile-subnav-btn--current' : ''
                }`}
                onClick={onOpenAccount}
              >
                <UserCircle2 size={14} aria-hidden="true" />
                <span>Tài khoản</span>
              </Button>
            ) : null}
          </div>
        ) : null}
      </header>

      <div className="mobile-parent-content">{children}</div>

      {!hideBottomNav ? (
        <nav className="bottom-nav no-print" aria-label="Menu điều hướng chính">
          <div className="bottom-nav__inner">
            {navTabs.map((item) => {
              const isActive = !isPreviewingHome && activeTab === item.id;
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
