import { describe, expect, it } from 'vitest';
import {
  GUEST_WORKSPACE,
  getFamilyWorkspaceBackupKey,
  getFamilyWorkspaceKey,
  isSameFamilyWorkspace,
} from './familyWorkspace';

describe('familyWorkspace', () => {
  it('maps guest, demo-parent-a, and demo-parent-b to three isolated schema-5 keys and backups', () => {
    const guestKey = getFamilyWorkspaceKey(GUEST_WORKSPACE);
    const keyA = getFamilyWorkspaceKey({ kind: 'demo-account', accountId: 'demo-parent-a' });
    const keyB = getFamilyWorkspaceKey({ kind: 'demo-account', accountId: 'demo-parent-b' });

    expect(guestKey).toBe('app-cau-vong-family-v5:guest');
    expect(keyA).toBe('app-cau-vong-family-v5:demo-parent-a');
    expect(keyB).toBe('app-cau-vong-family-v5:demo-parent-b');
    expect(new Set([guestKey, keyA, keyB]).size).toBe(3);

    expect(getFamilyWorkspaceBackupKey(GUEST_WORKSPACE)).not.toBe(
      getFamilyWorkspaceBackupKey({ kind: 'demo-account', accountId: 'demo-parent-a' })
    );
    expect(isSameFamilyWorkspace({ kind: 'guest' }, GUEST_WORKSPACE)).toBe(true);
    expect(
      isSameFamilyWorkspace(
        { kind: 'demo-account', accountId: 'demo-parent-a' },
        { kind: 'demo-account', accountId: 'demo-parent-b' }
      )
    ).toBe(false);
  });
});
