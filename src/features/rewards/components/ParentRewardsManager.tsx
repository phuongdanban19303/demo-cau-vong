import { useState } from 'react';
import {
  ArrowLeft,
  Bell,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  Lock,
  PlusCircle,
  ShieldCheck,
  SlidersHorizontal,
  Unlock,
  Volume2,
} from 'lucide-react';
import { Badge, Button, Card, Modal, PlayfulSticker } from '@/components/ui';
import {
  playGentleTransitionChime,
  speakVietnamese,
  unlockSpeechAudio,
} from '@/utils/vietnameseSpeech';
import {
  getDefaultWarningMilestonesSeconds,
  getNextActivityOptions,
  getRewardAppById,
  REWARD_APPS,
  sanitizeWarningMilestones,
} from '../data/rewards.data';
import {
  buildPreExpiryMessage,
  formatMilestonesList,
  isPositiveInteger,
  summarizeRewardConfig,
} from '../services/rewardRedemption';
import type {
  ActiveRewardGrant,
  NextActivityOption,
  RewardAppConfig,
  RewardAppId,
  RewardRedemptionRecord,
  StarTransaction,
  StarTransactionKind,
  WarningMode,
} from '../types/reward.types';

export interface ParentRewardsManagerProps {
  stars: number;
  configs: Record<RewardAppId, RewardAppConfig>;
  activeGrants: Partial<Record<RewardAppId, ActiveRewardGrant>>;
  redemptions: RewardRedemptionRecord[];
  starTransactions: StarTransaction[];
  onSaveConfig: (appId: RewardAppId, nextConfig: RewardAppConfig) => void;
  onTopUpDemoStars: () => void;
  /** Controlled display mode for embedding inside parent Settings modal without double backdrops. */
  displayMode?: 'compact' | 'configurator';
  onOpenConfigurator?: () => void;
  onBackFromConfigurator?: () => void;
}

interface DraftValues {
  locked: boolean;
  starCostInput: string;
  durationInput: string;
  warningMilestonesSeconds: number[];
  warningMode: WarningMode;
  nextActivity: NextActivityOption;
  error: string;
  savedNotice: boolean;
}

const TX_BADGE_MAP: Record<
  StarTransactionKind,
  { label: string; tone: 'success' | 'warning' | 'info' }
> = {
  activity: { label: 'Sao từ hoạt động', tone: 'success' },
  demo: { label: 'Sao demo', tone: 'warning' },
  reward: { label: 'Đổi giờ giải trí', tone: 'info' },
};

