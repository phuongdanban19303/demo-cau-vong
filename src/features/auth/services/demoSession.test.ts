import { beforeEach, describe, expect, it, vi } from 'vitest';
import { DEMO_SESSION_STORAGE_KEY, FAMILY_WRITE_LOCK_NAME } from '@/services/familyWorkspace';
import { readDemoSession, saveDemoSession } from './demoSession';

describe('demoSession', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('returns null when missing, invalid JSON, or legacy non-demo auth session exists', () => {
    expect(readDemoSession()).toBeNull();

    localStorage.setItem(DEMO_SESSION_STORAGE_KEY, '{corrupt');
    expect(readDemoSession()).toBeNull();

    localStorage.setItem(
      DEMO_SESSION_STORAGE_KEY,
      JSON.stringify({ accountId: 'specialist-1', signedInAt: '2026-12-03T09:00:00Z' })
    );
    expect(readDemoSession()).toBeNull();

    localStorage.setItem(
      'app-cau-vong-auth-session-v1',
      JSON.stringify({ user: { id: 'usr-spec', role: 'specialist' } })
    );
    expect(readDemoSession()).toBeNull();
  });

  it('saves and reads Demo A / Demo B sessions through the shared coordinator lock', async () => {
    const lockSpy = vi.spyOn(navigator.locks, 'request');

    const saveA = await saveDemoSession({
      accountId: 'demo-parent-a',
      signedInAt: '2026-12-03T09:00:00.000Z',
    });
    expect(saveA).toEqual({ ok: true });
    expect(lockSpy).toHaveBeenCalledWith(FAMILY_WRITE_LOCK_NAME, expect.any(Function));
    expect(readDemoSession()).toEqual({
      accountId: 'demo-parent-a',
      signedInAt: '2026-12-03T09:00:00.000Z',
    });

    const clearRes = await saveDemoSession(null);
    expect(clearRes).toEqual({ ok: true });
    expect(readDemoSession()).toBeNull();
  });

  it('returns ok: false without throwing if localStorage fails', async () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('QuotaExceededError');
    });

    const result = await saveDemoSession({
      accountId: 'demo-parent-b',
      signedInAt: '2026-12-03T09:00:00.000Z',
    });
    expect(result).toEqual({ ok: false });
  });
});
