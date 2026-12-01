import { useState, type FormEvent } from 'react';
import { ArrowRight, Eye, EyeOff, LogIn, Zap } from 'lucide-react';
import { APP_ILLUSTRATIONS } from '@/assets/illustrations';
import { Button, Modal } from '@/components/ui';
import { DEMO_ACCOUNTS, USER_ROLES, USER_ROLE_META } from '../data/accounts.data';
import { useAuth } from '../hooks/useAuth';
import type { UserRole } from '../types/auth.types';
import { RoleIcon } from './RoleIcon';

export interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function LoginModal({ isOpen, onClose }: LoginModalProps) {
  const { login, loginDemo } = useAuth();
  const [selectedRole, setSelectedRole] = useState<UserRole>('parent');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleClose = () => {
    setError('');
    setPassword('');
    setShowPassword(false);
    onClose();
  };

  const handleSelectRole = (role: UserRole) => {
    setSelectedRole(role);
    setError('');
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const result = login({
      role: selectedRole,
      identifier,
      password,
    });
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setIdentifier('');
    handleClose();
  };

  const handleQuickLogin = (role: UserRole) => {
    loginDemo(role);
    handleClose();
  };

  const roleMeta = USER_ROLE_META[selectedRole];

  return (
    <Modal isOpen={isOpen} title="Đăng nhập App Cầu Vồng" onClose={handleClose}>
      <div className="auth-welcome-strip">
        <img src={APP_ILLUSTRATIONS.mascot} alt="Bạn Cầu Vồng chào đón" className="brand-mascot" />
        <div>
          <p className="auth-welcome-strip__title">Chọn vai trò đồng hành cùng bé</p>
          <p className="auth-welcome-strip__desc">{roleMeta.shortDescription}</p>
        </div>
      </div>

      <div className="auth-role-section">
        <span className="auth-label">Vai trò tài khoản</span>
        <div className="pill-group" role="group" aria-label="Chọn vai trò đăng nhập">
          {USER_ROLES.map((role) => {
            const isActive = selectedRole === role;
            return (
              <button
                key={role}
                type="button"
                aria-pressed={isActive}
                className={`pill-btn ${isActive ? 'pill-btn--active' : ''}`}
                onClick={() => handleSelectRole(role)}
              >
                <RoleIcon role={role} size={15} />
                {USER_ROLE_META[role].label}
              </button>
            );
          })}
        </div>
      </div>

      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <div className="auth-field">
          <label htmlFor="auth-identifier" className="auth-label">
            Số điện thoại hoặc Email
          </label>
          <input
            id="auth-identifier"
            type="text"
            inputMode="email"
            autoComplete="username"
            className="auth-input"
            placeholder="0901234567 hoặc phuhuynh@cauvong.vn"
            value={identifier}
            onChange={(event) => {
              setIdentifier(event.target.value);
              if (error) {
                setError('');
              }
            }}
          />
        </div>

        <div className="auth-field">
          <label htmlFor="auth-password" className="auth-label">
            Mật khẩu
          </label>
          <div className="auth-password-wrap">
            <input
              id="auth-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              className="auth-input auth-input--password"
              placeholder="Nhập mật khẩu (ít nhất 6 ký tự)"
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                if (error) {
                  setError('');
                }
              }}
            />
            <button
              type="button"
              className="auth-password-toggle"
              aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
              onClick={() => setShowPassword((prev) => !prev)}
            >
              {showPassword ? (
                <EyeOff size={16} aria-hidden="true" />
              ) : (
                <Eye size={16} aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {error ? (
          <p className="error-text" role="alert">
            {error}
          </p>
        ) : null}

        <Button type="submit" className="auth-submit-btn">
          <LogIn size={16} aria-hidden="true" />
          Đăng nhập
        </Button>
      </form>

      <div className="auth-demo-box">
        <div className="auth-demo-box__header">
          <Zap size={15} color="#0284c7" aria-hidden="true" />
          <span>Hoặc đăng nhập nhanh Demo (1 chạm)</span>
        </div>
        <div className="auth-demo-grid">
          {DEMO_ACCOUNTS.map((account) => {
            const meta = USER_ROLE_META[account.role];
            const credentialHint = account.role === 'parent' ? account.phone : account.email;

            return (
              <button
                key={account.id}
                type="button"
                aria-label={`Vào nhanh ${meta.label} - ${account.fullName}`}
                className={`auth-demo-btn auth-demo-btn--${account.role}`}
                onClick={() => handleQuickLogin(account.role)}
              >
                <div className="auth-demo-btn__top">
                  <span className="auth-demo-btn__role">
                    <RoleIcon role={account.role} size={14} />
                    {meta.label}
                  </span>
                  <ArrowRight size={14} aria-hidden="true" />
                </div>
                <strong className="auth-demo-btn__name">{account.fullName}</strong>
                <span className="auth-demo-btn__meta">{account.contextLabel}</span>
                <span className="auth-demo-btn__creds">
                  {credentialHint} · {account.password}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </Modal>
  );
}
