import type { ActivitySessionLog } from '@/features/activities';
import {
  resolveDefaultTrailingWindow,
  summarizeBowelCheckIns,
  summarizeCommunicationCheckIns,
  toLocalDateKey,
  type DailyCheckIn,
} from '@/features/family-records';
import { getRoadmapStartDate, getRoadmapWeek, type TimetableTask } from '@/features/roadmap';

export type ParentMicroMissionId = 'checkin-today' | 'mindful-pause' | 'connect-play';

export type DashboardCheckInTileKey = 'food' | 'sleep' | 'toileting' | 'mood' | 'communication';

export interface ParentMicroMissionsState {
  dateKey: string;
  completedIds: ParentMicroMissionId[];
  dismissedAutoIds?: ParentMicroMissionId[];
}

export interface ParentMicroMissionItem {
  id: ParentMicroMissionId;
  title: string;
  subtitle: string;
  completed: boolean;
  autoCompleted: boolean;
  autoEligible: boolean;
}

export interface WeeklyDashboardInput {
  childName?: string;
  tasks: readonly TimetableTask[];
  roadmapStartDate?: string;
  activityLogs: readonly ActivitySessionLog[];
  dailyCheckIns: readonly DailyCheckIn[];
  materialLastOpenedAt?: Record<string, string>;
  microMissions?: ParentMicroMissionsState;
  now?: Date;
}

export interface WeeklyDashboardSummary {
  todayKey: string;
  rangeLabel: string;
  weekNumber: number;
  practiceCount: number;
  scheduledCompletedCount: number;
  scheduledTotalCount: number;
  checkInDaysCount: number;
  checkInTotalCount: number;
  todayCheckInTiles: DashboardCheckInTileKey[];
  independentRate: number | null;
  independentCount: number;
  evaluatedLogsCount: number;
  communicationCount: number;
  spontaneousCommCount: number;
  bristolNormalCount: number;
  avgSleepHours: number | null;
  missions: ParentMicroMissionItem[];
  completedMissionsCount: number;
  encouragementLine: string;
}

function mapCheckInCategoryToTile(category: DailyCheckIn['category']): DashboardCheckInTileKey {
  if (category === 'urination' || category === 'bowel') {
    return 'toileting';
  }
  return category;
}

const VALID_MISSION_IDS = new Set<ParentMicroMissionId>([
  'checkin-today',
  'mindful-pause',
  'connect-play',
]);

export function normalizeParentMicroMissionsState(
  raw: unknown
): ParentMicroMissionsState | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return undefined;
  }
  const obj = raw as Record<string, unknown>;
  if (typeof obj.dateKey !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(obj.dateKey)) {
    return undefined;
  }
  const filterValid = (val: unknown): ParentMicroMissionId[] =>
    Array.isArray(val)
      ? Array.from(
          new Set(
            val.filter(
              (item): item is ParentMicroMissionId =>
                typeof item === 'string' && VALID_MISSION_IDS.has(item as ParentMicroMissionId)
            )
          )
        )
      : [];

  return {
    dateKey: obj.dateKey,
    completedIds: filterValid(obj.completedIds),
    dismissedAutoIds: filterValid(obj.dismissedAutoIds),
  };
}

export function toggleMicroMissionState(
  prev: ParentMicroMissionsState | undefined,
  missionId: ParentMicroMissionId,
  isCurrentlyCompleted: boolean,
  isAutoEligible: boolean,
  todayKey: string
): ParentMicroMissionsState {
  const baseCompleted =
    prev && prev.dateKey === todayKey ? [...prev.completedIds] : ([] as ParentMicroMissionId[]);
  const baseDismissed =
    prev && prev.dateKey === todayKey && prev.dismissedAutoIds
      ? [...prev.dismissedAutoIds]
      : ([] as ParentMicroMissionId[]);

  if (isAutoEligible) {
    if (isCurrentlyCompleted) {
      return {
        dateKey: todayKey,
        completedIds: baseCompleted.filter((id) => id !== missionId),
        dismissedAutoIds: Array.from(new Set([...baseDismissed, missionId])),
      };
    }
    return {
      dateKey: todayKey,
      completedIds: Array.from(new Set([...baseCompleted, missionId])),
      dismissedAutoIds: baseDismissed.filter((id) => id !== missionId),
    };
  }

  return {
    dateKey: todayKey,
    completedIds: isCurrentlyCompleted
      ? baseCompleted.filter((id) => id !== missionId)
      : Array.from(new Set([...baseCompleted, missionId])),
    dismissedAutoIds: baseDismissed,
  };
}

