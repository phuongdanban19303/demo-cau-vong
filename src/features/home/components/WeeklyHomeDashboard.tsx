import { useEffect, useState } from 'react';
import { MotionConfig, motion } from 'framer-motion';
import {
  Activity,
  BarChart3,
  Check,
  MessageCircleHeart,
  Puzzle,
  Sparkles,
  Wind,
} from 'lucide-react';
import type {
  DashboardCheckInTileKey,
  ParentMicroMissionId,
  WeeklyDashboardSummary,
} from '@/features/home/services/weeklyDashboard';
import styles from './WeeklyHomeDashboard.module.css';

const BREATHING_PHASES = ['Hít vào êm 4 giây…', 'Giữ nhẹ 4 giây…', 'Thở ra chậm 4 giây…'] as const;

export interface WeeklyHomeDashboardProps {
  childName?: string;
  hasCompletedProfile?: boolean;
  dashboard: WeeklyDashboardSummary;
  onToggleMission: (
    missionId: ParentMicroMissionId,
    isCurrentlyCompleted: boolean,
    isAutoEligible: boolean
  ) => void;
  onOpenProfileEditor?: () => void;
  onOpenSchedule?: () => void;
  onOpenProgress?: () => void;
  onScrollToCheckIn?: () => void;
}

const ALL_DOT_TILES: readonly DashboardCheckInTileKey[] = [
  'food',
  'sleep',
  'toileting',
  'mood',
  'communication',
];

