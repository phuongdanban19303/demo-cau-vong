import type { ReactNode } from 'react';
import {
  BarChart3,
  BookOpen,
  CalendarDays,
  Home,
  Settings,
  ShieldAlert,
  Smile,
} from 'lucide-react';
import { APP_ILLUSTRATIONS } from '@/assets/illustrations';
import { Badge, Button, PlayfulSticker } from '@/components/ui';
import type { ParentTab } from '../types/familyState.types';

export interface ParentMobileShellProps {
  stars: number;
  childName?: string;
  activeTab: ParentTab;
  hideBottomNav?: boolean;
  onSelectTab: (tab: ParentTab) => void;
  onOpenHome?: () => void;
  onSwitchToChild: () => void;
  onOpenSos: () => void;
  onOpenSettings: () => void;
  children: ReactNode;
}

const PARENT_TABS: Array<{ id: ParentTab; label: string; icon: typeof Home }> = [
  { id: 'today', label: 'Hôm nay', icon: Home },
  { id: 'materials', label: 'Học liệu', icon: BookOpen },
  { id: 'schedule', label: 'Lịch tập', icon: CalendarDays },
  { id: 'progress', label: 'Tiến bộ', icon: BarChart3 },
];

export function ParentMobileShell({
  stars,
  childName,
  activeTab,
  hideBottomNav = false,
  onSelectTab,
  onOpenHome,
  onSwitchToChild,
  onOpenSos,
  onOpenSettings,
  children,
}: ParentMobileShellProps) {
  const subtitle = childName?.trim()
    ? `Góc bố mẹ • Đồng hành cùng ${childName.trim()}`
    : 'Góc bố mẹ • Đồng hành cùng con mỗi ngày';

  return (
    <main className="app-shell mobile-parent-shell">
      <header className="app-header mobile-parent-header">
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
            <Badge tone="warning">
              <PlayfulSticker name="star" size={16} />
              {stars} sao
            </Badge>
            <Button
              variant="secondary"
              className="mobile-settings-btn"
              onClick={onOpenSettings}
              aria-label="Cài đặt phụ huynh"
            >
              <Settings size={16} aria-hidden="true" />
              <span>Cài đặt</span>
            </Button>
          </div>
        </div>

        <div className="topbar__actions mobile-topbar-actions">
          <Button variant="danger" className="sos-header-btn" onClick={onOpenSos}>
            <ShieldAlert size={16} aria-hidden="true" />
            SOS khẩn cấp
          </Button>
          {onOpenHome ? (
            <Button variant="secondary" className="mobile-home-btn" onClick={onOpenHome}>
              <Home size={16} aria-hidden="true" />
              <span>Trang chủ</span>
            </Button>
          ) : null}
          <Button variant="secondary" className="mobile-child-switch-btn" onClick={onSwitchToChild}>
            <Smile size={16} aria-hidden="true" />
            Sang Góc của con
          </Button>
        </div>
      </header>

      <div className="mobile-parent-content">{children}</div>

      {!hideBottomNav ? (
        <nav className="bottom-nav no-print" aria-label="Menu điều hướng chính">
          <div className="bottom-nav__inner">
            {PARENT_TABS.map((item) => {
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
