import { useState } from 'react';
import {
  Baby,
  CheckCircle2,
  LogOut,
  Mail,
  Phone,
  ShieldCheck,
  Sparkles,
  Trash2,
  UserCircle2,
} from 'lucide-react';
import { Badge, Button, Card, MascotAvatar, getChildGenderLabel } from '@/components/ui';
import type { ChildAgeGroup, ChildGender, ParentAccountProfile } from '@/types/care';
import type { DemoAccountId } from '@/types/parentJourney';
import { findAccountById } from '../services/accountRegistry';
import {
  calculateChildAgeFromBirthDate,
  formatIsoDateForDisplay,
  getAgeGroupLabel,
} from '../services/childAge';
import type {
  DemoSession,
  GuestDraftResolutionMode,
  WorkspaceTransferSummary,
} from '../types/auth.types';

export interface DemoAccountViewProps {
  session: DemoSession | null;
  guestSummary: WorkspaceTransferSummary;
  accountSummaries: Record<DemoAccountId, WorkspaceTransferSummary>;
  currentSummary?: WorkspaceTransferSummary;
  parentProfile?: ParentAccountProfile;
  childName?: string;
  childGender?: ChildGender;
  childBirthDate?: string;
  childAgeGroup?: ChildAgeGroup;
  promptDisabled?: boolean;
  busy?: boolean;
  errorMessage?: string | null;
  pendingReturnHint?: string | null;
  onSelectAccount?: (
    accountId: DemoAccountId,
    mode: GuestDraftResolutionMode
  ) => Promise<{ ok: boolean; error?: string }> | void;
  onSwitchAccount?: (accountId: DemoAccountId) => Promise<{ ok: boolean; error?: string }> | void;
  onSignOut: () => Promise<{ ok: boolean; error?: string }> | void;
  onResetCurrentWorkspace: () => Promise<{ ok: boolean; error?: string }> | void;
  onOpenUnderstand: () => void;
  onTogglePromptDisabled?: (disabled: boolean) => void;
  onCancel?: () => void;
}

function formatSummaryLine(summary: WorkspaceTransferSummary): string {
  if (!summary.hasData) {
    return 'Chưa có dữ liệu hồ sơ chi tiết';
  }
  const parts: string[] = [];
  if (summary.childName?.trim()) {
    parts.push(summary.childName.trim());
  }
  if (summary.concernCount > 0) {
    parts.push(`${summary.concernCount} mối quan tâm`);
  }
  if (summary.materialCount > 0) {
    parts.push(`${summary.materialCount} học liệu đã xem/lưu`);
  }
  if (summary.taskCount > 0) {
    parts.push(`${summary.taskCount} lịch hoạt động`);
  }
  if (summary.stars > 0) {
    parts.push(`${summary.stars} sao`);
  }
  return parts.length > 0 ? parts.join(' · ') : 'Đã có dữ liệu hồ sơ trên thiết bị';
}

