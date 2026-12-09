import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ActivitySessionLog } from '@/features/activities';
import { applyRewardRedemptionToState } from '@/features/rewards';
import {
  FAMILY_WRITE_LOCK_NAME,
  GUEST_WORKSPACE,
  LEGACY_FAMILY_BACKUP_KEY,
  LEGACY_FAMILY_STATE_KEY,
  getFamilyWorkspaceKey,
} from '@/services/familyWorkspace';
import {
  confirmActivityLogInState,
  createInitialFamilyState,
  hasMeaningfulFamilyData,
  loadAndMigrateFamilyState,
  resetFamilyWorkspaceAtomically,
  updateFamilyStateAtomically,
} from './familyStateStorage';

const ACCOUNT_A = { kind: 'demo-account', accountId: 'demo-parent-a' } as const;
const ACCOUNT_B = { kind: 'demo-account', accountId: 'demo-parent-b' } as const;

describe('familyStateStorage & schema 5 workspaces', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('loads an older workspace without daily check-ins and keeps daily check-ins scoped to their workspace', async () => {
    const checkIn = {
      id: 'sleep-1',
      category: 'sleep',
      observation: 'Ngủ dễ',
      note: '',
      recordedAt: '2026-12-04T05:00:00.000Z',
    } as const;
    const structuredMeal = {
      id: 'food-1',
      category: 'food',
      observation: 'Trưa · Hết',
      note: 'Ăn thêm canh',
      recordedAt: '2026-12-04T05:30:00.000Z',
      meal: {
        mealType: 'lunch',
        amount: 'all',
        hadExtra: true,
        location: 'school',
        ageYearsAtRecord: 8,
      },
    } as const;
    const urinationCheckIn = {
      id: 'urination-1',
      category: 'urination',
      observation: 'Chưa đi tiểu trong khoảng quan sát',
      note: '',
      recordedAt: '2026-12-04T06:00:00.000Z',
      urination: {
        status: 'not_urinated',
        observedDurationMinutes: 60,
        location: 'home',
        ageYearsAtRecord: 4,
      },
    } as const;
    const structuredSleep = {
      id: 'sleep-structured-1',
      category: 'sleep',
      observation: 'Giấc đêm · Ngủ dễ',
      note: '',
      recordedAt: '2026-12-04T06:30:00.000Z',
      sleep: {
        recordType: 'night',
        quality: 'easy',
        durationMinutes: 540,
        sleepStartTime: '21:00',
        wakeEndTime: '06:00',
        ageYearsAtRecord: 4,
      },
    } as const;
    const structuredMood = {
      id: 'mood-structured-1',
      category: 'mood',
      observation: 'Buồn',
      note: '',
      recordedAt: '2026-12-04T07:00:00.000Z',
      mood: {
        emotion: 'sad',
        source: 'child_expressed',
        childSignal: 'Con chọn thẻ Buồn',
        ageYearsAtRecord: 4,
      },
    } as const;
    const legacyBowelCheckIn = {
      id: 'bowel-1',
      category: 'bowel',
      observation: 'Đi tiêu dễ',
      note: '',
      recordedAt: '2026-12-03T06:00:00.000Z',
    } as const;
    localStorage.setItem(
      getFamilyWorkspaceKey(ACCOUNT_A),
      JSON.stringify({ schemaVersion: 5, roadmapStartDate: '2026-11-23' })
    );
    expect(loadAndMigrateFamilyState(ACCOUNT_A)).toMatchObject({
      ok: true,
      state: { dailyCheckIns: [] },
    });
    expect(hasMeaningfulFamilyData(createInitialFamilyState())).toBe(false);

    const allEntries = [
      checkIn,
      structuredMeal,
      urinationCheckIn,
      structuredSleep,
      structuredMood,
      legacyBowelCheckIn,
    ];
    const result = await updateFamilyStateAtomically(ACCOUNT_A, (state) => ({
      ...state,
      dailyCheckIns: allEntries,
    }));
    expect(result.ok && hasMeaningfulFamilyData(result.state)).toBe(true);
    expect(loadAndMigrateFamilyState(ACCOUNT_A)).toMatchObject({
      ok: true,
      state: { dailyCheckIns: allEntries },
    });
    expect(loadAndMigrateFamilyState(ACCOUNT_B)).toMatchObject({
      ok: true,
      state: { dailyCheckIns: [] },
    });

    expect(await resetFamilyWorkspaceAtomically(ACCOUNT_A)).toEqual({ ok: true });
    expect(loadAndMigrateFamilyState(ACCOUNT_A)).toMatchObject({
      ok: true,
      state: { dailyCheckIns: [] },
    });
  });

  it('migrates v3 state to guest schema 5, creates one-time backup, marks legacyActivated when tasks/logs exist, and never infers assessed', () => {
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
    localStorage.setItem(LEGACY_FAMILY_STATE_KEY, v3Raw);

    const firstResult = loadAndMigrateFamilyState(GUEST_WORKSPACE);
    expect(firstResult.ok).toBe(true);
    if (!firstResult.ok) return;

    expect(firstResult.migrated).toBe(true);
    expect(firstResult.state.schemaVersion).toBe(5);
    expect(firstResult.state.stars).toBe(12);
    expect(firstResult.state.activeMode).toBe('child');
    expect(firstResult.state.pendingSessions).toHaveLength(1);
    expect(firstResult.state.pausedChildSession?.currentTurn).toBe('parent');
    expect(firstResult.state.activeRewardGrants.drawing?.redemptionId).toBe('red-1');
    expect(firstResult.state.freeDrawing?.dataUrl).toBe('data:image/png;base64,abc');
    expect(firstResult.state.starTransactions).toHaveLength(1);
    expect(firstResult.state.parentJourney.legacyActivated).toBe(true);
    expect(firstResult.state.parentJourney.stage).toBeNull();
    expect(firstResult.state.parentJourney.confirmedSections).toEqual([]);
    expect(localStorage.getItem(LEGACY_FAMILY_BACKUP_KEY)).toBe(v3Raw);
    expect(localStorage.getItem(LEGACY_FAMILY_STATE_KEY)).toBe(v3Raw);

    const guestKey = getFamilyWorkspaceKey(GUEST_WORKSPACE);
    const persistedJson = JSON.parse(localStorage.getItem(guestKey) ?? '{}') as Record<
      string,
      unknown
    >;
    expect(persistedJson.schemaVersion).toBe(5);
    expect(persistedJson.understandingProfile).toBeUndefined();
    expect(persistedJson.abcIncidents).toBeUndefined();
    expect(persistedJson.vocalNotes).toBeUndefined();

    // Demo accounts A and B remain untouched and completely empty
    const loadA = loadAndMigrateFamilyState(ACCOUNT_A);
    const loadB = loadAndMigrateFamilyState(ACCOUNT_B);
    expect(loadA.ok && loadA.state.stars).toBe(0);
    expect(loadA.ok && loadA.migrated).toBe(false);
    expect(loadB.ok && loadB.state.stars).toBe(0);
    expect(localStorage.getItem(getFamilyWorkspaceKey(ACCOUNT_A))).toBeNull();

    // Idempotent second run on guest
    const secondResult = loadAndMigrateFamilyState(GUEST_WORKSPACE);
    expect(secondResult.ok).toBe(true);
    if (!secondResult.ok) return;
    expect(secondResult.migrated).toBe(false);
    expect(secondResult.state.stars).toBe(12);
    expect(localStorage.getItem(LEGACY_FAMILY_BACKUP_KEY)).toBe(v3Raw);
  });

  it('migrates quick-entry-only v4 record to discovery mode without marking legacyActivated', () => {
    localStorage.setItem(
      LEGACY_FAMILY_STATE_KEY,
      JSON.stringify({
        schemaVersion: 4,
        activeMode: 'parent',
        parentTab: 'materials',
        onboardingState: {
          step: 'completed',
          completed: true,
          profileDraft: {
            name: 'Bé Bông',
            birthYear: 2022,
            companionName: 'Bố mẹ',
            preferredSlots: ['morning'],
          },
        },
        childProfile: {
          name: 'Bé Bông',
          birthYear: 2022,
          companionName: 'Bố mẹ',
          preferredSlots: ['morning'],
        },
        viewedMaterialIds: ['sol-comm-1'],
        completedVideoIds: ['sol-comm-1'],
        tasks: [],
        activityLogs: [],
        pendingSessions: [],
      })
    );

    const result = loadAndMigrateFamilyState(GUEST_WORKSPACE);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.state.parentJourney.legacyActivated).toBe(false);
    expect(result.state.parentJourney.activatedAt).toBeNull();
    expect(result.state.parentJourney.confirmedSections).toEqual([]);
    expect(result.state.childProfile.name).toBe('Bé Bông');
    expect(result.state.completedVideoIds).toEqual(['sol-comm-1']);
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
      },
    });
    localStorage.setItem(LEGACY_FAMILY_STATE_KEY, v3Showcase);

    const result = loadAndMigrateFamilyState(GUEST_WORKSPACE);
    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect(result.state.stars).toBe(7);
    expect(result.state.selectedProblems).toEqual([{ id: 'sensory', priority: 'high' }]);
    expect(localStorage.getItem(LEGACY_FAMILY_BACKUP_KEY)).toBe(v3Showcase);
  });

  it('preserves corrupt JSON untouched and returns error instead of wiping storage', () => {
    const guestKey = getFamilyWorkspaceKey(GUEST_WORKSPACE);
    const corrupt = '{not-valid-json';
    localStorage.setItem(guestKey, corrupt);

    const result = loadAndMigrateFamilyState(GUEST_WORKSPACE);
    expect(result.ok).toBe(false);
    expect(localStorage.getItem(guestKey)).toBe(corrupt);
  });

  it('aborts migration and preserves v3 document if creating backup throws quota error', () => {
    const v3Raw = JSON.stringify({ activeMode: 'parent', stars: 25 });
    localStorage.setItem(LEGACY_FAMILY_STATE_KEY, v3Raw);

    const originalSetItem = Storage.prototype.setItem;
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function (
      this: Storage,
      key: string,
      value: string
    ) {
      if (key === LEGACY_FAMILY_BACKUP_KEY) {
        throw new DOMException('Quota exceeded', 'QuotaExceededError');
      }
      return originalSetItem.call(this, key, value);
    });

    const result = loadAndMigrateFamilyState(GUEST_WORKSPACE);
    expect(result.ok).toBe(false);
    expect(localStorage.getItem(LEGACY_FAMILY_STATE_KEY)).toBe(v3Raw);
    expect(localStorage.getItem(getFamilyWorkspaceKey(GUEST_WORKSPACE))).toBeNull();
  });

  it('resets guest with an empty schema 5 record so legacy data never resurrects on refresh, and reports partial legacy cleanup failure', async () => {
    const v3Legacy = JSON.stringify({
      activeMode: 'parent',
      stars: 15,
      tasks: [
        {
          id: 'legacy-1',
          problemId: 'communication',
          materialId: 'sol-comm-1',
          weekNumber: 1,
          dayIndex: 0,
          slot: 'morning',
          title: 'Test',
          goal: 'Goal',
          durationMinutes: 5,
          completed: false,
        },
      ],
    });
    localStorage.setItem(LEGACY_FAMILY_STATE_KEY, v3Legacy);

    const loaded = loadAndMigrateFamilyState(GUEST_WORKSPACE);
    expect(loaded.ok && loaded.state.stars).toBe(15);

    const resetOk = await resetFamilyWorkspaceAtomically(GUEST_WORKSPACE, {
      clearGuestLegacy: true,
    });
    expect(resetOk.ok).toBe(true);
    expect(localStorage.getItem(getFamilyWorkspaceKey(GUEST_WORKSPACE))).not.toBeNull();
    expect(localStorage.getItem(LEGACY_FAMILY_STATE_KEY)).toBeNull();
    expect(localStorage.getItem(LEGACY_FAMILY_BACKUP_KEY)).toBeNull();

    // Even if legacy key somehow re-existed, guest v5 record exists so migration won't resurrect it
    localStorage.setItem(LEGACY_FAMILY_STATE_KEY, v3Legacy);
    const reloadAfterReset = loadAndMigrateFamilyState(GUEST_WORKSPACE);
    expect(reloadAfterReset.ok && reloadAfterReset.state.stars).toBe(0);
    expect(reloadAfterReset.ok && reloadAfterReset.state.tasks).toEqual([]);

    // Cleanup failure is reported explicitly after guest empty record was written
    vi.spyOn(Storage.prototype, 'removeItem').mockImplementation((key: string) => {
      if (key === LEGACY_FAMILY_STATE_KEY) {
        throw new Error('cannot remove legacy');
      }
    });
    const partialReset = await resetFamilyWorkspaceAtomically(GUEST_WORKSPACE, {
      clearGuestLegacy: true,
    });
    expect(partialReset).toEqual({ ok: false, reason: 'cleanup-failed' });
  });

  it('detects meaningful user data accurately while ignoring navigation, schema, date, and defaults', () => {
    const empty = createInitialFamilyState();
    expect(hasMeaningfulFamilyData(empty)).toBe(false);

    const navOnly = {
      ...empty,
      activeMode: 'parent' as const,
      parentTab: 'materials' as const,
      roadmapStartDate: '2026-12-07',
    };
    expect(hasMeaningfulFamilyData(navOnly)).toBe(false);

    expect(
      hasMeaningfulFamilyData({
        ...empty,
        parentJourney: { ...empty.parentJourney, stage: 'exploring' },
      })
    ).toBe(true);
    expect(
      hasMeaningfulFamilyData({
        ...empty,
        materialLastOpenedAt: { 'sol-comm-1': '2026-12-03T09:00:00Z' },
      })
    ).toBe(true);
    expect(
      hasMeaningfulFamilyData({
        ...empty,
        savedMaterialIds: ['sol-comm-1'],
      })
    ).toBe(true);
  });

  it('serializes concurrent session confirmation and reward redemption under the shared coordinator lock', async () => {
    const guestKey = getFamilyWorkspaceKey(GUEST_WORKSPACE);
    localStorage.setItem(
      guestKey,
      JSON.stringify({
        ...createInitialFamilyState(),
        activeMode: 'parent',
        stars: 5,
      })
    );

    const lockSpy = vi.spyOn(navigator.locks, 'request');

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
      updateFamilyStateAtomically(GUEST_WORKSPACE, (prev) => confirmActivityLogInState(prev, log)),
      updateFamilyStateAtomically(
        GUEST_WORKSPACE,
        (prev) => applyRewardRedemptionToState(prev, 'drawing').state
      ),
    ]);

    expect(confirmResult.ok).toBe(true);
    expect(redeemResult.ok).toBe(true);
    expect(lockSpy).toHaveBeenCalledWith(FAMILY_WRITE_LOCK_NAME, expect.any(Function));

    // Re-confirming the exact same log ID must NOT award another star
    await updateFamilyStateAtomically(GUEST_WORKSPACE, (prev) =>
      confirmActivityLogInState(prev, { ...log, note: 'Cập nhật ghi chú' })
    );

    const finalLoaded = loadAndMigrateFamilyState(GUEST_WORKSPACE);
    expect(finalLoaded.ok).toBe(true);
    if (!finalLoaded.ok) return;
    // Start 5 + 1 (confirmed once) - 3 (default drawing cost) = 3
    expect(finalLoaded.state.stars).toBe(3);
    expect(finalLoaded.state.activityLogs).toHaveLength(1);
    expect(finalLoaded.state.activityLogs[0]?.note).toBe('Cập nhật ghi chú');
    expect(finalLoaded.state.activeRewardGrants.drawing).toBeDefined();
  });
});
