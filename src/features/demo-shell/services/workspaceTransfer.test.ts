import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getWorkspaceFromSession, readDemoSession, registerParentAccount } from '@/features/auth';
import {
  DEMO_SESSION_STORAGE_KEY,
  FAMILY_TRANSFER_JOURNAL_KEY,
  GUEST_WORKSPACE,
  getFamilyWorkspaceBackupKey,
  getFamilyWorkspaceKey,
} from '@/services/familyWorkspace';
import { recoverFamilyWriteJournal } from '@/services/familyWriteCoordinator';
import { createInitialFamilyState, loadAndMigrateFamilyState } from './familyStateStorage';
import {
  signOutDemoAccount,
  initializeAccountWorkspace,
  summarizeFamilyWorkspace,
  switchDemoAccount,
  transferGuestWorkspace,
} from './workspaceTransfer';

const ACCOUNT_A = { kind: 'demo-account', accountId: 'demo-parent-a' } as const;
const ACCOUNT_B = { kind: 'demo-account', accountId: 'demo-parent-b' } as const;

function seedWorkspace(
  workspace: typeof GUEST_WORKSPACE | typeof ACCOUNT_A | typeof ACCOUNT_B,
  patch: Partial<ReturnType<typeof createInitialFamilyState>>
) {
  const base = createInitialFamilyState();
  const next = { ...base, ...patch };
  localStorage.setItem(getFamilyWorkspaceKey(workspace), JSON.stringify(next));
  return next;
}

