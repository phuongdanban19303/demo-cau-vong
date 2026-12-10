import { useState } from 'react';
import {
  Activity,
  BarChart3,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ClipboardList,
  Edit3,
  Sparkles,
  Star,
} from 'lucide-react';
import {
  getSupportLevelLabel,
  type ActivitySessionLog,
  type SupportLevel,
} from '@/features/activities';
import { PROBLEM_DOMAINS, type ProblemId } from '@/features/assessment';
import type { DailyCheckIn } from '@/features/family-records';
import type { StarTransaction } from '@/features/rewards';
import { THREE_LEVEL_OPTIONS, type TimetableTask } from '@/features/roadmap';
import type { BehaviorObservation } from '@/types/care';
import { AnimatedSceneBanner, Badge, Button, Card, ImeInput, Modal } from '@/components/ui';
import { formatCompactLogTimestamp, SUPPORT_BADGE_TONE } from '../services/logFormatting';
import {
  buildSymptomProgressSummaries,
  buildThreeLevelBreakdown,
  filterLogsByTimeRange,
  filterTasksByTimeRange,
  type ProgressTimeRangeFilter,
} from '../services/progressCalculator';
import { buildSkillMasterySummary } from '../services/skillMastery';
import { SkillMasteryMap } from './SkillMasteryMap';

export interface ProgressViewProps {
  childName?: string;
  selectedProblemIds?: ProblemId[];
  observedSymptoms?: string[];
  stars: number;
  completedTasksCount: number;
  totalTasksCount: number;
  tasks?: TimetableTask[];
  roadmapStartDate?: string;
  activityLogs?: ActivitySessionLog[];
  dailyCheckIns?: DailyCheckIn[];
  completedSocialStoryIds?: string[];
  starTransactions?: StarTransaction[];
  behaviorObservations?: BehaviorObservation[];
  abcIncidentsCount?: number;
  todayAbcCount?: number;
  vocalNotesCount?: number;
  confirmedNoIncidentToday?: boolean;
  onAddBehaviorObservation?: (observation: BehaviorObservation) => void;
  onUpdateActivityLog?: (log: ActivitySessionLog) => void;
  onSeedMultiWeekDemo?: () => void;
  onOpenSurveySetup?: () => void;
  onBack?: () => void;
  onResetDemo?: () => void;
  onReassess?: () => void;
  onOpenJournal?: () => void;
  onOpenProfile?: () => void;
}

const DEFAULT_LOG_PREVIEW = 3;
const COMPACT_LOG_LIMIT = 8;

function formatShortDay(ms: number): string {
  const d = new Date(ms);
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  return `${dd}/${mm}`;
}

function buildRangeCaption(
  range: ProgressTimeRangeFilter,
  filteredCount: number,
  totalCount: number,
  filteredTasksCount: number,
  totalTasksCount: number
): string {
  const nowMs = Date.now();
  const dayMs = 86_400_000;
  if (range === 'week') {
    const startLabel = formatShortDay(nowMs - 6 * dayMs);
    const endLabel = formatShortDay(nowMs);
    const taskPart =
      totalTasksCount > 0 ? ` • ${filteredTasksCount}/${totalTasksCount} việc lịch` : '';
    return `7 ngày qua (${startLabel}–${endLabel}) • ${filteredCount}/${totalCount} buổi tập${taskPart}`;
  }
  if (range === 'month') {
    const startLabel = formatShortDay(nowMs - 29 * dayMs);
    const endLabel = formatShortDay(nowMs);
    return `30 ngày qua (${startLabel}–${endLabel}) • ${filteredCount}/${totalCount} buổi tập`;
  }
  return `Toàn bộ hành trình • ${totalCount} buổi tập`;
}

function getLevelMeta(level: SupportLevel) {
  return THREE_LEVEL_OPTIONS.find((opt) => opt.value === level) ?? THREE_LEVEL_OPTIONS[1]!;
}

