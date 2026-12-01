import { beforeEach, describe, expect, it, vi } from 'vitest';
import { redeemRewardAtomically } from '@/features/rewards';
import {
  FAMILY_BACKUP_STORAGE_KEY,
  FAMILY_STATE_STORAGE_KEY,
  confirmActivityLogInState,
  loadAndMigrateFamilyState,
  updateFamilyStateAtomically,
} from './familyStateStorage';
import type { ActivitySessionLog } from '@/features/activities';

describe('familyStateStorage & v3 -> v4 migration', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('migrates v3 state to v4, creates one-time pre-mobile backup, preserves rewards/pending/resume, and strips old ABC/UnderstandingProfile from active v4 doc', () => {
    const v3Raw = JSON.stringify({
      activeMode: 'child',
      step: 4,
      stars: 12,
      selectedProblems: [{ id: 'communication', priority: 'high' }],
      viewedMaterialIds: ['sol-comm-2'],
      duration: '1m',
      roadmapStartDate: '2026-11-23',
      tasks: [
        {
          id: 'w1-comm-0',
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
      activityLogs: [
        {
          id: 'log-1',
          activityId: 'comm-what-to-play',
          activityTitle: 'Con muốn chơi gì?',
          groupId: 'comm-language',
          groupTitle: 'Giao tiếp & Ngôn ngữ',
          source: 'child-home',
          completedAt: '2026-11-23T09:00:00.000Z',
          supportLevel: 'independent',
          summaryText: 'Con tự chạm thẻ',
        },
      ],
      pendingSessions: [
        {
          id: 'pend-1',
          activityId: 'cog-match-socks',
          activityTitle: 'Tìm chiếc tất giống nhau',
          groupId: 'cognition',
          groupTitle: 'Nhận thức & Ghép đôi',
          finishedAt: '2026-11-24T09:00:00.000Z',
          outcomeStatus: 'finished',
        },
      ],
      pausedChildSession: {
        sessionId: 'sess-paused-1',
        activityId: 'social-turn-ball',
        source: 'child-home',
        mode: 'child',
        phase: 'child',
        modality: 'touch-card',
        playMode: 'screen',
        supportLevel: 'prompted',
        stepSupportLevels: {},
        guideStepIndex: 0,
        currentTurn: 'parent',
        targetOptionId: '',
        isSwapped: false,
        isMatched: false,
        retryCount: 0,
        ballOutcome: 'reached-basket',
        note: '',
      },
      activeRewardGrants: {
        drawing: {
          appId: 'drawing',
          redemptionId: 'red-1',
          grantedAt: 1000,
          expiresAt: 9999999999999,
          starCost: 2,
          durationMinutes: 5,
          warningMilestonesSeconds: [60, 10],
          warningMode: 'both',
          nextActivity: 'child-home',
          shownWarningMilestones: [60],
        },
      },
      freeDrawing: {
        dataUrl: 'data:image/png;base64,abc',
        strokes: [],
      },
      starTransactions: [
        {
          id: 'tx-1',
          kind: 'activity',
          delta: 12,
          label: 'Sao cũ',
          createdAt: '2026-11-23T09:00:00.000Z',
        },
      ],
      understandingProfile: {
        items: [{ id: 'p1', section: 'triggers', text: 'Ồn' }],
        updatedAt: '',
      },
      abcIncidents: [{ id: 'abc-1', behavior: 'Khóc' }],
      vocalNotes: [{ id: 'voc-1', transcript: 'Ba' }],
      confirmedNoIncidentDates: ['2026-11-22'],
    });
    localStorage.setItem(FAMILY_STATE_STORAGE_KEY, v3Raw);

    const firstResult = loadAndMigrateFamilyState();
    expect(firstResult.ok).toBe(true);
    if (!firstResult.ok) return;

    expect(firstResult.state.schemaVersion).toBe(4);
    expect(firstResult.state.stars).toBe(12);
    expect(firstResult.state.activeMode).toBe('child');
    expect(firstResult.state.pendingSessions).toHaveLength(1);
    expect(firstResult.state.pausedChildSession?.currentTurn).toBe('parent');
    expect(firstResult.state.activeRewardGrants.drawing?.redemptionId).toBe('red-1');
    expect(firstResult.state.freeDrawing?.dataUrl).toBe('data:image/png;base64,abc');
    expect(firstResult.state.starTransactions).toHaveLength(1);
    expect(localStorage.getItem(FAMILY_BACKUP_STORAGE_KEY)).toBe(v3Raw);

    const persistedRaw = localStorage.getItem(FAMILY_STATE_STORAGE_KEY) ?? '';
    const persistedJson = JSON.parse(persistedRaw) as Record<string, unknown>;
    expect(persistedJson.schemaVersion).toBe(4);
    expect(persistedJson.understandingProfile).toBeUndefined();
    expect(persistedJson.abcIncidents).toBeUndefined();
    expect(persistedJson.vocalNotes).toBeUndefined();

    // Idempotent second run does not change stars or overwrite existing backup
    const secondResult = loadAndMigrateFamilyState();
    expect(secondResult.ok).toBe(true);
    if (!secondResult.ok) return;
    expect(secondResult.state.stars).toBe(12);
    expect(localStorage.getItem(FAMILY_BACKUP_STORAGE_KEY)).toBe(v3Raw);
  });

  it('restores showcaseFamilyBackup instead of promoting sample showcase stars when migrating active showcase', () => {
    const v3Showcase = JSON.stringify({
      activeMode: 'parent',
      step: 4,
      stars: 99,
      activeShowcaseScenarioId: 'scenario-a',
      isolatedShowcase: true,
      tasks: [],
      showcaseFamilyBackup: {
        remindersMuted: false,
        needRequests: [],
        selectedProblems: [{ id: 'sensory', priority: 'high' }],
        viewedMaterialIds: [],
        duration: '1m',
        roadmapStartDate: '2026-11-23',
        tasks: [],
        stars: 7,
        activityLogs: [],
        pendingSessions: [],
        pausedChildSession: null,
        rewardConfigs: {},
        activeRewardGrants: {},
        rewardRedemptions: [],
        starTransactions: [],
        quickNeedPriorityIds: ['rest', 'stop'],
        quickNeedSoundEnabled: false,
        nowNextPlan: {
          id: 'nn-1',
          nowTitle: 'Chơi',
          nextTitle: 'Ngủ',
          durationMinutes: 5,
          startedAt: null,
          warningMilestonesSeconds: [60],
          shownMilestones: [],
        },
        abcIncidents: [],
        vocalNotes: [],
        confirmedNoIncidentDates: [],
        understandingProfile: { items: [], updatedAt: '' },
      },
    });
    localStorage.setItem(FAMILY_STATE_STORAGE_KEY, v3Showcase);

    const result = loadAndMigrateFamilyState();
    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect(result.state.stars).toBe(7);
    expect(result.state.selectedProblems).toEqual([{ id: 'sensory', priority: 'high' }]);
    expect(localStorage.getItem(FAMILY_BACKUP_STORAGE_KEY)).toBe(v3Showcase);
  });

  it('preserves corrupt JSON untouched and returns error instead of wiping storage', () => {
    const corrupt = '{not-valid-json';
    localStorage.setItem(FAMILY_STATE_STORAGE_KEY, corrupt);

    const result = loadAndMigrateFamilyState();
    expect(result.ok).toBe(false);
    expect(localStorage.getItem(FAMILY_STATE_STORAGE_KEY)).toBe(corrupt);
    expect(localStorage.getItem(FAMILY_BACKUP_STORAGE_KEY)).toBeNull();
  });

  it('aborts migration and preserves v3 document if creating backup throws quota error', () => {
    const v3Raw = JSON.stringify({ activeMode: 'parent', stars: 25 });
    localStorage.setItem(FAMILY_STATE_STORAGE_KEY, v3Raw);

    const originalSetItem = Storage.prototype.setItem;
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function (
      this: Storage,
      key: string,
      value: string
    ) {
      if (key === FAMILY_BACKUP_STORAGE_KEY) {
        throw new DOMException('Quota exceeded', 'QuotaExceededError');
      }
      return originalSetItem.call(this, key, value);
    });

    const result = loadAndMigrateFamilyState();
    expect(result.ok).toBe(false);
    expect(localStorage.getItem(FAMILY_STATE_STORAGE_KEY)).toBe(v3Raw);
  });

  it('serializes concurrent session confirmation and reward redemption under the same storage lock without losing stars or double-awarding', async () => {
    localStorage.setItem(
      FAMILY_STATE_STORAGE_KEY,
      JSON.stringify({
        schemaVersion: 4,
        activeMode: 'parent',
        stars: 5,
      })
    );

    const log: ActivitySessionLog = {
      id: 'sess-confirm-1',
      activityId: 'comm-what-to-play',
      activityTitle: 'Con muốn chơi gì?',
      groupId: 'comm-language',
      groupTitle: 'Giao tiếp & Ngôn ngữ',
      source: 'child-home',
      completedAt: '2026-12-01T10:00:00.000Z',
      confirmedAt: '2026-12-01T10:05:00.000Z',
      supportLevel: 'independent',
      summaryText: 'Con tự chọn',
      measurement: {
        mode: 'counts',
        unitLabel: 'lượt',
        independent: 6,
        supported: 3,
        notYet: 1,
        source: 'parent-confirmed',
      },
    };

    const [confirmResult, redeemResult] = await Promise.all([
      updateFamilyStateAtomically((prev) => confirmActivityLogInState(prev, log)),
      redeemRewardAtomically(FAMILY_STATE_STORAGE_KEY, 'drawing'),
    ]);

    expect(confirmResult.ok).toBe(true);
    expect(redeemResult.ok).toBe(true);

    // Re-confirming the exact same log ID (editing note/counts) must NOT award another star
    await updateFamilyStateAtomically((prev) =>
      confirmActivityLogInState(prev, { ...log, note: 'Cập nhật ghi chú' })
    );

    const finalLoaded = loadAndMigrateFamilyState();
    expect(finalLoaded.ok).toBe(true);
    if (!finalLoaded.ok) return;
    // Start 5 + 1 (confirmed once) - 3 (default drawing cost) = 3
    expect(finalLoaded.state.stars).toBe(3);
    expect(finalLoaded.state.activityLogs).toHaveLength(1);
    expect(finalLoaded.state.activityLogs[0]?.note).toBe('Cập nhật ghi chú');
    expect(finalLoaded.state.activeRewardGrants.drawing).toBeDefined();
  });
});
