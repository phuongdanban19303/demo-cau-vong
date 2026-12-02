import { useState } from 'react';
import {
  Activity,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  ClipboardList,
  Layers,
  RotateCcw,
  Sparkles,
  Star,
} from 'lucide-react';
import {
  calculateMeasurement,
  SessionReviewForm,
  type ActivitySessionLog,
} from '@/features/activities';
import { PROBLEM_DOMAINS, type ProblemId } from '@/features/assessment';
import type { StarTransaction } from '@/features/rewards';
import type { TimetableTask } from '@/features/roadmap';
import type { BehaviorObservation } from '@/types/care';
import { Badge, Button, Card, Modal } from '@/components/ui';
import { TIMEFRAME_LABELS } from '../data/progress.data';
import { formatLogTimestamp, type LogFilterValue } from '../services/logFormatting';
import {
  buildDynamicProgressSummary,
  buildGoalProgressSummaries,
  buildMultiWeekSampleData,
  buildWeeklyStageProgression,
  summarizeBehaviorObservations,
} from '../services/progressCalculator';
import type { Timeframe } from '../types/progress.types';
import { ActivityLogFilterBar, ActivityLogList } from './ActivityLogList';
import { BehaviorObservationForm } from './BehaviorObservationForm';
import { ProgressTrendChart } from './ProgressTrendChart';
import { SkillGroupProgressPanel } from './SkillGroupProgressPanel';

export interface ProgressViewProps {
  selectedProblemIds?: ProblemId[];
  stars: number;
  completedTasksCount: number;
  totalTasksCount: number;
  tasks?: TimetableTask[];
  roadmapStartDate?: string;
  activityLogs?: ActivitySessionLog[];
  starTransactions?: StarTransaction[];
  behaviorObservations?: BehaviorObservation[];
  abcIncidentsCount?: number;
  todayAbcCount?: number;
  vocalNotesCount?: number;
  confirmedNoIncidentToday?: boolean;
  onAddBehaviorObservation?: (observation: BehaviorObservation) => void;
  onUpdateActivityLog?: (log: ActivitySessionLog) => void;
  onSeedMultiWeekDemo?: () => void;
  onBack: () => void;
  onResetDemo: () => void;
  onReassess?: () => void;
  onOpenJournal?: () => void;
  onOpenProfile?: () => void;
}

const TIMEFRAMES: Timeframe[] = ['week', 'month', 'year'];
const COMPACT_LOG_LIMIT = 3;

const OBSERVATION_STATUS_LABEL: Record<BehaviorObservation['status'], string> = {
  observed: 'Có xuất hiện',
  'observed-absent': 'Đã quan sát nhưng không xuất hiện',
  'not-observed': 'Chưa quan sát',
};