/**
 * Streamlined parent progress dashboard focused on:
 * 1) Week/Month time filter, 2) 3 clear KPIs & 3-level breakdown, 3) Direct analysis of child symptoms,
 * and 4) Compact editable activity journal rendering summaryText + stepSummaries.
 */
export function ProgressView({
  childName,
  selectedProblemIds = [],
  observedSymptoms = [],
  stars,
  tasks = [],
  roadmapStartDate,
  activityLogs = [],
  dailyCheckIns = [],
  completedSocialStoryIds = [],
  onUpdateActivityLog,
  onOpenSurveySetup,
  onReassess,
}: ProgressViewProps) {
  const [timeRange, setTimeRange] = useState<ProgressTimeRangeFilter>('all');
  const [showPendingSymptoms, setShowPendingSymptoms] = useState(false);
  const [showAllLogs, setShowAllLogs] = useState(false);
  const [editingLog, setEditingLog] = useState<ActivitySessionLog | null>(null);
  const [editLevel, setEditLevel] = useState<SupportLevel>('prompted');
  const [editNote, setEditNote] = useState('');

  const sortedAllLogs = [...activityLogs].sort(
    (a, b) =>
      Date.parse(b.confirmedAt ?? b.completedAt) - Date.parse(a.confirmedAt ?? a.completedAt)
  );
  const sortedLogs = filterLogsByTimeRange(sortedAllLogs, timeRange);
  const filteredTasks = filterTasksByTimeRange(tasks, timeRange, roadmapStartDate);
  const filteredCheckIns =
    timeRange === 'all'
      ? dailyCheckIns
      : dailyCheckIns.filter((ci) => {
          const days = timeRange === 'week' ? 7 : 30;
          const cutoff = Date.now() - days * 86_400_000;
          const ts = Date.parse(ci.recordedAt);
          return Number.isFinite(ts) && ts >= cutoff;
        });
  const breakdown = buildThreeLevelBreakdown(sortedLogs);
  const skillMastery = buildSkillMasterySummary({
    activityLogs: sortedLogs,
    tasks: filteredTasks,
    dailyCheckIns: filteredCheckIns,
    completedSocialStoryIds,
    roadmapStartDate,
  });
  const rangeCaption = buildRangeCaption(
    timeRange,
    sortedLogs.length,
    sortedAllLogs.length,
    filteredTasks.length,
    tasks.length
  );
  const symptomSummaries = buildSymptomProgressSummaries({
    symptoms: observedSymptoms,
    selectedProblemIds,
    logs: sortedLogs,
    tasks,
  });

  const independentLogs = sortedLogs.filter((l) => l.supportLevel === 'independent');
  const promptedLogs = sortedLogs.filter((l) => l.supportLevel === 'prompted');
  const notDoneLogs = sortedLogs.filter(
    (l) => l.supportLevel !== 'independent' && l.supportLevel !== 'prompted'
  );

  const getSymptomTotal = (s: (typeof symptomSummaries)[number]) =>
    s.independentCount + s.promptedCount + s.notDoneCount;

  const evaluatedSymptoms = symptomSummaries.filter((s) => getSymptomTotal(s) > 0);
  const pendingSymptoms = symptomSummaries.filter((s) => getSymptomTotal(s) === 0);

  const uniqueTitles = (logs: ActivitySessionLog[], limit = 2) =>
    Array.from(new Set(logs.map((l) => l.activityTitle))).slice(0, limit);

  const independentHighlights = uniqueTitles(independentLogs);
  const promptedHighlights = uniqueTitles(promptedLogs);
  const notDoneHighlights = uniqueTitles(notDoneLogs);
  const positiveCount = breakdown.independentCount + breakdown.promptedCount;
  const positiveRate =
    breakdown.total > 0 ? Math.round((positiveCount / breakdown.total) * 100) : null;

  const independentWidth =
    breakdown.total > 0 ? Math.round((breakdown.independentCount / breakdown.total) * 100) : 0;
  const promptedWidth =
    breakdown.total > 0 ? Math.round((breakdown.promptedCount / breakdown.total) * 100) : 0;
  const notDoneWidth =
    breakdown.total > 0 ? Math.max(0, 100 - independentWidth - promptedWidth) : 0;

  return (
    <section aria-label="Đánh giá tiến bộ và báo cáo tổng quan" className="progress-view-stack">
      <Card className="progress-hero-banner">
        <div className="progress-header__title" style={{ flex: 1, minWidth: 0 }}>
          <h2>
            <BarChart3 size={20} aria-hidden="true" />
            Tiến bộ của con
          </h2>
          <p className="progress-header__sub">
            Tổng hợp 3 mức độ hiệu quả trực tiếp theo các biểu hiện đang theo dõi.
          </p>
        </div>
        <AnimatedSceneBanner scene="progress" compact />
      </Card>

      <div className="progress-range-bar" role="group" aria-label="Lọc tiến bộ theo tuần và tháng">
        <button
          type="button"
          aria-pressed={timeRange === 'all'}
          className={`progress-range-btn ${timeRange === 'all' ? 'is-active' : ''}`}
          onClick={() => setTimeRange('all')}
        >
          Tất cả
        </button>
        <button
          type="button"
          aria-pressed={timeRange === 'week'}
          className={`progress-range-btn ${timeRange === 'week' ? 'is-active' : ''}`}
          onClick={() => setTimeRange('week')}
        >
          Theo tuần
        </button>
        <button
          type="button"
          aria-pressed={timeRange === 'month'}
          className={`progress-range-btn ${timeRange === 'month' ? 'is-active' : ''}`}
          onClick={() => setTimeRange('month')}
        >
          Theo tháng
        </button>
      </div>
      <p className="progress-range-caption" aria-live="polite">
        {rangeCaption}
      </p>

      <div className="progress-kpi-grid progress-kpi-grid--3">
        <Card className="progress-kpi-card progress-kpi-card--compact">
          <div className="progress-kpi-card__head">
            <h3>Buổi đã tập</h3>
            <CheckCircle2 size={15} color="#0284c7" aria-hidden="true" />
          </div>
          <strong className="kpi-value progress-kpi-val" style={{ color: 'var(--accent-primary)' }}>
            {breakdown.total}
          </strong>
          <span className="progress-kpi-sub">Lần đánh giá</span>
        </Card>

        <Card className="progress-kpi-card progress-kpi-card--compact">
          <div className="progress-kpi-card__head">
            <h3>Chủ động tốt</h3>
            <Sparkles size={15} color="#059669" aria-hidden="true" />
          </div>
          <strong className="kpi-value progress-kpi-val" style={{ color: '#059669' }}>
            {breakdown.independentRate === null ? '—' : `${breakdown.independentRate}%`}
          </strong>
          <span className="progress-kpi-sub">
            {breakdown.independentCount}/{breakdown.total} buổi
          </span>
        </Card>

        <Card className="progress-kpi-card progress-kpi-card--compact">
          <div className="progress-kpi-card__head">
            <h3>Số sao</h3>
            <Star size={15} color="#d97706" aria-hidden="true" />
          </div>
          <strong className="kpi-value progress-kpi-val" style={{ color: 'var(--accent-warning)' }}>
            {stars} ⭐
          </strong>
          <span className="progress-kpi-sub">Ví khích lệ</span>
        </Card>
      </div>

      <SkillMasteryMap childName={childName} summary={skillMastery} onReassess={onReassess} />

      <Card className="progress-section-card">
        <div className="progress-card-head">
          <h3>Phân bổ 3 mức độ hiệu quả</h3>
          <Badge tone="info">{breakdown.total} buổi</Badge>
        </div>

        <div className="eval-progress-track" aria-hidden="true">
          <div
            className="eval-progress-seg eval-progress-seg--ind"
            style={{ width: `${independentWidth}%` }}
          />
          <div
            className="eval-progress-seg eval-progress-seg--sup"
            style={{ width: `${promptedWidth}%` }}
          />
          <div
            className="eval-progress-seg eval-progress-seg--notyet"
            style={{ width: `${notDoneWidth}%` }}
          />
        </div>

        <div className="progress-three-level-legend">
          <Badge tone="success">Con chủ động tốt: {breakdown.independentCount}</Badge>
          <Badge tone="warning">Làm cùng bố mẹ: {breakdown.promptedCount}</Badge>
          <Badge tone="neutral">Còn khó / Chưa hợp tác: {breakdown.notDoneCount}</Badge>
        </div>

        <div className="progress-insight-box" aria-label="Tóm tắt con đã tiến bộ như thế nào">
          {breakdown.total === 0 ? (
            <p className="progress-insight-empty">
              Chưa có buổi đánh giá trong khoảng lọc này. Hãy đánh giá 1 buổi tập để xem chi tiết
              tiến bộ của con.
            </p>
          ) : (
            <>
              <p className="progress-insight-lead">
                Con hợp tác tốt{' '}
                <strong>
                  {positiveCount}/{breakdown.total} buổi
                </strong>{' '}
                ({positiveRate}%) — trong đó <strong>{breakdown.independentCount} buổi</strong> con
                tự chủ động.
              </p>
              <ul className="progress-insight-list">
                {independentHighlights.length > 0 ? (
                  <li>
                    <span className="progress-insight-tag progress-insight-tag--good">
                      Tự làm được:
                    </span>{' '}
                    {independentHighlights.join(', ')}
                  </li>
                ) : null}
                {promptedHighlights.length > 0 ? (
                  <li>
                    <span className="progress-insight-tag progress-insight-tag--mid">
                      Đang tiến bộ cùng bố mẹ:
                    </span>{' '}
                    {promptedHighlights.join(', ')}
                  </li>
                ) : null}
                {notDoneHighlights.length > 0 ? (
                  <li>
                    <span className="progress-insight-tag progress-insight-tag--low">
                      Cần hỗ trợ thêm:
                    </span>{' '}
                    {notDoneHighlights.join(', ')}
                  </li>
                ) : null}
              </ul>
            </>
          )}
        </div>
      </Card>

      <section aria-label="Phân tích theo biểu hiện của con">
        <Card className="progress-section-card">
          <div className="progress-card-head progress-card-head--tight">
            <h3 className="progress-section-title">
              <Activity size={17} color="#059669" aria-hidden="true" />
              Phân tích theo biểu hiện của con
            </h3>
            {onOpenSurveySetup ? (
              <Button variant="secondary" className="roadmap-mini-btn" onClick={onOpenSurveySetup}>
                Chọn lại biểu hiện
              </Button>
            ) : null}
          </div>

          {symptomSummaries.length === 0 ? (
            <div className="mobile-empty-box">
              <p className="progress-empty-note">
                Chưa chọn biểu hiện cần theo dõi. Hãy chọn biểu hiện ở Lịch học để xem phân tích.
              </p>
              {onOpenSurveySetup ? (
                <Button variant="secondary" onClick={onOpenSurveySetup}>
                  Chọn biểu hiện
                </Button>
              ) : null}
            </div>
          ) : (
            <>
              {evaluatedSymptoms.length > 0 ? (
                <div className="progress-symptom-grid">
                  {evaluatedSymptoms.map((item) => {
                    const domain = PROBLEM_DOMAINS.find((d) => d.id === item.problemId);
                    return (
                      <article
                        key={item.key}
                        className={`progress-symptom-card domain-${item.problemId}`}
                      >
                        <div className="progress-stage-row__head">
                          <strong className="progress-symptom-title">{item.label}</strong>
                          <Badge tone="neutral">{domain?.shortTitle ?? item.domainTitle}</Badge>
                        </div>
                        <div className="progress-symptom-counts">
                          <Badge tone="success">Chủ động: {item.independentCount}</Badge>
                          <Badge tone="warning">Cùng bố mẹ: {item.promptedCount}</Badge>
                          <Badge tone="neutral">Còn khó: {item.notDoneCount}</Badge>
                        </div>
                        <p className="progress-symptom-conclusion">{item.conclusion}</p>
                      </article>
                    );
                  })}
                </div>
              ) : null}

              {pendingSymptoms.length > 0 ? (
                evaluatedSymptoms.length === 0 ? (
                  <div className="progress-pending-wrap">
                    <p className="progress-pending-caption">
                      Chưa có buổi đánh giá ({pendingSymptoms.length} biểu hiện đang theo dõi)
                    </p>
                    <div className="progress-pending-chips" aria-label="Biểu hiện đang theo dõi">
                      {pendingSymptoms.map((item) => {
                        const domain = PROBLEM_DOMAINS.find((d) => d.id === item.problemId);
                        return (
                          <span key={item.key} className="progress-pending-chip">
                            <strong>{item.label}</strong>
                            <small>{domain?.shortTitle ?? item.domainTitle}</small>
                          </span>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  <div className="progress-pending-wrap">
                    <button
                      type="button"
                      className="progress-pending-toggle"
                      aria-expanded={showPendingSymptoms}
                      onClick={() => setShowPendingSymptoms((prev) => !prev)}
                    >
                      <span>Chưa có buổi đánh giá ({pendingSymptoms.length} biểu hiện)</span>
                      {showPendingSymptoms ? (
                        <ChevronUp size={15} aria-hidden="true" />
                      ) : (
                        <ChevronDown size={15} aria-hidden="true" />
                      )}
                    </button>
                    {showPendingSymptoms ? (
                      <div className="progress-pending-chips">
                        {pendingSymptoms.map((item) => {
                          const domain = PROBLEM_DOMAINS.find((d) => d.id === item.problemId);
                          return (
                            <span key={item.key} className="progress-pending-chip">
                              <strong>{item.label}</strong>
                              <small>{domain?.shortTitle ?? item.domainTitle}</small>
                            </span>
                          );
                        })}
                      </div>
                    ) : null}
                  </div>
                )
              ) : null}
            </>
          )}
        </Card>
      </section>

      <section aria-label="Nhật ký thực hành tại nhà">
        <Card className="progress-section-card">
          <div className="progress-card-head progress-card-head--tight">
            <h3 className="progress-section-title">
              <ClipboardList size={17} color="#0284c7" aria-hidden="true" />
              Nhật ký gần đây ({sortedLogs.length} buổi)
            </h3>
          </div>

          {sortedLogs.length === 0 ? (
            <p className="progress-empty-note">Chưa có buổi tập nào được đánh giá.</p>
          ) : (
            (() => {
              const cappedLogs = sortedLogs.slice(0, COMPACT_LOG_LIMIT);
              const visibleLogs = showAllLogs
                ? cappedLogs
                : cappedLogs.slice(0, DEFAULT_LOG_PREVIEW);
              const hiddenLogsCount = Math.max(0, cappedLogs.length - DEFAULT_LOG_PREVIEW);

              return (
                <>
                  <div className="progress-log-list">
                    {visibleLogs.map((log) => {
                      const meta = getLevelMeta(log.supportLevel);
                      const summaryLine = log.summaryText?.trim();
                      const noteLine = log.note?.trim();
                      const hasMeaningfulSummary = Boolean(
                        summaryLine && summaryLine !== meta.label
                      );
                      const showNote = Boolean(
                        noteLine && (!hasMeaningfulSummary || !summaryLine!.includes(noteLine))
                      );

                      return (
                        <article key={log.id} className="progress-simple-log">
                          <div className="progress-simple-log__top">
                            <strong className="progress-simple-log__title">
                              {log.activityTitle}
                            </strong>
                            <div className="progress-simple-log__actions">
                              <span className="progress-simple-log__time">
                                {formatCompactLogTimestamp(log.confirmedAt ?? log.completedAt)}
                              </span>
                              {onUpdateActivityLog ? (
                                <Button
                                  variant="secondary"
                                  className="progress-log-edit-btn"
                                  aria-label={`Sửa mức đánh giá: ${log.activityTitle}`}
                                  onClick={() => {
                                    setEditingLog(log);
                                    setEditLevel(log.supportLevel);
                                    setEditNote(log.note ?? '');
                                  }}
                                >
                                  <Edit3 size={12} aria-hidden="true" />
                                  Sửa
                                </Button>
                              ) : null}
                            </div>
                          </div>

                          <div className="progress-simple-log__meta-row">
                            <Badge tone={meta.tone}>{meta.label}</Badge>
                            {hasMeaningfulSummary ? (
                              <span className="progress-simple-log__detail">{summaryLine}</span>
                            ) : null}
                            {showNote ? (
                              <span className="progress-simple-log__detail">{noteLine}</span>
                            ) : null}
                          </div>

                          {log.stepSummaries && log.stepSummaries.length > 0 ? (
                            <div className="activity-step-summary-list progress-simple-log__steps">
                              {log.stepSummaries.map((step) => (
                                <Badge key={step.id} tone={SUPPORT_BADGE_TONE[step.supportLevel]}>
                                  {step.label}: {getSupportLevelLabel(step.supportLevel)}
                                </Badge>
                              ))}
                            </div>
                          ) : null}
                        </article>
                      );
                    })}
                  </div>

                  {hiddenLogsCount > 0 ? (
                    <button
                      type="button"
                      className="progress-log-toggle"
                      aria-expanded={showAllLogs}
                      onClick={() => setShowAllLogs((prev) => !prev)}
                    >
                      <span>{showAllLogs ? 'Thu gọn' : `Xem thêm (${hiddenLogsCount} buổi)`}</span>
                      {showAllLogs ? (
                        <ChevronUp size={15} aria-hidden="true" />
                      ) : (
                        <ChevronDown size={15} aria-hidden="true" />
                      )}
                    </button>
                  ) : null}
                </>
              );
            })()
          )}
        </Card>
      </section>

      <Modal
        isOpen={Boolean(editingLog && onUpdateActivityLog)}
        variant="sheet"
        title={editingLog ? `Sửa mức đánh giá: ${editingLog.activityTitle}` : 'Sửa mức đánh giá'}
        onClose={() => setEditingLog(null)}
      >
        {editingLog && onUpdateActivityLog ? (
          <div className="mobile-stack">
            <div className="eval-three-levels" role="group" aria-label="Chọn mức độ">
              {THREE_LEVEL_OPTIONS.map((opt) => {
                const active = editLevel === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    aria-pressed={active}
                    className={`eval-level-btn eval-level-btn--${opt.value} ${
                      active ? 'eval-level-btn--active' : ''
                    }`}
                    onClick={() => setEditLevel(opt.value)}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
            <label className="activity-log-field">
              <span className="activity-log-field__label">Ghi chú ngắn (tùy chọn)</span>
              <ImeInput
                type="text"
                className="activity-note-input"
                value={editNote}
                onValueChange={setEditNote}
              />
            </label>
            <div className="obs-form-actions">
              <Button variant="secondary" onClick={() => setEditingLog(null)}>
                Đóng
              </Button>
              <Button
                onClick={() => {
                  const meta = getLevelMeta(editLevel);
                  const trimmed = editNote.trim();
                  onUpdateActivityLog({
                    ...editingLog,
                    supportLevel: editLevel,
                    note: trimmed || undefined,
                    summaryText: trimmed ? `${meta.label}: ${trimmed}` : meta.label,
                    confirmedAt: new Date().toISOString(),
                  });
                  setEditingLog(null);
                }}
              >
                <Check size={15} aria-hidden="true" />
                Lưu thay đổi
              </Button>
            </div>
          </div>
        ) : null}
      </Modal>
    </section>
  );
}
