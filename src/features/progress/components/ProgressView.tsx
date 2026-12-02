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
  const filteredLogs =
    logFilter === 'all' ? sortedLogs : sortedLogs.filter((log) => log.supportLevel === logFilter);
  const compactLogs = filteredLogs.slice(0, COMPACT_LOG_LIMIT);

  return (
    <section
      aria-label="Đánh giá tiến bộ và báo cáo tổng quan"
      style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}
    >
      <div className="section-header">
        <div>
          <h2>
            <BarChart3 size={22} aria-hidden="true" />
            Tiến bộ của con
          </h2>
          <p>Theo dõi duy trì lịch tập, buổi bố mẹ ghi nhận và trò chơi con hoàn thành.</p>
        </div>

        <div className="pill-group" role="group" aria-label="Chọn chu kỳ đánh giá">
          {TIMEFRAMES.map((tf) => (
            <button
              key={tf}
              type="button"
              aria-pressed={timeframe === tf}
              className={`pill-btn ${timeframe === tf ? 'pill-btn--active' : ''}`}
              onClick={() => setTimeframe(tf)}
            >
              {TIMEFRAME_LABELS[tf]}
            </button>
          ))}
        </div>
      </div>

      <div className="grid-4">
        <Card className="progress-kpi-card">
          <div className="progress-kpi-card__head">
            <h3>Duy trì lộ trình</h3>
            <CheckCircle2 size={18} color="#0284c7" aria-hidden="true" />
          </div>
          <strong className="kpi-value" style={{ color: 'var(--accent-primary)' }}>
            {completionRate === null ? '—' : `${completionRate}%`}
          </strong>
          <Badge tone="info">
            {scheduled === 0
              ? 'Chưa có bài trong lịch'
              : `${completed}/${scheduled} bài trong lịch`}
          </Badge>
        </Card>

        <Card className="progress-kpi-card">
          <div className="progress-kpi-card__head">
            <h3>Buổi bố mẹ ghi nhận</h3>
            <ClipboardList size={18} color="#047857" aria-hidden="true" />
          </div>
          <strong className="kpi-value" style={{ color: '#047857' }}>
            {sortedLogs.length}
          </strong>
          <Badge tone="success">{TIMEFRAME_LABELS[timeframe]}</Badge>
        </Card>

        <Card className="progress-kpi-card">
          <div className="progress-kpi-card__head">
            <h3>Lượt chơi đúng</h3>
            <Sparkles size={18} color="#0369a1" aria-hidden="true" />
          </div>
          <strong className="kpi-value" style={{ color: '#0369a1' }}>
            {winsCount}
          </strong>
          <Badge tone="neutral">Trò chơi tự lập</Badge>
        </Card>

        <Card className="progress-kpi-card">
          <div className="progress-kpi-card__head">
            <h3>Số sao hiện có</h3>
            <Star size={18} color="#d97706" aria-hidden="true" />
          </div>
          <strong className="kpi-value" style={{ color: 'var(--accent-warning)' }}>
            {stars} ⭐
          </strong>
          <Badge tone="warning">Ví sao khích lệ</Badge>
        </Card>
      </div>

      <div className="grid-2">
        <Card>
          <div className="progress-card-head">
            <h3>
              <Activity size={18} color="#0284c7" aria-hidden="true" />
              Hoạt động theo thời gian ({TIMEFRAME_LABELS[timeframe]})
            </h3>
            <Badge tone="info">
              {sortedLogs.length} buổi · {winsCount} lượt đúng
            </Badge>
          </div>
          <ProgressTrendChart key={timeframe} series={series} />
        </Card>

        <Card>
          <div className="progress-card-head">
            <h3>
              <Layers size={18} color="#059669" aria-hidden="true" />
              Mức hỗ trợ theo nhóm kỹ năng
            </h3>
            <Badge tone="neutral">{sortedLogs.length} ghi nhận</Badge>
          </div>
          <SkillGroupProgressPanel logs={sortedLogs} />
        </Card>
      </div>

      <section aria-label="Kết quả theo mục tiêu kỹ năng">
        <Card>
          <div className="progress-card-head">
            <h3>Kết quả theo mục tiêu kỹ năng</h3>
            <Badge tone="info">{goalSummaries.length} mục tiêu có số liệu</Badge>
          </div>
          {goalSummaries.length === 0 ? (
            <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)' }}>
              Chưa có buổi nào gắn đo lường mục tiêu trong chu kỳ này. Hãy bật &quot;Ghi đo lường
              kết quả mục tiêu&quot; khi xác nhận buổi học để ghi mốc ban đầu.
            </p>
          ) : (
            <div className="mobile-stack">
              {goalSummaries.map((goal) => (
                <div
                  key={goal.groupKey}
                  style={{
                    padding: '0.85rem',
                    borderRadius: '14px',
                    border: '1px solid var(--border-subtle)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.55rem',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: '0.4rem',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}
                  >
                    <strong style={{ fontSize: '1rem' }}>{goal.goalTitle}</strong>
                    <Badge tone="neutral">
                      v{goal.goalVersion} · {goal.difficultyLabel}
                    </Badge>
                  </div>

                  <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                    Điều kiện hỗ trợ: {goal.usualSupportCondition}
                  </p>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                    <Badge tone="info">Mốc ban đầu tạm thời (buổi 1: {goal.baselineRate}%)</Badge>
                    {goal.deltaFromPrevious !== null ? (
                      <Badge tone={goal.deltaFromPrevious >= 0 ? 'success' : 'warning'}>
                        So với buổi trước: {goal.deltaFromPrevious >= 0 ? '+' : ''}
                        {goal.deltaFromPrevious}%
                      </Badge>
                    ) : null}
                    {goal.hasVersionChangeWarning ? (
                      <Badge tone="warning">
                        Phiên bản hoặc độ khó mục tiêu đã thay đổi — tách riêng khỏi mốc cũ
                      </Badge>
                    ) : null}
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                    <strong>
                      Tự làm gộp: {goal.aggregated.independentRate}% (
                      {goal.aggregated.independentCount}/{goal.aggregated.validCount}{' '}
                      {goal.unitLabel})
                    </strong>
                    <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                      Đạt gồm hỗ trợ: {goal.aggregated.achievedWithSupportRate}% (
                      {goal.aggregated.independentCount + goal.aggregated.supportedCount}/
                      {goal.aggregated.validCount} {goal.unitLabel})
                    </span>
                    {goal.aggregated.unobservedCount > 0 ? (
                      <span style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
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
                          className={`pill-btn ${active ? 'pill-btn--active' : ''}`}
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
                          Tử số / mẫu số: {point.summary.independentCount}/
                          {point.summary.validCount} {goal.unitLabel} tự làm (
                          {point.summary.supportedCount} có hỗ trợ, {point.summary.notYetCount} chưa
                          đạt, {point.summary.unobservedCount} chưa quan sát)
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
        <Card>
          <div className="progress-card-head">
            <h3>Quan sát hành vi &amp; sinh hoạt hàng ngày</h3>
            {onAddBehaviorObservation ? (
              <Button variant="secondary" onClick={() => setShowObsForm((prev) => !prev)}>
                {showObsForm ? 'Đóng mẫu quan sát' : 'Ghi nhận quan sát mới'}
              </Button>
            ) : null}
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
            <Badge tone="neutral">Đã ghi {obsSummary.totalRecordedDays} ngày</Badge>
            <Badge tone="warning">Có xuất hiện: {obsSummary.observedDays} ngày</Badge>
            <Badge tone="success">
              Quan sát không xuất hiện: {obsSummary.observedAbsentDays} ngày
            </Badge>
            <Badge tone="info">Chưa quan sát: {obsSummary.notObservedRecords} lần</Badge>
          </div>

          {showObsForm && onAddBehaviorObservation ? (
            <div style={{ marginTop: '0.75rem' }}>
              <BehaviorObservationForm
                onSave={(obs) => {
                  onAddBehaviorObservation(obs);
                  setShowObsForm(false);
                }}
                onCancel={() => setShowObsForm(false)}
              />
            </div>
          ) : null}

          {obsSummary.records.length === 0 ? (
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginTop: '0.6rem' }}>
              Chưa có ghi nhận quan sát hành vi/sinh hoạt nào. Kết quả ở đây tách riêng với điểm mục
              tiêu kỹ năng.
            </p>
          ) : (
            <div className="mobile-stack" style={{ marginTop: '0.75rem' }}>
              {obsSummary.records.slice(0, 5).map((obs) => {
                const domainTitle =
                  PROBLEM_DOMAINS.find((d) => d.id === obs.problemId)?.title ?? obs.problemId;
                return (
                  <article
                    key={obs.id}
                    style={{
                      padding: '0.75rem',
                      borderRadius: '12px',
                      border: '1px solid var(--border-subtle)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.25rem',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: '0.35rem',
                        alignItems: 'center',
                      }}
                    >
                      <strong>{domainTitle}</strong>
                      <Badge tone={obs.status === 'observed' ? 'warning' : 'info'}>
                        {OBSERVATION_STATUS_LABEL[obs.status]}
                      </Badge>
                      <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                        {formatLogTimestamp(obs.observedAt)}
                      </span>
                    </div>
                    <p style={{ fontSize: '0.88rem' }}>
                      <strong>Phạm vi:</strong> {obs.observationScope}
                    </p>
                    <p style={{ fontSize: '0.88rem' }}>
                      <strong>Bối cảnh:</strong> {obs.contextNote}
                    </p>
                    {obs.count !== undefined || obs.durationMinutes !== undefined ? (
                      <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                        {obs.count !== undefined ? `${obs.count} lần` : ''}
                        {obs.count !== undefined && obs.durationMinutes !== undefined ? ' · ' : ''}
                        {obs.durationMinutes !== undefined ? `${obs.durationMinutes} phút` : ''}
                      </p>
                    ) : null}
                    {obs.dailyImpactNote ? (
                      <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                        Ảnh hưởng sinh hoạt: {obs.dailyImpactNote}
                      </p>
                    ) : null}
                  </article>
                );
              })}
            </div>
          )}
        </Card>
      </section>

      <section aria-label="Nhật ký thực hành tại nhà">
        <Card>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '0.5rem',
            }}
          >
            <h3
              style={{
                fontSize: '1.05rem',
                fontWeight: 800,
                display: 'flex',
                alignItems: 'center',
                gap: '0.45rem',
              }}
            >
              <ClipboardList size={18} color="#0284c7" aria-hidden="true" />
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
                : 'Không có buổi nào thuộc mức hỗ trợ đang chọn.'
            }
            onEditLog={onUpdateActivityLog ? (log) => setEditingLog(log) : undefined}
          />

          {onOpenJournal ? (
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '0.5rem',
                marginTop: '0.5rem',
              }}
            >
              <span
                style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', fontWeight: 600 }}
              >
                {filteredLogs.length > COMPACT_LOG_LIMIT
                  ? `Đang hiện ${COMPACT_LOG_LIMIT}/${filteredLogs.length} buổi gần nhất.`
                  : `Đang hiện ${filteredLogs.length} buổi.`}{' '}
                • Quan sát hành vi: {obsSummary.records.length} ghi nhận
              </span>
              <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
                {onOpenProfile ? (
                  <Button variant="secondary" onClick={onOpenProfile}>
                    Hồ sơ Hiểu Con
                  </Button>
                ) : null}
                <Button variant="secondary" onClick={onOpenJournal}>
                  Xem trang Nhật ký ({activityLogs.length} buổi)
                  <ArrowRight size={15} aria-hidden="true" />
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
