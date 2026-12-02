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
import type { ActivitySessionLog } from '@/features/activities';
import type { ProblemId } from '@/features/assessment';
import type { StarTransaction } from '@/features/rewards';
import type { DailyOutcomeRecord, TimetableTask } from '@/features/roadmap';
import { Badge, Button, Card } from '@/components/ui';
import { TIMEFRAME_LABELS } from '../data/progress.data';
import { analyzeFeedingOutcomes } from '../services/feedingOutcomeAnalyzer';
import type { LogFilterValue } from '../services/logFormatting';
import { buildDynamicProgressSummary } from '../services/progressCalculator';
import type { Timeframe } from '../types/progress.types';
import { ActivityLogFilterBar, ActivityLogList } from './ActivityLogList';
import { FeedingImpactSection } from './FeedingImpactSection';
import { ProgressTrendChart } from './ProgressTrendChart';
import { SkillGroupProgressPanel } from './SkillGroupProgressPanel';

export interface ProgressViewProps {
  selectedProblemIds?: ProblemId[];
  stars: number;
  completedTasksCount: number;
  totalTasksCount: number;
  tasks?: TimetableTask[];
  roadmapStartDate?: string;
  feedingOutcomes?: DailyOutcomeRecord[];
  activityLogs?: ActivitySessionLog[];
  starTransactions?: StarTransaction[];
  abcIncidentsCount?: number;
  todayAbcCount?: number;
  vocalNotesCount?: number;
  confirmedNoIncidentToday?: boolean;
  onBack: () => void;
  onResetDemo: () => void;
  onOpenJournal?: () => void;
  onOpenProfile?: () => void;
}

const TIMEFRAMES: Timeframe[] = ['day', 'week', 'month', 'year'];
const COMPACT_LOG_LIMIT = 3;

export function ProgressView({
  selectedProblemIds = [],
  stars,
  completedTasksCount,
  totalTasksCount,
  tasks,
  roadmapStartDate,
  feedingOutcomes = [],
  activityLogs = [],
  starTransactions = [],
  abcIncidentsCount = 0,
  todayAbcCount = 0,
  vocalNotesCount = 0,
  confirmedNoIncidentToday = false,
  onBack,
  onResetDemo,
  onOpenJournal,
  onOpenProfile,
}: ProgressViewProps) {
  const [timeframe, setTimeframe] = useState<Timeframe>('week');
  const [logFilter, setLogFilter] = useState<LogFilterValue>('all');

  const feedingSummary = analyzeFeedingOutcomes({
    timeframe,
    records: feedingOutcomes,
    tasks,
    roadmapStartDate,
  });
  const showFeedingImpact = feedingOutcomes.length > 0 || selectedProblemIds.includes('feeding-gi');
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

      {showFeedingImpact ? (
        <FeedingImpactSection timeframe={timeframe} summary={feedingSummary} />
      ) : null}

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
                • Sự việc ABC: {abcIncidentsCount} • Âm &amp; lời: {vocalNotesCount} •{' '}
                {todayAbcCount > 0
                  ? `Hôm nay có ${todayAbcCount} sự việc ABC đã ghi`
                  : confirmedNoIncidentToday
                    ? 'Hôm nay gia đình đã xác nhận không có sự việc'
                    : 'Hôm nay chưa ghi dữ liệu sự việc'}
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

      <div className="step-footer">
        <Button variant="secondary" onClick={onBack}>
          Quay lại Thời khóa biểu
        </Button>
        <Button variant="secondary" onClick={onResetDemo}>
          <RotateCcw size={15} aria-hidden="true" />
          Làm lại Demo từ đầu
        </Button>
      </div>
    </section>
  );
}
