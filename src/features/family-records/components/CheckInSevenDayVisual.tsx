import { useMemo } from 'react';
import { Check, ChevronRight, ClipboardCopy, Sparkles, Stethoscope } from 'lucide-react';
import styles from '@/features/family-records/components/DailyCheckInCard.module.css';
import {
  SLEEP_REFERENCE_RANGES_MINUTES,
  type CheckInAgeContext,
} from '@/features/family-records/services/checkInAge';
import { getMoodZoneForEmotion } from '@/features/family-records/services/checkInForms';
import {
  computeGentleCheckInInsights,
  parseLocalDateKey,
  type ResolvedHistoryWindow,
} from '@/features/family-records/services/dailyCheckIns';
import { toLocalDateKey } from '@/features/family-records/services/recordsHelpers';
import type {
  BowelBristolGroup,
  CommunicationLevel,
  DailyCheckIn,
  DailyCheckInCategory,
  MealAmount,
  MoodZone,
} from '@/features/family-records/types/familyRecords.types';

const SHORT_WEEKDAYS = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'] as const;

const MEAL_AMOUNT_SCORE: Record<Exclude<MealAmount, 'unknown'>, number> = {
  zero: 0,
  up_to_quarter: 25,
  about_half: 50,
  about_three_quarters: 75,
  nearly_all: 90,
  all: 100,
};

const COMM_LEVEL_RANK: Record<CommunicationLevel, number> = {
  no_attempt: 0,
  preverbal: 1,
  single_word: 2,
  phrase_2_3: 3,
  short_sentence: 4,
};

const COMM_RANK_LABEL = ['–', 'M1', 'M2', 'M3', 'M4'] as const;

function getShortDayLabel(dateKey: string): { weekday: string; dayNum: string } {
  const parsed = parseLocalDateKey(dateKey);
  if (!parsed) {
    return { weekday: '', dayNum: dateKey.slice(-2) };
  }
  return {
    weekday: SHORT_WEEKDAYS[parsed.getDay()] ?? '',
    dayNum: String(parsed.getDate()).padStart(2, '0'),
  };
}

