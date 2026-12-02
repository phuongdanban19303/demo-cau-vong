import { act, fireEvent, render, screen, within } from '@testing-library/react';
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

it('adds a Monday activity to week two and shows it to the child on that Monday', () => {
  localStorage.setItem(
    'app-cau-vong-demo-state-v3',
    JSON.stringify({
      schemaVersion: 4,
      activeMode: 'parent',
      onboardingState: { step: 'completed', completed: true },
    })
  );
  const view = renderDemoShell();
  fireEvent.click(screen.getByRole('button', { name: 'Lịch tập' }));
  fireEvent.click(screen.getByRole('button', { name: /Tùy chỉnh & thêm lịch/i }));
  fireEvent.click(screen.getByRole('button', { name: 'Tuần 2' }));
  fireEvent.click(screen.getByRole('button', { name: /Thêm buổi tập/i }));
  fireEvent.change(screen.getByLabelText('Chọn bài thực hành cho tuần 2'), {
    target: { value: 'self-care-wash-hands' },
  });
  fireEvent.click(screen.getByRole('button', { name: /Thêm vào/ }));
  const timetable = screen.getByRole('table', { name: /Thời khóa biểu/ });
  expect(within(timetable).getByText('Rửa tay sạch trước khi ăn')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Sang Góc của con' }));
  expect(screen.queryByRole('button', { name: 'Chơi ngay: Rửa tay sạch' })).toBeNull();
  vi.setSystemTime(new Date(2026, 10, 30, 10));
  act(() => window.dispatchEvent(new Event('focus')));
  expect(screen.getByRole('button', { name: 'Chơi ngay: Rửa tay sạch' })).toBeInTheDocument();
  view.unmount();
  renderDemoShell();
  expect(screen.getByRole('button', { name: 'Chơi ngay: Rửa tay sạch' })).toBeInTheDocument();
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