export function WeeklyHomeDashboard({
  childName,
  hasCompletedProfile = true,
  dashboard,
  onToggleMission,
  onOpenProfileEditor,
  onOpenSchedule,
  onOpenProgress,
  onScrollToCheckIn,
}: WeeklyHomeDashboardProps) {
  const [breatherOpen, setBreatherOpen] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(60);
  const [phaseIdx, setPhaseIdx] = useState(0);

  useEffect(() => {
    if (!breatherOpen) {
      return undefined;
    }
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev <= 1 ? 60 : prev - 1));
    }, 1000);
    const phaseTimer = window.setInterval(() => {
      setPhaseIdx((prev) => (prev + 1) % BREATHING_PHASES.length);
    }, 4000);

    return () => {
      window.clearInterval(timer);
      window.clearInterval(phaseTimer);
    };
  }, [breatherOpen]);

  const trimmedName = childName?.trim();
  const handleToggleBreather = () => {
    setBreatherOpen((prev) => {
      const next = !prev;
      if (next) {
        setSecondsLeft(60);
        setPhaseIdx(0);
      }
      return next;
    });
  };

  const practicePct =
    dashboard.scheduledTotalCount > 0
      ? Math.min(
          100,
          Math.round((dashboard.scheduledCompletedCount / dashboard.scheduledTotalCount) * 100)
        )
      : Math.min(100, dashboard.practiceCount * 20);

  const rhythmValue =
    dashboard.avgSleepHours !== null
      ? `${dashboard.avgSleepHours}g ngủ TB`
      : dashboard.communicationCount > 0
        ? `${dashboard.communicationCount} lần giao tiếp`
        : dashboard.bristolNormalCount > 0
          ? `${dashboard.bristolNormalCount} Bristol 3–4`
          : 'Chưa ghi';

  const rhythmSub =
    dashboard.communicationCount > 0 && dashboard.avgSleepHours !== null
      ? `${dashboard.communicationCount} lượt giao tiếp · ${dashboard.spontaneousCommCount} tự phát`
      : dashboard.spontaneousCommCount > 0
        ? `${dashboard.spontaneousCommCount} lần con tự phát`
        : dashboard.bristolNormalCount > 0
          ? `Tiêu hóa mềm chuẩn ${dashboard.bristolNormalCount} lần`
          : 'Chạm Ghi nhanh để tích lũy tuần';

  return (
    <MotionConfig reducedMotion="user">
      <section aria-label="Tuần này của nhà mình" className={styles.card}>
        <div className={styles.header}>
          <div className={styles.titleBlock}>
            <span className={styles.titleKicker}>
              {hasCompletedProfile
                ? `Tuần ${dashboard.weekNumber} • ${dashboard.rangeLabel}`
                : dashboard.rangeLabel}
            </span>
            <h2>Tuần này của nhà mình</h2>
            <p className={styles.subtitle}>
              {!hasCompletedProfile
                ? 'Hoàn tất thông tin ban đầu của con để mở theo dõi tuần.'
                : trimmedName
                  ? `Mỗi bước nhỏ cùng ${trimmedName} đều đáng trân trọng.`
                  : 'Không cần hoàn hảo — chỉ cần đều đặn dịu nhẹ.'}
            </p>
          </div>
          <button
            type="button"
            className={styles.breatheButton}
            aria-expanded={breatherOpen}
            onClick={handleToggleBreather}
          >
            <Wind size={15} aria-hidden="true" />
            <span>Nghỉ thở 1 phút</span>
          </button>
        </div>

        {breatherOpen ? (
          <motion.div
            role="region"
            aria-label="Góc nghỉ thở 1 phút"
            className={styles.breatherBox}
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
          >
            <div className={styles.breatherTop}>
              <div className={styles.breatherOrb} aria-hidden="true">
                <span>Hít • Thở</span>
              </div>
              <span className={styles.breatherTimer}>{secondsLeft}s</span>
            </div>
            <strong className={styles.breatherCue}>{BREATHING_PHASES[phaseIdx]}</strong>
            <p className={styles.breatherMessage}>{dashboard.encouragementLine}</p>
            <button
              type="button"
              className={styles.breatherCloseBtn}
              onClick={() => setBreatherOpen(false)}
            >
              Mình thấy dịu hơn rồi ✓
            </button>
          </motion.div>
        ) : null}

        <div className={styles.metricsGrid}>
          <button
            type="button"
            className={styles.metricCard}
            data-tone="purple"
            data-empty={!hasCompletedProfile ? 'true' : undefined}
            onClick={hasCompletedProfile ? onOpenSchedule : onOpenProfileEditor}
          >
            <div className={styles.metricHead}>
              <span className={styles.metricIcon} data-tone="purple" aria-hidden="true">
                <Puzzle size={16} />
              </span>
              <span className={styles.metricTag} data-tone="purple">
                7 ngày
              </span>
            </div>
            <strong className={styles.metricValue}>
              {hasCompletedProfile ? `${dashboard.practiceCount} buổi` : 'Chưa có dữ liệu'}
            </strong>
            <span className={styles.metricLabel}>Chơi &amp; tập cùng con</span>
            <span className={styles.metricMeta}>
              {!hasCompletedProfile
                ? 'Cập nhật hồ sơ con để bắt đầu'
                : dashboard.scheduledTotalCount > 0
                  ? `${dashboard.scheduledCompletedCount}/${dashboard.scheduledTotalCount} bài trong lịch tuần`
                  : 'Mở lịch học cùng con'}
            </span>
            {hasCompletedProfile ? (
              <span className={styles.progressTrack} aria-hidden="true">
                <span className={styles.progressFill} style={{ width: `${practicePct}%` }} />
              </span>
            ) : null}
          </button>

          <button
            type="button"
            className={styles.metricCard}
            data-tone="peach"
            data-empty={!hasCompletedProfile ? 'true' : undefined}
            onClick={hasCompletedProfile ? onScrollToCheckIn : onOpenProfileEditor}
          >
            <div className={styles.metricHead}>
              <span className={styles.metricIcon} data-tone="peach" aria-hidden="true">
                <Activity size={16} />
              </span>
              <span className={styles.metricTag} data-tone="peach">
                {hasCompletedProfile ? `${dashboard.checkInTotalCount} lượt` : 'Ghi nhanh'}
              </span>
            </div>
            <strong className={styles.metricValue}>
              {hasCompletedProfile ? `${dashboard.checkInDaysCount}/7 ngày` : 'Chưa có dữ liệu'}
            </strong>
            <span className={styles.metricLabel}>Nhịp ghi nhanh</span>
            {hasCompletedProfile ? (
              <div className={styles.dotRow} aria-hidden="true">
                {ALL_DOT_TILES.map((tile) => (
                  <span
                    key={tile}
                    className={styles.checkDot}
                    data-tile={tile}
                    data-done={dashboard.todayCheckInTiles.includes(tile) ? 'true' : undefined}
                  />
                ))}
              </div>
            ) : (
              <span className={styles.metricMeta}>Hiển thị sau khi tạo hồ sơ con</span>
            )}
          </button>

          <button
            type="button"
            className={styles.metricCard}
            data-tone="mint"
            data-empty={!hasCompletedProfile ? 'true' : undefined}
            onClick={hasCompletedProfile ? onOpenProgress : onOpenProfileEditor}
          >
            <div className={styles.metricHead}>
              <span className={styles.metricIcon} data-tone="mint" aria-hidden="true">
                <BarChart3 size={16} />
              </span>
              <span className={styles.metricTag} data-tone="mint">
                Tiến bộ
              </span>
            </div>
            <strong className={styles.metricValue}>
              {!hasCompletedProfile
                ? 'Chưa có dữ liệu'
                : dashboard.independentRate !== null
                  ? `${dashboard.independentRate}%`
                  : 'Chưa chấm'}
            </strong>
            <span className={styles.metricLabel}>Mức tự lập (Tự làm)</span>
            <span className={styles.metricMeta}>
              {!hasCompletedProfile
                ? 'Tự tổng hợp sau mỗi buổi tập'
                : dashboard.evaluatedLogsCount > 0
                  ? `${dashboard.independentCount}/${dashboard.evaluatedLogsCount} buổi con tự làm`
                  : 'Chưa có buổi chấm tuần này'}
            </span>
          </button>

          <button
            type="button"
            className={styles.metricCard}
            data-tone="sky"
            data-empty={!hasCompletedProfile ? 'true' : undefined}
            onClick={hasCompletedProfile ? onScrollToCheckIn : onOpenProfileEditor}
          >
            <div className={styles.metricHead}>
              <span className={styles.metricIcon} data-tone="sky" aria-hidden="true">
                <MessageCircleHeart size={16} />
              </span>
              <span className={styles.metricTag} data-tone="sky">
                Sinh hoạt
              </span>
            </div>
            <strong className={styles.metricValue}>
              {hasCompletedProfile ? rhythmValue : 'Chưa có dữ liệu'}
            </strong>
            <span className={styles.metricLabel}>Giao tiếp &amp; nếp êm</span>
            <span className={styles.metricMeta}>
              {hasCompletedProfile ? rhythmSub : 'Ngủ, tiêu hóa và giao tiếp 7 ngày'}
            </span>
          </button>
        </div>

        {hasCompletedProfile ? (
          <div className={styles.missionsPanel}>
            <div className={styles.missionsHeader}>
              <div>
                <h3>Nhiệm vụ nhỏ hôm nay (5 phút)</h3>
                <p>Chạm đánh dấu khi xong — không trừ điểm nếu bận</p>
              </div>
              <span className={styles.missionBadge}>
                {dashboard.completedMissionsCount}/{dashboard.missions.length}
              </span>
            </div>

            <div className={styles.missionList}>
              {dashboard.missions.map((mission) => (
                <button
                  key={mission.id}
                  type="button"
                  className={styles.missionButton}
                  aria-pressed={mission.completed}
                  onClick={() =>
                    onToggleMission(mission.id, mission.completed, mission.autoEligible)
                  }
                >
                  <span className={styles.missionCheck} aria-hidden="true">
                    {mission.completed ? <Check size={13} strokeWidth={3} /> : null}
                  </span>
                  <span className={styles.missionCopy}>
                    <strong>{mission.title}</strong>
                    <small>{mission.subtitle}</small>
                  </span>
                </button>
              ))}
            </div>

            {dashboard.completedMissionsCount === dashboard.missions.length ? (
              <div className={styles.missionCheer} role="status">
                <Sparkles size={15} aria-hidden="true" />
                <span>Bố mẹ đã đồng hành thật dịu dàng hôm nay!</span>
              </div>
            ) : null}
          </div>
        ) : (
          <div className={styles.incompleteBanner}>
            <p>Điền đủ thông tin ban đầu của con để mở Nhiệm vụ nhỏ hôm nay và theo dõi tiến độ.</p>
            {onOpenProfileEditor ? (
              <button
                type="button"
                className={styles.incompleteActionBtn}
                onClick={onOpenProfileEditor}
              >
                Nhập thông tin con
              </button>
            ) : null}
          </div>
        )}
      </section>
    </MotionConfig>
  );
}