function formatTimeHm(ms: number): string {
  try {
    return new Date(ms).toLocaleTimeString('vi-VN', {
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

function createInitialDraft(config: RewardAppConfig): DraftValues {
  return {
    locked: config.locked,
    starCostInput: String(config.starCost),
    durationInput: String(config.durationMinutes),
    warningMilestonesSeconds: sanitizeWarningMilestones(
      config.warningMilestonesSeconds,
      config.durationMinutes
    ),
    warningMode: config.warningMode,
    nextActivity: config.nextActivity,
    error: '',
    savedNotice: false,
  };
}

interface RedemptionHistoryCardProps {
  redemptions: RewardRedemptionRecord[];
  nowMs: number;
}

function RedemptionHistoryCard({ redemptions, nowMs }: RedemptionHistoryCardProps) {
  const [redemptionFilter, setRedemptionFilter] = useState<'all' | RewardAppId>('all');
  const [showAllRedemptions, setShowAllRedemptions] = useState(false);

  const filteredRedemptions =
    redemptionFilter === 'all'
      ? redemptions
      : redemptions.filter((r) => r.appId === redemptionFilter);
  const visibleRedemptions = showAllRedemptions
    ? filteredRedemptions
    : filteredRedemptions.slice(0, 5);

  return (
    <Card>
      <div className="rewards-history-head">
        <div className="rewards-history-title-row">
          <h3 style={{ fontSize: '1rem', fontWeight: 800 }}>Lịch sử đổi giờ giải trí</h3>
          <Badge tone="neutral">{redemptions.length} lượt</Badge>
        </div>
        {redemptions.length > 0 ? (
          <div className="rewards-history-filters" role="group" aria-label="Lọc theo ứng dụng">
            {[
              { id: 'all' as const, label: 'Tất cả' },
              ...REWARD_APPS.map((a) => ({ id: a.id, label: a.name })),
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                aria-pressed={redemptionFilter === opt.id}
                className={`pill-btn pill-btn--sm ${redemptionFilter === opt.id ? 'pill-btn--active' : ''}`}
                onClick={() => setRedemptionFilter(opt.id)}
              >
                {opt.label}
              </button>
            ))}
          </div>
        ) : null}
      </div>

      {filteredRedemptions.length === 0 ? (
        <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
          {redemptions.length === 0
            ? 'Chưa có lượt đổi sao lấy giờ giải trí nào.'
            : 'Chưa có lượt đổi nào khớp bộ lọc.'}
        </p>
      ) : (
        <>
          <div className="rewards-history-scroll">
            {visibleRedemptions.map((rec) => {
              const isUsing = rec.finishedAt === undefined && nowMs < rec.expiresAt;
              return (
                <div key={rec.id} className="rewards-history-row">
                  <div className="rewards-history-row__main">
                    <strong>{rec.appName}</strong>
                    <span className="rewards-history-row__meta">
                      <Clock size={12} aria-hidden="true" />
                      {rec.starCost} sao · {rec.durationMinutes}p · {formatTimeHm(rec.grantedAt)}–
                      {formatTimeHm(rec.finishedAt ?? rec.expiresAt)}
                    </span>
                  </div>
                  <Badge tone={isUsing ? 'success' : 'neutral'}>
                    {rec.finishedAt !== undefined
                      ? 'Đã kết thúc sớm'
                      : isUsing
                        ? 'Đang dùng'
                        : 'Đã hết giờ'}
                  </Badge>
                </div>
              );
            })}
          </div>
          {filteredRedemptions.length > 5 ? (
            <div className="rewards-history-footer">
              <Button variant="secondary" onClick={() => setShowAllRedemptions((prev) => !prev)}>
                {showAllRedemptions
                  ? 'Thu gọn bớt'
                  : `Xem tất cả (${filteredRedemptions.length} lượt)`}
              </Button>
            </div>
          ) : null}
        </>
      )}
    </Card>
  );
}

interface StarTransactionHistoryCardProps {
  starTransactions: StarTransaction[];
}

function StarTransactionHistoryCard({ starTransactions }: StarTransactionHistoryCardProps) {
  const [txFilter, setTxFilter] = useState<'all' | 'earn' | 'spend'>('all');
  const [showAllTx, setShowAllTx] = useState(false);

  const filteredTx =
    txFilter === 'all'
      ? starTransactions
      : txFilter === 'earn'
        ? starTransactions.filter((tx) => tx.delta >= 0)
        : starTransactions.filter((tx) => tx.delta < 0);
  const visibleTx = showAllTx ? filteredTx : filteredTx.slice(0, 5);

  return (
    <Card>
      <div className="rewards-history-head">
        <div className="rewards-history-title-row">
          <h3 style={{ fontSize: '1rem', fontWeight: 800 }}>Lịch sử ví sao</h3>
          <Badge tone="neutral">{starTransactions.length} giao dịch</Badge>
        </div>
        {starTransactions.length > 0 ? (
          <div className="rewards-history-filters" role="group" aria-label="Lọc giao dịch sao">
            {[
              { id: 'all' as const, label: 'Tất cả' },
              { id: 'earn' as const, label: '+ Nhận sao' },
              { id: 'spend' as const, label: '- Đổi sao' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                aria-pressed={txFilter === opt.id}
                className={`pill-btn pill-btn--sm ${txFilter === opt.id ? 'pill-btn--active' : ''}`}
                onClick={() => setTxFilter(opt.id)}
              >
                {opt.label}
              </button>
            ))}
          </div>
        ) : null}
      </div>

      {filteredTx.length === 0 ? (
        <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
          {starTransactions.length === 0
            ? 'Chưa có giao dịch sao nào. Hoàn thành nhiệm vụ hoặc dùng nút Nạp 5 sao demo.'
            : 'Chưa có giao dịch sao nào khớp bộ lọc.'}
        </p>
      ) : (
        <>
          <div className="rewards-history-scroll">
            {visibleTx.map((tx) => {
              const meta = TX_BADGE_MAP[tx.kind];
              return (
                <div key={tx.id} className="rewards-history-row">
                  <div className="rewards-history-row__main">
                    <div className="rewards-history-row__title">
                      <Badge tone={meta.tone}>{meta.label}</Badge>
                      <span className="rewards-history-row__label">{tx.label}</span>
                    </div>
                  </div>
                  <strong
                    style={{
                      color: tx.delta >= 0 ? '#047857' : '#0369a1',
                      fontSize: '0.88rem',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {tx.delta >= 0 ? `+${tx.delta}` : tx.delta} sao
                  </strong>
                </div>
              );
            })}
          </div>
          {filteredTx.length > 5 ? (
            <div className="rewards-history-footer">
              <Button variant="secondary" onClick={() => setShowAllTx((prev) => !prev)}>
                {showAllTx ? 'Thu gọn bớt' : `Xem tất cả (${filteredTx.length} giao dịch)`}
              </Button>
            </div>
          ) : null}
        </>
      )}
    </Card>
  );
}

/**
 * Parent entertainment settings manager: renders a compact 1-button card in Settings
 * and a focused selector-based configurator when opened.
 */
export function ParentRewardsManager({
  stars,
  configs,
  activeGrants,
  redemptions,
  starTransactions,
  onSaveConfig,
  onTopUpDemoStars,
  displayMode,
  onOpenConfigurator,
  onBackFromConfigurator,
}: ParentRewardsManagerProps) {
  const [internalModalOpen, setInternalModalOpen] = useState(false);
  const [selectedAppId, setSelectedAppId] = useState<RewardAppId>('cartoon');
  const [showHistory, setShowHistory] = useState(false);
  const [nowMs] = useState(() => Date.now());
  const [drafts, setDrafts] = useState<Record<RewardAppId, DraftValues>>(() => ({
    cartoon: createInitialDraft(configs.cartoon),
    music: createInitialDraft(configs.music),
    drawing: createInitialDraft(configs.drawing),
  }));

  const updateDraft = (appId: RewardAppId, patch: Partial<DraftValues>) => {
    setDrafts((prev) => ({
      ...prev,
      [appId]: { ...prev[appId], ...patch, error: '', savedNotice: false },
    }));
  };

  const handleDurationChange = (appId: RewardAppId, rawValue: string) => {
    const parsed = Number(rawValue);
    const nextMilestones = isPositiveInteger(parsed)
      ? getDefaultWarningMilestonesSeconds(parsed)
      : drafts[appId].warningMilestonesSeconds;
    updateDraft(appId, {
      durationInput: rawValue,
      warningMilestonesSeconds: nextMilestones,
    });
  };

  const handleSave = (appId: RewardAppId) => {
    const draft = drafts[appId];
    if (!draft.locked) {
      onSaveConfig(appId, {
        appId,
        locked: false,
        starCost: configs[appId].starCost,
        durationMinutes: configs[appId].durationMinutes,
        warningMilestonesSeconds: configs[appId].warningMilestonesSeconds,
        warningMode: draft.warningMode,
        nextActivity: draft.nextActivity,
      });
      setDrafts((prev) => ({
        ...prev,
        [appId]: { ...prev[appId], error: '', savedNotice: true },
      }));
      return;
    }

    const starCost = Number(draft.starCostInput);
    const durationMinutes = Number(draft.durationInput);
    if (!isPositiveInteger(starCost) || !isPositiveInteger(durationMinutes)) {
      setDrafts((prev) => ({
        ...prev,
        [appId]: {
          ...prev[appId],
          error: 'Vui lòng nhập số sao và số phút là số nguyên dương (từ 1 trở lên).',
          savedNotice: false,
        },
      }));
      return;
    }

    const validMilestones = sanitizeWarningMilestones(
      draft.warningMilestonesSeconds,
      durationMinutes
    );

    onSaveConfig(appId, {
      appId,
      locked: true,
      starCost,
      durationMinutes,
      warningMilestonesSeconds: validMilestones,
      warningMode: draft.warningMode,
      nextActivity: draft.nextActivity,
    });
    setDrafts((prev) => ({
      ...prev,
      [appId]: {
        ...prev[appId],
        warningMilestonesSeconds: validMilestones,
        error: '',
        savedNotice: true,
      },
    }));
  };

  const handleOpenTrigger = () => {
    if (onOpenConfigurator) {
      onOpenConfigurator();
      return;
    }
    setInternalModalOpen(true);
  };

  const lockedCount = REWARD_APPS.filter((app) => configs[app.id].locked).length;

  const renderCompactCard = () => (
    <section aria-label="Quản lý giờ giải trí" className="rewards-manager-compact">
      <Card className="settings-card settings-card--rewards">
        <div className="settings-card__header">
          <div className="settings-card__identity">
            <span className="settings-card__icon settings-card__icon--amber" aria-hidden="true">
              <Clock size={19} />
            </span>
            <div className="settings-card__title-group">
              <h3 className="settings-card__title">Quản lý giờ giải trí</h3>
              <p className="settings-card__subtitle">
                {lockedCount}/3 hình thức đang khóa bằng sao
              </p>
            </div>
          </div>
          <Badge tone="warning" className="settings-card__badge">
            <PlayfulSticker name="star" size={14} />
            <span>{stars} sao</span>
          </Badge>
        </div>

        <div className="rewards-compact-grid" aria-label="Tóm tắt cấu hình giải trí">
          {REWARD_APPS.map((app) => {
            const cfg = configs[app.id];
            return (
              <div key={app.id} className="rewards-compact-tile">
                <img
                  src={app.image}
                  alt=""
                  aria-hidden="true"
                  className="rewards-compact-tile__thumb"
                />
                <span className="rewards-compact-tile__name">{app.name}</span>
                <strong
                  className={`rewards-compact-tile__meta ${
                    cfg.locked
                      ? 'rewards-compact-tile__meta--locked'
                      : 'rewards-compact-tile__meta--free'
                  }`}
                >
                  {cfg.locked ? `${cfg.starCost} sao · ${cfg.durationMinutes}p` : 'Mở tự do'}
                </strong>
              </div>
            );
          })}
        </div>

        <Button
          onClick={handleOpenTrigger}
          className="settings-card__cta"
          aria-label="Cấu hình giờ giải trí"
        >
          <SlidersHorizontal size={16} aria-hidden="true" />
          Cấu hình giờ giải trí
        </Button>
      </Card>
    </section>
  );

  const selectedApp = getRewardAppById(selectedAppId);
  const draft = drafts[selectedApp.id];
  const activeGrant = activeGrants[selectedApp.id];
  const isCurrentlyActive = Boolean(
    activeGrant && !activeGrant.finishedEarly && activeGrant.expiresAt > nowMs
  );
  const parsedStars = Number(draft.starCostInput);
  const parsedMins = Number(draft.durationInput);
  const effectiveDuration = isPositiveInteger(parsedMins)
    ? parsedMins
    : configs[selectedApp.id].durationMinutes;
  const validMilestones = sanitizeWarningMilestones(
    draft.warningMilestonesSeconds,
    effectiveDuration
  );

  const previewConfig: RewardAppConfig = {
    appId: selectedApp.id,
    locked: draft.locked,
    starCost: isPositiveInteger(parsedStars) ? parsedStars : configs[selectedApp.id].starCost,
    durationMinutes: effectiveDuration,
    warningMilestonesSeconds: validMilestones,
    warningMode: draft.warningMode,
    nextActivity: draft.nextActivity,
  };
  const nextActivityChoices = getNextActivityOptions(selectedApp.id);

  const renderConfigurator = () => (
    <section aria-label="Cấu hình chi tiết giờ giải trí" className="rewards-manager">
      <div className="settings-subpage-topbar">
        {onBackFromConfigurator ? (
          <Button variant="secondary" onClick={onBackFromConfigurator}>
            <ArrowLeft size={15} aria-hidden="true" />
            Quay lại cài đặt
          </Button>
        ) : null}
        <Badge tone="info">
          <ShieldCheck size={14} aria-hidden="true" />
          Mô phỏng khóa ứng dụng trên thiết bị
        </Badge>
      </div>

      <Card className="rewards-wallet-card">
        <div className="rewards-wallet-row">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <PlayfulSticker name="star" size={26} />
            <div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 700 }}>
                Số dư ví sao dùng chung
              </div>
              <strong style={{ fontSize: '1.1rem' }}>{stars} sao</strong>
            </div>
          </div>

          <Button variant="secondary" onClick={onTopUpDemoStars}>
            <PlusCircle size={16} aria-hidden="true" />
            Nạp 5 sao demo
          </Button>
        </div>
      </Card>

      <div className="rewards-app-selector-wrap">
        <div className="rewards-app-selector-label">Chọn hình thức giải trí để cấu hình</div>
        <div className="rewards-app-tablist" role="tablist" aria-label="Chọn hình thức giải trí">
          {REWARD_APPS.map((app) => {
            const isSelected = selectedAppId === app.id;
            const appDraft = drafts[app.id];
            const appStars = isPositiveInteger(Number(appDraft.starCostInput))
              ? Number(appDraft.starCostInput)
              : configs[app.id].starCost;
            const appMins = isPositiveInteger(Number(appDraft.durationInput))
              ? Number(appDraft.durationInput)
              : configs[app.id].durationMinutes;

            return (
              <button
                key={app.id}
                type="button"
                role="tab"
                id={`reward-tab-${app.id}`}
                aria-selected={isSelected}
                aria-controls={`reward-panel-${app.id}`}
                className={`rewards-app-tab ${isSelected ? 'rewards-app-tab--active' : ''}`}
                onClick={() => setSelectedAppId(app.id)}
              >
                <img src={app.image} alt="" className="rewards-app-tab__thumb" aria-hidden="true" />
                <span className="rewards-app-tab__text">
                  <strong>{app.name}</strong>
                  <small>{appDraft.locked ? `${appStars} sao · ${appMins}p` : 'Mở tự do'}</small>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div
        role="tabpanel"
        id={`reward-panel-${selectedApp.id}`}
        aria-labelledby={`reward-tab-${selectedApp.id}`}
      >
        <Card className={selectedApp.accentClass}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <img src={selectedApp.image} alt={selectedApp.alt} className="reward-app-thumb" />
            <div>
              <h3 style={{ fontSize: '1rem', fontWeight: 800 }}>{selectedApp.name}</h3>
              <Badge tone={draft.locked ? 'warning' : 'success'}>
                {draft.locked ? (
                  <>
                    <Lock size={12} aria-hidden="true" />
                    Đang khóa bằng sao
                  </>
                ) : (
                  <>
                    <Unlock size={12} aria-hidden="true" />
                    Mở tự do
                  </>
                )}
              </Badge>
            </div>
          </div>

          <label className="reward-toggle-row">
            <input
              type="checkbox"
              aria-label={`Khóa bằng sao ${selectedApp.name}`}
              checked={draft.locked}
              onChange={(e) => updateDraft(selectedApp.id, { locked: e.target.checked })}
            />
            <span>Khóa bằng sao</span>
          </label>

          {draft.locked ? (
            <>
              <div className="reward-inputs-grid">
                <label className="reward-input-field">
                  <span>Số sao</span>
                  <input
                    type="number"
                    min={1}
                    step={1}
                    aria-label={`Số sao mỗi lượt ${selectedApp.name}`}
                    value={draft.starCostInput}
                    onChange={(e) => updateDraft(selectedApp.id, { starCostInput: e.target.value })}
                  />
                </label>
                <label className="reward-input-field">
                  <span>Số phút</span>
                  <input
                    type="number"
                    min={1}
                    step={1}
                    aria-label={`Số phút mỗi lượt ${selectedApp.name}`}
                    value={draft.durationInput}
                    onChange={(e) => handleDurationChange(selectedApp.id, e.target.value)}
                  />
                </label>
              </div>

              <div className="reward-warning-config">
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '0.4rem',
                  }}
                >
                  <div className="reward-warning-config__title">
                    <Bell size={14} aria-hidden="true" />
                    <span>Báo trước khi hết giờ</span>
                  </div>
                  <Button
                    variant="secondary"
                    aria-label={`Nghe thử giọng nhắc ${selectedApp.name}`}
                    onClick={() => {
                      unlockSpeechAudio();
                      playGentleTransitionChime('preview');
                      const sampleSec = validMilestones[validMilestones.length - 1] ?? 15;
                      const sampleText = buildPreExpiryMessage(
                        selectedApp.id,
                        sampleSec,
                        false,
                        draft.nextActivity
                      );
                      const fallbackFinal = buildPreExpiryMessage(
                        selectedApp.id,
                        sampleSec,
                        true,
                        draft.nextActivity
                      );
                      speakVietnamese(sampleText, {
                        enabled: true,
                        rate: 0.9,
                        volume: 0.75,
                        fallbackAudioTexts: [fallbackFinal],
                      });
                    }}
                  >
                    <Volume2 size={13} aria-hidden="true" />
                    Nghe thử
                  </Button>
                </div>
                <div
                  style={{
                    fontSize: '0.78rem',
                    color: 'var(--text-secondary)',
                    fontWeight: 700,
                  }}
                >
                  Mốc nhắc: <strong>{formatMilestonesList(validMilestones)}</strong>
                </div>

                <label className="reward-input-field">
                  <span>Kiểu nhắc</span>
                  <select
                    aria-label={`Kiểu nhắc ${selectedApp.name}`}
                    className="schedule-today-select"
                    value={draft.warningMode}
                    onChange={(e) =>
                      updateDraft(selectedApp.id, { warningMode: e.target.value as WarningMode })
                    }
                  >
                    <option value="visual">Chỉ nhắc bằng hình</option>
                    <option value="visual-voice">Hình kèm giọng đọc</option>
                  </select>
                </label>

                <label className="reward-input-field">
                  <span>Hoạt động tiếp theo</span>
                  <select
                    aria-label={`Hoạt động tiếp theo ${selectedApp.name}`}
                    className="schedule-today-select"
                    value={draft.nextActivity}
                    onChange={(e) =>
                      updateDraft(selectedApp.id, {
                        nextActivity: e.target.value as NextActivityOption,
                      })
                    }
                  >
                    {nextActivityChoices.map((choice) => (
                      <option key={choice.value} value={choice.value}>
                        {choice.label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </>
          ) : null}

          {isCurrentlyActive ? (
            <p style={{ fontSize: '0.78rem', color: '#0369a1', fontWeight: 700 }}>
              Con đang dùng lượt đã mở — sửa cấu hình sẽ giữ nguyên giờ kết thúc hiện tại và áp dụng
              từ lần đổi sau.
            </p>
          ) : null}

          {draft.error ? <p className="error-text">{draft.error}</p> : null}

          <div className="reward-save-row">
            <p className="reward-summary-text">
              {summarizeRewardConfig(selectedApp.name, previewConfig)}
            </p>
            <Button
              aria-label={`Lưu cấu hình ${selectedApp.name}`}
              onClick={() => handleSave(selectedApp.id)}
            >
              <Check size={15} aria-hidden="true" />
              {draft.savedNotice ? 'Đã lưu' : 'Lưu'}
            </Button>
          </div>
        </Card>
      </div>

      <Button
        variant="secondary"
        aria-expanded={showHistory}
        className="rewards-history-toggle-btn"
        onClick={() => setShowHistory((prev) => !prev)}
      >
        <Clock size={15} aria-hidden="true" />
        <span>
          {showHistory
            ? 'Ẩn lịch sử đổi giờ & ví sao'
            : `Xem lịch sử đổi giờ & ví sao (${redemptions.length} lượt · ${starTransactions.length} giao dịch)`}
        </span>
        {showHistory ? (
          <ChevronUp size={15} aria-hidden="true" />
        ) : (
          <ChevronDown size={15} aria-hidden="true" />
        )}
      </Button>

      {showHistory ? (
        <div className="grid-2 rewards-history-grid">
          <RedemptionHistoryCard redemptions={redemptions} nowMs={nowMs} />
          <StarTransactionHistoryCard starTransactions={starTransactions} />
        </div>
      ) : null}
    </section>
  );

  if (displayMode === 'compact') {
    return renderCompactCard();
  }

  if (displayMode === 'configurator') {
    return renderConfigurator();
  }

  return (
    <>
      {renderCompactCard()}
      <Modal
        isOpen={internalModalOpen}
        title="Quản lý giờ giải trí"
        onClose={() => setInternalModalOpen(false)}
      >
        {renderConfigurator()}
      </Modal>
    </>
  );
}
