import { useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  Baby,
  Calendar,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Phone,
  Sparkles,
  User,
} from 'lucide-react';
import { Badge, Button, Card, ImeInput } from '@/components/ui';
import {
  findAccountByPhone,
  isValidEmail,
  isValidVietnamPhone,
  normalizePhoneNumber,
  registerParentAccount,
} from '../services/accountRegistry';
import { calculateChildAgeFromBirthDate } from '../services/childAge';
import type { DemoSession, RegisteredAccountRecord } from '../types/auth.types';

export interface RegisterFlowProps {
  onBackToWelcome: () => void;
  onSwitchToLogin: () => void;
  onRegistered: (payload: { session: DemoSession; account: RegisteredAccountRecord }) => void;
}

type RegisterStep = 1 | 2 | 3;

function getTodayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function RegisterFlow({
  onBackToWelcome,
  onSwitchToLogin,
  onRegistered,
}: RegisterFlowProps) {
  const [step, setStep] = useState<RegisterStep>(1);
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [parentName, setParentName] = useState('');
  const [parentEmail, setParentEmail] = useState('');
  const [childName, setChildName] = useState('');
  const [childFullName, setChildFullName] = useState('');
  const [childBirthDate, setChildBirthDate] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const normalizedPhone = normalizePhoneNumber(phone);
  const ageSummary = childBirthDate ? calculateChildAgeFromBirthDate(childBirthDate) : null;

  const handleStepBack = () => {
    setError(null);
    if (step === 1) {
      onBackToWelcome();
      return;
    }
    setStep((prev) => (prev === 3 ? 2 : 1));
  };

  const handleNextStep1 = (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    if (!isValidVietnamPhone(normalizedPhone)) {
      setError('Vui lòng nhập số điện thoại Việt Nam hợp lệ (10 số, bắt đầu bằng 0).');
      return;
    }
    if (findAccountByPhone(normalizedPhone)) {
      setError('Số điện thoại này đã được đăng ký. Hãy chọn "Đã có tài khoản" để đăng nhập.');
      return;
    }
    if (password.trim().length < 6) {
      setError('Mật khẩu cần tối thiểu 6 ký tự để bảo vệ tài khoản gia đình.');
      return;
    }
    setStep(2);
  };

  const handleNextStep2 = (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    if (!parentName.trim()) {
      setError('Vui lòng nhập họ và tên bố hoặc mẹ.');
      return;
    }
    if (!isValidEmail(parentEmail)) {
      setError('Vui lòng nhập địa chỉ email hợp lệ.');
      return;
    }
    setStep(3);
  };

  const handleSubmitStep3 = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    if (!childFullName.trim()) {
      setError('Vui lòng nhập tên thật của con.');
      return;
    }
    if (!childName.trim()) {
      setError('Vui lòng nhập tên gọi ở nhà của bé.');
      return;
    }
    const checkedAge = calculateChildAgeFromBirthDate(childBirthDate);
    if (!checkedAge.valid || !checkedAge.isSupportedAge) {
      setError(checkedAge.error ?? 'Vui lòng chọn ngày sinh hợp lệ cho bé từ 2 đến dưới 8 tuổi.');
      return;
    }

    setSubmitting(true);
    const result = await registerParentAccount({
      phone: normalizedPhone,
      password,
      parentName,
      parentEmail,
      childName,
      childFullName,
      childBirthDate,
    });
    setSubmitting(false);

    if (!result.ok) {
      setError(result.error);
      return;
    }

    onRegistered({
      session: result.session,
      account: result.account,
    });
  };

  return (
    <section className="mobile-auth-screen" aria-label="Đăng ký tài khoản Cầu Vồng">
      <header className="mobile-auth-header">
        <button
          type="button"
          className="mobile-auth-back-btn"
          onClick={handleStepBack}
          aria-label="Quay lại"
        >
          <ArrowLeft size={20} aria-hidden="true" />
        </button>
        <div className="mobile-auth-header-title">
          <h1>Tạo tài khoản gia đình</h1>
          <span className="mobile-auth-step-pill">Bước {step}/3</span>
        </div>
      </header>

      <div className="mobile-auth-progress" aria-hidden="true">
        <span className={`mobile-auth-progress-bar ${step >= 1 ? 'is-filled' : ''}`} />
        <span className={`mobile-auth-progress-bar ${step >= 2 ? 'is-filled' : ''}`} />
        <span className={`mobile-auth-progress-bar ${step >= 3 ? 'is-filled' : ''}`} />
      </div>

      {step === 1 ? (
        <Card className="mobile-auth-card">
          <form onSubmit={handleNextStep1} className="mobile-auth-form" noValidate>
            <div className="mobile-auth-intro">
              <h2>Nhập số điện thoại để bắt đầu</h2>
              <p>Số điện thoại dùng để lưu riêng hồ sơ và đăng nhập lại trên thiết bị.</p>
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
                placeholder="Ví dụ: 0912345678"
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
                  autoComplete="new-password"
                  className="activity-note-input"
                  placeholder="Tối thiểu 6 ký tự"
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

            <Button type="submit" className="mobile-auth-submit-btn">
              Tiếp tục
            </Button>

            <button type="button" className="mobile-auth-inline-link" onClick={onSwitchToLogin}>
              Đã có tài khoản? Đăng nhập ngay
            </button>
          </form>
        </Card>
      ) : null}

      {step === 2 ? (
        <Card className="mobile-auth-card">
          <form onSubmit={handleNextStep2} className="mobile-auth-form" noValidate>
            <div className="mobile-auth-intro">
              <h2>Thông tin cá nhân của bố mẹ</h2>
              <p>Giúp ứng dụng xưng hô gần gũi và lưu thông tin liên hệ gia đình.</p>
            </div>

            <div className="mobile-auth-readonly-chip">
              <span>SĐT đăng ký:</span>
              <strong>{normalizedPhone}</strong>
            </div>

            <label className="activity-log-field">
              <span className="activity-log-field__label">
                <User size={15} aria-hidden="true" /> Họ và tên bố/mẹ
              </span>
              <ImeInput
                type="text"
                className="activity-note-input"
                placeholder="Ví dụ: Mẹ Minh Anh"
                value={parentName}
                onValueChange={setParentName}
              />
            </label>

            <label className="activity-log-field">
              <span className="activity-log-field__label">
                <Mail size={15} aria-hidden="true" /> Email
              </span>
              <input
                type="email"
                inputMode="email"
                autoComplete="email"
                className="activity-note-input"
                placeholder="Ví dụ: minhanh@gmail.com"
                value={parentEmail}
                onChange={(e) => setParentEmail(e.target.value)}
              />
            </label>

            {error ? (
              <p className="inline-field-error" role="alert">
                {error}
              </p>
            ) : null}

            <Button type="submit" className="mobile-auth-submit-btn">
              Tiếp tục
            </Button>
          </form>
        </Card>
      ) : null}

      {step === 3 ? (
        <Card className="mobile-auth-card">
          <form onSubmit={(e) => void handleSubmitStep3(e)} className="mobile-auth-form" noValidate>
            <div className="mobile-auth-intro">
              <h2>Thông tin cá nhân của bé</h2>
              <p>Ngày sinh giúp tính tuổi chính xác và phân loại đúng nhóm phát triển.</p>
            </div>

            <label className="activity-log-field">
              <span className="activity-log-field__label">
                <User size={15} aria-hidden="true" /> Tên thật của con
              </span>
              <ImeInput
                type="text"
                className="activity-note-input"
                placeholder="Ví dụ: Nguyễn Minh Anh"
                value={childFullName}
                onValueChange={setChildFullName}
              />
            </label>

            <label className="activity-log-field">
              <span className="activity-log-field__label">
                <Baby size={15} aria-hidden="true" /> Tên gọi ở nhà của bé
              </span>
              <ImeInput
                type="text"
                className="activity-note-input"
                placeholder="Ví dụ: Bé Bông"
                value={childName}
                onValueChange={setChildName}
              />
            </label>

            <label className="activity-log-field">
              <span className="activity-log-field__label">
                <Calendar size={15} aria-hidden="true" /> Ngày sinh của bé
              </span>
              <input
                type="date"
                className="activity-note-input"
                max={getTodayIsoDate()}
                value={childBirthDate}
                onChange={(e) => setChildBirthDate(e.target.value)}
              />
            </label>

            {ageSummary && ageSummary.valid ? (
              <div
                className={`mobile-age-classification ${
                  ageSummary.isSupportedAge ? 'is-supported' : 'is-unsupported'
                }`}
                role="status"
              >
                <div className="mobile-age-classification__row">
                  <span>Tuổi hiện tại:</span>
                  <strong>{ageSummary.ageLabel}</strong>
                </div>
                {ageSummary.ageGroupLabel ? (
                  <div className="mobile-age-classification__row">
                    <span>Phân loại nhóm tuổi:</span>
                    <Badge tone="success">
                      <Sparkles size={13} aria-hidden="true" />
                      {ageSummary.ageGroupLabel}
                    </Badge>
                  </div>
                ) : (
                  <p className="inline-field-error">{ageSummary.error}</p>
                )}
              </div>
            ) : null}

            {error ? (
              <p className="inline-field-error" role="alert">
                {error}
              </p>
            ) : null}

            <Button type="submit" className="mobile-auth-submit-btn" disabled={submitting}>
              {submitting ? 'Đang tạo tài khoản...' : 'Hoàn tất đăng ký & tạo hồ sơ con'}
            </Button>
          </form>
        </Card>
      ) : null}
    </section>
  );
}
