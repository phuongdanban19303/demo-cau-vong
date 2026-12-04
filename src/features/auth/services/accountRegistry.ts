import { ACCOUNT_REGISTRY_STORAGE_KEY } from '@/services/familyWorkspace';
import {
  safeReadStorageItem,
  safeWriteStorageItem,
  withFamilyWriteTransaction,
} from '@/services/familyWriteCoordinator';
import type { AccountId, RegisteredAccountId } from '@/types/parentJourney';
import { DEMO_ACCOUNTS } from '../data/demoAccounts.data';
import type {
  DemoSession,
  RegisterAccountInput,
  RegisteredAccountRecord,
} from '../types/auth.types';
import { calculateChildAgeFromBirthDate } from './childAge';
import { writeDemoSessionUnlocked } from './demoSession';

export type RegisterAccountResult =
  | { ok: true; session: DemoSession; account: RegisteredAccountRecord }
  | { ok: false; error: string };

export type AuthenticateResult =
  | { ok: true; session: DemoSession; account: RegisteredAccountRecord; isDemo: boolean }
  | { ok: false; error: string };

const PHONE_REGEX = /^0\d{9}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function normalizePhoneNumber(raw: string): string {
  const digits = raw.replace(/[\s.-]+/g, '');
  if (digits.startsWith('+84') && digits.length >= 11) {
    return `0${digits.slice(3)}`;
  }
  if (digits.startsWith('84') && digits.length === 11) {
    return `0${digits.slice(2)}`;
  }
  return digits;
}

export function isValidVietnamPhone(raw: string): boolean {
  return PHONE_REGEX.test(normalizePhoneNumber(raw));
}

export function isValidEmail(raw: string): boolean {
  return EMAIL_REGEX.test(raw.trim());
}

export function demoProfileToAccountRecord(
  demo: (typeof DEMO_ACCOUNTS)[number]
): RegisteredAccountRecord {
  return {
    id: demo.id,
    phone: demo.phone,
    password: demo.password,
    parent: {
      name: demo.parentName,
      phone: demo.phone,
      email: demo.parentEmail,
    },
    child: {
      name: demo.childName,
      gender: demo.childGender,
      birthDate: demo.childBirthDate,
      ageGroup: demo.childAgeGroup,
    },
    createdAt: '2026-12-01T00:00:00.000Z',
  };
}

export function readRegisteredAccounts(): RegisteredAccountRecord[] {
  const read = safeReadStorageItem(ACCOUNT_REGISTRY_STORAGE_KEY);
  if (!read.ok || !read.value) {
    return [];
  }
  try {
    const parsed = JSON.parse(read.value);
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed.filter(
      (item): item is RegisteredAccountRecord =>
        Boolean(item) &&
        typeof item === 'object' &&
        typeof item.id === 'string' &&
        typeof item.phone === 'string' &&
        typeof item.password === 'string' &&
        Boolean(item.parent) &&
        Boolean(item.child)
    );
  } catch {
    return [];
  }
}

export function findAccountByPhone(rawPhone: string): {
  account: RegisteredAccountRecord;
  isDemo: boolean;
} | null {
  const phone = normalizePhoneNumber(rawPhone);
  const demo = DEMO_ACCOUNTS.find((item) => item.phone === phone);
  if (demo) {
    return { account: demoProfileToAccountRecord(demo), isDemo: true };
  }
  const registered = readRegisteredAccounts().find((item) => item.phone === phone);
  if (registered) {
    return { account: registered, isDemo: false };
  }
  return null;
}

export function findAccountById(accountId: AccountId): RegisteredAccountRecord | null {
  const demo = DEMO_ACCOUNTS.find((item) => item.id === accountId);
  if (demo) {
    return demoProfileToAccountRecord(demo);
  }
  return readRegisteredAccounts().find((item) => item.id === accountId) ?? null;
}

