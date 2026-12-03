import { useState } from 'react';
import {
  Activity,
  ArrowLeft,
  BarChart3,
  Check,
  CheckCircle2,
  ClipboardList,
  Edit3,
  RotateCcw,
  Sparkles,
  Star,
} from 'lucide-react';
import {
  getSupportLevelLabel,
  type ActivitySessionLog,
  type SupportLevel,
} from '@/features/activities';
import { PROBLEM_DOMAINS, type ProblemId } from '@/features/assessment';
import type { StarTransaction } from '@/features/rewards';
import { THREE_LEVEL_OPTIONS, type TimetableTask } from '@/features/roadmap';
import type { BehaviorObservation } from '@/types/care';
import { Badge, Button, Card, ImeInput, Modal } from '@/components/ui';
import { formatLogTimestamp, SUPPORT_BADGE_TONE } from '../services/logFormatting';
import {
  buildSymptomProgressSummaries,
  buildThreeLevelBreakdown,
  filterLogsByTimeRange,
  type ProgressTimeRangeFilter,
} from '../services/progressCalculator';

export interface ProgressViewProps {
  selectedProblemIds?: ProblemId[];
  observedSymptoms?: string[];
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
  onOpenSurveySetup?: () => void;
  onBack: () => void;
  onResetDemo: () => void;
  onReassess?: () => void;
  onOpenJournal?: () => void;
  onOpenProfile?: () => void;
}

const COMPACT_LOG_LIMIT = 8;

function getLevelMeta(level: SupportLevel) {
  return THREE_LEVEL_OPTIONS.find((opt) => opt.value === level) ?? THREE_LEVEL_OPTIONS[1]!;
}

/**
 * Streamlined parent progress dashboard focused on:
 * 1) Week/Month time filter, 2) 3 clear KPIs & 3-level breakdown, 3) Direct analysis of child symptoms,
 * and 4) Compact editable activity journal rendering summaryText + stepSummaries.
 */
