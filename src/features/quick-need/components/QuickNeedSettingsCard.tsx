import { Printer, Volume2 } from 'lucide-react';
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
}

export function QuickNeedSettingsCard({
  priorityIds,
  soundEnabled,
  onChangeSettings,
  onOpenPrint,
}: QuickNeedSettingsCardProps) {
  const normalized = normalizePriorityIds(priorityIds);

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

  return (
    <Card>
      <div className="progress-card-head">
        <div>
          <h3 style={{ fontSize: '1.02rem', fontWeight: 800 }}>Bảng giao tiếp nhanh “Con cần…”</h3>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
            Chọn 1–2 thẻ ưu tiên hiển thị hàng đầu cho con và in thẻ giấy dùng ngoài đời.
          </p>
        </div>
        {onOpenPrint ? (
          <Button variant="secondary" onClick={onOpenPrint}>
            <Printer size={15} aria-hidden="true" />
            Bản in thẻ “Con cần…”
          </Button>
        ) : null}
      </div>

      <div className="pill-group" role="group" aria-label="Chọn 1–2 thẻ ưu tiên Con cần">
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
        <strong>Bố mẹ thiết lập ở đây · Con dùng ở Góc của con:</strong> Bên này dùng để chọn 1–2
        thẻ ưu tiên đưa lên hàng đầu và in thẻ giấy. Ở Góc của con, nút nổi{' '}
        <strong>“Con cần…”</strong> luôn xuất hiện để con chạm 1 lần (không cần sao/mã) làm{' '}
        <strong>tạm dừng/dừng thật</strong> bài tập, chọn sang góc yên tĩnh hoặc gọi người lớn hỗ
        trợ.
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
          Đọc tiếng khi con chạm thẻ (tùy chọn)
        </label>
        <Badge tone="info">Đang ưu tiên: {normalized.length}/2 thẻ</Badge>
      </div>
    </Card>
  );
}
