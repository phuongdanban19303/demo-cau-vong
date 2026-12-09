import { useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Baby,
  Calendar,
  Check,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Phone,
  Sparkles,
  User,
} from 'lucide-react';
import { MotionConfig, motion } from 'framer-motion';
import {
  Badge,
  Button,
  Card,
  ChildGenderSelector,
  DateDdMmYyyyInput,
  ImeInput,
} from '@/components/ui';
import type { ChildGender } from '@/types/care';
import {
  findAccountByPhone,
  isValidEmail,
  isValidVietnamPhone,
  normalizePhoneNumber,
  registerParentAccount,
} from '../services/accountRegistry';
import { calculateChildAgeFromBirthDate } from '../services/childAge';
import type { DemoSession, RegisteredAccountRecord } from '../types/auth.types';
import { AuthStepIllustration } from './AuthStepIllustration';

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
  const [childGender, setChildGender] = useState<ChildGender>('boy');
  const [childBirthDate, setChildBirthDate] = useState('');
  const [writePulse, setWritePulse] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const triggerMascotWrite = () => {
    setWritePulse((prev) => prev + 1);
  };

  const filledChildFieldsCount = [
    childFullName.trim(),
    childName.trim(),
    childGender,
    childBirthDate.trim(),
  ].filter(Boolean).length;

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
      setError(checkedAge.error ?? 'Vui lòng chọn ngày sinh hợp lệ cho bé từ 2 đến 8 tuổi.');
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
      childGender,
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
    <MotionConfig reducedMotion="user">
      <section
        className="mobile-auth-screen mobile-auth-screen--vivid"
        data-child-gender={step === 3 ? childGender : undefined}
        aria-label="Đăng ký tài khoản Cầu Vồng"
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
          {[1, 2, 3].map((segment) => (
            <span
              key={segment}
              className={`mobile-auth-progress-bar ${step >= segment ? 'is-filled' : ''}`}
            />
          ))}
        </div>

        <div className="mobile-auth-stepper" aria-hidden="true">
          {[
            { num: 1 as const, label: 'Tài khoản' },
            { num: 2 as const, label: 'Bố mẹ' },
            { num: 3 as const, label: 'Bé yêu' },
          ].map((item) => {
            const isDone = step > item.num;
            const isActive = step === item.num;
            return (
              <div
                key={item.num}
                className={`mobile-auth-stepper-item ${isActive ? 'is-active' : ''} ${
                  isDone ? 'is-done' : ''
                }`}
              >
                <span className="mobile-auth-stepper-dot">
                  {isDone ? <Check size={12} aria-hidden="true" /> : item.num}
                </span>
                <span className="mobile-auth-stepper-label">{item.label}</span>
              </div>
            );
          })}
        </div>

        <div className="mobile-auth-body">
          <motion.div
            key={step}
            className="mobile-auth-card-motion"
            initial={{ opacity: 0, y: 12, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.26, ease: 'easeOut' }}
          >
            {step === 1 ? (
              <Card className="mobile-auth-card mobile-auth-card--vivid">
                <AuthStepIllustration scene="register-1" />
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
                    <span>Tiếp tục</span>
                    <ArrowRight size={17} aria-hidden="true" />
                  </Button>

                  <button
                    type="button"
                    className="mobile-auth-inline-link"
                    onClick={onSwitchToLogin}
                  >
                    Đã có tài khoản? Đăng nhập ngay
                  </button>
                </form>
              </Card>
            ) : null}

            {step === 2 ? (
              <Card className="mobile-auth-card mobile-auth-card--vivid">
                <AuthStepIllustration scene="register-2" />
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
                    <span>Tiếp tục</span>
                    <ArrowRight size={17} aria-hidden="true" />
                  </Button>
                </form>
              </Card>
            ) : null}

            {step === 3 ? (
              <Card className="mobile-auth-card mobile-auth-card--vivid mobile-auth-card--child-note">
                <form
                  onSubmit={(e) => void handleSubmitStep3(e)}
                  className="mobile-auth-form"
                  noValidate
                >
                  <div className="register-child-hero">
                    <AuthStepIllustration
                      scene="register-3"
                      activityPulse={writePulse}
                      filledFieldsCount={filledChildFieldsCount}
                    />
                    <div className="register-child-hero__copy">
                      <h2>Thông tin của bé</h2>
                      <p>Giúp Cầu Vồng gợi ý hoạt động vừa sức cho con.</p>
                    </div>
                  </div>

                  <label className="activity-log-field">
                    <span className="activity-log-field__label">
                      <User size={15} aria-hidden="true" /> Tên thật của con
                    </span>
                    <ImeInput
                      type="text"
                      className="activity-note-input register-tactile-input"
                      placeholder="Ví dụ: Nguyễn Minh Anh"
                      value={childFullName}
                      onFocus={triggerMascotWrite}
                      onValueChange={(next) => {
                        setChildFullName(next);
                        triggerMascotWrite();
                      }}
                    />
                  </label>

                  <label className="activity-log-field">
                    <span className="activity-log-field__label">
                      <Baby size={15} aria-hidden="true" /> Tên gọi ở nhà của bé
                    </span>
                    <ImeInput
                      type="text"
                      className="activity-note-input register-tactile-input"
                      placeholder="Ví dụ: Bé Bông"
                      value={childName}
                      onFocus={triggerMascotWrite}
                      onValueChange={(next) => {
                        setChildName(next);
                        triggerMascotWrite();
                      }}
                    />
                  </label>

                  <div className="activity-log-field">
                    <span className="activity-log-field__label">
                      <Sparkles size={15} aria-hidden="true" /> Giới tính của bé
                    </span>
                    <ChildGenderSelector
                      compact
                      value={childGender}
                      onChange={(nextGender) => {
                        setChildGender(nextGender);
                        triggerMascotWrite();
                      }}
                    />
                  </div>

                  <div className="register-birthdate-3d">
                    <div className="register-birthdate-3d__head">
                      <label
                        htmlFor="register-child-birthdate"
                        className="register-birthdate-3d__label"
                      >
                        <span className="register-birthdate-3d__icon" aria-hidden="true">
                          <Calendar size={16} />
                        </span>
                        <span>Ngày sinh của bé</span>
                      </label>
                      <span className="register-birthdate-3d__hint">dd/mm/yyyy</span>
                    </div>
                    <DateDdMmYyyyInput
                      id="register-child-birthdate"
                      className="register-tactile-input register-birthdate-3d__input"
                      maxDate={getTodayIsoDate()}
                      value={childBirthDate}
                      onFocus={triggerMascotWrite}
                      onValueChange={(nextDate) => {
                        setError(null);
                        setChildBirthDate(nextDate);
                        triggerMascotWrite();
                      }}
                    />
                    {!ageSummary || !ageSummary.valid ? (
                      <p className="register-birthdate-3d__caption">
                        Cầu Vồng tự động tính tuổi và chọn lộ trình phù hợp.
                      </p>
                    ) : null}
                  </div>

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
                      ) : ageSummary.isSupportedAge ? (
                        <div className="mobile-age-classification__row">
                          <span>Phạm vi hồ sơ:</span>
                          <Badge tone="success">
                            <Sparkles size={13} aria-hidden="true" />
                            Hợp lệ (2–8 tuổi)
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

                  <Button
                    type="submit"
                    className="mobile-auth-submit-btn register-child-submit-btn"
                    disabled={submitting}
                  >
                    <Sparkles size={17} aria-hidden="true" />
                    <span>
                      {submitting ? 'Đang tạo tài khoản...' : 'Hoàn tất đăng ký & tạo hồ sơ con'}
                    </span>
                  </Button>
                </form>
              </Card>
            ) : null}
          </motion.div>
        </div>
      </section>
    </MotionConfig>
  );
}
