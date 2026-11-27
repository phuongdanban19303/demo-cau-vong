import { useState } from 'react';
import {
  Activity,
  ArrowRight,
  Award,
  BarChart3,
  CheckCircle2,
  ClipboardList,
  HeartHandshake,
  RotateCcw,
  Star,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { APP_ILLUSTRATIONS } from '@/assets/illustrations';
import type { ActivitySessionLog } from '@/features/activities';
import type { ProblemId } from '@/features/assessment';
import type { StarTransaction } from '@/features/rewards';
import type { TimetableTask } from '@/features/roadmap';
import { Badge, Button, Card, CategoryIcon, PlayfulSticker } from '@/components/ui';
import { TIMEFRAME_METRICS } from '../data/progress.data';
import type { LogFilterValue } from '../services/logFormatting';
import { buildDynamicProgressSummary } from '../services/progressCalculator';
import type { Timeframe } from '../types/progress.types';
import { ActivityLogFilterBar, ActivityLogList } from './ActivityLogList';
import { BeforeAfterChart } from './BeforeAfterChart';
import { ProgressTrendChart } from './ProgressTrendChart';

export interface ProgressViewProps {
  selectedProblemIds: ProblemId[];
  stars: number;
  completedTasksCount: number;
  totalTasksCount: number;
  tasks?: TimetableTask[];
  activityLogs?: ActivitySessionLog[];
  starTransactions?: StarTransaction[];
  onBack: () => void;
  onResetDemo: () => void;
  onOpenJournal?: () => void;
}

const TIMEFRAMES: Timeframe[] = ['week', 'month', 'year'];
const TIMEFRAME_UNIT_LABEL: Record<Timeframe, string> = {
  week: 'Tuần 1',
  month: 'Tháng',
  year: 'Năm',
};
const COMPACT_LOG_LIMIT = 3;

export function ProgressView({
  selectedProblemIds,
  stars,
  completedTasksCount,
  totalTasksCount,
  tasks,
  activityLogs = [],
  starTransactions = [],
  onBack,
  onResetDemo,
  onOpenJournal,
}: ProgressViewProps) {
  const [timeframe, setTimeframe] = useState<Timeframe>('week');
  const [logFilter, setLogFilter] = useState<LogFilterValue>('all');
  const {
    metrics: currentMetrics,
    impactItems,
    hasRealData,
    kidGameWinsCount,
    completedInPeriod,
    targetInPeriod,
  } = buildDynamicProgressSummary({
    timeframe,
    selectedProblemIds,
    completedTasksCount,
    totalTasksCount,
    tasks,
    activityLogs,
    starTransactions,
  });
  const sortedLogs = [...activityLogs].sort((a, b) => b.completedAt.localeCompare(a.completedAt));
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
            Bước 4: Biểu đồ Tiến bộ &amp; Tổng kết Lộ trình
          </h2>
          <p>Số liệu trực quan theo Tuần / Tháng / Năm và so sánh Trước – Sau can thiệp.</p>
        </div>

        <div className="pill-group" role="group" aria-label="Chọn chu kỳ đánh giá">
          {TIMEFRAMES.map((tf) => (
            <button
              key={tf}
              type="button"
              className={`pill-btn ${timeframe === tf ? 'pill-btn--active' : ''}`}
              onClick={() => setTimeframe(tf)}
            >
              {TIMEFRAME_METRICS[tf].label}
            </button>
          ))}
        </div>
      </div>

      <div className="celebration-banner">
        <img
          src={APP_ILLUSTRATIONS.celebration}
          alt="Chúc mừng tiến bộ của bé dưới cầu vồng"
          className="celebration-banner__img"
        />
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', flex: 1 }}>
          <Badge tone="warning">
            <PlayfulSticker name="rainbow" size={18} />
            Hành trình cùng bé tỏa sáng
          </Badge>
          <h3 style={{ fontSize: '1.05rem', fontWeight: 800 }}>
            Mỗi bước nhỏ đều là một chiến thắng lớn của con và bố mẹ!
          </h3>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
            Bé đã tích lũy <strong>{stars} sao khích lệ</strong> qua{' '}
            <strong>
              {completedTasksCount}/{totalTasksCount} buổi
            </strong>{' '}
            đồng hành thực tế
            {kidGameWinsCount > 0 ? (
              <>
                {' '}
                và <strong>{kidGameWinsCount} lượt trò chơi đúng</strong>
              </>
            ) : null}
            .
          </p>
        </div>
      </div>

      <div className="grid-4">
        <Card>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
              Duy trì lộ trình
            </span>
            <CheckCircle2 size={18} color="#0284c7" aria-hidden="true" />
          </div>
          <div className="kpi-value" style={{ color: 'var(--accent-primary)' }}>
            {currentMetrics.completionRate}%
          </div>
          <Badge tone="info">
            {currentMetrics.sessionsCount} phiên tập ({completedInPeriod}/{targetInPeriod} buổi{' '}
            {TIMEFRAME_UNIT_LABEL[timeframe]})
          </Badge>
        </Card>

        <Card>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
              Tăng tương tác
            </span>
            <TrendingUp size={18} color="#059669" aria-hidden="true" />
          </div>
          <div className="kpi-value" style={{ color: 'var(--accent-success)' }}>
            +{currentMetrics.interactionGainPercent}%
          </div>
          <Badge tone="success">Giao tiếp &amp; chú ý</Badge>
        </Card>

        <Card>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
              Giảm Meltdown
            </span>
            <TrendingDown size={18} color="#dc2626" aria-hidden="true" />
          </div>
          <div className="kpi-value" style={{ color: 'var(--accent-danger)' }}>
            -{currentMetrics.meltdownReductionPercent}%
          </div>
          <Badge tone="danger">Quá tải &amp; căng thẳng</Badge>
        </Card>

        <Card>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
              Sao khích lệ
            </span>
            <Star size={18} color="#d97706" aria-hidden="true" />
          </div>
          <div className="kpi-value" style={{ color: 'var(--accent-warning)' }}>
            {stars} ⭐
          </div>
          <Badge tone="warning">
            {completedTasksCount}/{totalTasksCount} buổi thực tế
          </Badge>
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
                ? 'Chưa có buổi thực hành nào được lưu. Hãy chọn một bài ở mục Kỹ năng để bắt đầu cùng con.'
                : 'Không có buổi nào thuộc mức hỗ trợ đang chọn.'
            }
          />

          {sortedLogs.length > 0 && onOpenJournal ? (
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '0.5rem',
              }}
            >
              <span
                style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', fontWeight: 600 }}
              >
                {filteredLogs.length > COMPACT_LOG_LIMIT
                  ? `Đang hiện ${COMPACT_LOG_LIMIT}/${filteredLogs.length} buổi gần nhất.`
                  : `Đang hiện ${filteredLogs.length} buổi.`}
              </span>
              <Button variant="secondary" onClick={onOpenJournal}>
                Xem trang Nhật ký ({sortedLogs.length} buổi)
                <ArrowRight size={15} aria-hidden="true" />
              </Button>
            </div>
          ) : null}
        </Card>
      </section>

      <div className="grid-2">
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
            <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>
              Xu hướng cải thiện ({currentMetrics.label})
            </h3>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <Badge tone={hasRealData ? 'info' : 'neutral'}>
                {hasRealData ? 'Theo dữ liệu thực tế' : 'Chưa có nhật ký'}
              </Badge>
              <Activity size={18} color="#0284c7" aria-hidden="true" />
            </div>
          </div>
          <ProgressTrendChart series={currentMetrics.series} />
        </Card>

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
            <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>
              So sánh Trước vs. Sau lộ trình ({currentMetrics.label})
            </h3>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <Badge tone={hasRealData ? 'info' : 'neutral'}>
                {hasRealData ? 'Theo dữ liệu thực tế' : 'Chưa có nhật ký'}
              </Badge>
              <Award size={18} color="#059669" aria-hidden="true" />
            </div>
          </div>
          <BeforeAfterChart items={impactItems} />
        </Card>
      </div>

      <Card>
        <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>
          Nhận xét theo từng nhóm vấn đề ({currentMetrics.label})
        </h3>
        <div className="grid-2">
          {impactItems.map((item) => (
            <div
              key={item.problemId}
              className={`domain-${item.problemId}`}
              style={{
                display: 'flex',
                gap: '0.65rem',
                padding: '0.75rem',
                borderRadius: '0.75rem',
                background: 'var(--bg-subtle)',
              }}
            >
              <div className="icon-box">
                <CategoryIcon name={item.problemId} size={18} />
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>
                  {item.label} • +{item.afterScore - item.beforeScore} điểm
                </div>
                <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                  {item.highlight}
                </p>
              </div>
            </div>
          ))}
        </div>
      </Card>

      <div className="grid-3">
        <Card selected>
          <Badge tone="success">
            <HeartHandshake size={14} aria-hidden="true" />
            Giá trị cho Trẻ
          </Badge>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
            Thoát màn hình thụ động, tăng tương tác 1-1 và biết dùng thẻ/tín hiệu khi quá tải.
          </p>
        </Card>
        <Card selected>
          <Badge tone="info">
            <Award size={14} aria-hidden="true" />
            Giá trị cho Phụ huynh
          </Badge>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
            Có sẵn học liệu ngắn 2p + thời khóa biểu rõ ràng, giảm kiệt sức tâm lý mỗi ngày.
          </p>
        </Card>
        <Card selected>
          <Badge tone="warning">
            <BarChart3 size={14} aria-hidden="true" />
            Chặng tiếp theo
          </Badge>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
            Duy trì lịch trình thêm 1 tháng hoặc xuất dữ liệu chia sẻ cho Giáo viên (IEP) / Bác sĩ.
          </p>
        </Card>
      </div>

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
