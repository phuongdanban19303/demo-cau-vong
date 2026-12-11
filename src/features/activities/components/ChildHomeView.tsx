import { useState, type ReactNode } from 'react';
import { MotionConfig, motion } from 'framer-motion';
import { ArrowLeft, AudioLines, Lock, Play, Shapes, Sparkles, VolumeX } from 'lucide-react';
import { APP_ILLUSTRATIONS } from '@/assets/illustrations';
import {
  AnimatedSceneBanner,
  Badge,
  Button,
  Card,
  MascotAvatar,
  PlayfulSticker,
  useChildGender,
} from '@/components/ui';
import type { ChildGender } from '@/types/care';
import { getActivityById, SKILL_GROUPS } from '../data/activities.data';
import type {
  ActivityDefinition,
  InProgressSessionSnapshot,
  SkillGroupId,
} from '../types/activity.types';

export interface ChildTodaySlotItem {
  slot: 'morning' | 'noon' | 'afternoon' | 'evening';
  label: string;
  title: string;
  completed: boolean;
  activityId?: string;
  taskId?: string;
}

export interface ChildHomeViewProps {
  childName?: string;
  childGender?: ChildGender;
  initiallyExplore?: boolean;
  onCloseExplorer?: () => void;
  todayActivities: Array<{ activity: ActivityDefinition; taskId?: string }>;
  todaySlotSchedule?: ChildTodaySlotItem[];
  isFallbackSuggestions: boolean;
  pausedSession: InProgressSessionSnapshot | null;
  recommendedActivityIds?: string[];
  stars?: number;
  ambientSoundEnabled?: boolean;
  onToggleAmbientSound?: () => void;
  nowNextSection?: ReactNode;
  childScheduleSection?: ReactNode;
  agePracticeSection?: ReactNode;
  kidGamesSection?: ReactNode;
  rewardsSection?: ReactNode;
  onStartActivity: (activityId: string, taskId?: string) => void;
  onResumePausedSession: () => void;
  onRequestParentMode: () => void;
}