export async function registerParentAccount(
  input: RegisterAccountInput,
  now: Date = new Date()
): Promise<RegisterAccountResult> {
  const phone = normalizePhoneNumber(input.phone);
  if (!isValidVietnamPhone(phone)) {
    return { ok: false, error: 'Số điện thoại chưa đúng (cần đủ 10 số, bắt đầu bằng 0).' };
  }
  if (input.password.trim().length < 6) {
    return { ok: false, error: 'Mật khẩu cần tối thiểu 6 ký tự.' };
  }
  const parentName = input.parentName.trim();
  if (!parentName) {
    return { ok: false, error: 'Vui lòng nhập họ tên bố hoặc mẹ.' };
  }
  const parentEmail = input.parentEmail.trim();
  if (!isValidEmail(parentEmail)) {
    return { ok: false, error: 'Email chưa đúng định dạng.' };
  }
  const childFullName = input.childFullName.trim();
  if (!childFullName) {
    return { ok: false, error: 'Vui lòng nhập tên thật của con.' };
  }
  const childName = input.childName.trim();
  if (!childName) {
    return { ok: false, error: 'Vui lòng nhập tên gọi ở nhà của bé.' };
  }
  const ageSummary = calculateChildAgeFromBirthDate(input.childBirthDate, now);
  if (!ageSummary.valid || !ageSummary.isSupportedAge || !ageSummary.ageGroup) {
    return { ok: false, error: ageSummary.error ?? 'Ngày sinh của bé chưa phù hợp.' };
  }

  try {
    return await withFamilyWriteTransaction<RegisterAccountResult>(() => {
      const existing = findAccountByPhone(phone);
      if (existing) {
        return {
          ok: false,
          error: 'Số điện thoại này đã có tài khoản. Vui lòng chọn "Đã có tài khoản" để đăng nhập.',
        };
      }

      const id: RegisteredAccountId = `user-${phone}-${now.getTime().toString(36)}`;
      const record: RegisteredAccountRecord = {
        id,
        phone,
        password: input.password,
        parent: {
          name: parentName,
          phone,
          email: parentEmail,
        },
        child: {
          name: childName,
          fullName: childFullName,
          gender: input.childGender,
          birthDate: input.childBirthDate,
          ageGroup: ageSummary.ageGroup!,
        },
        createdAt: now.toISOString(),
      };

      const currentAccounts = readRegisteredAccounts();
      const nextAccounts = [...currentAccounts, record];
      if (!safeWriteStorageItem(ACCOUNT_REGISTRY_STORAGE_KEY, JSON.stringify(nextAccounts))) {
        return { ok: false, error: 'Không thể lưu tài khoản trên thiết bị. Vui lòng thử lại.' };
      }

      const session: DemoSession = {
        accountId: id,
        signedInAt: now.toISOString(),
      };
      if (!writeDemoSessionUnlocked(session)) {
        return { ok: false, error: 'Không thể tạo phiên đăng nhập. Vui lòng thử lại.' };
      }

      return { ok: true, session, account: record };
    });
  } catch {
    return { ok: false, error: 'Không thể lưu tài khoản lúc này. Vui lòng thử lại.' };
  }
}

export async function authenticateWithPhonePassword(
  rawPhone: string,
  password: string,
  now: Date = new Date()
): Promise<AuthenticateResult> {
  const phone = normalizePhoneNumber(rawPhone);
  if (!isValidVietnamPhone(phone)) {
    return { ok: false, error: 'Số điện thoại chưa đúng (cần đủ 10 số, bắt đầu bằng 0).' };
  }
  if (!password) {
    return { ok: false, error: 'Vui lòng nhập mật khẩu.' };
  }

  const found = findAccountByPhone(phone);
  if (!found || found.account.password !== password) {
    return { ok: false, error: 'Số điện thoại hoặc mật khẩu chưa đúng. Vui lòng kiểm tra lại.' };
  }

  const session: DemoSession = {
    accountId: found.account.id,
    signedInAt: now.toISOString(),
  };

  try {
    return await withFamilyWriteTransaction<AuthenticateResult>(() => {
      if (!writeDemoSessionUnlocked(session)) {
        return { ok: false, error: 'Không thể lưu phiên đăng nhập trên thiết bị.' };
      }
      return {
        ok: true,
        session,
        account: found.account,
        isDemo: found.isDemo,
      };
    });
  } catch {
    return { ok: false, error: 'Không thể đăng nhập lúc này. Vui lòng thử lại.' };
  }
}
