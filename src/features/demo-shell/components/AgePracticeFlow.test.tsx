import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { DEMO_SESSION_STORAGE_KEY, getFamilyWorkspaceKey } from '@/services/familyWorkspace';
import type { TimetableTask } from '@/features/roadmap';
import { createInitialFamilyState } from '../services/familyStateStorage';
import { DemoShell } from './DemoShell';

afterEach(() => {
  vi.useRealTimers();
  localStorage.clear();
});

it('applies a proposed level to the child catalog and future practice and retains it after reload', async () => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(2026, 11, 4, 10));
  const accountId = 'demo-parent-a';
  const key = getFamilyWorkspaceKey({ kind: 'demo-account', accountId });
  const state = createInitialFamilyState();
  state.activeMode = 'parent';
  state.profileSavedAt = '2026-11-30T08:00:00Z';
  state.parentJourney.activatedAt = state.profileSavedAt;
  state.childProfile = { ...state.childProfile, name: 'Bé An', ageGroup: '4-6' };
  state.roadmapStartDate = '2026-11-30';
  state.selectedProblems = [{ id: 'communication', priority: 'moderate' }];
  const activity: TimetableTask = {
    id: 'next',
    weekNumber: 1,
    dayIndex: 4,
    problemId: 'communication',
    materialId: 'sol-comm-2',
    activityId: 'comm-what-to-play',
    slot: 'evening',
    title: 'Bài sắp tới',
    goal: 'Bày tỏ lựa chọn',
    durationMinutes: 5,
    completed: false,
  };
  state.tasks = [0, 1, 2].map((dayIndex) => ({
    ...activity,
    id: `past-${dayIndex}`,
    dayIndex,
    completed: true,
  }));
  state.activityLogs = state.tasks.map((task, index) => ({
    id: task.id,
    taskId: task.id,
    activityId: 'comm-what-to-play',
    activityTitle: 'Chọn đồ chơi',
    source: 'roadmap',
    groupId: 'comm-language',
    groupTitle: 'Giao tiếp',
    completedAt: `2026-12-0${index + 1}T09:00:00Z`,
    confirmedAt: `2026-12-0${index + 1}T09:01:00Z`,
    supportLevel: 'independent',
    summaryText: 'Con tự chọn',
  }));
  state.tasks.push(activity);
  localStorage.setItem(
    DEMO_SESSION_STORAGE_KEY,
    JSON.stringify({ accountId, signedInAt: state.profileSavedAt })
  );
  localStorage.setItem(key, JSON.stringify(state));

  const view = render(<DemoShell />);
  const openMaterials = () => fireEvent.click(screen.getByRole('button', { name: 'Góc Học Tập' }));
  openMaterials();
  expect(screen.queryByRole('region', { name: 'Bài tập theo độ tuổi' })).not.toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: 'Lịch học' }));
  const suggestion = within(screen.getByRole('region', { name: 'Gợi ý điều chỉnh mức luyện tập' }));
  expect(suggestion.getByRole('heading', { name: 'Thử bài khó hơn?' })).toBeInTheDocument();
  expect(suggestion.getByText(/Tăng độ khó/i)).toBeInTheDocument();
  expect(suggestion.getByText(/Từ 4 đến dưới 6 tuổi/i)).toBeInTheDocument();
  expect(suggestion.getByText(/Từ 6 đến dưới 8 tuổi/i)).toBeInTheDocument();
  fireEvent.click(suggestion.getByRole('button', { name: 'Xem gợi ý' }));
  const confirmDialog = within(screen.getByRole('dialog'));
  expect(confirmDialog.getByText(/^Mức hiện tại$/i)).toBeInTheDocument();
  expect(confirmDialog.getByText(/^Mức mới$/i)).toBeInTheDocument();
  expect(confirmDialog.getByText(/Kể từ Tuần 1 trở đi/i)).toBeInTheDocument();
  expect(confirmDialog.getByText(/Giữ nguyên buổi đã tập và điểm sao/i)).toBeInTheDocument();
  fireEvent.click(confirmDialog.getByRole('button', { name: 'Áp dụng mức mới' }));
  expect(
    within(screen.getByRole('region', { name: 'Gợi ý lịch tập theo độ tuổi' })).getByText(
      /Từ 6 đến dưới 8 tuổi/
    )
  ).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Tùy chọn: Bài sắp tới' }));
  fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Xem cách làm' }));
  expect(
    within(screen.getByRole('dialog', { name: 'Bài sắp tới' })).getByText(/Để con tự chọn cách làm/)
  ).toBeInTheDocument();

  await waitFor(() =>
    expect(JSON.parse(localStorage.getItem(key) ?? '{}').practiceAgeGroup).toBe('6-8')
  );
  view.unmount();
  render(<DemoShell />);
  fireEvent.click(screen.getByRole('button', { name: 'Mở bài tập của con' }));
  const reloadedCatalog = within(screen.getByRole('region', { name: 'Bài tập theo độ tuổi' }));
  expect(reloadedCatalog.getByText(/Từ 6 đến dưới 8 tuổi/)).toBeInTheDocument();
  expect(reloadedCatalog.getAllByRole('button')).toHaveLength(5);
  expect(
    reloadedCatalog.queryByRole('button', { name: /Ghép hai chiếc tất/ })
  ).not.toBeInTheDocument();
  expect(
    screen.queryByRole('region', { name: 'Gợi ý điều chỉnh mức luyện tập' })
  ).not.toBeInTheDocument();
  fireEvent.click(reloadedCatalog.getByRole('button', { name: /Cùng xây một tháp/ }));
  fireEvent.click(screen.getByRole('button', { name: 'Bắt đầu' }));
  fireEvent.click(screen.getByRole('button', { name: 'Kết thúc trò chơi' }));
  await waitFor(() =>
    expect(JSON.parse(localStorage.getItem(key) ?? '{}').pendingSessions).toEqual([
      expect.objectContaining({
        activityId: 'social-build-block',
        source: 'child-home',
        practiceAgeGroup: '6-8',
      }),
    ])
  );
});