export function ChildHomeView({
  childName,
  childGender,
  initiallyExplore = false,
  onCloseExplorer,
  todayActivities,
  todaySlotSchedule = [],
  isFallbackSuggestions,
  pausedSession,
  recommendedActivityIds,
  stars = 0,
  ambientSoundEnabled = true,
  onToggleAmbientSound,
  nowNextSection,
  childScheduleSection,
  agePracticeSection,
  kidGamesSection,
  rewardsSection,
  onStartActivity,
  onResumePausedSession,
  onRequestParentMode,
}: ChildHomeViewProps) {
  const activeGender = useChildGender(childGender);
  const [showExplorer, setShowExplorer] = useState(initiallyExplore);
  const [expandedGroupId, setExpandedGroupId] = useState<SkillGroupId | null>(null);
  const trimmedName = childName?.trim();
  const topbarSubtitle =
    activeGender === 'boy'
      ? `Chơi vui cùng Siêu nhân & Mèo máy${trimmedName ? ` · ${trimmedName}` : ''}`
      : activeGender === 'girl'
        ? `Chơi vui cùng Công chúa Băng giá${trimmedName ? ` · ${trimmedName}` : ''}`
        : 'Chơi vui cùng Cầu Vồng';

  const pausedActivity = pausedSession ? getActivityById(pausedSession.activityId) : undefined;
  const visibleCards = todayActivities.slice(0, 3);

  const allowedIdsSet =
    recommendedActivityIds !== undefined
      ? new Set([...recommendedActivityIds, ...todayActivities.map((item) => item.activity.id)])
      : null;

  const getGroupActivities = (groupId: SkillGroupId) => {
    const group = SKILL_GROUPS.find((g) => g.id === groupId);
    if (!group) return [];
    const baseIds = group.activityIds ?? (group.primaryActivityId ? [group.primaryActivityId] : []);
    return baseIds
      .filter((id) => (allowedIdsSet ? allowedIdsSet.has(id) : true))
      .map((id) => getActivityById(id))
      .filter((item): item is ActivityDefinition => Boolean(item));
  };

  const visibleGroups = SKILL_GROUPS.filter((g) => getGroupActivities(g.id).length > 0);
  const expandedGroup = expandedGroupId
    ? visibleGroups.find((g) => g.id === expandedGroupId)
    : undefined;
  const expandedActivities = expandedGroup ? getGroupActivities(expandedGroup.id) : [];

  return (
    <MotionConfig reducedMotion="user">
      <section aria-label="Góc của con" className="child-home" data-child-gender={activeGender}>
        <header className="child-home__topbar">
          <div className="topbar__brand">
            {activeGender ? (
              <MascotAvatar gender={activeGender} size={42} className="brand-mascot-3d" />
            ) : (
              <img
                src={APP_ILLUSTRATIONS.mascot}
                alt="Linh vật App Cầu Vồng"
                className="brand-mascot"
              />
            )}
            <div className="topbar__title">
              <h1>Góc của con</h1>
              <p>{topbarSubtitle}</p>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '0.45rem', alignItems: 'center', flexWrap: 'wrap' }}>
            <Badge tone="warning">
              <PlayfulSticker name="star" size={16} />
              {stars} sao
            </Badge>
            {onToggleAmbientSound ? (
              <button
                type="button"
                aria-label={
                  ambientSoundEnabled
                    ? 'Tắt âm thanh nền sóng Alpha'
                    : 'Bật âm thanh nền sóng Alpha'
                }
                aria-pressed={ambientSoundEnabled}
                className={`child-ambient-toggle-btn ${
                  ambientSoundEnabled ? 'child-ambient-toggle-btn--on' : ''
                }`}
                onClick={onToggleAmbientSound}
              >
                {ambientSoundEnabled ? (
                  <AudioLines size={15} aria-hidden="true" />
                ) : (
                  <VolumeX size={15} aria-hidden="true" />
                )}
                <span>{ambientSoundEnabled ? 'Sóng êm: Bật' : 'Sóng êm: Tắt'}</span>
              </button>
            ) : null}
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

            {visibleGroups.length === 0 ? (
              <Card>
                <p
                  style={{
                    fontSize: '0.96rem',
                    color: 'var(--text-secondary)',
                    textAlign: 'center',
                  }}
                >
                  Chưa có bài tương tác phù hợp trong danh sách hiện tại. Bố mẹ có thể chọn thêm mục
                  tiêu hoặc lên lịch cho con.
                </p>
              </Card>
            ) : expandedGroup && expandedActivities.length > 1 ? (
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
                  {visibleGroups.map((group) => {
                    const groupActivities = getGroupActivities(group.id);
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
              <AnimatedSceneBanner scene="child-home" gender={activeGender} />
              <h2 className="child-home__prompt">
                {activeGender === 'boy'
                  ? 'Hôm nay siêu nhân nhí muốn chơi gì?'
                  : activeGender === 'girl'
                    ? 'Hôm nay công chúa nhỏ muốn chơi gì?'
                    : 'Hôm nay con muốn chơi gì?'}
              </h2>
              {isFallbackSuggestions && visibleCards.length > 0 ? (
                <p className="child-home__hint">
                  <Sparkles size={15} aria-hidden="true" />
                  Bài phù hợp sẵn sàng cho con
                </p>
              ) : null}
            </div>

            {visibleCards.length === 0 ? (
              <Card>
                <p
                  style={{
                    fontSize: '0.96rem',
                    color: 'var(--text-secondary)',
                    textAlign: 'center',
                  }}
                >
                  Chưa có bài phù hợp được chọn cho hôm nay. Con có thể bấm Chọn trò khác hoặc chơi
                  trò tự chơi bên dưới nhé!
                </p>
              </Card>
            ) : (
              <div className="child-cards-grid">
                {visibleCards.map(({ activity, taskId }) => (
                  <motion.button
                    key={`${activity.id}-${taskId ?? 'suggested'}`}
                    type="button"
                    aria-label={`Chơi ngay: ${activity.childTitle}`}
                    className="child-activity-card"
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => onStartActivity(activity.id, taskId)}
                  >
                    <img
                      src={activity.childImage}
                      alt={activity.childTitle}
                      className="child-activity-card__img"
                    />
                    <span className="child-activity-card__title">{activity.childTitle}</span>
                  </motion.button>
                ))}
              </div>
            )}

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

            {agePracticeSection}

            {childScheduleSection ??
              (todaySlotSchedule.length > 0 ? (
                <section aria-label="Lịch trình hôm nay của con" className="child-visual-schedule">
                  <div className="kid-games-header">
                    <h3 style={{ fontSize: '1.1rem', fontWeight: 800 }}>
                      Lịch trình hôm nay của con
                    </h3>
                    <Badge tone="info">Sáng → Trưa → Chiều → Tối</Badge>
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
              ) : null)}

            {kidGamesSection}

            {rewardsSection}
          </>
        )}
      </section>
    </MotionConfig>
  );
}
