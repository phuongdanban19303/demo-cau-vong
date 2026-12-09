import { beforeEach, describe, expect, it } from 'vitest';
import { ACCOUNT_REGISTRY_STORAGE_KEY } from '@/services/familyWorkspace';
import { DEMO_ACCOUNTS } from '../data/demoAccounts.data';
import {
  authenticateWithPhonePassword,
  findAccountById,
  readRegisteredAccounts,
  registerParentAccount,
} from './accountRegistry';
import { readDemoSession } from './demoSession';

describe('accountRegistry', () => {
  const fixedNow = new Date(2026, 11, 3, 10, 0, 0);

  beforeEach(() => {
    localStorage.clear();
  });

  it('authenticates both visible demo accounts using phone and password', async () => {
    const demo1 = DEMO_ACCOUNTS[0]!;
    const demo2 = DEMO_ACCOUNTS[1]!;

    const res1 = await authenticateWithPhonePassword(demo1.phone, demo1.password, fixedNow);
    expect(res1.ok).toBe(true);
    if (res1.ok) {
      expect(res1.session.accountId).toBe(demo1.id);
      expect(res1.isDemo).toBe(true);
      expect(readDemoSession()?.accountId).toBe(demo1.id);
    }

    const res2 = await authenticateWithPhonePassword(
      ` ${demo2.phone.slice(0, 4)} ${demo2.phone.slice(4)} `,
      demo2.password,
      fixedNow
    );
    expect(res2.ok).toBe(true);
    if (res2.ok) {
      expect(res2.session.accountId).toBe(demo2.id);
      expect(readDemoSession()?.accountId).toBe(demo2.id);
    }
  });

  it('rejects invalid phone or wrong password on login', async () => {
    const wrongPass = await authenticateWithPhonePassword('0912345678', 'wrongpass', fixedNow);
    expect(wrongPass.ok).toBe(false);
    if (!wrongPass.ok) {
      expect(wrongPass.error).toMatch(/chưa đúng/i);
    }

    const unknownPhone = await authenticateWithPhonePassword('0900000000', '123456', fixedNow);
    expect(unknownPhone.ok).toBe(false);
  });

  it('still signs in to a stored account created before legal names were added', async () => {
    localStorage.setItem(
      ACCOUNT_REGISTRY_STORAGE_KEY,
      JSON.stringify([
        {
          id: 'user-legacy',
          phone: '0933112233',
          password: 'matkhau123',
          parent: { name: 'Mẹ Anh', phone: '0933112233', email: 'anh@example.com' },
          child: { name: 'Bé Sóc', birthDate: '2021-08-15', ageGroup: '4-6' },
          createdAt: '2026-12-01T00:00:00.000Z',
        },
      ])
    );
    const result = await authenticateWithPhonePassword('0933112233', 'matkhau123', fixedNow);
    expect(result.ok).toBe(true);
    if (!result.ok) throw new Error(result.error);
    expect(result.account.child.name).toBe('Bé Sóc');
    expect(result.account.child.fullName).toBeUndefined();
    expect(readDemoSession()?.accountId).toBe('user-legacy');
  });

  it('registers a new parent + child account, computes age group, persists locally, and signs in', async () => {
    const reg = await registerParentAccount(
      {
        phone: '0933 112 233',
        password: 'matkhau123',
        parentName: 'Chị Lan Anh',
        parentEmail: 'lananh@example.com',
        childName: 'Bé Sóc',
        childFullName: '  Nguyễn Minh Khang  ',
        childBirthDate: '2021-08-15',
      },
      fixedNow
    );

    expect(reg.ok).toBe(true);
    if (!reg.ok) return;

    expect(reg.account.phone).toBe('0933112233');
    expect(reg.account.child.ageGroup).toBe('4-6');
    expect(reg.account.child).toMatchObject({ name: 'Bé Sóc', fullName: 'Nguyễn Minh Khang' });
    expect(reg.session.accountId).toMatch(/^user-/);
    expect(readDemoSession()?.accountId).toBe(reg.session.accountId);
    expect(readRegisteredAccounts()).toHaveLength(1);
    expect(findAccountById(reg.session.accountId)?.parent.name).toBe('Chị Lan Anh');
    expect(findAccountById(reg.session.accountId)?.child).toMatchObject({
      name: 'Bé Sóc',
      fullName: 'Nguyễn Minh Khang',
    });

    // Duplicate phone cannot re-register
    const dup = await registerParentAccount(
      {
        phone: '0933112233',
        password: 'matkhau123',
        parentName: 'Khác',
        parentEmail: 'other@example.com',
        childName: 'Bé Khác',
        childFullName: 'Nguyễn Minh An',
        childBirthDate: '2022-01-01',
      },
      fixedNow
    );
    expect(dup.ok).toBe(false);

    // Can log back in with newly registered phone + password
    const login = await authenticateWithPhonePassword('0933112233', 'matkhau123', fixedNow);
    expect(login.ok).toBe(true);
    if (login.ok) {
      expect(login.session.accountId).toBe(reg.session.accountId);
      expect(login.isDemo).toBe(false);
      expect(login.account.child).toMatchObject({ name: 'Bé Sóc', fullName: 'Nguyễn Minh Khang' });
    }
  });

  it.each([
    { childFullName: '   ', childName: 'Bé Sóc', error: 'Vui lòng nhập tên thật của con.' },
    {
      childFullName: 'Nguyễn Minh Khang',
      childName: '   ',
      error: 'Vui lòng nhập tên gọi ở nhà của bé.',
    },
  ])('rejects empty child names without writing an account: $error', async (names) => {
    const result = await registerParentAccount(
      {
        phone: '0933112233',
        password: 'matkhau123',
        parentName: 'Chị Lan Anh',
        parentEmail: 'lananh@example.com',
        childFullName: names.childFullName,
        childName: names.childName,
        childBirthDate: '2021-08-15',
      },
      fixedNow
    );
    expect(result).toEqual({ ok: false, error: names.error });
    expect(readRegisteredAccounts()).toEqual([]);
    expect(readDemoSession()).toBeNull();
  });

  it('accepts registration for an 8-year-old child without forcing a practice ageGroup, and rejects under 2 or 9+', async () => {
    const regEight = await registerParentAccount(
      {
        phone: '0944556677',
        password: 'matkhau123',
        parentName: 'Bố Nam',
        parentEmail: 'nam@example.com',
        childName: 'Bé Minh',
        childFullName: 'Nguyễn Hoàng Minh',
        childBirthDate: '2018-12-03',
      },
      fixedNow
    );
    expect(regEight.ok).toBe(true);
    if (regEight.ok) {
      expect(regEight.account.child.birthDate).toBe('2018-12-03');
      expect(regEight.account.child.ageGroup).toBeUndefined();
    }

    const regNine = await registerParentAccount(
      {
        phone: '0955667788',
        password: 'matkhau123',
        parentName: 'Bố Nam',
        parentEmail: 'nam@example.com',
        childName: 'Bé Lớn',
        childFullName: 'Nguyễn Hoàng Lớn',
        childBirthDate: '2017-12-03',
      },
      fixedNow
    );
    expect(regNine.ok).toBe(false);

    const regOne = await registerParentAccount(
      {
        phone: '0966778899',
        password: 'matkhau123',
        parentName: 'Bố Nam',
        parentEmail: 'nam@example.com',
        childName: 'Bé Nhỏ',
        childFullName: 'Nguyễn Hoàng Nhỏ',
        childBirthDate: '2025-05-01',
      },
      fixedNow
    );
    expect(regOne.ok).toBe(false);
  });
});
