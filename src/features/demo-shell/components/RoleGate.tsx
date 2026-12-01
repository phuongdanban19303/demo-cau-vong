import { Sparkles } from 'lucide-react';
import { CARD_ILLUSTRATIONS } from '@/assets/illustrations';
import type { AppMode } from '@/features/activities';
import { Badge, Button, Card } from '@/components/ui';

export interface RoleGateProps {
  onSelectMode: (mode: AppMode) => void;
  onOpenFeedingDemo?: () => void;
}

export function RoleGate({ onSelectMode, onOpenFeedingDemo }: RoleGateProps) {
  return (
    <section aria-label="Chọn chế độ sử dụng" className="role-gate">
      <div className="role-gate__header">
        <h1>Ai đang dùng Cầu Vồng?</h1>
        <p>Chọn góc phù hợp để cùng bé thực hành tại nhà thật nhẹ nhàng.</p>
      </div>

      <div className="role-gate__grid">
        <button
          type="button"
          className="role-card role-card--child"
          onClick={() => onSelectMode('child')}
        >
          <img
            src={CARD_ILLUSTRATIONS.mascotWithBall}
            alt="Linh vật Cầu Vồng đang ôm bóng"
            className="role-card__img"
          />
          <span className="role-card__title">Góc của con</span>
          <span className="role-card__desc">
            Hình lớn, chữ ngắn để con tự chọn trò chơi cùng bố mẹ
          </span>
        </button>

        <button
          type="button"
          className="role-card role-card--parent"
          onClick={() => onSelectMode('parent')}
        >
          <img
            src={CARD_ILLUSTRATIONS.parentChildPlay}
            alt="Người lớn và trẻ đang chơi cùng nhau"
            className="role-card__img"
          />
          <span className="role-card__title">Góc bố mẹ</span>
          <span className="role-card__desc">
            Xem lịch hôm nay, học liệu, ghi nhận hỗ trợ và theo dõi tiến bộ
          </span>
        </button>
      </div>

      {onOpenFeedingDemo ? (
        <Card className="feeding-showcase-cta">
          <div className="feeding-entry-row">
            <div className="feeding-entry-copy">
              <div
                style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}
              >
                <Badge tone="success">Luồng mẫu • 5 Bước</Badge>
                <strong style={{ fontSize: '0.98rem' }}>
                  Can thiệp Kén ăn &amp; Theo dõi 3 Cấp
                </strong>
              </div>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                Học liệu khoa học → Bài test Pass → Lộ trình bữa ăn → Biểu đồ tiến triển.
              </p>
            </div>
            <Button onClick={onOpenFeedingDemo} className="feeding-entry-btn">
              <Sparkles size={15} aria-hidden="true" />
              Mở Luồng Demo Kén ăn (5 bước)
            </Button>
          </div>
        </Card>
      ) : null}
    </section>
  );
}
