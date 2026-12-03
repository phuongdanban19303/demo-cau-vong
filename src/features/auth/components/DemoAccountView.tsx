import { useState } from 'react';
import {
  AlertTriangle,
  ArrowRightLeft,
  CheckCircle2,
  LogIn,
  LogOut,
  ShieldCheck,
  Trash2,
  UserCircle2,
} from 'lucide-react';
import { Badge, Button, Card } from '@/components/ui';
import type { DemoAccountId } from '@/types/parentJourney';
import { DEMO_ACCOUNTS } from '../data/demoAccounts.data';
import type {
  DemoSession,
  GuestDraftResolutionMode,
  WorkspaceTransferSummary,
} from '../types/auth.types';

export interface DemoAccountViewProps {
  session: DemoSession | null;
  guestSummary: WorkspaceTransferSummary;
  accountSummaries: Record<DemoAccountId, WorkspaceTransferSummary>;
  promptDisabled?: boolean;
  busy?: boolean;
  errorMessage?: string | null;
  pendingReturnHint?: string | null;
  onSelectAccount: (
    accountId: DemoAccountId,
    mode: GuestDraftResolutionMode
  ) => Promise<{ ok: boolean; error?: string }> | void;
  onSwitchAccount: (accountId: DemoAccountId) => Promise<{ ok: boolean; error?: string }> | void;
  onSignOut: () => Promise<{ ok: boolean; error?: string }> | void;
  onResetCurrentWorkspace: () => Promise<{ ok: boolean; error?: string }> | void;
  onOpenUnderstand: () => void;
  onTogglePromptDisabled?: (disabled: boolean) => void;
  onCancel?: () => void;
}