describe('workspaceTransfer', () => {
  it('preserves the registered legal name and home name in the family profile and draft after reload', async () => {
    const now = new Date(2026, 11, 3, 10);
    const registered = await registerParentAccount(
      {
        phone: '0933112233',
        password: 'matkhau123',
        parentName: 'Mẹ Anh',
        parentEmail: 'anh@example.com',
        childName: 'Bé Sóc',
        childFullName: 'Nguyễn Minh Khang',
        childBirthDate: '2021-08-15',
      },
      now
    );
    expect(registered.ok).toBe(true);
    if (!registered.ok) throw new Error(registered.error);
    expect(
      await initializeAccountWorkspace(
        registered.account,
        { isNewRegistration: true, isDemo: false },
        now
      )
    ).toEqual({ ok: true });
    const reloaded = loadAndMigrateFamilyState(getWorkspaceFromSession(registered.session));
    expect(reloaded.ok).toBe(true);
    if (!reloaded.ok) throw new Error('Không tải được hồ sơ gia đình.');
    expect(reloaded.state.childProfile).toMatchObject({
      name: 'Bé Sóc',
      fullName: 'Nguyễn Minh Khang',
    });
    expect(reloaded.state.onboardingState.profileDraft).toMatchObject({
      name: 'Bé Sóc',
      fullName: 'Nguyễn Minh Khang',
    });
  });

  it('initializes workspace for an 8-year-old registered child with birthDate intact and undefined practice ageGroup', async () => {
    const now = new Date(2026, 11, 9, 10);
    const registered = await registerParentAccount(
      {
        phone: '0933998877',
        password: 'matkhau123',
        parentName: 'Mẹ Mai',
        parentEmail: 'mai@example.com',
        childName: 'Bé An',
        childFullName: 'Trần Hoàng An',
        childBirthDate: '2018-12-09',
      },
      now
    );
    expect(registered.ok).toBe(true);
    if (!registered.ok) throw new Error(registered.error);

    expect(
      await initializeAccountWorkspace(
        registered.account,
        { isNewRegistration: true, isDemo: false },
        now
      )
    ).toEqual({ ok: true });

    const reloaded = loadAndMigrateFamilyState(getWorkspaceFromSession(registered.session));
    expect(reloaded.ok).toBe(true);
    if (!reloaded.ok) throw new Error('Không tải được hồ sơ gia đình.');
    expect(reloaded.state.childProfile.birthDate).toBe('2018-12-09');
    expect(reloaded.state.childProfile.ageGroup).toBeUndefined();
    expect(reloaded.state.onboardingState.profileDraft.birthDate).toBe('2018-12-09');
    expect(reloaded.state.onboardingState.profileDraft.ageGroup).toBeUndefined();
  });

  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('rejects guest target at runtime and blocks start-empty when target already has user data', async () => {
    seedWorkspace(GUEST_WORKSPACE, {
      viewedMaterialIds: ['sol-comm-1'],
    });
    seedWorkspace(ACCOUNT_A, {
      childProfile: {
        name: 'Bé An',
        birthYear: 2021,
        companionName: 'Mẹ',
        preferredSlots: ['evening'],
      },
    });

    const invalidTarget = await transferGuestWorkspace(GUEST_WORKSPACE, 'start-empty');
    expect(invalidTarget).toEqual({ ok: false, reason: 'invalid-target' });

    const conflict = await transferGuestWorkspace(ACCOUNT_A, 'start-empty');
    expect(conflict).toEqual({ ok: false, reason: 'conflict' });
    expect(readDemoSession()).toBeNull();
  });

  it('ignores default navigation/morning/schema values when checking if target has data', async () => {
    seedWorkspace(GUEST_WORKSPACE, {
      savedMaterialIds: ['sol-comm-1'],
    });
    // Target only changed tab/date/schema — no user data
    seedWorkspace(ACCOUNT_A, {
      activeMode: 'parent',
      parentTab: 'materials',
      roadmapStartDate: '2026-12-07',
    });

    expect(summarizeFamilyWorkspace(ACCOUNT_A)).toMatchObject({
      ok: true,
      hasData: false,
    });

    const res = await transferGuestWorkspace(ACCOUNT_A, 'start-empty');
    expect(res.ok).toBe(true);
    expect(readDemoSession()?.accountId).toBe('demo-parent-a');
    // start-empty keeps guest draft intact
    const guestAfter = loadAndMigrateFamilyState(GUEST_WORKSPACE);
    expect(guestAfter.ok && guestAfter.state.savedMaterialIds).toEqual(['sol-comm-1']);
  });

  it('transfers guest draft to target preserving IDs, metadata, creating backup, and resetting guest to empty v5', async () => {
    seedWorkspace(GUEST_WORKSPACE, {
      parentJourney: {
        ...createInitialFamilyState().parentJourney,
        stage: 'exploring',
        concernIds: ['communication'],
        confirmedSections: ['concerns'],
      },
      viewedMaterialIds: ['sol-comm-1'],
      completedVideoIds: ['sol-comm-1'],
      savedMaterialIds: ['sol-comm-1'],
      materialFeedback: { 'sol-comm-1': 'relevant' },
      materialLastOpenedAt: { 'sol-comm-1': '2026-12-03T08:30:00Z' },
    });

    const prevAccountA = seedWorkspace(ACCOUNT_A, {
      stars: 11,
      childProfile: {
        name: 'Bé Cũ',
        birthYear: 2020,
        companionName: 'Bố',
        preferredSlots: ['evening'],
      },
    });

    const result = await transferGuestWorkspace(ACCOUNT_A, 'use-guest');
    expect(result.ok).toBe(true);
    expect(readDemoSession()?.accountId).toBe('demo-parent-a');

    // Target has guest data (not merged with Bé Cũ) and does NOT auto-activate
    const loadedA = loadAndMigrateFamilyState(ACCOUNT_A);
    expect(loadedA.ok).toBe(true);
    if (!loadedA.ok) return;
    expect(loadedA.state.stars).toBe(0);
    expect(loadedA.state.childProfile.name).toBe('');
    expect(loadedA.state.savedMaterialIds).toEqual(['sol-comm-1']);
    expect(loadedA.state.materialLastOpenedAt['sol-comm-1']).toBe('2026-12-03T08:30:00Z');
    expect(loadedA.state.parentJourney.activatedAt).toBeNull();

    // Backup of previous Account A exists intact
    const backupA = localStorage.getItem(getFamilyWorkspaceBackupKey(ACCOUNT_A));
    expect(backupA).toBe(JSON.stringify(prevAccountA));

    // Guest was reset to an empty schema 5 record (not removed)
    const guestRaw = localStorage.getItem(getFamilyWorkspaceKey(GUEST_WORKSPACE));
    expect(guestRaw).not.toBeNull();
    const guestLoaded = loadAndMigrateFamilyState(GUEST_WORKSPACE);
    expect(guestLoaded.ok && guestLoaded.state.savedMaterialIds).toEqual([]);
    expect(localStorage.getItem(FAMILY_TRANSFER_JOURNAL_KEY)).toBeNull();
  });

  it('rolls back cleanly if storage throws during prepared/target/session/guest phases and preserves session & source', async () => {
    const guestBefore = seedWorkspace(GUEST_WORKSPACE, {
      savedMaterialIds: ['sol-sen-1'],
      stars: 3,
    });
    const targetBefore = seedWorkspace(ACCOUNT_B, {
      stars: 8,
    });

    for (const failKey of [
      FAMILY_TRANSFER_JOURNAL_KEY,
      getFamilyWorkspaceKey(ACCOUNT_B),
      DEMO_SESSION_STORAGE_KEY,
      getFamilyWorkspaceKey(GUEST_WORKSPACE),
    ]) {
      vi.restoreAllMocks();
      const originalSet = Storage.prototype.setItem;
      vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function (
        this: Storage,
        key: string,
        val: string
      ) {
        if (key === failKey) {
          throw new DOMException('Write failed');
        }
        return originalSet.call(this, key, val);
      });

      const res = await transferGuestWorkspace(ACCOUNT_B, 'use-guest');
      expect(res).toEqual({ ok: false, reason: 'storage' });
      expect(readDemoSession()).toBeNull();
      expect(localStorage.getItem(getFamilyWorkspaceKey(GUEST_WORKSPACE))).toBe(
        JSON.stringify(guestBefore)
      );
      expect(localStorage.getItem(getFamilyWorkspaceKey(ACCOUNT_B))).toBe(
        JSON.stringify(targetBefore)
      );
    }
  });

  it('recovers idempotently if crash leaves journal in committed phase', async () => {
    seedWorkspace(GUEST_WORKSPACE, {
      savedMaterialIds: ['sol-rep-1'],
    });
    const guestKey = getFamilyWorkspaceKey(GUEST_WORKSPACE);
    const targetKey = getFamilyWorkspaceKey(ACCOUNT_B);

    vi.spyOn(Storage.prototype, 'removeItem').mockImplementation((key: string) => {
      if (key === FAMILY_TRANSFER_JOURNAL_KEY) {
        throw new Error('Crash before cleanup');
      }
    });

    const result = await transferGuestWorkspace(ACCOUNT_B, 'use-guest');
    expect(result.ok).toBe(true);
    expect(localStorage.getItem(FAMILY_TRANSFER_JOURNAL_KEY)).not.toBeNull();

    vi.restoreAllMocks();
    const rec = await recoverFamilyWriteJournal();
    expect(rec.ok).toBe(true);
    expect(localStorage.getItem(FAMILY_TRANSFER_JOURNAL_KEY)).toBeNull();
    expect(loadAndMigrateFamilyState(ACCOUNT_B).ok).toBe(true);
    expect(JSON.parse(localStorage.getItem(targetKey)!).savedMaterialIds).toEqual(['sol-rep-1']);
    expect(JSON.parse(localStorage.getItem(guestKey)!).savedMaterialIds).toEqual([]);
  });

  it('keeps Account A isolated when switching to B and leaves guest empty on signOut', async () => {
    seedWorkspace(ACCOUNT_A, { stars: 20 });
    seedWorkspace(ACCOUNT_B, { stars: 2 });

    const sw = await switchDemoAccount('demo-parent-a');
    expect(sw.ok).toBe(true);
    expect(readDemoSession()?.accountId).toBe('demo-parent-a');

    const swB = await switchDemoAccount('demo-parent-b');
    expect(swB.ok).toBe(true);
    expect(readDemoSession()?.accountId).toBe('demo-parent-b');
    expect(
      loadAndMigrateFamilyState(ACCOUNT_A).ok &&
        JSON.parse(localStorage.getItem(getFamilyWorkspaceKey(ACCOUNT_A))!).stars
    ).toBe(20);
    expect(
      loadAndMigrateFamilyState(ACCOUNT_B).ok &&
        JSON.parse(localStorage.getItem(getFamilyWorkspaceKey(ACCOUNT_B))!).stars
    ).toBe(2);

    const out = await signOutDemoAccount();
    expect(out.ok).toBe(true);
    expect(readDemoSession()).toBeNull();
    const guest = loadAndMigrateFamilyState(GUEST_WORKSPACE);
    expect(guest.ok && guest.state.stars).toBe(0);
  });
});