it.each([
  ['4-6', 'comm-point-need', 'Thử bài khó hơn?'],
  ['6-8', 'comm-greet-wave', 'Con làm tốt ở mức cao nhất'],
] as const)(
  'shows a floating notice after the third matching result in Progress for %s',
  async (level, activityId, title) => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2026, 11, 4, 11));
    const accountId = 'demo-parent-a';
    const key = getFamilyWorkspaceKey({ kind: 'demo-account', accountId });
    const state = createInitialFamilyState();
    state.activeMode = 'parent';
    state.parentTab = 'progress';
    state.profileSavedAt = '2026-11-30T08:00:00Z';
    state.parentJourney.activatedAt = state.profileSavedAt;
    state.childProfile = { ...state.childProfile, name: 'Bé An', ageGroup: level };
    state.roadmapStartDate = '2026-11-30';
    state.activityLogs = [0, 1, 2].map((index) => ({
      id: `play-${index}`,
      activityId,
      activityTitle: `Buổi ${index + 1}`,
      source: 'child-home',
      groupId: 'comm-language',
      groupTitle: 'Giao tiếp',
      completedAt: `2026-12-0${index + 1}T09:00:00Z`,
      confirmedAt: `2026-12-0${index + 1}T09:01:00Z`,
      supportLevel: index === 2 ? 'prompted' : 'independent',
      summaryText: 'Bố mẹ ghi nhận',
    }));
    localStorage.setItem(
      DEMO_SESSION_STORAGE_KEY,
      JSON.stringify({ accountId, signedInAt: state.profileSavedAt })
    );
    localStorage.setItem(key, JSON.stringify(state));

    const view = render(<DemoShell />);
    expect(
      screen.queryByRole('button', { name: 'Đóng thông báo luyện tập' })
    ).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Sửa mức đánh giá: Buổi 3' }));
    const editDialog = within(screen.getByRole('dialog'));
    fireEvent.click(editDialog.getByRole('button', { name: 'Con chủ động tốt' }));
    fireEvent.click(editDialog.getByRole('button', { name: 'Lưu thay đổi' }));

    const notice = within(screen.getByRole('region', { name: 'Gợi ý điều chỉnh mức luyện tập' }));
    expect(notice.getByRole('heading', { name: title })).toBeInTheDocument();
    expect(view.container).not.toContainElement(notice.getByRole('heading', { name: title }));
    if (level === '6-8') {
      expect(notice.queryByRole('button', { name: 'Xem gợi ý' })).not.toBeInTheDocument();
    }
    fireEvent.click(notice.getByRole('button', { name: 'Đóng thông báo luyện tập' }));
    expect(
      screen.queryByRole('button', { name: 'Đóng thông báo luyện tập' })
    ).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: title })).toBeInTheDocument();
    await waitFor(() =>
      expect(JSON.parse(localStorage.getItem(key) ?? '{}').activityLogs[2].supportLevel).toBe(
        'independent'
      )
    );
  }
);

