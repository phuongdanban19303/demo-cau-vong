import { useState, type FormEvent } from 'react';
import { ArrowLeft, Copy, Eye, EyeOff, Lock, Phone, Sparkles } from 'lucide-react';
import { MotionConfig, motion } from 'framer-motion';
import { Badge, Button, Card } from '@/components/ui';
import { DEMO_ACCOUNTS } from '../data/demoAccounts.data';
import { authenticateWithPhonePassword } from '../services/accountRegistry';
import type { DemoSession, RegisteredAccountRecord } from '../types/auth.types';
import { AuthStepIllustration } from './AuthStepIllustration';

export interface LoginViewProps {
  onBackToWelcome: () => void;
  onSwitchToRegister: () => void;
  onSignedIn: (payload: {
    session: DemoSession;
    account: RegisteredAccountRecord;
    isDemo: boolean;
  }) => void;
}

export function LoginView({ onBackToWelcome, onSwitchToRegister, onSignedIn }: LoginViewProps) {
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    const result = await authenticateWithPhonePassword(phone, password);
    setSubmitting(false);

    if (!result.ok) {
      setError(result.error);
      return;
    }

    onSignedIn({
      session: result.session,
      account: result.account,
      isDemo: result.isDemo,
    });
  };

  const handlePrefillDemo = (demoPhone: string, demoPassword: string) => {
    setError(null);
    setPhone(demoPhone);
    setPassword(demoPassword);
  };

  return (
    <MotionConfig reducedMotion="user">
      <section
        className="mobile-auth-screen mobile-auth-screen--vivid"
        aria-label="Đăng nhập tài khoản Cầu Vồng"
      >
        <div className="mobile-auth-ambient" aria-hidden="true">
          <span className="mobile-auth-blob mobile-auth-blob--sky" />
          <span className="mobile-auth-blob mobile-auth-blob--peach" />
          <span className="mobile-auth-blob mobile-auth-blob--mint" />
        </div>

        <header className="mobile-auth-header">
          <button
            type="button"
            className="mobile-auth-back-btn"
            onClick={onBackToWelcome}
            aria-label="Quay lại"
          >
            <ArrowLeft size={20} aria-hidden="true" />
          </button>
          <div className="mobile-auth-header-title">
            <h1>Đăng nhập</h1>
          </div>
        </header>

        <div className="mobile-auth-body">
          <motion.div
            className="mobile-auth-card-motion"
            initial={{ opacity: 0, y: 12, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.26, ease: 'easeOut' }}
          >
            <Card className="mobile-auth-card mobile-auth-card--vivid">
              <AuthStepIllustration scene="login" />
              <form onSubmit={(e) => void handleSubmit(e)} className="mobile-auth-form" noValidate>
                <div className="mobile-auth-intro">
                  <h2>Chào mừng bố mẹ quay lại</h2>
                  <p>Nhập số điện thoại và mật khẩu để mở lại hồ sơ đồng hành của bé.</p>
                </div>

                <label className="activity-log-field">
                  <span className="activity-log-field__label">
                    <Phone size={15} aria-hidden="true" /> Số điện thoại
                  </span>
                  <input
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    className="activity-note-input"
                    placeholder="Nhập số điện thoại"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </label>

                <label className="activity-log-field">
                  <span className="activity-log-field__label">
                    <Lock size={15} aria-hidden="true" /> Mật khẩu
                  </span>
                  <div className="mobile-password-wrap">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      className="activity-note-input"
                      placeholder="Nhập mật khẩu"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                    <button
                      type="button"
                      className="mobile-password-toggle"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </label>

                {error ? (
                  <p className="inline-field-error" role="alert">
                    {error}
                  </p>
                ) : null}

                <Button type="submit" className="mobile-auth-submit-btn" disabled={submitting}>
                  {submitting ? 'Đang đăng nhập...' : 'Đăng nhập'}
                </Button>

                <button
                  type="button"
                  className="mobile-auth-inline-link"
                  onClick={onSwitchToRegister}
                >
                  Chưa có tài khoản? Bắt đầu đăng ký
                </button>
              </form>
            </Card>

            <Card
              className="mobile-demo-accounts-card"
              aria-label="2 tài khoản demo để nhập đăng nhập"
            >
              <div className="mobile-demo-accounts-head">
                <Badge tone="info">
                  <Sparkles size={13} aria-hidden="true" />
                  Tài khoản dùng thử
                </Badge>
                <p>Nhập SĐT và mật khẩu bên dưới vào ô đăng nhập phía trên:</p>
              </div>

              <div className="mobile-demo-accounts-list">
                {DEMO_ACCOUNTS.map((demo, index) => (
                  <div key={demo.id} className="mobile-demo-account-item">
                    <div className="mobile-demo-account-item__info">
                      <strong>
                        Tài khoản {index + 1}: {demo.label}
                      </strong>
                      <span>{demo.description}</span>
                      <div className="mobile-demo-credentials">
                        <span>
                          SĐT: <code>{demo.phone}</code>
                        </span>
                        <span>
                          Mật khẩu: <code>{demo.password}</code>
                        </span>
                      </div>
                    </div>
                    <Button
                      type="button"
                      variant="secondary"
                      className="mobile-demo-fill-btn"
                      onClick={() => handlePrefillDemo(demo.phone, demo.password)}
                    >
                      <Copy size={14} aria-hidden="true" />
                      Điền nhanh
                    </Button>
                  </div>
                ))}
              </div>
            </Card>
          </motion.div>
        </div>
      </section>
    </MotionConfig>
  );
}
