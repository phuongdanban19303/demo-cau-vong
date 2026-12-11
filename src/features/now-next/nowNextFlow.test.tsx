import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { App } from '@/App';

const STORAGE_KEY = 'app-cau-vong-demo-state-v3';

function seedChildNowNext(plan: Record<string, unknown>) {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({
      schemaVersion: 4,
      activeMode: 'child',
      onboardingState: { step: 'completed', completed: true },
      nowNextPlan: plan,
    })
  );
}

beforeEach(() => {
  localStorage.clear();
  vi.useFakeTimers();
});

afterEach(() => vi.useRealTimers());

it.each(['Thêm một chút', 'Cần giúp'])('keeps home reminders after choosing %s', (request) => {
  const now = Date.now();
  seedChildNowNext({
    id: 'nn-test-1',
    status: 'active',
    nowLabel: 'Xem tivi',
    nextLabel: 'Đi tắm',
    durationMinutes: 1,
    startedAt: now,
    expiresAt: now + 60_000,
    voiceEnabled: false,
    warningMilestonesSeconds: [30, 10],
    shownMilestones: [],
  });
  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: request }));
  act(() => vi.advanceTimersByTime(30_000));
  expect(screen.getByRole('status')).toHaveTextContent('Còn 30 giây nữa mình chuyển sang Đi tắm');
  act(() => vi.advanceTimersByTime(20_000));
  expect(screen.getByRole('status')).toHaveTextContent('Còn 10 giây nữa mình chuyển sang Đi tắm');
});

it('opens schedule tab for active parent without selected assessment problems', () => {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({
      schemaVersion: 4,
      activeMode: 'parent',
      parentTab: 'today',
      onboardingState: { step: 'completed', completed: true },
      selectedProblems: [],
    })
  );
  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: 'Lịch học' }));
  expect(screen.getByRole('region', { name: /Thiết lập luyện tập/i })).toBeInTheDocument();
});

it('keeps child home free of an unassigned transition', () => {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({
      schemaVersion: 4,
      activeMode: 'child',
      onboardingState: { step: 'completed', completed: true },
    })
  );
  render(<App />);
  expect(screen.queryByRole('region', { name: 'Bây giờ và Tiếp theo' })).not.toBeInTheDocument();
});

it('delivers the selected reminder outside home, keeps time after a request and finishes without inventing a next task', () => {
  const now = Date.now();
  seedChildNowNext({
    id: 'nn-test-2',
    status: 'active',
    nowLabel: 'Xem tivi',
    nextLabel: 'Đi tắm',
    durationMinutes: 1,
    startedAt: now,
    expiresAt: now + 60_000,
    voiceEnabled: false,
    warningMilestonesSeconds: [10],
    shownMilestones: [],
  });
  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: 'Thêm một chút' }));
  expect(
    screen.getByRole('progressbar', { name: 'Thời gian chuyển hoạt động' })
  ).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: /Bắt đầu trò: Lật thẻ nông trại 3D/ }));
  act(() => vi.advanceTimersByTime(30_000));
  expect(screen.queryByText(/Còn 30 giây nữa mình chuyển/)).not.toBeInTheDocument();
  act(() => vi.advanceTimersByTime(20_000));
  expect(screen.getByText(/Còn 10 giây nữa mình chuyển sang Đi tắm/)).toBeInTheDocument();
});

it('renders completed transition with only nextLabel on the child screen', () => {
  seedChildNowNext({
    id: 'nn-test-3',
    status: 'transitioned',
    nowLabel: 'Đi tắm',
    nextLabel: '',
    durationMinutes: 1,
    startedAt: null,
    expiresAt: null,
    voiceEnabled: false,
    warningMilestonesSeconds: [30, 10],
    shownMilestones: [],
  });
  render(<App />);
  const region = within(screen.getByRole('region', { name: 'Bây giờ và Tiếp theo' }));
  expect(region.getByText('Đi tắm')).toBeInTheDocument();
  expect(region.queryByText('Xem tivi')).not.toBeInTheDocument();
  expect(region.queryByRole('button', { name: 'Thêm một chút' })).not.toBeInTheDocument();
});