it('renders gentle down-level suggestion notice and confirms lowering level from current week onward', () => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(2026, 11, 7, 10));
  const accountId = 'demo-parent-a';
  const key = getFamilyWorkspaceKey({ kind: 'demo-account', accountId });
  const state = createInitialFamilyState();
  state.activeMode = 'parent';
  state.parentTab = 'schedule';
  state.profileSavedAt = '2026-11-30T08:00:00Z';
  state.parentJourney.activatedAt = state.profileSavedAt;
  state.childProfile = { ...state.childProfile, name: 'Bé An', ageGroup: '6-8' };
  state.roadmapStartDate = '2026-11-30';
  state.selectedProblems = [{ id: 'communication', priority: 'moderate' }];
  state.tasks = [0, 1, 2].map((dayIndex) => ({
    id: `hard-${dayIndex}`,
    weekNumber: 1,
    dayIndex,
    problemId: 'communication',
    materialId: 'sol-comm-2',
    activityId: 'comm-greet-wave',
    slot: 'morning',
    title: `Buổi ${dayIndex + 1}`,
    goal: 'Chào hỏi',
    durationMinutes: 5,
    completed: true,
  }));
  state.activityLogs = state.tasks.map((task, index) => ({
    id: task.id,
    taskId: task.id,
    activityId: 'comm-greet-wave',
    activityTitle: task.title,
    source: 'roadmap',
    groupId: 'comm-language',
    groupTitle: 'Giao tiếp',
    completedAt: `2026-12-0${index + 1}T09:00:00Z`,
    confirmedAt: `2026-12-0${index + 1}T09:01:00Z`,
    supportLevel: 'not-done',
    summaryText: 'Con còn khó',
  }));
  localStorage.setItem(
    DEMO_SESSION_STORAGE_KEY,
    JSON.stringify({ accountId, signedInAt: state.profileSavedAt })
  );
  localStorage.setItem(key, JSON.stringify(state));

  render(<DemoShell />);
  const notice = within(screen.getByRole('region', { name: 'Gợi ý điều chỉnh mức luyện tập' }));
  expect(notice.getByRole('heading', { name: 'Thử bài dễ hơn?' })).toBeInTheDocument();
  expect(notice.getByText(/Giảm độ khó/i)).toBeInTheDocument();
  expect(notice.getByText(/Từ 6 đến dưới 8 tuổi/i)).toBeInTheDocument();
  expect(notice.getByText(/Từ 4 đến dưới 6 tuổi/i)).toBeInTheDocument();

  fireEvent.click(notice.getByRole('button', { name: 'Xem gợi ý' }));
  const confirmDialog = within(screen.getByRole('dialog'));
  expect(confirmDialog.getByText(/Kể từ Tuần 2 trở đi/i)).toBeInTheDocument();
  fireEvent.click(confirmDialog.getByRole('button', { name: 'Giữ mức hiện tại' }));
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
});