export function CheckInSevenDayVisual({
  entries,
  historyWindow,
  windowEndDate,
  activeFilter,
  ageContext,
  copied,
  onOpenSpecialistReport,
  onCopySpecialistReport,
}: {
  entries: readonly DailyCheckIn[];
  historyWindow: ResolvedHistoryWindow;
  windowEndDate: Date;
  activeFilter: DailyCheckInCategory | null;
  ageContext: CheckInAgeContext;
  copied: boolean;
  onOpenSpecialistReport: () => void;
  onCopySpecialistReport: () => void;
}) {
  const entriesByDate = useMemo(() => {
    const map = new Map<string, DailyCheckIn[]>();
    for (const dayKey of historyWindow.dayKeys) {
      map.set(dayKey, []);
    }
    for (const entry of entries) {
      const key = toLocalDateKey(entry.recordedAt);
      const list = map.get(key);
      if (list) {
        list.push(entry);
      }
    }
    return map;
  }, [entries, historyWindow.dayKeys]);

  const insights = useMemo(() => {
    const all = computeGentleCheckInInsights(entries, windowEndDate);
    if (!activeFilter) {
      return all;
    }
    return all.filter((item) => item.category === activeFilter);
  }, [activeFilter, entries, windowEndDate]);

  const sleepTargetBand =
    ageContext.status === 'in-range'
      ? SLEEP_REFERENCE_RANGES_MINUTES[ageContext.sleepReferenceBracket]
      : null;

  const chartTitle =
    activeFilter === 'sleep'
      ? 'Biểu đồ giấc ngủ 7 ngày (so với ngưỡng AASM)'
      : activeFilter === 'mood'
        ? 'Bản đồ vùng cảm xúc 7 ngày (Zones of Regulation)'
        : activeFilter === 'food'
          ? 'Nhịp lượng ăn trung bình 7 ngày'
          : activeFilter === 'bowel'
            ? 'Nhịp đi tiêu & Thang phân Bristol 7 ngày'
            : activeFilter === 'urination'
              ? 'Nhịp quan sát đi tiểu 7 ngày'
              : activeFilter === 'communication'
                ? 'Tiến trình bậc giao tiếp 7 ngày (M1–M4)'
                : 'Bức tranh sinh hoạt 7 ngày';

  return (
    <div className={styles.visualSection}>
      <section className={styles.visualCard} aria-label="Biểu đồ trực quan 7 ngày">
        <div className={styles.visualHeader}>
          <strong className={styles.visualTitle}>{chartTitle}</strong>
          {activeFilter === 'sleep' && sleepTargetBand ? (
            <span className={styles.visualMetaBadge}>Chuẩn: {sleepTargetBand.label}</span>
          ) : null}
        </div>

        <div className={styles.visualDayGrid}>
          {historyWindow.dayKeys.map((dateKey) => {
            const { weekday, dayNum } = getShortDayLabel(dateKey);
            const dayList = entriesByDate.get(dateKey) ?? [];

            if (activeFilter === 'sleep') {
              let latestTotalMin: number | null = null;
              let latestTime = -Infinity;
              for (const item of dayList) {
                if (
                  item.category === 'sleep' &&
                  item.sleep?.recordType === 'daily_total' &&
                  item.sleep.durationMinutes !== undefined
                ) {
                  const t = Date.parse(item.recordedAt);
                  if (t >= latestTime) {
                    latestTime = t;
                    latestTotalMin = item.sleep.durationMinutes;
                  }
                }
              }
              const pct =
                latestTotalMin !== null
                  ? Math.min(100, Math.round((latestTotalMin / 840) * 100))
                  : 0;
              const inBand =
                latestTotalMin !== null &&
                sleepTargetBand !== null &&
                latestTotalMin >= sleepTargetBand.minMinutes &&
                latestTotalMin <= sleepTargetBand.maxMinutes;
              return (
                <div key={dateKey} className={styles.visualDayCol}>
                  <div className={styles.visualBarWell}>
                    {sleepTargetBand ? (
                      <span
                        className={styles.visualTargetBand}
                        style={{
                          bottom: `${Math.round((sleepTargetBand.minMinutes / 840) * 100)}%`,
                          height: `${Math.round(
                            ((sleepTargetBand.maxMinutes - sleepTargetBand.minMinutes) / 840) * 100
                          )}%`,
                        }}
                        aria-hidden="true"
                      />
                    ) : null}
                    {latestTotalMin !== null ? (
                      <span
                        className={styles.visualBarFill}
                        data-tone={inBand ? 'ok' : 'sleep'}
                        style={{ height: `${Math.max(14, pct)}%` }}
                      />
                    ) : null}
                  </div>
                  <span className={styles.visualDayVal}>
                    {latestTotalMin !== null
                      ? `${Math.round((latestTotalMin / 60) * 10) / 10}g`
                      : '–'}
                  </span>
                  <span className={styles.visualDayLabel}>
                    {weekday} {dayNum}
                  </span>
                </div>
              );
            }

            if (activeFilter === 'mood') {
              const zones: MoodZone[] = [];
              for (const item of dayList) {
                if (item.category === 'mood' && item.mood) {
                  zones.push(getMoodZoneForEmotion(item.mood.emotion));
                }
              }
              return (
                <div key={dateKey} className={styles.visualDayCol}>
                  <div className={styles.visualDotCluster}>
                    {zones.length > 0 ? (
                      zones
                        .slice(0, 4)
                        .map((zone, idx) => (
                          <span
                            key={`${dateKey}-${zone}-${idx}`}
                            className={styles.visualZoneDot}
                            data-zone={zone}
                          />
                        ))
                    ) : (
                      <span className={styles.visualEmptyDash}>–</span>
                    )}
                  </div>
                  <span className={styles.visualDayLabel}>
                    {weekday} {dayNum}
                  </span>
                </div>
              );
            }

            if (activeFilter === 'food') {
              const scores: number[] = [];
              for (const item of dayList) {
                if (item.category === 'food' && item.meal && item.meal.amount !== 'unknown') {
                  scores.push(MEAL_AMOUNT_SCORE[item.meal.amount]);
                }
              }
              const avg =
                scores.length > 0
                  ? Math.round(scores.reduce((acc, v) => acc + v, 0) / scores.length)
                  : null;
              return (
                <div key={dateKey} className={styles.visualDayCol}>
                  <div className={styles.visualBarWell}>
                    {avg !== null ? (
                      <span
                        className={styles.visualBarFill}
                        data-tone="food"
                        style={{ height: `${Math.max(12, avg)}%` }}
                      />
                    ) : null}
                  </div>
                  <span className={styles.visualDayVal}>{avg !== null ? `${avg}%` : '–'}</span>
                  <span className={styles.visualDayLabel}>
                    {weekday} {dayNum}
                  </span>
                </div>
              );
            }

            if (activeFilter === 'bowel') {
              const bristolList: BowelBristolGroup[] = [];
              let passedCount = 0;
              for (const item of dayList) {
                if (item.category === 'bowel' && item.bowel?.status === 'passed') {
                  passedCount += 1;
                  if (item.bowel.bristolGroup) {
                    bristolList.push(item.bowel.bristolGroup);
                  }
                }
              }
              return (
                <div key={dateKey} className={styles.visualDayCol}>
                  <div className={styles.visualDotCluster}>
                    {bristolList.length > 0 ? (
                      bristolList
                        .slice(0, 3)
                        .map((group, idx) => (
                          <span
                            key={`${dateKey}-${group}-${idx}`}
                            className={styles.visualBristolDot}
                            data-bristol={group}
                          />
                        ))
                    ) : passedCount > 0 ? (
                      <span className={styles.visualMiniBadge}>{passedCount}</span>
                    ) : (
                      <span className={styles.visualEmptyDash}>–</span>
                    )}
                  </div>
                  <span className={styles.visualDayLabel}>
                    {weekday} {dayNum}
                  </span>
                </div>
              );
            }

            if (activeFilter === 'urination') {
              const count = dayList.filter(
                (item) => item.category === 'urination' && item.urination?.status === 'urinated'
              ).length;
              return (
                <div key={dateKey} className={styles.visualDayCol}>
                  <div className={styles.visualDotCluster}>
                    {count > 0 ? (
                      <span className={styles.visualMiniBadge} data-tone="urination">
                        {count}
                      </span>
                    ) : (
                      <span className={styles.visualEmptyDash}>–</span>
                    )}
                  </div>
                  <span className={styles.visualDayLabel}>
                    {weekday} {dayNum}
                  </span>
                </div>
              );
            }

            if (activeFilter === 'communication') {
              let bestRank = 0;
              for (const item of dayList) {
                if (item.category === 'communication' && item.communication) {
                  bestRank = Math.max(bestRank, COMM_LEVEL_RANK[item.communication.level]);
                }
              }
              return (
                <div key={dateKey} className={styles.visualDayCol}>
                  <div className={styles.visualDotCluster}>
                    {bestRank > 0 ? (
                      <span className={styles.visualMiniBadge} data-tone="communication">
                        {COMM_RANK_LABEL[bestRank]}
                      </span>
                    ) : (
                      <span className={styles.visualEmptyDash}>–</span>
                    )}
                  </div>
                  <span className={styles.visualDayLabel}>
                    {weekday} {dayNum}
                  </span>
                </div>
              );
            }

            // Default "Tất cả": show active category dots for each day
            const presentCats = (
              ['food', 'sleep', 'urination', 'bowel', 'mood', 'communication'] as const
            ).filter((cat) => dayList.some((entry) => entry.category === cat));

            return (
              <div key={dateKey} className={styles.visualDayCol}>
                <div className={styles.visualDotCluster}>
                  {presentCats.length > 0 ? (
                    presentCats.map((cat) => (
                      <span key={cat} className={styles.dayDot} data-category={cat} />
                    ))
                  ) : (
                    <span className={styles.visualEmptyDash}>–</span>
                  )}
                </div>
                <span className={styles.visualDayLabel}>
                  {weekday} {dayNum}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {insights.length > 0 ? (
        <div className={styles.insightsStack} role="region" aria-label="Gợi ý dịu theo dõi 7 ngày">
          {insights.map((insight) => (
            <div key={insight.id} className={styles.insightCard} data-tone={insight.tone}>
              <span className={styles.insightIcon} aria-hidden="true">
                <Sparkles size={15} />
              </span>
              <div className={styles.insightCopy}>
                <strong>{insight.title}</strong>
                <p>{insight.detail}</p>
              </div>
            </div>
          ))}
        </div>
      ) : null}

      <div className={styles.specialistCard}>
        <button
          type="button"
          className={styles.specialistCardMain}
          onClick={onOpenSpecialistReport}
        >
          <span className={styles.specialistCardOrb} aria-hidden="true">
            <Stethoscope size={17} />
          </span>
          <span className={styles.specialistCardCopy}>
            <strong>Tóm tắt 7 ngày gửi chuyên viên</strong>
            <small>Xem phiếu 5 mục chuẩn lâm sàng</small>
          </span>
          <ChevronRight size={16} className={styles.specialistCardChevron} aria-hidden="true" />
        </button>
        <button
          type="button"
          className={styles.specialistCopyBtn}
          data-copied={copied ? 'true' : undefined}
          onClick={onCopySpecialistReport}
        >
          {copied ? (
            <>
              <Check size={14} strokeWidth={3} aria-hidden="true" />
              <span>Đã sao chép</span>
            </>
          ) : (
            <>
              <ClipboardCopy size={14} aria-hidden="true" />
              <span>Sao chép</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