export function ProgressView({
  selectedProblemIds = [],
  observedSymptoms = [],
  stars,
  tasks = [],
  activityLogs = [],
  onUpdateActivityLog,
  onOpenSurveySetup,
  onBack,
  onResetDemo,
}: ProgressViewProps) {
  const [timeRange, setTimeRange] = useState<ProgressTimeRangeFilter>('all');
  const [editingLog, setEditingLog] = useState<ActivitySessionLog | null>(null);
  const [editLevel, setEditLevel] = useState<SupportLevel>('prompted');
  const [editNote, setEditNote] = useState('');

  const sortedAllLogs = [...activityLogs].sort(
    (a, b) =>
      Date.parse(b.confirmedAt ?? b.completedAt) - Date.parse(a.confirmedAt ?? a.completedAt)
  );
  const sortedLogs = filterLogsByTimeRange(sortedAllLogs, timeRange);
  const breakdown = buildThreeLevelBreakdown(sortedLogs);
  const symptomSummaries = buildSymptomProgressSummaries({
    symptoms: observedSymptoms,
    selectedProblemIds,
    logs: sortedLogs,
    tasks,
  });

  const independentWidth =
    breakdown.total > 0 ? Math.round((breakdown.independentCount / breakdown.total) * 100) : 0;
  const promptedWidth =
    breakdown.total > 0 ? Math.round((breakdown.promptedCount / breakdown.total) * 100) : 0;
  const notDoneWidth =
    breakdown.total > 0 ? Math.max(0, 100 - independentWidth - promptedWidth) : 0;

  return (
    <section aria-label="Đánh giá tiến bộ và báo cáo tổng quan" className="progress-view-stack">
      <div className="progress-header">
        <div className="progress-header__title">
          <h2>
            <BarChart3 size={20} aria-hidden="true" />
            Tiến bộ của con
          </h2>
          <p className="progress-header__sub">
            Tổng hợp 3 mức độ hiệu quả trực tiếp theo các biểu hiện đang theo dõi.
          </p>
        </div>
      </div>

      <div className="pill-group" role="group" aria-label="Lọc tiến bộ theo tuần và tháng">
        <button
          type="button"
          aria-pressed={timeRange === 'all'}
          className={`pill-btn pill-btn--sm ${timeRange === 'all' ? 'pill-btn--active' : ''}`}
          onClick={() => setTimeRange('all')}
        >
          Tất cả
        </button>
        <button
          type="button"
          aria-pressed={timeRange === 'week'}
          className={`pill-btn pill-btn--sm ${timeRange === 'week' ? 'pill-btn--active' : ''}`}
          onClick={() => setTimeRange('week')}
        >
          Theo tuần
        </button>
        <button
          type="button"
          aria-pressed={timeRange === 'month'}
          className={`pill-btn pill-btn--sm ${timeRange === 'month' ? 'pill-btn--active' : ''}`}
          onClick={() => setTimeRange('month')}
        >
          Theo tháng
        </button>
      </div>

      <div className="progress-kpi-grid progress-kpi-grid--3">
        <Card className="progress-kpi-card progress-kpi-card--compact">
          <div className="progress-kpi-card__head">
            <h3>Buổi đã tập</h3>
            <CheckCircle2 size={16} color="#0284c7" aria-hidden="true" />
          </div>
          <strong className="kpi-value progress-kpi-val" style={{ color: 'var(--accent-primary)' }}>
            {breakdown.total}
          </strong>
          <span className="progress-kpi-sub">Lần đánh giá hiệu quả</span>
        </Card>

        <Card className="progress-kpi-card progress-kpi-card--compact">
          <div className="progress-kpi-card__head">
            <h3>Con chủ động tốt</h3>
            <Sparkles size={16} color="#059669" aria-hidden="true" />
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
            <h3>Số sao hiện có</h3>
            <Star size={16} color="#d97706" aria-hidden="true" />
          </div>
          <strong className="kpi-value progress-kpi-val" style={{ color: 'var(--accent-warning)' }}>
            {stars} ⭐
          </strong>
          <span className="progress-kpi-sub">Ví sao khích lệ</span>
        </Card>
      </div>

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
      </Card>

      <section aria-label="Phân tích theo biểu hiện của con">
        <Card className="progress-section-card">
          <div className="progress-card-head">
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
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
                Chưa chọn biểu hiện cần theo dõi. Hãy chọn biểu hiện ở Lịch tập để xem phân tích.
              </p>
              {onOpenSurveySetup ? (
                <Button variant="secondary" onClick={onOpenSurveySetup}>
                  Chọn biểu hiện &amp; giờ rảnh
                </Button>
              ) : null}
            </div>
          ) : (
            <div className="progress-symptom-grid">
              {symptomSummaries.map((item) => {
                const domain = PROBLEM_DOMAINS.find((d) => d.id === item.problemId);
                return (
                  <article
                    key={item.key}
                    className={`progress-symptom-card domain-${item.problemId}`}
                  >
                    <div className="progress-stage-row__head">
                      <strong style={{ fontSize: '0.96rem' }}>{item.label}</strong>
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
          )}
        </Card>
      </section>

      <section aria-label="Nhật ký thực hành tại nhà">
        <Card className="progress-section-card">
          <div className="progress-card-head">
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <ClipboardList size={17} color="#0284c7" aria-hidden="true" />
              Nhật ký gần đây ({sortedLogs.length} buổi)
            </h3>
          </div>

          {sortedLogs.length === 0 ? (
            <p className="progress-empty-note">Chưa có buổi tập nào được đánh giá.</p>
          ) : (
            <div className="mobile-stack" style={{ gap: '0.55rem' }}>
              {sortedLogs.slice(0, COMPACT_LOG_LIMIT).map((log) => {
                const meta = getLevelMeta(log.supportLevel);
                const summaryLine = log.summaryText?.trim();
                return (
                  <article key={log.id} className="progress-simple-log">
                    <div className="progress-stage-row__head">
                      <div style={{ minWidth: 0 }}>
                        <strong style={{ fontSize: '0.92rem' }}>{log.activityTitle}</strong>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                          {formatLogTimestamp(log.confirmedAt ?? log.completedAt)}
                        </div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                        <Badge tone={meta.tone}>{meta.label}</Badge>
                        {onUpdateActivityLog ? (
                          <Button
                            variant="secondary"
                            className="roadmap-mini-btn"
                            aria-label={`Sửa mức đánh giá: ${log.activityTitle}`}
                            onClick={() => {
                              setEditingLog(log);
                              setEditLevel(log.supportLevel);
                              setEditNote(log.note ?? '');
                            }}
                          >
                            <Edit3 size={13} aria-hidden="true" />
                            Sửa
                          </Button>
                        ) : null}
                      </div>
                    </div>

                    {summaryLine && summaryLine !== meta.label ? (
                      <p
                        style={{
                          margin: '0.2rem 0 0',
                          fontSize: '0.84rem',
                          color: 'var(--text-primary)',
                        }}
                      >
                        {summaryLine}
                      </p>
                    ) : null}

                    {log.stepSummaries && log.stepSummaries.length > 0 ? (
                      <div className="activity-step-summary-list" style={{ marginTop: '0.3rem' }}>
                        {log.stepSummaries.map((step) => (
                          <Badge key={step.id} tone={SUPPORT_BADGE_TONE[step.supportLevel]}>
                            {step.label}: {getSupportLevelLabel(step.supportLevel)}
                          </Badge>
                        ))}
                      </div>
                    ) : null}

                    {log.note?.trim() ? (
                      <p
                        style={{
                          margin: '0.2rem 0 0',
                          fontSize: '0.82rem',
                          color: 'var(--text-secondary)',
                        }}
                      >
                        {log.note.trim()}
                      </p>
                    ) : null}
                  </article>
                );
              })}
            </div>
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

      <div className="step-footer">
        <Button variant="secondary" onClick={onBack}>
          <ArrowLeft size={15} aria-hidden="true" />
          Quay lại Lịch tập
        </Button>
        <Button onClick={onResetDemo}>
          <RotateCcw size={15} aria-hidden="true" />
          Làm lại Demo từ đầu
        </Button>
      </div>
    </section>
  );
}
