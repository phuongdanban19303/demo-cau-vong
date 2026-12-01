import { useState, type ReactNode } from 'react';
import { ArrowLeft, HeartHandshake, Lock, Play, Sparkles, Shapes } from 'lucide-react';
import { APP_ILLUSTRATIONS } from '@/assets/illustrations';
import { Badge, Button, Card, PlayfulSticker } from '@/components/ui';
import { getActivityById, SKILL_GROUPS } from '../data/activities.data';
import type {
  ActivityDefinition,
  InProgressSessionSnapshot,
  SkillGroupId,
} from '../types/activity.types';

export interface ChildTodaySlotItem {
  slot: 'morning' | 'afternoon' | 'evening';
  label: string;
  title: string;
  completed: boolean;
  activityId?: string;
  taskId?: string;
}

export interface ChildHomeViewProps {
  initiallyExplore?: boolean;
  onCloseExplorer?: () => void;
  todayActivities: Array<{ activity: ActivityDefinition; taskId?: string }>;
  todaySlotSchedule?: ChildTodaySlotItem[];
  isFallbackSuggestions: boolean;
  pausedSession: InProgressSessionSnapshot | null;
  stars?: number;
  nowNextSection?: ReactNode;
  kidGamesSection?: ReactNode;
  rewardsSection?: ReactNode;
  onStartActivity: (activityId: string, taskId?: string) => void;
  onResumePausedSession: () => void;
  onRequestParentMode: () => void;
}

