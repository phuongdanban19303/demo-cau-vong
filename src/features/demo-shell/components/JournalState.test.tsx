import { fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { App } from '@/App';

const storageKey = 'app-cau-vong-demo-state-v3';
const v5GuestKey = 'app-cau-vong-family-v5:guest';

beforeEach(() => {
  localStorage.clear();
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(2026, 10, 28, 0, 15));
});
afterEach(() => vi.useRealTimers());

it('opens and dismisses SOS safety modal without mutating activity logs or stars', () => {
  localStorage.setItem(
    storageKey,
    JSON.stringify({
      schemaVersion: 4,
      activeMode: 'parent',
      parentTab: 'today',
      onboardingState: { step: 'completed', completed: true },
      stars: 2,
    })
  );
  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: /^Cài đặt$/i }));
  fireEvent.click(screen.getByRole('button', { name: /SOS khẩn cấp/i }));
  const sosDialog = screen.getByRole('dialog', { name: /Hỗ trợ an toàn SOS/i });
  fireEvent.click(within(sosDialog).getByRole('button', { name: /Con đã an toàn/i }));
  fireEvent.click(within(sosDialog).getByRole('button', { name: /Bỏ qua/i }));

  const saved = JSON.parse(localStorage.getItem(v5GuestKey) ?? '{}');
  expect(saved.stars).toBe(2);
  expect(saved.activityLogs ?? []).toEqual([]);
});

it('safely migrates legacy v3 state containing old understandingProfile and abcIncidents without crashing DemoShell', () => {
  localStorage.setItem(
    storageKey,
    JSON.stringify({
      activeMode: 'parent',
      step: 7,
      stars: 5,
      tasks: [
        {
          id: 'legacy-1',
          problemId: 'communication',
          materialId: 'sol-comm-1',
          weekNumber: 1,
          dayIndex: 0,
          slot: 'morning',
          title: 'Ú òa',
          goal: 'Giao tiếp mắt',
          durationMinutes: 5,
          completed: true,
        },
      ],
      understandingProfile: {
        childNickname: 'Bé Na',
        updatedAt: '2026-11-28',
        items: [{ id: 'prof-strength-1', section: 'strengths', text: 'Con thích nhảy.' }],
      },
      abcIncidents: [{ id: 'abc-1', behavior: 'Khóc' }],
    })
  );
  render(<App />);
  expect(screen.getByText('5 sao')).toBeInTheDocument();
  expect(screen.getByRole('navigation', { name: /Menu điều hướng chính/i })).toBeInTheDocument();
  expect(localStorage.getItem('app-cau-vong-pre-mobile-backup-v1')).toBeTruthy();
});
