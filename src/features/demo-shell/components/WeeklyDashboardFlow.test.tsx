import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { beforeEach, expect, it } from 'vitest';
import { App } from '@/App';
import { DEMO_SESSION_STORAGE_KEY, getFamilyWorkspaceKey } from '@/services/familyWorkspace';

const workspaceKey = getFamilyWorkspaceKey({
  kind: 'demo-account',
  accountId: 'demo-parent-b',
});

beforeEach(() => {
  localStorage.clear();
  const nowIso = new Date().toISOString();
  localStorage.setItem(
    DEMO_SESSION_STORAGE_KEY,
    JSON.stringify({ accountId: 'demo-parent-b', signedInAt: nowIso })
  );
  localStorage.setItem(
    workspaceKey,
    JSON.stringify({
      schemaVersion: 5,
      activeMode: 'parent',
      parentTab: 'home',
      profileSavedAt: nowIso,
      childProfile: {
        name: 'Bé Bông',
        birthDate: '2022-06-15',
        companionName: 'Mẹ',
        preferredSlots: ['morning'],
      },
      onboardingState: { step: 'completed', completed: true },
      dailyCheckIns: [
        {
          id: 'ci-dash-1',
          category: 'food',
          observation: 'Sáng · Hết',
          note: '',
          recordedAt: nowIso,
          meal: { mealType: 'breakfast', amount: 'all' },
        },
      ],
      activityLogs: [
        {
          id: 'log-dash-1',
          activityId: 'act-1',
          activityTitle: 'Cất giày gọn gàng',
          groupId: 'self-care',
          groupTitle: 'Tự phục vụ',
          completedAt: nowIso,
          supportLevel: 'independent',
          summaryText: 'Tự làm gọn gàng',
          source: 'roadmap',
        },
      ],
    })
  );
});

it('displays real 7-day dashboard stats on Home, persists manual micro-missions across reload, and opens 1-minute breather', async () => {
  const app = render(<App />);
  const dashboard = within(screen.getByRole('region', { name: 'Tuần này của nhà mình' }));

  expect(dashboard.getByText('1 buổi')).toBeInTheDocument();
  expect(dashboard.getByText('1/7 ngày')).toBeInTheDocument();
  expect(dashboard.getByText('100%')).toBeInTheDocument();
  // Auto-completed checkin-today & connect-play -> 2/3 initially
  expect(dashboard.getByText('2/3')).toBeInTheDocument();

  const pauseBtn = dashboard.getByRole('button', { name: /Đợi 5 giây cho con tự mở lời/i });
  expect(pauseBtn).toHaveAttribute('aria-pressed', 'false');
  fireEvent.click(pauseBtn);
  expect(pauseBtn).toHaveAttribute('aria-pressed', 'true');
  expect(dashboard.getByText('3/3')).toBeInTheDocument();
  expect(dashboard.getByText(/Bố mẹ đã đồng hành thật dịu dàng hôm nay/i)).toBeInTheDocument();

  await waitFor(() => {
    const stored = JSON.parse(localStorage.getItem(workspaceKey) ?? '{}');
    expect(stored.parentMicroMissions?.completedIds).toContain('mindful-pause');
  });

  // Reload and confirm 3/3 persists
  app.unmount();
  render(<App />);
  const reloadedDashboard = within(screen.getByRole('region', { name: 'Tuần này của nhà mình' }));
  expect(reloadedDashboard.getByText('3/3')).toBeInTheDocument();

  // Breather drawer shows live weekly numbers
  fireEvent.click(reloadedDashboard.getByRole('button', { name: /Nghỉ thở 1 phút/i }));
  const breather = within(reloadedDashboard.getByRole('region', { name: 'Góc nghỉ thở 1 phút' }));
  expect(
    breather.getByText(/ghi nhanh 1 ngày và đồng hành 1 buổi cùng Bé Bông/i)
  ).toBeInTheDocument();
});

it('shows WeeklyHomeDashboard with "Chưa có dữ liệu" and hides daily missions when child profile setup is not completed yet', () => {
  localStorage.clear();
  const nowIso = new Date().toISOString();
  localStorage.setItem(
    DEMO_SESSION_STORAGE_KEY,
    JSON.stringify({ accountId: 'demo-parent-b', signedInAt: nowIso })
  );
  localStorage.setItem(
    workspaceKey,
    JSON.stringify({
      schemaVersion: 5,
      activeMode: 'parent',
      parentTab: 'home',
      profileSavedAt: null,
      onboardingState: { step: 'profile', completed: false },
      childProfile: {
        name: '',
        companionName: 'Mẹ',
        preferredSlots: ['morning'],
      },
    })
  );

  render(<App />);
  // Signed-in user without saved profile lands on profile-editor overlay first; click "Quay lại" to view Home
  fireEvent.click(screen.getByRole('button', { name: /Quay lại/i }));
  const dashboard = within(screen.getByRole('region', { name: 'Tuần này của nhà mình' }));
  expect(dashboard.getAllByText('Chưa có dữ liệu')).toHaveLength(4);
  expect(dashboard.queryByText('Nhiệm vụ nhỏ hôm nay (5 phút)')).not.toBeInTheDocument();
  expect(dashboard.getByRole('button', { name: 'Nhập thông tin con' })).toBeInTheDocument();
});