export function DemoAccountView({
  session,
  currentSummary,
  parentProfile,
  childName,
  childGender,
  childBirthDate,
  childAgeGroup,
  busy = false,
  errorMessage,
  onSignOut,
  onResetCurrentWorkspace,
  onOpenUnderstand,
  onCancel,
}: DemoAccountViewProps) {
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);

  const registryRecord = session ? findAccountById(session.accountId) : null;
  const resolvedParent: ParentAccountProfile | null =
    parentProfile ?? registryRecord?.parent ?? null;
  const resolvedChildName =
    childName?.trim() || registryRecord?.child.name || currentSummary?.childName;
  const resolvedChildGender = childGender ?? registryRecord?.child.gender;
  const resolvedGenderLabel = getChildGenderLabel(resolvedChildGender);
  const resolvedBirthDate = childBirthDate || registryRecord?.child.birthDate;
  const ageInfo = resolvedBirthDate ? calculateChildAgeFromBirthDate(resolvedBirthDate) : null;
  const resolvedAgeGroup = childAgeGroup ?? ageInfo?.ageGroup ?? registryRecord?.child.ageGroup;
  const resolvedAgeGroupLabel = getAgeGroupLabel(resolvedAgeGroup);

  const activeSummary: WorkspaceTransferSummary = currentSummary ?? {
    hasData: Boolean(resolvedChildName),
    childName: resolvedChildName,
    stage: null,
    concernCount: 0,
    materialCount: 0,
    taskCount: 0,
    stars: 0,
    isActivated: false,
  };

  return (
    <section aria-label="Tài khoản gia đình" className="mobile-stack">
      <Card className="account-hero-card">
        <div className="progress-card-head">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <UserCircle2 size={30} color="#0284c7" aria-hidden="true" />
            <div>
              <h2 style={{ fontSize: '1.15rem', fontWeight: 800 }}>
                {resolvedParent?.name || 'Tài khoản phụ huynh'}
              </h2>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                Hồ sơ gia đình lưu an toàn trên thiết bị
              </p>
            </div>
          </div>
          <Badge tone="success">
            <CheckCircle2 size={14} aria-hidden="true" />
            Đã đăng nhập
          </Badge>
        </div>

        {resolvedParent ? (
          <div className="mobile-account-details">
            <div className="mobile-account-detail-row">
              <Phone size={15} aria-hidden="true" />
              <span>Số điện thoại:</span>
              <strong>{resolvedParent.phone}</strong>
            </div>
            <div className="mobile-account-detail-row">
              <Mail size={15} aria-hidden="true" />
              <span>Email:</span>
              <strong>{resolvedParent.email}</strong>
            </div>
          </div>
        ) : null}

        {resolvedChildName || resolvedBirthDate || resolvedAgeGroupLabel ? (
          <div className="mobile-account-child-box">
            <div className="mobile-account-detail-row">
              {resolvedChildGender ? (
                <MascotAvatar gender={resolvedChildGender} size={28} />
              ) : (
                <Baby size={16} aria-hidden="true" />
              )}
              <span>Bé đồng hành:</span>
              <strong>{resolvedChildName || 'Chưa đặt tên'}</strong>
              {resolvedGenderLabel ? <Badge tone="info">{resolvedGenderLabel}</Badge> : null}
            </div>
            {resolvedBirthDate ? (
              <div className="mobile-account-detail-row">
                <span>Ngày sinh:</span>
                <strong>
                  {formatIsoDateForDisplay(resolvedBirthDate)}
                  {ageInfo?.valid && ageInfo.ageLabel ? ` (${ageInfo.ageLabel})` : ''}
                </strong>
              </div>
            ) : null}
            {resolvedAgeGroupLabel ? (
              <div className="mobile-account-detail-row">
                <span>Nhóm tuổi:</span>
                <Badge tone="info">
                  <Sparkles size={13} aria-hidden="true" />
                  {resolvedAgeGroupLabel}
                </Badge>
              </div>
            ) : null}
          </div>
        ) : null}

        <div className="account-summary-box">
          <strong>Tóm tắt lộ trình:</strong> <span>{formatSummaryLine(activeSummary)}</span>
        </div>

        <div className="account-actions-row">
          <Button variant="secondary" onClick={onOpenUnderstand} disabled={busy}>
            Mở Hiểu con
          </Button>
          {session ? (
            <Button variant="secondary" onClick={() => void onSignOut()} disabled={busy}>
              <LogOut size={15} aria-hidden="true" />
              Đăng xuất
            </Button>
          ) : null}
        </div>
      </Card>

      {errorMessage ? (
        <Card role="alert" className="account-error-card">
          <p style={{ color: '#b91c1c', fontWeight: 700 }}>{errorMessage}</p>
        </Card>
      ) : null}

      <Card>
        <div
          style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', marginBottom: '0.35rem' }}
        >
          <ShieldCheck size={17} color="#0284c7" aria-hidden="true" />
          <h3 style={{ fontSize: '1rem', fontWeight: 800 }}>Dữ liệu trên thiết bị</h3>
        </div>
        <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginBottom: '0.65rem' }}>
          Khi đăng xuất, bạn có thể đăng nhập lại bằng SĐT và mật khẩu để tiếp tục đúng hồ sơ này.
        </p>
        {!confirmDeleteOpen ? (
          <Button variant="danger" disabled={busy} onClick={() => setConfirmDeleteOpen(true)}>
            <Trash2 size={15} aria-hidden="true" />
            Xóa dữ liệu tài khoản
          </Button>
        ) : (
          <div className="account-confirm-box" role="region" aria-label="Xác nhận xóa dữ liệu">
            <p style={{ fontSize: '0.88rem', fontWeight: 700, color: '#991b1b' }}>
              Bạn chắc chắn muốn xóa toàn bộ hồ sơ, học liệu và lịch tập của tài khoản này?
            </p>
            <div className="account-actions-row">
              <Button
                variant="secondary"
                disabled={busy}
                onClick={() => setConfirmDeleteOpen(false)}
              >
                Hủy
              </Button>
              <Button
                variant="danger"
                disabled={busy}
                onClick={() => {
                  setConfirmDeleteOpen(false);
                  void onResetCurrentWorkspace();
                }}
              >
                Xác nhận xóa dữ liệu
              </Button>
            </div>
          </div>
        )}
      </Card>

      {onCancel ? (
        <div className="step-footer">
          <Button variant="secondary" disabled={busy} onClick={onCancel}>
            Quay lại
          </Button>
        </div>
      ) : null}
    </section>
  );
}