export function ProgressView({
  stars,
  completedTasksCount,
  totalTasksCount,
  tasks,
  roadmapStartDate,
  activityLogs = [],
  starTransactions = [],
  behaviorObservations = [],
  onAddBehaviorObservation,
  onUpdateActivityLog,
  onSeedMultiWeekDemo,
  onBack,
  onResetDemo,
  onReassess,
  onOpenJournal,
  onOpenProfile,
}: ProgressViewProps) {
  const [timeframe, setTimeframe] = useState<Timeframe>('week');
  const [logFilter, setLogFilter] = useState<LogFilterValue>('all');
  const [selectedSessionKey, setSelectedSessionKey] = useState<string | null>(null);
  const [showObsForm, setShowObsForm] = useState(false);
  const [editingLog, setEditingLog] = useState<ActivitySessionLog | null>(null);
  const [showSample4Weeks, setShowSample4Weeks] = useState(false);

  const {
    logs: sortedLogs,
    series,
    winsCount,
    scheduled,
    completed,
    completionRate,
  } = buildDynamicProgressSummary({
    timeframe,
    completedTasksCount,
    totalTasksCount,
    tasks,
    roadmapStartDate,
    activityLogs,
    starTransactions,
  });
  const goalSummaries = buildGoalProgressSummaries(sortedLogs);
  const obsSummary = summarizeBehaviorObservations(behaviorObservations);

  const sampleData = showSample4Weeks ? buildMultiWeekSampleData(roadmapStartDate) : null;
  const weeklyStages = buildWeeklyStageProgression({
    tasks: showSample4Weeks ? undefined : tasks,
    activityLogs: sampleData ? sampleData.sampleLogs : activityLogs,
    behaviorObservations: sampleData ? sampleData.sampleObservations : behaviorObservations,
    roadmapStartDate,
  });

  const filteredLogs =
    logFilter === 'all' ? sortedLogs : sortedLogs.filter((log) => log.supportLevel === logFilter);
  const compactLogs = filteredLogs.slice(0, COMPACT_LOG_LIMIT);

  return (
    <section aria-label="Đánh giá tiến bộ và báo cáo tổng quan" className="progress-view-stack">
      <div className="progress-header">
        <div className="progress-header__title">
          <h2>
            <BarChart3 size={20} aria-hidden="true" />
            Tiến bộ của con
          </h2>
        </div>

        <div className="roadmap-3col-grid" role="group" aria-label="Chọn chu kỳ đánh giá">
          {TIMEFRAMES.map((tf) => (
            <button
              key={tf}
              type="button"
              aria-pressed={timeframe === tf}
              className={`pill-btn pill-btn--sm roadmap-grid-pill ${timeframe === tf ? 'pill-btn--active' : ''}`}
              onClick={() => setTimeframe(tf)}
            >
              {TIMEFRAME_LABELS[tf]}
            </button>
          ))}
        </div>
      </div>

      <div className="progress-kpi-grid">
        <Card className="progress-kpi-card progress-kpi-card--compact">
          <div className="progress-kpi-card__head">
            <h3>Duy trì lịch</h3>
            <CheckCircle2 size={16} color="#0284c7" aria-hidden="true" />
          </div>
          <strong className="kpi-value progress-kpi-val" style={{ color: 'var(--accent-primary)' }}>
            {completionRate === null ? '—' : `${completionRate}%`}
          </strong>
          <span className="progress-kpi-sub">
            {scheduled === 0
              ? 'Chưa có bài trong lịch'
              : `${completed}/${scheduled} bài trong lịch`}
          </span>
        </Card>

        <Card className="progress-kpi-card progress-kpi-card--compact">
          <div className="progress-kpi-card__head">
            <h3>Buổi ghi nhận</h3>
            <ClipboardList size={16} color="#047857" aria-hidden="true" />
          </div>
          <strong className="kpi-value progress-kpi-val" style={{ color: '#047857' }}>
            {sortedLogs.length}
          </strong>
          <span className="progress-kpi-sub">{TIMEFRAME_LABELS[timeframe]}</span>
        </Card>

        <Card className="progress-kpi-card progress-kpi-card--compact">
          <div className="progress-kpi-card__head">
            <h3>Lượt chơi đúng</h3>
            <Sparkles size={16} color="#0369a1" aria-hidden="true" />
          </div>
          <strong className="kpi-value progress-kpi-val" style={{ color: '#0369a1' }}>
            {winsCount}
          </strong>
          <span className="progress-kpi-sub">Tự lập trong trò chơi</span>
        </Card>

        <Card className="progress-kpi-card progress-kpi-card--compact">
          <div className="progress-kpi-card__head">
            <h3>Số sao hiện có</h3>
            <Star size={16} color="#d97706" aria-hidden="true" />
          </div>
          <strong className="kpi-value progress-kpi-val" style={{ color: 'var(--accent-warning)' }}>
            {stars} ⭐
          </strong>
          <span className="progress-kpi-sub">Ví sao của con</span>
        </Card>
      </div>

      <div className="grid-2">
        <Card className="progress-section-card">
          <div className="progress-card-head">
            <h3>
              <Activity size={17} color="#0284c7" aria-hidden="true" />
              Xu hướng ({TIMEFRAME_LABELS[timeframe]})
            </h3>
            <Badge tone="info">
              {sortedLogs.length} buổi · {winsCount} lượt
            </Badge>
          </div>
          <ProgressTrendChart key={timeframe} series={series} />
        </Card>

        <Card className="progress-section-card">
          <div className="progress-card-head">
            <h3>
              <Layers size={17} color="#059669" aria-hidden="true" />
              Nhóm kỹ năng
            </h3>
            <Badge tone="neutral">{sortedLogs.length} buổi</Badge>
          </div>
          <SkillGroupProgressPanel logs={sortedLogs} />
        </Card>
      </div>

      <section aria-label="Thay đổi qua các tuần và giai đoạn">
        <Card className="progress-section-card">
          <div className="progress-card-head">
            <h3>Tiến độ theo tuần &amp; giai đoạn</h3>
            {showSample4Weeks ? (
              <Button
                variant="primary"
                className="roadmap-mini-btn"
                onClick={() => setShowSample4Weeks(false)}
              >
                <RotateCcw size={13} aria-hidden="true" />
                Quay lại tiến độ thật
              </Button>
            ) : (
              <Button
                variant="secondary"
                className="roadmap-mini-btn"
                onClick={() => {
                  onSeedMultiWeekDemo?.();
                  setShowSample4Weeks(true);
                }}
              >
                <Sparkles size={13} aria-hidden="true" />
                Xem minh họa 4 tuần
              </Button>
            )}
          </div>

          {showSample4Weeks ? (
            <div className="progress-sample-banner" role="status">
              <Badge tone="warning">Đang xem mẫu 4 tuần · Kén ăn</Badge>
              <span className="progress-sample-banner__note">
                Minh họa luyện ngắn 5–8p/ngày (Khay 80/20 → Food Chaining → Đa dạng). Dữ liệu thật
                vẫn giữ nguyên.
              </span>
            </div>
          ) : null}

          {weeklyStages.length === 0 ? (
            <p className="progress-empty-note">
              Chưa có dữ liệu các tuần. Thực hành theo lịch hoặc bấm &ldquo;Xem minh họa 4
              tuần&rdquo;.
            </p>
          ) : (
            <div className="progress-stage-list">
              {weeklyStages.map((weekItem) => (
                <div
                  key={weekItem.weekNumber}
                  className="progress-stage-row progress-stage-row--compact"
                >
                  <div className="progress-stage-row__head">
                    <div className="progress-stage-row__title">
                      <strong>Tuần {weekItem.weekNumber}</strong>
                      <Badge tone="neutral">{weekItem.stageLabel}</Badge>
                    </div>
                    {weekItem.deltaFromWeek1 !== null ? (
                      <Badge tone={weekItem.deltaFromWeek1 >= 0 ? 'success' : 'warning'}>
                        {weekItem.deltaFromWeek1 >= 0 ? '+' : ''}
                        {weekItem.deltaFromWeek1}% so với Tuần 1
                      </Badge>
                    ) : weekItem.weekNumber === 1 && weekItem.independentRate !== null ? (
                      <Badge tone="info">Mốc Tuần 1</Badge>
                    ) : null}
                  </div>

                  <div className="progress-stage-row__metrics">
                    <span>{weekItem.sessionsCount} buổi</span>
                    <span>
                      {weekItem.independentRate === null
                        ? 'Tự làm: —'
                        : `Tự làm: ${weekItem.independentRate}%`}
                    </span>
                    <span>
                      {weekItem.achievedWithSupportRate === null
                        ? 'Gồm hỗ trợ: —'
                        : `Gồm hỗ trợ: ${weekItem.achievedWithSupportRate}%`}
                    </span>
                    {weekItem.observedBehaviorCount + weekItem.absentBehaviorCount > 0 ? (
                      <span>
                        Dấu hiệu: {weekItem.observedBehaviorCount} có ·{' '}
                        {weekItem.absentBehaviorCount} không
                      </span>
                    ) : null}
                  </div>

                  {weekItem.independentRate !== null ? (
                    <div className="eval-progress-track" aria-hidden="true">
                      <div
                        className="eval-progress-seg eval-progress-seg--ind"
                        style={{ width: `${weekItem.independentRate}%` }}
                      />
                      <div
                        className="eval-progress-seg eval-progress-seg--sup"
                        style={{
                          width: `${Math.max(
                            0,
                            (weekItem.achievedWithSupportRate ?? weekItem.independentRate) -
                              weekItem.independentRate
                          )}%`,
                        }}
                      />
                    </div>
                  ) : null}
                </div>
              ))}
            </div>
          )}
        </Card>
      </section>

      <section aria-label="Kết quả theo mục tiêu kỹ năng">
        <Card className="progress-section-card">
          <div className="progress-card-head">
            <h3>Kết quả theo mục tiêu kỹ năng</h3>
            <Badge tone="info">{goalSummaries.length} mục tiêu</Badge>
          </div>
          {goalSummaries.length === 0 ? (
            <p className="progress-empty-note">Chưa có buổi đo mục tiêu trong chu kỳ này.</p>
          ) : (
            <div className="mobile-stack">
              {goalSummaries.map((goal) => (
                <div key={goal.groupKey} className="progress-goal-box">
                  <div className="progress-stage-row__head">
                    <strong style={{ fontSize: '0.94rem' }}>{goal.goalTitle}</strong>
                    <Badge tone="neutral">
                      v{goal.goalVersion} · {goal.difficultyLabel}
                    </Badge>
                  </div>

                  <p className="progress-empty-note">Hỗ trợ: {goal.usualSupportCondition}</p>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
                    <Badge tone="info">Mốc ban đầu tạm thời (buổi 1: {goal.baselineRate}%)</Badge>
                    {goal.deltaFromPrevious !== null ? (
                      <Badge tone={goal.deltaFromPrevious >= 0 ? 'success' : 'warning'}>
                        {goal.deltaFromPrevious >= 0 ? '+' : ''}
                        {goal.deltaFromPrevious}% vs buổi trước
                      </Badge>
                    ) : null}
                    {goal.hasVersionChangeWarning ? (
                      <Badge tone="warning">Đã đổi phiên bản — tách khỏi mốc cũ</Badge>
                    ) : null}
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.15rem' }}>
                    <strong style={{ fontSize: '0.9rem' }}>
                      Tự làm gộp: {goal.aggregated.independentRate}% (
                      {goal.aggregated.independentCount}/{goal.aggregated.validCount}{' '}
                      {goal.unitLabel})
                    </strong>
                    <span style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                      Đạt gồm hỗ trợ: {goal.aggregated.achievedWithSupportRate}% (
                      {goal.aggregated.independentCount + goal.aggregated.supportedCount}/
                      {goal.aggregated.validCount} {goal.unitLabel})
                    </span>
                    {goal.aggregated.unobservedCount > 0 ? (
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                        Chưa quan sát: {goal.aggregated.unobservedCount} {goal.unitLabel} (không đưa
                        vào mẫu số)
                      </span>
                    ) : null}
                  </div>

                  <div
                    className="pill-group"
                    role="group"
                    aria-label={`Các buổi đo của ${goal.goalTitle}`}
                  >
                    {goal.sessions.map((point, index) => {
                      const sessionKey = `${goal.groupKey}::${point.logId}`;
                      const active = selectedSessionKey === sessionKey;
                      return (
                        <button
                          key={point.logId}
                          type="button"
                          aria-pressed={active}
                          className={`pill-btn pill-btn--sm ${active ? 'pill-btn--active' : ''}`}
                          onClick={() =>
                            setSelectedSessionKey((prev) =>
                              prev === sessionKey ? null : sessionKey
                            )
                          }
                        >
                          Buổi {index + 1}: {point.summary.independentRate}% (
                          {point.summary.independentCount}/{point.summary.validCount})
                        </button>
                      );
                    })}
                  </div>

                  {goal.sessions.map((point) => {
                    const sessionKey = `${goal.groupKey}::${point.logId}`;
                    if (selectedSessionKey !== sessionKey) {
                      return null;
                    }
                    return (
                      <div
                        key={`detail-${point.logId}`}
                        className="activity-log-preview"
                        role="status"
                      >
                        <strong>{point.activityTitle}</strong>
                        <span>
                          {point.summary.independentCount}/{point.summary.validCount}{' '}
                          {goal.unitLabel} tự làm ({point.summary.supportedCount} hỗ trợ,{' '}
                          {point.summary.notYetCount} chưa đạt, {point.summary.unobservedCount} chưa
                          quan sát)
                        </span>
                        <span>
                          Nguồn ghi nhận:{' '}
                          {point.source === 'parent-confirmed'
                            ? 'Phụ huynh xác nhận'
                            : 'Hệ thống gợi ý từ lượt chơi'}
                        </span>
                        <span>Ngày thực hành: {formatLogTimestamp(point.completedAt)}</span>
                        {point.confirmedAt ? (
                          <span>Ngày xác nhận: {formatLogTimestamp(point.confirmedAt)}</span>
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          )}
        </Card>
      </section>

      <section aria-label="Quan sát hành vi và sinh hoạt">
        <Card className="progress-section-card">
          <div className="progress-card-head">
            <h3>Quan sát hành vi &amp; sinh hoạt</h3>
            {onAddBehaviorObservation ? (
              <Button
                variant="secondary"
                className="roadmap-mini-btn"
                onClick={() => setShowObsForm(true)}
              >
                Ghi nhận quan sát mới
              </Button>
            ) : null}
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
            <Badge tone="neutral">Đã ghi {obsSummary.totalRecordedDays} ngày</Badge>
            <Badge tone="warning">Có xuất hiện: {obsSummary.observedDays} ngày</Badge>
            <Badge tone="success">
              Quan sát không xuất hiện: {obsSummary.observedAbsentDays} ngày
            </Badge>
            <Badge tone="info">Chưa quan sát: {obsSummary.notObservedRecords} lần</Badge>
          </div>

          {obsSummary.records.length === 0 ? (
            <p className="progress-empty-note">Chưa có ghi nhận quan sát hành vi nào.</p>
          ) : (
            <div className="mobile-stack" style={{ gap: '0.5rem' }}>
              {obsSummary.records.slice(0, 5).map((obs) => {
                const domainTitle =
                  PROBLEM_DOMAINS.find((d) => d.id === obs.problemId)?.title ?? obs.problemId;
                return (
                  <article key={obs.id} className="progress-obs-item">
                    <div
                      style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: '0.35rem',
                        alignItems: 'center',
                      }}
                    >
                      <strong style={{ fontSize: '0.88rem' }}>{domainTitle}</strong>
                      <Badge tone={obs.status === 'observed' ? 'warning' : 'info'}>
                        {OBSERVATION_STATUS_LABEL[obs.status]}
                      </Badge>
                      <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                        {formatLogTimestamp(obs.observedAt)}
                      </span>
                    </div>
                    <p style={{ fontSize: '0.84rem' }}>
                      <strong>Phạm vi:</strong> {obs.observationScope}
                    </p>
                    <p style={{ fontSize: '0.84rem' }}>
                      <strong>Bối cảnh:</strong> {obs.contextNote}
                    </p>
                    {obs.count !== undefined || obs.durationMinutes !== undefined ? (
                      <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                        {obs.count !== undefined ? `${obs.count} lần` : ''}
                        {obs.count !== undefined && obs.durationMinutes !== undefined ? ' · ' : ''}
                        {obs.durationMinutes !== undefined ? `${obs.durationMinutes} phút` : ''}
                      </p>
                    ) : null}
                    {obs.dailyImpactNote ? (
                      <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                        Ảnh hưởng: {obs.dailyImpactNote}
                      </p>
                    ) : null}
                  </article>
                );
              })}
            </div>
          )}
        </Card>

        <Modal
          isOpen={Boolean(showObsForm && onAddBehaviorObservation)}
          variant="sheet"
          title="Ghi nhận quan sát hành vi"
          onClose={() => setShowObsForm(false)}
        >
          {onAddBehaviorObservation ? (
            <BehaviorObservationForm
              onSave={(obs) => {
                onAddBehaviorObservation(obs);
                setShowObsForm(false);
              }}
              onCancel={() => setShowObsForm(false)}
            />
          ) : null}
        </Modal>
      </section>

      <section aria-label="Nhật ký thực hành tại nhà">
        <Card className="progress-section-card">
          <div className="progress-card-head">
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <ClipboardList size={17} color="#0284c7" aria-hidden="true" />
              Nhật ký thực hành tại nhà ({sortedLogs.length} buổi)
            </h3>
            <ActivityLogFilterBar
              logs={sortedLogs}
              activeFilter={logFilter}
              onChangeFilter={setLogFilter}
            />
          </div>

          <ActivityLogList
            logs={compactLogs}
            compact
            emptyMessage={
              sortedLogs.length === 0
                ? 'Chưa có buổi thực hành nào được lưu trong kỳ này.'
                : 'Không có buổi thuộc mức hỗ trợ đang chọn.'
            }
            onEditLog={onUpdateActivityLog ? (log) => setEditingLog(log) : undefined}
          />

          {onOpenJournal ? (
            <div className="progress-journal-footer">
              <span className="progress-section-meta">
                {filteredLogs.length > COMPACT_LOG_LIMIT
                  ? `Hiện ${COMPACT_LOG_LIMIT}/${filteredLogs.length} buổi`
                  : `${filteredLogs.length} buổi`}{' '}
                · {obsSummary.records.length} quan sát
              </span>
              <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                {onOpenProfile ? (
                  <Button variant="secondary" className="roadmap-mini-btn" onClick={onOpenProfile}>
                    Hồ sơ Hiểu Con
                  </Button>
                ) : null}
                <Button variant="secondary" className="roadmap-mini-btn" onClick={onOpenJournal}>
                  Xem trang Nhật ký ({activityLogs.length} buổi)
                  <ArrowRight size={14} aria-hidden="true" />
                </Button>
              </div>
            </div>
          ) : null}
        </Card>
      </section>

      <Modal
        isOpen={Boolean(editingLog)}
        variant="sheet"
        onClose={() => setEditingLog(null)}
        title={editingLog ? `Sửa ghi nhận: ${editingLog.activityTitle}` : 'Sửa ghi nhận'}
      >
        {editingLog && onUpdateActivityLog ? (
          <SessionReviewForm
            mode={
              editingLog.measurement?.mode ??
              (editingLog.stepSummaries && editingLog.stepSummaries.length > 0 ? 'steps' : 'counts')
            }
            unitLabel={
              editingLog.measurement?.unitLabel ??
              (editingLog.stepSummaries && editingLog.stepSummaries.length > 0 ? 'bước' : 'lượt')
            }
            initialMeasurement={editingLog.measurement}
            initialSteps={editingLog.stepSummaries?.map((s) => ({
              id: s.id,
              label: s.label,
              status:
                s.supportLevel === 'independent'
                  ? 'independent'
                  : s.supportLevel === 'not-done'
                    ? 'unobserved'
                    : 'supported',
            }))}
            onCancel={() => setEditingLog(null)}
            onSubmit={(nextMeasurement) => {
              const summary = calculateMeasurement(nextMeasurement);
              const nextSummaryText = summary.hasEnoughData
                ? `${editingLog.activityTitle} — Tự làm ${summary.independentRate}% (${summary.independentCount}/${summary.validCount} ${nextMeasurement.unitLabel})`
                : editingLog.summaryText;
              onUpdateActivityLog({
                ...editingLog,
                confirmedAt: new Date().toISOString(),
                measurement: nextMeasurement,
                summaryText: nextSummaryText,
              });
              setEditingLog(null);
            }}
          />
        ) : null}
      </Modal>

      <div className="step-footer">
        <Button variant="secondary" onClick={onBack}>
          Quay lại Thời khóa biểu
        </Button>
        {onReassess ? (
          <Button onClick={onReassess}>Đánh giá lại dấu hiệu &amp; mục tiêu</Button>
        ) : null}
        <Button variant="secondary" onClick={onResetDemo}>
          <RotateCcw size={15} aria-hidden="true" />
          Làm lại Demo từ đầu
        </Button>
      </div>
    </section>
  );
}
