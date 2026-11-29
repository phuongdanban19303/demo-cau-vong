import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { App } from '@/App';

const storageKey = 'app-cau-vong-demo-state-v3';

beforeEach(() => {
  localStorage.clear();
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(2026, 10, 28, 0, 15));
});
afterEach(() => vi.useRealTimers());

it('consumes each SOS journal request once and reconciles the saved incident with local-day totals', () => {
  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: /Góc bố mẹ/i }));
  const journal = () => fireEvent.click(screen.getByRole('button', { name: /^Nhật ký ABC$/i }));
  const profile = () => fireEvent.click(screen.getByRole('button', { name: /^Hồ sơ Hiểu Con$/i }));
  const sosToAbc = () => {
    fireEvent.click(screen.getByRole('button', { name: /SOS khẩn cấp/i }));
    fireEvent.click(screen.getByRole('button', { name: /Con đã an toàn/i }));
    fireEvent.click(screen.getByRole('button', { name: /^Ghi sự việc ABC$/i }));
  };
  journal();
  fireEvent.click(screen.getByRole('button', { name: /Xác nhận hôm nay không có sự việc/i }));
  profile();
  sosToAbc();
  fireEvent.click(screen.getByRole('button', { name: /Lưu sự việc ABC/i }));
  expect(screen.getByText('Hôm nay có 1 sự việc ABC đã ghi')).toBeInTheDocument();
  expect(JSON.parse(localStorage.getItem(storageKey) ?? '{}').confirmedNoIncidentDates).toEqual([]);
  profile();
  journal();
  expect(
    screen.queryByRole('region', { name: /Biểu mẫu ghi sự việc ABC/i })
  ).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: /Tiến bộ/i }));
  expect(screen.getByText(/Hôm nay có 1 sự việc ABC đã ghi/i)).toBeInTheDocument();
  sosToAbc();
  expect(screen.getByRole('region', { name: /Biểu mẫu ghi sự việc ABC/i })).toBeInTheDocument();
});

it('removes untouched legacy example items and keeps family edits and choices', () => {
  localStorage.setItem(
    storageKey,
    JSON.stringify({
      activeMode: 'parent',
      step: 7,
      understandingProfile: {
        childNickname: 'Bé Na',
        updatedAt: '2026-11-28',
        items: [
          {
            id: 'prof-rest-1',
            section: 'restSigns',
            text: 'Khi bịt tai, con thường thích người lớn lùi lại và tắt bớt âm thanh.',
            shareWithGrandparents: true,
            useInSos: true,
          },
          {
            id: 'prof-strength-1',
            section: 'strengths',
            text: 'Con thích nhảy.',
            shareWithGrandparents: false,
          },
        ],
      },
    })
  );
  render(<App />);
  expect(screen.getByText('Con thích nhảy.')).toBeInTheDocument();
  expect(screen.queryByText(/Khi bịt tai, con thường thích/i)).not.toBeInTheDocument();
});
