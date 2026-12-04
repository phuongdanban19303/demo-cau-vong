import { Star } from 'lucide-react';
import { Badge, ZdogIcon3D, useChildGender } from '@/components/ui';
import { KID_GAMES } from '../data/kidGames.data';
import { KidVisualIllustration } from './KidVisualIllustration';

export interface KidGamesSectionProps {
  onStartGame: (gameId: string) => void;
}

export function KidGamesSection({ onStartGame }: KidGamesSectionProps) {
  const activeGender = useChildGender();
  return (
    <section aria-label="Trò chơi kiếm sao" className="kid-games-section">
      <div className="kid-games-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
          {activeGender ? (
            <ZdogIcon3D name={activeGender === 'boy' ? 'boy-rocket' : 'girl-unicorn'} size={30} />
          ) : (
            <Star size={20} color="#d97706" fill="#facc15" aria-hidden="true" />
          )}
          <h3 style={{ fontSize: '1.15rem', fontWeight: 800 }}>Trò chơi kiếm sao &amp; Tư duy</h3>
          <Badge tone="success">Tự chơi · Không cần bố mẹ ghi nhận</Badge>
        </div>
        <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
          Ghép chữ, chọn hình hoặc giải câu đố tư duy đúng để nhận ngay +1 sao mỗi lượt!
        </p>
      </div>

      <div className="kid-games-grid">
        {KID_GAMES.map((game) => (
          <button
            key={game.id}
            type="button"
            aria-label={`Bắt đầu trò: ${game.title}`}
            className={`child-activity-card kid-game-card ${game.toneClass}`}
            onClick={() => onStartGame(game.id)}
          >
            <KidVisualIllustration artwork={game.coverVisual} size={86} label={game.title} />
            <span className="child-activity-card__title" style={{ fontSize: '1rem' }}>
              {game.title}
            </span>
            <div
              style={{
                display: 'flex',
                gap: '0.35rem',
                flexWrap: 'wrap',
                justifyContent: 'center',
              }}
            >
              <Badge tone="info">{game.badgeLabel}</Badge>
              <Badge tone="neutral">{game.rounds.length} lượt</Badge>
              <Badge tone="warning">+1 sao/lượt</Badge>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}
