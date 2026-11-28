import { Printer } from 'lucide-react';
import { Badge, Button, Card } from '@/components/ui';
import { PROFILE_SECTIONS } from '../data/profile.data';
import type { UnderstandingProfile } from '../types/profile.types';

export interface GrandparentProfileViewProps {
  profile: UnderstandingProfile;
  onBack?: () => void;
}

/**
 * Grandparent read-only & 1-page printable view of "Hiểu Con".
 * Intentionally accepts ONLY UnderstandingProfile and filters strictly to parent-shared items
 * so ABC logs, pain notes, and crisis history never appear on screen or in print.
 */
export function GrandparentProfileView({ profile, onBack }: GrandparentProfileViewProps) {
  const sharedItems = profile.items.filter((item) => item.shareWithGrandparents);

  return (
    <section
      aria-label="Chế độ Cho ông bà xem"
      className="grandparent-profile-sheet print-sheet-area"
    >
      <Card>
        <div className="progress-card-head">
          <div>
            <Badge tone="info">Chế độ Cho ông bà xem • Bản đọc &amp; bản in 1 trang</Badge>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 800, marginTop: '0.35rem' }}>
              Hiểu {profile.childNickname || 'con'} mỗi ngày
            </h2>
            <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
              Chỉ gồm những gợi ý gia đình đã chọn chia sẻ để ông bà và người thân cùng chăm sóc con
              thống nhất.
            </p>
          </div>
          <div className="no-print" style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <Button variant="secondary" onClick={() => window.print()}>
              <Printer size={15} aria-hidden="true" />
              In bản 1 trang
            </Button>
            {onBack ? (
              <Button variant="secondary" onClick={onBack}>
                Góc bố mẹ
              </Button>
            ) : null}
          </div>
        </div>

        {sharedItems.length === 0 ? (
          <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
            Hiện chưa có mục nào được bố mẹ chọn chia sẻ.
          </p>
        ) : (
          <div className="grandparent-sections-grid">
            {PROFILE_SECTIONS.map((sec) => {
              const items = sharedItems.filter((item) => item.section === sec.key);
              if (items.length === 0) return null;
              return (
                <div key={sec.key} className="grandparent-section-box">
                  <h3>{sec.label}</h3>
                  <ul>
                    {items.map((item) => (
                      <li key={item.id}>{item.text}</li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </section>
  );
}