function formatSummaryLine(summary: WorkspaceTransferSummary): string {
  if (!summary.hasData) {
    return 'Chưa có dữ liệu hồ sơ';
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
  return parts.length > 0 ? parts.join(' · ') : 'Đã có dữ liệu trên trình duyệt';
}

export function DemoAccountView({
  session,
  guestSummary,
  accountSummaries,
  busy = false,
  errorMessage,
  pendingReturnHint,
  onSelectAccount,
  onSwitchAccount,
  onSignOut,
  onResetCurrentWorkspace,
  onOpenUnderstand,
  onCancel,
}: DemoAccountViewProps) {
  const [selectedTarget, setSelectedTarget] = useState<DemoAccountId | null>(null);
  const [confirmReplaceTarget, setConfirmReplaceTarget] = useState<DemoAccountId | null>(null);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);

  const selectedAccountProfile = selectedTarget
    ? DEMO_ACCOUNTS.find((acc) => acc.id === selectedTarget)
    : undefined;
  const selectedTargetSummary = selectedTarget ? accountSummaries[selectedTarget] : undefined;

  const handleChooseAccount = (accountId: DemoAccountId) => {
    setConfirmReplaceTarget(null);
    setConfirmDeleteOpen(false);
    if (!guestSummary.hasData) {
      void onSelectAccount(accountId, 'use-account');
      return;
    }
    setSelectedTarget(accountId);
  };

  if (session) {
    const activeAccount = DEMO_ACCOUNTS.find((acc) => acc.id === session.accountId);
    const activeSummary = accountSummaries[session.accountId];
    const otherAccounts = DEMO_ACCOUNTS.filter((acc) => acc.id !== session.accountId);

    return (
      <section aria-label="Tài khoản demo" className="mobile-stack">
        <Card className="account-hero-card">
          <div className="progress-card-head">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <UserCircle2 size={28} color="#0284c7" aria-hidden="true" />
              <div>
                <h2 style={{ fontSize: '1.15rem', fontWeight: 800 }}>
                  {activeAccount?.label ?? session.accountId}
                </h2>
                <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                  Chỉ lưu trên trình duyệt này · Dữ liệu tách biệt theo tài khoản
                </p>
              </div>
            </div>
            <Badge tone="success">
              <CheckCircle2 size={14} aria-hidden="true" />
              Đang dùng
            </Badge>
          </div>

          <div className="account-summary-box">
            <strong>Tóm tắt hồ sơ hiện tại:</strong> <span>{formatSummaryLine(activeSummary)}</span>
          </div>

          <div className="account-actions-row">
            <Button variant="secondary" onClick={onOpenUnderstand} disabled={busy}>
              Mở Hiểu con
            </Button>
            <Button variant="secondary" onClick={() => void onSignOut()} disabled={busy}>
              <LogOut size={15} aria-hidden="true" />
              Đăng xuất
            </Button>
          </div>
        </Card>

        {errorMessage ? (
          <Card role="alert" className="account-error-card">
            <p style={{ color: '#b91c1c', fontWeight: 700 }}>{errorMessage}</p>
          </Card>
        ) : null}

        <Card>
          <h3 style={{ fontSize: '1rem', fontWeight: 800, marginBottom: '0.5rem' }}>
            Chuyển tài khoản demo khác
          </h3>
          <p
            style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginBottom: '0.65rem' }}
          >
            Chuyển tài khoản chỉ đổi không gian làm việc, không trộn dữ liệu hai bên.
          </p>
          <div className="account-actions-row">
            {otherAccounts.map((acc) => (
              <Button
                key={acc.id}
                variant="secondary"
                disabled={busy}
                onClick={() => void onSwitchAccount(acc.id)}
              >
                <ArrowRightLeft size={15} aria-hidden="true" />
                Chuyển sang {acc.shortLabel}
              </Button>
            ))}
          </div>
        </Card>

        <Card>
          <h3 style={{ fontSize: '1rem', fontWeight: 800, marginBottom: '0.4rem' }}>
            Xóa dữ liệu trên trình duyệt
          </h3>
          <p
            style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginBottom: '0.65rem' }}
          >
            Chỉ xóa dữ liệu của {activeAccount?.shortLabel ?? session.accountId}; không ảnh hưởng
            tài khoản khác.
          </p>
          {!confirmDeleteOpen ? (
            <Button variant="danger" disabled={busy} onClick={() => setConfirmDeleteOpen(true)}>
              <Trash2 size={15} aria-hidden="true" />
              Xóa dữ liệu tài khoản
            </Button>
          ) : (
            <div className="account-confirm-box" role="region" aria-label="Xác nhận xóa dữ liệu">
              <p style={{ fontSize: '0.88rem', fontWeight: 700, color: '#991b1b' }}>
                Bạn chắc chắn muốn xóa toàn bộ hồ sơ, học liệu và lịch của{' '}
                {activeAccount?.shortLabel}?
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
      </section>
    );
  }

  return (
    <section aria-label="Đăng nhập demo" className="mobile-stack">
      <Card className="account-hero-card">
        <div className="progress-card-head">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <ShieldCheck size={26} color="#0284c7" aria-hidden="true" />
            <div>
              <h2 style={{ fontSize: '1.15rem', fontWeight: 800 }}>Đăng nhập demo</h2>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                Chỉ lưu trên trình duyệt này · Không cần email hay mật khẩu
              </p>
            </div>
          </div>
          <Badge tone="info">Khách</Badge>
        </div>

        {pendingReturnHint ? <p className="account-return-hint">{pendingReturnHint}</p> : null}

        <div className="account-summary-box">
          <strong>Bản nháp khách hiện tại:</strong> <span>{formatSummaryLine(guestSummary)}</span>
        </div>
      </Card>

      {errorMessage ? (
        <Card role="alert" className="account-error-card">
          <p style={{ color: '#b91c1c', fontWeight: 700 }}>{errorMessage}</p>
        </Card>
      ) : null}

      {selectedTarget && selectedAccountProfile && selectedTargetSummary ? (
        <Card className="account-resolution-card">
          <h3 style={{ fontSize: '1.05rem', fontWeight: 800 }}>
            Xử lý bản nháp khi vào {selectedAccountProfile.label}
          </h3>

          {!selectedTargetSummary.hasData ? (
            <>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                {selectedAccountProfile.shortLabel} hiện đang trống. Bạn muốn chuyển bản nháp hiện
                tại vào tài khoản này hay bắt đầu trống?
              </p>
              <div className="account-actions-row">
                <Button
                  disabled={busy}
                  onClick={() => void onSelectAccount(selectedTarget, 'use-guest')}
                >
                  Dùng bản nháp hiện tại
                </Button>
                <Button
                  variant="secondary"
                  disabled={busy}
                  onClick={() => void onSelectAccount(selectedTarget, 'start-empty')}
                >
                  Bắt đầu trống
                </Button>
                <Button variant="secondary" disabled={busy} onClick={() => setSelectedTarget(null)}>
                  Quay lại
                </Button>
              </div>
            </>
          ) : confirmReplaceTarget !== selectedTarget ? (
            <>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                {selectedAccountProfile.label} đã có hồ sơ riêng (
                {formatSummaryLine(selectedTargetSummary)}
                ). App không tự gộp hai hồ sơ để tránh nhầm thông tin của bé.
              </p>
              <div className="account-actions-row">
                <Button
                  disabled={busy}
                  onClick={() => void onSelectAccount(selectedTarget, 'use-account')}
                >
                  Tiếp tục hồ sơ tài khoản
                </Button>
                <Button
                  variant="secondary"
                  disabled={busy}
                  onClick={() => setConfirmReplaceTarget(selectedTarget)}
                >
                  Thay bằng bản nháp
                </Button>
                <Button variant="secondary" disabled={busy} onClick={() => setSelectedTarget(null)}>
                  Quay lại
                </Button>
              </div>
            </>
          ) : (
            <div className="account-confirm-box" role="region" aria-label="Xác nhận thay hồ sơ">
              <div
                style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', color: '#991b1b' }}
              >
                <AlertTriangle size={18} aria-hidden="true" />
                <strong>Xác nhận thay hồ sơ {selectedAccountProfile.shortLabel}</strong>
              </div>
              <p style={{ fontSize: '0.88rem', color: 'var(--text-primary)' }}>
                Hồ sơ cũ trên {selectedAccountProfile.shortLabel} (
                {formatSummaryLine(selectedTargetSummary)}) sẽ được sao lưu cục bộ và thay thế bằng
                bản nháp khách ({formatSummaryLine(guestSummary)}).
              </p>
              <div className="account-actions-row">
                <Button
                  variant="secondary"
                  disabled={busy}
                  onClick={() => setConfirmReplaceTarget(null)}
                >
                  Quay lại
                </Button>
                <Button
                  variant="danger"
                  disabled={busy}
                  onClick={() => void onSelectAccount(selectedTarget, 'use-guest')}
                >
                  Xác nhận thay hồ sơ
                </Button>
              </div>
            </div>
          )}
        </Card>
      ) : (
        <div className="grid-2">
          {DEMO_ACCOUNTS.map((acc) => {
            const summary = accountSummaries[acc.id];
            return (
              <Card key={acc.id} className="demo-account-option-card">
                <div className="progress-card-head">
                  <strong style={{ fontSize: '1rem' }}>{acc.shortLabel}</strong>
                  <Badge tone={summary.hasData ? 'info' : 'neutral'}>
                    {summary.hasData ? 'Đã có hồ sơ' : 'Trống'}
                  </Badge>
                </div>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                  {summary.hasData ? formatSummaryLine(summary) : acc.description}
                </p>
                <Button disabled={busy} onClick={() => handleChooseAccount(acc.id)}>
                  <LogIn size={15} aria-hidden="true" />
                  Chọn {acc.shortLabel}
                </Button>
              </Card>
            );
          })}
        </div>
      )}

      {guestSummary.hasData ? (
        <Card>
          <h3 style={{ fontSize: '1rem', fontWeight: 800, marginBottom: '0.4rem' }}>
            Xóa bản nháp khách
          </h3>
          {!confirmDeleteOpen ? (
            <Button variant="secondary" disabled={busy} onClick={() => setConfirmDeleteOpen(true)}>
              <Trash2 size={15} aria-hidden="true" />
              Xóa dữ liệu khách
            </Button>
          ) : (
            <div className="account-confirm-box">
              <p style={{ fontSize: '0.86rem', color: '#991b1b', fontWeight: 700 }}>
                Xác nhận xóa bản nháp khách trên trình duyệt? (Không ảnh hưởng Demo A/B.)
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
                  Xác nhận xóa dữ liệu khách
                </Button>
              </div>
            </div>
          )}
        </Card>
      ) : null}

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
