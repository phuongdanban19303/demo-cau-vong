import { beforeEach, describe, expect, it } from 'vitest';
import { DEMO_ACCOUNTS } from '../data/accounts.data';
import {
  AUTH_STORAGE_KEY,
  authenticateWithCredentials,
  clearAuthSession,
  loadAuthSession,
  loginWithDemoRole,
} from './authService';

describe('authService', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('rejects empty identifier, invalid format, and short password', () => {
    const emptyId = authenticateWithCredentials({
      role: 'parent',
      identifier: '   ',
      password: 'cauvong123',
    });
    expect(emptyId.ok).toBe(false);
    if (!emptyId.ok) {
      expect(emptyId.field).toBe('identifier');
      expect(emptyId.error).toMatch(/số điện thoại hoặc email/i);
    }

    const badFormat = authenticateWithCredentials({
      role: 'parent',
      identifier: 'khong-hop-le',
      password: 'cauvong123',
    });
    expect(badFormat.ok).toBe(false);
    if (!badFormat.ok) {
      expect(badFormat.field).toBe('identifier');
      expect(badFormat.error).toMatch(/định dạng/i);
    }

    const shortPassword = authenticateWithCredentials({
      role: 'parent',
      identifier: '0901234567',
      password: '123',
    });
    expect(shortPassword.ok).toBe(false);
    if (!shortPassword.ok) {
      expect(shortPassword.field).toBe('password');
      expect(shortPassword.error).toMatch(/ít nhất 6 ký tự/i);
    }
  });

  it('authenticates demo accounts by phone or email and verifies role match', () => {
    const parentAccount = DEMO_ACCOUNTS.find((acc) => acc.role === 'parent')!;
    const teacherAccount = DEMO_ACCOUNTS.find((acc) => acc.role === 'teacher')!;

    const wrongRole = authenticateWithCredentials({
      role: 'teacher',
      identifier: parentAccount.phone,
      password: parentAccount.password,
    });
    expect(wrongRole.ok).toBe(false);
    if (!wrongRole.ok) {
      expect(wrongRole.field).toBe('role');
      expect(wrongRole.error).toMatch(/Phụ huynh/i);
    }

    const byPhone = authenticateWithCredentials({
      role: 'parent',
      identifier: '+84 901 234 567',
      password: parentAccount.password,
    });
    expect(byPhone.ok).toBe(true);
    if (byPhone.ok) {
      expect(byPhone.session.user.fullName).toBe(parentAccount.fullName);
      expect(byPhone.session.user.role).toBe('parent');
      expect('password' in byPhone.session.user).toBe(false);
    }

    const byEmail = authenticateWithCredentials({
      role: 'teacher',
      identifier: teacherAccount.email.toUpperCase(),
      password: teacherAccount.password,
    });
    expect(byEmail.ok).toBe(true);
    if (byEmail.ok) {
      expect(byEmail.session.user.fullName).toBe(teacherAccount.fullName);
      expect(byEmail.session.user.role).toBe('teacher');
    }
  });

  it('persists session on quick demo login and handles logout and corrupted storage safely', () => {
    const session = loginWithDemoRole('specialist');
    expect(session.user.role).toBe('specialist');

    const loaded = loadAuthSession();
    expect(loaded).not.toBeNull();
    expect(loaded?.user.fullName).toBe(session.user.fullName);

    clearAuthSession();
    expect(loadAuthSession()).toBeNull();

    localStorage.setItem(AUTH_STORAGE_KEY, '{broken-json');
    expect(loadAuthSession()).toBeNull();

    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify({ user: { role: 'unknown' } }));
    expect(loadAuthSession()).toBeNull();
  });
});
