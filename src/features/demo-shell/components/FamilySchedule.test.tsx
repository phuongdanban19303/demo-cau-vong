import { fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { DemoShell } from './DemoShell';

function renderDemoShell() {
  return render(<DemoShell />);
}

beforeEach(() => {
  localStorage.clear();
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(2026, 10, 23, 10));
});

afterEach(() => vi.useRealTimers());

it('updates preset schedule time from Lịch tập without creating custom tasks and persists across reload', () => {
  localStorage.setItem(
    'app-cau-vong-demo-state-v3',
    JSON.stringify({
      schemaVersion: 4,
      activeMode: 'parent',
      onboardingState: { step: 'completed', completed: true },
      tasks: [
        {
          id: 'seed-mon-1',
          problemId: 'communication',
          materialId: 'sol-comm-1',
          activityId: 'comm-what-to-play',
          weekNumber: 1,
          dayIndex: 0,
          slot: 'morning',
          timeWindow: { start: '08:00', end: '08:30' },
          timingMode: 'scheduled',
          title: 'Ú òa & chờ ánh mắt 3s',
          goal: 'Tăng giao tiếp mắt',
          durationMinutes: 5,
          completed: false,
        },
      ],
    })
  );
  const view = renderDemoShell();
  fireEvent.click(screen.getByRole('button', { name: 'Lịch tập' }));
  expect(screen.queryByRole('button', { name: /Tùy chỉnh & thêm lịch/i })).not.toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: /Tùy chọn: Ú òa & chờ ánh mắt 3s/i }));
  fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: /Chỉnh giờ/i }));
  const dialog = screen.getByRole('dialog', { name: /Chỉnh thời gian tập/i });
  fireEvent.click(within(dialog).getByRole('button', { name: /Buổi Tối/i }));
  fireEvent.change(within(dialog).getByLabelText(/Giờ bắt đầu/i), { target: { value: '20:00' } });
  fireEvent.change(within(dialog).getByLabelText(/Giờ kết thúc/i), { target: { value: '20:30' } });
  fireEvent.click(within(dialog).getByRole('button', { name: /Lưu thời gian/i }));

  expect(screen.getAllByText(/20:00–20:30/i).length).toBeGreaterThanOrEqual(1);
  view.unmount();
  renderDemoShell();
  fireEvent.click(screen.getByRole('button', { name: 'Lịch tập' }));
  expect(screen.getAllByText(/20:00–20:30/i).length).toBeGreaterThanOrEqual(1);
});

it('retains the current turn when reloading a child activity before switching modes', () => {
  localStorage.setItem(
    'app-cau-vong-demo-state-v3',
    JSON.stringify({
      schemaVersion: 4,
      activeMode: 'child',
      onboardingState: { step: 'completed', completed: true },
      selectedProblems: [
        { id: 'communication', priority: 'moderate' },
        { id: 'repetitive', priority: 'moderate' },
      ],
      tasks: [],
    })
  );
  const view = renderDemoShell();
  fireEvent.click(screen.getByRole('button', { name: /Chọn trò khác/ }));
  fireEvent.click(screen.getByRole('button', { name: /Chơi cùng nhau/ }));
  fireEvent.click(screen.getByRole('button', { name: 'Chơi ngay: Xếp tháp' }));
  fireEvent.click(screen.getByRole('button', { name: 'Bắt đầu' }));
  fireEvent.click(screen.getByRole('button', { name: /Đổi lượt/ }));
  view.unmount();
  renderDemoShell();
  fireEvent.click(screen.getByRole('button', { name: /Chơi tiếp/ }));
  expect(screen.getByText('Lượt bố/mẹ')).toBeInTheDocument();
});

it('migrates legacy v3 schedule and stars into schemaVersion 4 without duplicating stars', () => {
  localStorage.setItem(
    'app-cau-vong-demo-state-v3',
    JSON.stringify({
      activeMode: 'parent',
      stars: 8,
      tasks: [
        {
          id: 'legacy-task-1',
          problemId: 'communication',
          materialId: 'sol-comm-2',
          activityId: 'comm-what-to-play',
          weekNumber: 1,
          dayIndex: 0,
          slot: 'morning',
          title: 'Con muốn chơi gì?',
          goal: 'Chọn 1 trong 2',
          durationMinutes: 10,
          completed: false,
        },
      ],
    })
  );
  renderDemoShell();
  expect(screen.getByText('8 sao')).toBeInTheDocument();
  const migrated = JSON.parse(localStorage.getItem('app-cau-vong-demo-state-v3') ?? '{}');
  expect(migrated.schemaVersion).toBe(4);
  expect(migrated.stars).toBe(8);
  expect(localStorage.getItem('app-cau-vong-pre-mobile-backup-v1')).toBeTruthy();
});
