import { CARD_ILLUSTRATIONS } from '@/assets/illustrations';
import type { AppMode } from '@/features/activities';

export interface RoleGateProps {
  onSelectMode: (mode: AppMode) => void;
}

export function RoleGate({ onSelectMode }: RoleGateProps) {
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
    </section>
  );
}