export function buildWeeklyParentDashboard({
  childName,
  tasks,
  roadmapStartDate,
  activityLogs,
  dailyCheckIns,
  materialLastOpenedAt,
  microMissions,
  now = new Date(),
}: WeeklyDashboardInput): WeeklyDashboardSummary {
  const todayKey = toLocalDateKey(now);
  const windowInfo = resolveDefaultTrailingWindow(now);
  const windowDaySet = new Set(windowInfo.dayKeys);

  const effectiveStart = roadmapStartDate || getRoadmapStartDate(now);
  const rawWeek = getRoadmapWeek(effectiveStart, now);
  const weekNumber = Math.max(1, rawWeek);

  // 1. Practice & Roadmap Tasks in this week
  const weekTasks = tasks.filter((task) => task.weekNumber === weekNumber);
  const scheduledTotalCount = weekTasks.length;
  const scheduledCompletedCount = weekTasks.filter((task) => task.completed).length;

  const recentLogs = activityLogs.filter((log) =>
    windowDaySet.has(toLocalDateKey(log.completedAt))
  );
  const practiceCount = recentLogs.length;

  // 2. Check-ins across 7-day rolling window & today's tile dots
  const recentCheckIns = dailyCheckIns.filter((entry) =>
    windowDaySet.has(toLocalDateKey(entry.recordedAt))
  );
  const checkInDays = new Set(recentCheckIns.map((entry) => toLocalDateKey(entry.recordedAt)));
  const checkInDaysCount = checkInDays.size;
  const checkInTotalCount = recentCheckIns.length;

  const todayCheckInTileSet = new Set<DashboardCheckInTileKey>();
  let hasCheckInToday = false;
  for (const entry of recentCheckIns) {
    if (toLocalDateKey(entry.recordedAt) === todayKey) {
      hasCheckInToday = true;
      todayCheckInTileSet.add(mapCheckInCategoryToTile(entry.category));
    }
  }
  const tileOrder: readonly DashboardCheckInTileKey[] = [
    'food',
    'sleep',
    'toileting',
    'mood',
    'communication',
  ];
  const todayCheckInTiles = tileOrder.filter((tile) => todayCheckInTileSet.has(tile));

  // 3. Independence breakdown (from 7-day logs)
  const evaluatedLogsCount = recentLogs.length;
  const independentCount = recentLogs.filter((log) => log.supportLevel === 'independent').length;
  const independentRate =
    evaluatedLogsCount > 0 ? Math.round((independentCount / evaluatedLogsCount) * 100) : null;

  // 4. Communication & Rhythm (Bristol 3-4 / Sleep average)
  const commSummary = summarizeCommunicationCheckIns(dailyCheckIns, now);
  const bowelSummary = summarizeBowelCheckIns(dailyCheckIns, now);
  const latestDailySleepMinutes = new Map<string, { time: number; minutes: number }>();
  for (const entry of recentCheckIns) {
    if (
      entry.category === 'sleep' &&
      entry.sleep?.recordType === 'daily_total' &&
      typeof entry.sleep.durationMinutes === 'number'
    ) {
      const dateKey = toLocalDateKey(entry.recordedAt);
      const time = Date.parse(entry.recordedAt);
      const prev = latestDailySleepMinutes.get(dateKey);
      if (!prev || time >= prev.time) {
        latestDailySleepMinutes.set(dateKey, { time, minutes: entry.sleep.durationMinutes });
      }
    }
  }
  const sleepValues = Array.from(latestDailySleepMinutes.values()).map((v) => v.minutes);
  const avgSleepHours =
    sleepValues.length > 0
      ? Math.round((sleepValues.reduce((sum, m) => sum + m, 0) / sleepValues.length / 60) * 10) / 10
      : null;

  // 5. Today's 3 micro-missions (auto-detected + persisted per dateKey)
  const hasPlayedToday = recentLogs.some((log) => toLocalDateKey(log.completedAt) === todayKey);
  const hasStudiedToday = Boolean(
    materialLastOpenedAt &&
    Object.values(materialLastOpenedAt).some((iso) => toLocalDateKey(iso) === todayKey)
  );
  const hasConnectedToday = hasPlayedToday || hasStudiedToday;

  const activeSaved = microMissions && microMissions.dateKey === todayKey ? microMissions : null;
  const manualSet = new Set<ParentMicroMissionId>(activeSaved?.completedIds ?? []);
  const dismissedSet = new Set<ParentMicroMissionId>(activeSaved?.dismissedAutoIds ?? []);

  const resolveMission = (
    id: ParentMicroMissionId,
    title: string,
    subtitle: string,
    autoEligible: boolean
  ): ParentMicroMissionItem => {
    const autoCompleted = autoEligible && !dismissedSet.has(id);
    const completed = autoCompleted || manualSet.has(id);
    return { id, title, subtitle, completed, autoCompleted, autoEligible };
  };

  const missions: ParentMicroMissionItem[] = [
    resolveMission(
      'checkin-today',
      'Ghi nhanh 1 sinh hoạt hôm nay',
      hasCheckInToday
        ? 'Đã ghi nhận hôm nay • +1 nhịp đều'
        : 'Ăn uống, ngủ, vệ sinh hoặc giao tiếp',
      hasCheckInToday
    ),
    resolveMission(
      'mindful-pause',
      'Đợi 5 giây cho con tự mở lời',
      'Cho con thêm khoảng lặng để nhìn mắt hoặc chỉ tay',
      false
    ),
    resolveMission(
      'connect-play',
      'Chơi 1 buổi hoặc đọc 1 bài ngắn',
      hasConnectedToday ? 'Đã tương tác cùng con hôm nay' : 'Chỉ cần 5–10 phút nhẹ nhàng bên con',
      hasConnectedToday
    ),
  ];

  const completedMissionsCount = missions.filter((m) => m.completed).length;
  const trimmedName = childName?.trim();
  const targetChild = trimmedName ? trimmedName : 'con';

  let encouragementLine: string;
  if (checkInDaysCount > 0 || practiceCount > 0) {
    encouragementLine = `Tuần này bạn đã ghi nhanh ${checkInDaysCount} ngày và đồng hành ${practiceCount} buổi cùng ${targetChild}. Bạn đang làm rất tốt rồi.`;
  } else {
    encouragementLine = `Chỉ cần hít thở chậm 1 phút cũng là cách chăm sóc chính mình để đồng hành bình an cùng ${targetChild}.`;
  }

  return {
    todayKey,
    rangeLabel: windowInfo.rangeLabel,
    weekNumber,
    practiceCount,
    scheduledCompletedCount,
    scheduledTotalCount,
    checkInDaysCount,
    checkInTotalCount,
    todayCheckInTiles,
    independentRate,
    independentCount,
    evaluatedLogsCount,
    communicationCount: commSummary.totalCount,
    spontaneousCommCount: commSummary.spontaneousCount,
    bristolNormalCount: bowelSummary.bristolCounts.normal_3_4,
    avgSleepHours,
    missions,
    completedMissionsCount,
    encouragementLine,
  };
}
