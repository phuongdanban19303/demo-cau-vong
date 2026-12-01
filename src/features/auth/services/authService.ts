import { DEMO_ACCOUNTS, USER_ROLE_META } from '../data/accounts.data';
import type {
  AuthResult,
  AuthSession,
  AuthUser,
  DemoAccount,
  LoginCredentials,
  UserRole,
} from '../types/auth.types';

export const AUTH_STORAGE_KEY = 'app-cau-vong-auth-session-v1';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const VN_PHONE_REGEX = /^0\d{8,10}$/;

function normalizePhone(raw: string): string {
  const compact = raw.replace(/[\s.-]/g, '');
  if (compact.startsWith('+84')) {
    return `0${compact.slice(3)}`;
  }
  return compact;
}

function isValidIdentifier(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) {
    return false;
  }
  if (trimmed.includes('@')) {
    return EMAIL_REGEX.test(trimmed);
  }
  return VN_PHONE_REGEX.test(normalizePhone(trimmed));
}

function identifiersMatch(input: string, account: DemoAccount): boolean {
  const trimmed = input.trim();
  if (trimmed.includes('@')) {
    return trimmed.toLowerCase() === account.email.toLowerCase();
  }
  return normalizePhone(trimmed) === normalizePhone(account.phone);
}

function toAuthUser(account: DemoAccount): AuthUser {
  return {
    id: account.id,
    fullName: account.fullName,
    role: account.role,
    identifier: account.role === 'parent' ? account.phone : account.email,
    phone: account.phone,
    email: account.email,
    contextLabel: account.contextLabel,
  };
}

function isValidRole(value: unknown): value is UserRole {
  return value === 'parent' || value === 'teacher' || value === 'specialist';
}

function isValidAuthSession(value: unknown): value is AuthSession {
  if (!value || typeof value !== 'object') {
    return false;
  }
  const candidate = value as Partial<AuthSession>;
  if (
    typeof candidate.loggedInAt !== 'string' ||
    !candidate.user ||
    typeof candidate.user !== 'object'
  ) {
    return false;
  }
  const user = candidate.user as Partial<AuthUser>;
  return (
    typeof user.id === 'string' &&
    user.id.length > 0 &&
    typeof user.fullName === 'string' &&
    user.fullName.length > 0 &&
    typeof user.identifier === 'string' &&
    typeof user.contextLabel === 'string' &&
    isValidRole(user.role)
  );
}

/**
 * Validates login form inputs before checking credentials.
 */
export function validateLoginCredentials(
  credentials: LoginCredentials
): Extract<AuthResult, { ok: false }> | null {
  if (!credentials.identifier.trim()) {
    return {
      ok: false,
      field: 'identifier',
      error: 'Vui lòng nhập số điện thoại hoặc email.',
    };
  }

  if (!isValidIdentifier(credentials.identifier)) {
    return {
      ok: false,
      field: 'identifier',
      error: 'Số điện thoại hoặc email chưa đúng định dạng.',
    };
  }

  if (!credentials.password) {
    return {
      ok: false,
      field: 'password',
      error: 'Vui lòng nhập mật khẩu.',
    };
  }

  if (credentials.password.length < 6) {
    return {
      ok: false,
      field: 'password',
      error: 'Mật khẩu cần ít nhất 6 ký tự.',
    };
  }

  return null;
}

/**
 * Persists the active auth session in localStorage while ignoring storage quota errors.
 */
export function saveAuthSession(session: AuthSession): void {
  try {
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session));
  } catch {
    // Ignore storage quota errors in restricted browser environments.
  }
}

/**
 * Loads and validates the saved auth session from localStorage.
 */
export function loadAuthSession(): AuthSession | null {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) {
      return null;
    }
    const parsed: unknown = JSON.parse(raw);
    return isValidAuthSession(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

/**
 * Removes the saved auth session from localStorage.
 */
export function clearAuthSession(): void {
  try {
    localStorage.removeItem(AUTH_STORAGE_KEY);
  } catch {
    // Ignore storage access errors in restricted browser environments.
  }
}

function createAndSaveSession(account: DemoAccount): AuthSession {
  const session: AuthSession = {
    user: toAuthUser(account),
    loggedInAt: new Date().toISOString(),
  };
  saveAuthSession(session);
  return session;
}

/**
 * Authenticates against demo accounts using phone/email, password, and role.
 */
export function authenticateWithCredentials(credentials: LoginCredentials): AuthResult {
  const validationError = validateLoginCredentials(credentials);
  if (validationError) {
    return validationError;
  }

  const matchedAccount = DEMO_ACCOUNTS.find((account) =>
    identifiersMatch(credentials.identifier, account)
  );

  // Verify password before checking role so invalid passwords never reveal account roles.
  if (!matchedAccount || matchedAccount.password !== credentials.password) {
    return {
      ok: false,
      field: 'password',
      error: 'Số điện thoại/email hoặc mật khẩu chưa chính xác.',
    };
  }

  if (matchedAccount.role !== credentials.role) {
    return {
      ok: false,
      field: 'role',
      error: `Tài khoản này thuộc vai trò ${USER_ROLE_META[matchedAccount.role].label}. Vui lòng chọn đúng vai trò.`,
    };
  }

  return { ok: true, session: createAndSaveSession(matchedAccount) };
}

/**
 * Signs in immediately using the pre-configured demo account for a role.
 */
export function loginWithDemoRole(role: UserRole): AuthSession {
  const account = DEMO_ACCOUNTS.find((item) => item.role === role) ?? DEMO_ACCOUNTS[0]!;
  return createAndSaveSession(account);
}
