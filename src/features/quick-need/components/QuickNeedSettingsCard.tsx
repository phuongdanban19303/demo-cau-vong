import { ArrowLeft, MessageSquarePlus, Printer, SlidersHorizontal, Volume2 } from 'lucide-react';
import { Badge, Button, Card } from '@/components/ui';
import { speakVietnamese, unlockSpeechAudio } from '@/utils/vietnameseSpeech';
import { normalizePriorityIds, QUICK_NEED_CARDS } from '../data/quickNeed.data';
import type { QuickNeedCardId, QuickNeedSettings } from '../types/quickNeed.types';
import { QuickNeedIllustration } from './QuickNeedIllustration';

export interface QuickNeedSettingsCardProps {
  priorityIds: QuickNeedCardId[];
  soundEnabled: boolean;
  onChangeSettings: (next: QuickNeedSettings) => void;
  onOpenPrint?: () => void;
  displayMode?: 'compact' | 'editor';
  onOpenEditor?: () => void;
  onBackFromEditor?: () => void;
}

export function QuickNeedSettingsCard({
  priorityIds,
  soundEnabled,
  onChangeSettings,
  onOpenPrint,
  displayMode = 'editor',
  onOpenEditor,
  onBackFromEditor,
}: QuickNeedSettingsCardProps) {
  const normalized = normalizePriorityIds(priorityIds);
  const priorityCards = QUICK_NEED_CARDS.filter((card) => normalized.includes(card.id));

  const handleTogglePriority = (cardId: QuickNeedCardId) => {
    const exists = normalized.includes(cardId);
    if (exists && normalized.length === 1) {
      return;
    }
    const nextPriority = exists
      ? normalized.filter((id) => id !== cardId)
      : normalized.length >= 2
        ? [normalized[1]!, cardId]
        : [...normalized, cardId];

    onChangeSettings({
      priorityIds: normalizePriorityIds(nextPriority),
      soundEnabled,
    });
  };

  if (displayMode === 'compact') {
    return (
      <Card className="settings-card">
        <div className="settings-card__header">
          <div className="settings-card__identity">
            <span className="settings-card__icon settings-card__icon--teal" aria-hidden="true">
              <MessageSquarePlus size={19} />
            </span>
            <div className="settings-card__title-group">
              <h3 className="settings-card__title">Bảng giao tiếp nhanh “Con cần…”</h3>
              <p className="settings-card__subtitle">Thẻ 1 chạm &amp; bản in giấy cho con</p>
            </div>
          </div>
          <Badge tone="info" className="settings-card__badge">
            {normalized.length}/2 thẻ
          </Badge>
        </div>

        <div className="settings-quickneed-preview" aria-label="Thẻ ưu tiên đang chọn">
          {priorityCards.map((card) => (
            <span key={card.id} className="settings-quickneed-chip">
              <QuickNeedIllustration cardId={card.id} size={18} />
              <span>{card.label}</span>
            </span>
          ))}
          <span className="settings-quickneed-sound">
            <Volume2 size={14} aria-hidden="true" />
            {soundEnabled ? 'Có đọc tiếng' : 'Im lặng'}
          </span>
        </div>

        <Button onClick={onOpenEditor} className="settings-card__cta">
          <SlidersHorizontal size={16} aria-hidden="true" />
          Thiết lập thẻ “Con cần…”
        </Button>
      </Card>
    );
  }

  return (
    <section aria-label="Thiết lập bảng giao tiếp nhanh" className="mobile-stack">
      {onBackFromEditor ? (
        <div className="settings-subpage-topbar">
          <Button variant="secondary" onClick={onBackFromEditor}>
            <ArrowLeft size={15} aria-hidden="true" />
            Quay lại cài đặt
          </Button>
          <Badge tone="info">Thẻ 1 chạm</Badge>
        </div>
      ) : null}

      <Card className="settings-card">
        <div className="settings-card__header">
          <div className="settings-card__identity">
            <span className="settings-card__icon settings-card__icon--teal" aria-hidden="true">
              <MessageSquarePlus size={19} />
            </span>
            <div className="settings-card__title-group">
              <h3 className="settings-card__title">Bảng giao tiếp nhanh “Con cần…”</h3>
              <p className="settings-card__subtitle">
                Chọn 1–2 thẻ ưu tiên đưa lên hàng đầu ở Góc của con.
              </p>
            </div>
          </div>
          <Badge tone="info" className="settings-card__badge">
            Đang ưu tiên: {normalized.length}/2 thẻ
          </Badge>
        </div>

        <div
          className="quick-need-editor-grid"
          role="group"
          aria-label="Chọn 1–2 thẻ ưu tiên Con cần"
        >
          {QUICK_NEED_CARDS.map((card) => {
            const isPriority = normalized.includes(card.id);
            return (
              <button
                key={card.id}
                type="button"
                aria-label={`Ưu tiên thẻ ${card.label}`}
                aria-pressed={isPriority}
                className={`pill-btn ${isPriority ? 'pill-btn--active' : ''}`}
                onClick={() => handleTogglePriority(card.id)}
              >
                <QuickNeedIllustration cardId={card.id} size={18} />
                {card.label}
              </button>
            );
          })}
        </div>

        <div className="feature-explain-strip">
          Nút nổi <strong>“Con cần…”</strong> luôn hiện ở Góc của con (không cần sao) để con chạm 1
          lần tạm dừng bài tập, sang góc yên tĩnh hoặc gọi người lớn hỗ trợ.
        </div>

        <div className="quick-need-settings-footer">
          <label className="reward-toggle-row">
            <input
              type="checkbox"
              checked={soundEnabled}
              onChange={(e) => {
                if (e.target.checked) {
                  unlockSpeechAudio();
                  const firstCard =
                    QUICK_NEED_CARDS.find((c) => c.id === normalized[0]) ?? QUICK_NEED_CARDS[0]!;
                  speakVietnamese(firstCard.shortCue, { enabled: true, rate: 0.9, volume: 0.75 });
                }
                onChangeSettings({
                  priorityIds: normalized,
                  soundEnabled: e.target.checked,
                });
              }}
            />
            <Volume2 size={16} aria-hidden="true" />
            <span>Đọc tiếng khi con chạm thẻ (tùy chọn)</span>
          </label>
        </div>

        {onOpenPrint ? (
          <Button variant="secondary" onClick={onOpenPrint} className="settings-card__cta">
            <Printer size={15} aria-hidden="true" />
            Bản in thẻ “Con cần…”
          </Button>
        ) : null}
      </Card>
    </section>
  );
}