export function ChildHomeView({
  initiallyExplore = false,
  onCloseExplorer,
  todayActivities,
  todaySlotSchedule = [],
  isFallbackSuggestions,
  pausedSession,
  stars = 0,
  nowNextSection,
  kidGamesSection,
  rewardsSection,
  onStartActivity,
  onResumePausedSession,
  onRequestParentMode,
}: ChildHomeViewProps) {
  const [showExplorer, setShowExplorer] = useState(initiallyExplore);
  const [expandedGroupId, setExpandedGroupId] = useState<SkillGroupId | null>(null);
  const [interactiveGroupId, setInteractiveGroupId] = useState<SkillGroupId>('comm-language');

  const pausedActivity = pausedSession ? getActivityById(pausedSession.activityId) : undefined;
  const visibleCards = todayActivities.slice(0, 3);
  const activeInteractiveGroup =
    SKILL_GROUPS.find((g) => g.id === interactiveGroupId) ?? SKILL_GROUPS[0]!;
  const interactiveActivities = (
    activeInteractiveGroup.activityIds ??
    (activeInteractiveGroup.primaryActivityId ? [activeInteractiveGroup.primaryActivityId] : [])
  )
    .map((id) => getActivityById(id))
    .filter((item): item is ActivityDefinition => Boolean(item));
  const expandedGroup = expandedGroupId
    ? SKILL_GROUPS.find((g) => g.id === expandedGroupId)
    : undefined;
  const expandedActivities = expandedGroup
    ? (
        expandedGroup.activityIds ??
        (expandedGroup.primaryActivityId ? [expandedGroup.primaryActivityId] : [])
      )
        .map((id) => getActivityById(id))
        .filter((item): item is ActivityDefinition => Boolean(item))
    : [];

  return (
    <section aria-label="Góc của con" className="child-home">
      <header className="child-home__topbar">
        <div className="topbar__brand">
          <img
            src={APP_ILLUSTRATIONS.mascot}
            alt="Linh vật App Cầu Vồng"
            className="brand-mascot"
          />
          <div className="topbar__title">
            <h1>Góc của con</h1>
            <p>Chơi vui cùng Cầu Vồng</p>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '0.45rem', alignItems: 'center', flexWrap: 'wrap' }}>
          <Badge tone="warning">
            <PlayfulSticker name="star" size={16} />
            {stars} sao
          </Badge>
          <Button
            variant="secondary"
            onClick={onRequestParentMode}
            className="child-parent-switch-btn"
          >
            <Lock size={14} aria-hidden="true" />
            Dành cho bố mẹ
          </Button>
        </div>
      </header>

      {pausedSession && pausedActivity ? (
        <Card className="child-resume-card">
          <div className="child-resume-card__content">
            <img
              src={pausedActivity.childImage}
              alt={pausedActivity.childTitle}
              className="child-resume-card__img"
            />
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#0369a1' }}>
                Đang chơi dở
              </div>
              <strong style={{ fontSize: '1.08rem' }}>{pausedActivity.childTitle}</strong>
            </div>
            <Button onClick={onResumePausedSession} className="activity-start-btn">
              <Play size={17} aria-hidden="true" />
              Chơi tiếp
            </Button>
          </div>
        </Card>
      ) : null}

      {showExplorer ? (
        <div className="child-explorer">
          <div className="activity-session__topbar">
            <Button
              variant="secondary"
              onClick={() => {
                if (expandedGroupId) {
                  setExpandedGroupId(null);
                } else {
                  setShowExplorer(false);
                  onCloseExplorer?.();
                }
              }}
            >
              <ArrowLeft size={16} aria-hidden="true" />
              Quay lại
            </Button>
          </div>

          {expandedGroup && expandedActivities.length > 1 ? (
            <>
              <h2 className="child-home__prompt">{expandedGroup.childTitle}</h2>
              <div className="child-cards-grid">
                {expandedActivities.map((act) => (
                  <button
                    key={act.id}
                    type="button"
                    aria-label={`Chơi ngay: ${act.childTitle}`}
                    className="child-activity-card"
                    onClick={() => onStartActivity(act.id)}
                  >
                    <img
                      src={act.childImage}
                      alt={act.childTitle}
                      className="child-activity-card__img"
                    />
                    <span className="child-activity-card__title">{act.childTitle}</span>
                  </button>
                ))}
              </div>
            </>
          ) : (
            <>
              <h2 className="child-home__prompt">Con muốn chơi nhóm nào?</h2>
              <div className="child-groups-grid">
                {SKILL_GROUPS.map((group) => {
                  const groupActivities = (
                    group.activityIds ?? (group.primaryActivityId ? [group.primaryActivityId] : [])
                  )
                    .map((id) => getActivityById(id))
                    .filter((item): item is ActivityDefinition => Boolean(item));

                  return (
                    <button
                      key={group.id}
                      type="button"
                      className={`child-activity-card ${group.toneClass}`}
                      onClick={() => {
                        if (groupActivities.length > 1) {
                          setExpandedGroupId(group.id);
                        } else if (groupActivities[0]) {
                          onStartActivity(groupActivities[0].id);
                        }
                      }}
                    >
                      <img
                        src={group.childImage}
                        alt={group.childTitle}
                        className="child-activity-card__img"
                      />
                      <span className="child-activity-card__title">{group.childTitle}</span>
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </div>
      ) : (
        <>
          {nowNextSection}

          <div className="child-home__hero">
            <h2 className="child-home__prompt">Hôm nay con muốn chơi gì?</h2>
            {isFallbackSuggestions ? (
              <p className="child-home__hint">
                <Sparkles size={15} aria-hidden="true" />
                Gợi ý trò chơi sẵn sàng cho con
              </p>
            ) : null}
          </div>

          <div className="child-cards-grid">
            {visibleCards.map(({ activity, taskId }) => (
              <button
                key={`${activity.id}-${taskId ?? 'suggested'}`}
                type="button"
                aria-label={`Chơi ngay: ${activity.childTitle}`}
                className="child-activity-card"
                onClick={() => onStartActivity(activity.id, taskId)}
              >
                <img
                  src={activity.childImage}
                  alt={activity.childTitle}
                  className="child-activity-card__img"
                />
                <span className="child-activity-card__title">{activity.childTitle}</span>
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', paddingTop: '0.35rem' }}>
            <Button
              variant="secondary"
              className="activity-start-btn"
              onClick={() => setShowExplorer(true)}
            >
              <Shapes size={18} aria-hidden="true" />
              Chọn trò khác
            </Button>
          </div>

          {todaySlotSchedule.length > 0 ? (
            <section aria-label="Lịch trình hôm nay của con" className="child-visual-schedule">
              <div className="kid-games-header">
                <h3 style={{ fontSize: '1.1rem', fontWeight: 800 }}>Lịch trình hôm nay của con</h3>
                <Badge tone="info">Sáng → Chiều → Tối</Badge>
              </div>
              <div className="child-visual-schedule__grid">
                {todaySlotSchedule.map((item) => {
                  const content = (
                    <div
                      className={`child-visual-schedule__slot ${
                        item.completed ? 'child-visual-schedule__slot--done' : ''
                      }`}
                    >
                      <div className="child-visual-schedule__top">
                        <span className="child-visual-schedule__period">
                          <PlayfulSticker name={item.slot} size={22} />
                          <strong>{item.label}</strong>
                        </span>
                        {item.completed ? <Badge tone="success">Đã xong</Badge> : null}
                      </div>
                      <span className="child-visual-schedule__title">{item.title}</span>
                    </div>
                  );

                  if (item.activityId && !item.completed) {
                    const targetActivityId = item.activityId;
                    return (
                      <button
                        key={item.slot}
                        type="button"
                        className="child-visual-schedule__btn"
                        onClick={() => onStartActivity(targetActivityId, item.taskId)}
                      >
                        {content}
                      </button>
                    );
                  }

                  return (
                    <div key={item.slot} style={{ display: 'flex' }}>
                      {content}
                    </div>
                  );
                })}
              </div>
            </section>
          ) : null}

          <section aria-label="Chơi tương tác cùng bố mẹ" className="child-interactive-section">
            <div className="kid-games-header">
              <div
                style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}
              >
                <HeartHandshake size={20} color="#0284c7" aria-hidden="true" />
                <h3 style={{ fontSize: '1.15rem', fontWeight: 800 }}>Chơi tương tác cùng bố mẹ</h3>
                <Badge tone="info">Bố mẹ ghi nhận để cộng +1 sao</Badge>
              </div>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
                Chơi 1-1 cùng bố mẹ bằng đồ vật thật. Xong lượt chơi sẽ gửi sang Góc bố mẹ ghi nhận!
              </p>
            </div>

            <div className="pill-group" role="group" aria-label="Chọn nhóm tương tác cùng bố mẹ">
              {SKILL_GROUPS.map((group) => {
                const count = (
                  group.activityIds ?? (group.primaryActivityId ? [group.primaryActivityId] : [])
                ).length;
                const active = group.id === activeInteractiveGroup.id;
                return (
                  <button
                    key={group.id}
                    type="button"
                    aria-pressed={active}
                    className={`pill-btn ${active ? 'pill-btn--active' : ''}`}
                    onClick={() => setInteractiveGroupId(group.id)}
                  >
                    {group.childTitle} ({count})
                  </button>
                );
              })}
            </div>

            <div className="child-cards-grid">
              {interactiveActivities.map((act) => (
                <button
                  key={act.id}
                  type="button"
                  aria-label={`Chơi tương tác: ${act.childTitle}`}
                  className={`child-activity-card ${activeInteractiveGroup.toneClass}`}
                  onClick={() => onStartActivity(act.id)}
                >
                  <img
                    src={act.childImage}
                    alt={act.childTitle}
                    className="child-activity-card__img"
                  />
                  <span className="child-activity-card__title">{act.childTitle}</span>
                  <span
                    style={{
                      fontSize: '0.78rem',
                      color: 'var(--text-secondary)',
                      fontWeight: 700,
                      textAlign: 'center',
                    }}
                  >
                    {act.title}
                  </span>
                  <Badge tone="info">{act.badgeLabel ?? 'Tương tác'} · +1 sao</Badge>
                </button>
              ))}
            </div>
          </section>

          {kidGamesSection}

          {rewardsSection}
        </>
      )}
    </section>
  );
}
