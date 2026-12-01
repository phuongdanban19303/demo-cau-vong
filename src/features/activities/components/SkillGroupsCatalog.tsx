import { ArrowRight, Clock, Play } from 'lucide-react';
import { Badge, Button, Card } from '@/components/ui';
import { getActivityById, SKILL_GROUPS } from '../data/activities.data';

export interface SkillGroupsCatalogProps {
  onStartActivity: (activityId: string) => void;
}

export function SkillGroupsCatalog({ onStartActivity }: SkillGroupsCatalogProps) {
  return (
    <section
      aria-label="Danh mục 5 nhóm kỹ năng thực hành tại nhà"
      style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}
    >
      <div className="section-header">
        <div>
          <h2>Bước 1: Chọn hoạt động tương tác cùng con</h2>
          <p>
            Các bài bên dưới là hoạt động thực hành tương tác 1-1 với bố mẹ. Khi bố mẹ ghi nhận kết
            quả hoàn thành sẽ được cộng <strong>+1 sao</strong> vào ví cho bé.
          </p>
        </div>
      </div>

      <div className="skill-groups-grid">
        {SKILL_GROUPS.map((group) => {
          const activityList = (
            group.activityIds ?? (group.primaryActivityId ? [group.primaryActivityId] : [])
          )
            .map((id) => getActivityById(id))
            .filter((item): item is NonNullable<typeof item> => Boolean(item));
          const isReady = group.status === 'ready' && activityList.length > 0;

          return (
            <Card
              key={group.id}
              selected={isReady}
              className={`skill-group-card ${group.toneClass} ${!isReady ? 'skill-group-card--upcoming' : ''}`}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '0.5rem',
                }}
              >
                <Badge tone={isReady ? 'success' : 'neutral'}>
                  {isReady ? 'Sẵn sàng' : 'Sắp ra mắt'}
                </Badge>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
                <h3 style={{ fontSize: '1.02rem', fontWeight: 800 }}>{group.title}</h3>
                <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                  {group.description}
                </p>
              </div>

              {isReady && activityList.length > 1 ? (
                <div className="skill-group-multi-list">
                  {activityList.map((act) => (
                    <div key={act.id} className="skill-group-subitem">
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '0.4rem',
                        }}
                      >
                        <strong style={{ fontSize: '0.86rem' }}>{act.title}</strong>
                        {act.badgeLabel ? <Badge tone="info">{act.badgeLabel}</Badge> : null}
                      </div>
                      <Button
                        aria-label={`Bắt đầu cùng con — ${act.title}`}
                        className="skill-group-card__cta"
                        onClick={() => onStartActivity(act.id)}
                      >
                        <Play size={15} aria-hidden="true" />
                        Bắt đầu cùng con
                        <ArrowRight size={15} aria-hidden="true" />
                      </Button>
                    </div>
                  ))}
                </div>
              ) : (
                <>
                  <div className="skill-group-card__preview">
                    <span
                      style={{
                        fontSize: '0.75rem',
                        fontWeight: 700,
                        color: 'var(--text-secondary)',
                      }}
                    >
                      {isReady ? 'Bài đầu tiên:' : 'Bài dự kiến:'}
                    </span>
                    <strong style={{ fontSize: '0.86rem' }}>{group.previewActivityTitle}</strong>
                  </div>

                  <div style={{ marginTop: 'auto', paddingTop: '0.2rem' }}>
                    {isReady && activityList[0] ? (
                      <Button
                        className="skill-group-card__cta"
                        onClick={() => onStartActivity(activityList[0]!.id)}
                      >
                        <Play size={15} aria-hidden="true" />
                        Bắt đầu cùng con
                        <ArrowRight size={15} aria-hidden="true" />
                      </Button>
                    ) : (
                      <Button variant="secondary" disabled className="skill-group-card__cta">
                        <Clock size={15} aria-hidden="true" />
                        Sắp ra mắt
                      </Button>
                    )}
                  </div>
                </>
              )}
            </Card>
          );
        })}
      </div>
    </section>
  );
}
