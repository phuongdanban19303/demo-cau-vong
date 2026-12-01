import { useEffect, useState } from 'react';
import { Bell, Check, Clock, Lock, PlusCircle, ShieldCheck, Unlock, Volume2 } from 'lucide-react';
import { Badge, Button, Card, PlayfulSticker } from '@/components/ui';
import {
  playGentleTransitionChime,
  speakVietnamese,
  unlockSpeechAudio,
} from '@/utils/vietnameseSpeech';
import {
  getDefaultWarningMilestonesSeconds,
  getNextActivityOptions,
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

export function ParentRewardsManager({
  stars,
  configs,
  activeGrants,
  redemptions,
  starTransactions,
  onSaveConfig,
  onTopUpDemoStars,
}: ParentRewardsManagerProps) {
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [redemptionFilter, setRedemptionFilter] = useState<'all' | RewardAppId>('all');
  const [txFilter, setTxFilter] = useState<'all' | 'earn' | 'spend'>('all');
  const [showAllRedemptions, setShowAllRedemptions] = useState(false);
  const [showAllTx, setShowAllTx] = useState(false);
  const [drafts, setDrafts] = useState<Record<RewardAppId, DraftValues>>(() => ({
    cartoon: createInitialDraft(configs.cartoon),
    music: createInitialDraft(configs.music),
    drawing: createInitialDraft(configs.drawing),
  }));

  useEffect(() => {
    const timer = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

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

  return (
    <section aria-label="Quản lý giờ giải trí" className="rewards-manager">
      <div className="section-header">
        <div>
          <h2>Quản lý giờ giải trí</h2>
          <p>Điều chỉnh số sao mở khóa, thời gian sử dụng và báo trước khi hết giờ cho con.</p>
        </div>
        <Badge tone="info">
          <ShieldCheck size={14} aria-hidden="true" />
          Mô phỏng khóa ứng dụng trên thiết bị
        </Badge>
      </div>

      <Card className="rewards-wallet-card">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '0.75rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <PlayfulSticker name="star" size={28} />
            <div>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', fontWeight: 700 }}>
                Số dư ví sao dùng chung
              </div>
              <strong style={{ fontSize: '1.15rem' }}>{stars} sao</strong>
            </div>
          </div>

          <Button variant="secondary" onClick={onTopUpDemoStars}>
            <PlusCircle size={16} aria-hidden="true" />
            Nạp 5 sao demo
          </Button>
        </div>
      </Card>

      <div className="grid-3">
        {REWARD_APPS.map((app) => {
          const draft = drafts[app.id];
          const activeGrant = activeGrants[app.id];
          const isCurrentlyActive = Boolean(
            activeGrant && !activeGrant.finishedEarly && activeGrant.expiresAt > nowMs
          );
          const parsedStars = Number(draft.starCostInput);
          const parsedMins = Number(draft.durationInput);
          const effectiveDuration = isPositiveInteger(parsedMins)
            ? parsedMins
            : configs[app.id].durationMinutes;
          const validMilestones = sanitizeWarningMilestones(
            draft.warningMilestonesSeconds,
            effectiveDuration
          );

          const previewConfig: RewardAppConfig = {
            appId: app.id,
            locked: draft.locked,
            starCost: isPositiveInteger(parsedStars) ? parsedStars : configs[app.id].starCost,
            durationMinutes: effectiveDuration,
            warningMilestonesSeconds: validMilestones,
            warningMode: draft.warningMode,
            nextActivity: draft.nextActivity,
          };

          const nextActivityChoices = getNextActivityOptions(app.id);

          return (
            <Card key={app.id} className={app.accentClass}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <img src={app.image} alt={app.alt} className="reward-app-thumb" />
                <div>
                  <h3 style={{ fontSize: '1rem', fontWeight: 800 }}>{app.name}</h3>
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
                  aria-label={`Khóa bằng sao ${app.name}`}
                  checked={draft.locked}
                  onChange={(e) => updateDraft(app.id, { locked: e.target.checked })}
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
                        aria-label={`Số sao mỗi lượt ${app.name}`}
                        value={draft.starCostInput}
                        onChange={(e) => updateDraft(app.id, { starCostInput: e.target.value })}
                      />
                    </label>
                    <label className="reward-input-field">
                      <span>Số phút</span>
                      <input
                        type="number"
                        min={1}
                        step={1}
                        aria-label={`Số phút mỗi lượt ${app.name}`}
                        value={draft.durationInput}
                        onChange={(e) => handleDurationChange(app.id, e.target.value)}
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
                        aria-label={`Nghe thử giọng nhắc ${app.name}`}
                        onClick={() => {
                          unlockSpeechAudio();
                          playGentleTransitionChime('preview');
                          const sampleSec = validMilestones[validMilestones.length - 1] ?? 15;
                          const sampleText = buildPreExpiryMessage(
                            app.id,
                            sampleSec,
                            false,
                            draft.nextActivity
                          );
                          const fallbackFinal = buildPreExpiryMessage(
                            app.id,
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
                        aria-label={`Kiểu nhắc ${app.name}`}
                        className="schedule-today-select"
                        value={draft.warningMode}
                        onChange={(e) =>
                          updateDraft(app.id, { warningMode: e.target.value as WarningMode })
                        }
                      >
                        <option value="visual">Chỉ nhắc bằng hình</option>
                        <option value="visual-voice">Hình kèm giọng đọc</option>
                      </select>
                    </label>

                    <label className="reward-input-field">
                      <span>Hoạt động tiếp theo</span>
                      <select
                        aria-label={`Hoạt động tiếp theo ${app.name}`}
                        className="schedule-today-select"
                        value={draft.nextActivity}
                        onChange={(e) =>
                          updateDraft(app.id, {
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
                  Con đang dùng lượt đã mở — sửa cấu hình sẽ giữ nguyên giờ kết thúc hiện tại và áp
                  dụng từ lần đổi sau.
                </p>
              ) : null}

              {draft.error ? <p className="error-text">{draft.error}</p> : null}

              <div className="reward-save-row">
                <p className="reward-summary-text">
                  {summarizeRewardConfig(app.name, previewConfig)}
                </p>
                <Button aria-label={`Lưu cấu hình ${app.name}`} onClick={() => handleSave(app.id)}>
                  <Check size={15} aria-hidden="true" />
                  {draft.savedNotice ? 'Đã lưu' : 'Lưu'}
                </Button>
              </div>
            </Card>
          );
        })}
      </div>

      <div className="grid-2 rewards-history-grid">
        {(() => {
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
                  <div
                    className="rewards-history-filters"
                    role="group"
                    aria-label="Lọc theo ứng dụng"
                  >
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
                              {rec.starCost} sao · {rec.durationMinutes}p ·{' '}
                              {formatTimeHm(rec.grantedAt)}–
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
                      <Button
                        variant="secondary"
                        onClick={() => setShowAllRedemptions((prev) => !prev)}
                      >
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
        })()}

        {(() => {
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
                  <div
                    className="rewards-history-filters"
                    role="group"
                    aria-label="Lọc giao dịch sao"
                  >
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
        })()}
      </div>
    </section>
  );
}
