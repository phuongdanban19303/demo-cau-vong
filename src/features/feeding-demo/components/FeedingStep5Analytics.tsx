import { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  BarChart3,
  CheckCircle2,
  RotateCcw,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { Badge, Button, Card } from '@/components/ui';
import { FEEDING_MEAL_SLOTS, formatLocalDateKey } from '../data/feedingDemo.data';
import { evaluateFeedingAnalytics } from '../services/feedingAnalytics';
import type {
  DailyFeedingOutcomeRecord,
  FeedingPlanTask,
  FeedingTimeframe,
} from '../types/feedingDemo.types';

export interface FeedingStep5AnalyticsProps {
  tasks: FeedingPlanTask[];
  records: DailyFeedingOutcomeRecord[];
  onSeedSample14Days: () => void;
  onResetDemo: () => void;
  onBack: () => void;
}

const TIMEFRAME_TABS: Array<{ value: FeedingTimeframe; label: string }> = [
  { value: 'day', label: 'Theo Ngày' },
  { value: 'week', label: 'Theo Tuần' },
  { value: 'month', label: 'Theo Tháng' },
  { value: 'year', label: 'Theo Năm' },
];

export function FeedingStep5Analytics({
  tasks,
  records,
  onSeedSample14Days,
  onResetDemo,
  onBack,
}: FeedingStep5AnalyticsProps) {
  const [timeframe, setTimeframe] = useState<FeedingTimeframe>('week');
  const [referenceDate, setReferenceDate] = useState(() => formatLocalDateKey(new Date()));

  const summary = evaluateFeedingAnalytics({
    timeframe,
    referenceDate,
    tasks,
    records,
  });

  const maxBucketTotal = Math.max(1, ...summary.buckets.map((b) => b.total));

  const verdictTone =
    summary.verdict === 'strong-improvement'
      ? 'success'
      : summary.verdict === 'needs-adjustment'
        ? 'warning'
        : 'info';

  return (
    <div className="mobile-stack">
      <Card>
        <div className="progress-card-head">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <BarChart3 size={20} color="#0284c7" aria-hidden="true" />
            <h2 style={{ fontSize: '1.15rem', fontWeight: 800 }}>
              Bước 5: Tổng hợp &amp; Phân tích tác động ({summary.periodLabel})
            </h2>
          </div>
          <Badge tone={verdictTone}>{summary.verdictTitle}</Badge>
        </div>

        <div className="mobile-card-actions" style={{ justifyContent: 'space-between' }}>
          <div className="pill-group" role="group" aria-label="Chọn chu kỳ phân tích">
            {TIMEFRAME_TABS.map((tab) => (
              <button
                key={tab.value}
                type="button"
                aria-pressed={timeframe === tab.value}
                className={`pill-btn ${timeframe === tab.value ? 'pill-btn--active' : ''}`}
                onClick={() => setTimeframe(tab.value)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <input
            type="date"
            aria-label="Chọn ngày mốc xem báo cáo"
            className="activity-note-input"
            style={{ width: 'auto' }}
            value={referenceDate}
            onChange={(e) => setReferenceDate(e.target.value)}
          />
        </div>

        {records.length === 0 ? (
          <div className="feeding-demo-shortcut">
            <span style={{ fontSize: '0.88rem' }}>
              Chưa có dữ liệu bữa ăn. Bạn có thể nạp nhanh chuỗi dữ liệu tiến triển 14 ngày để xem
              minh họa biểu đồ và kết luận tự động:
            </span>
            <Button variant="secondary" className="btn-eval" onClick={onSeedSample14Days}>
              <Sparkles size={15} aria-hidden="true" />
              Tạo dữ liệu mẫu 14 ngày
            </Button>
          </div>
        ) : null}
      </Card>

      <div className="grid-4">
        <Card className="progress-kpi-card">
          <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
            Thực hành đúng lịch
          </span>
          <strong className="kpi-value" style={{ color: '#0284c7' }}>
            {summary.adherenceRate}%
          </strong>
          <Badge tone="info">
            {summary.completedSessionCount}/{summary.scheduledTargetCount} bữa mục tiêu
          </Badge>
        </Card>

        <Card className="progress-kpi-card">
          <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
            Hợp tác ăn (Đã ăn + Thích ăn)
          </span>
          <strong className="kpi-value" style={{ color: '#059669' }}>
            {summary.cooperativeRate}%
          </strong>
          <Badge tone="success">
            {summary.cooperativeDelta !== null
              ? `${summary.cooperativeDelta >= 0 ? '+' : ''}${summary.cooperativeDelta}% so với đầu kỳ`
              : `${summary.cooperativeCount}/${summary.completedSessionCount} bữa`}
          </Badge>
        </Card>

        <Card className="progress-kpi-card">
          <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
            Tỷ lệ Con thích ăn
          </span>
          <strong className="kpi-value" style={{ color: '#16a34a' }}>
            {summary.likedRate}%
          </strong>
          <Badge tone="neutral">
            {summary.notEatenCount} chưa ăn · {summary.eatenCount} đã ăn · {summary.likedCount}{' '}
            thích
          </Badge>
        </Card>

        <Card className="progress-kpi-card">
          <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
            Tổng lượt tiếp xúc tích cực
          </span>
          <strong className="kpi-value" style={{ color: '#d97706' }}>
            {summary.totalPositiveExposures}
          </strong>
          <Badge tone="warning">Mốc nghiên cứu: 10–15 lần tiếp xúc</Badge>
        </Card>
      </div>

      <Card>
        <div className="progress-card-head">
          <h3 style={{ fontSize: '1.02rem', fontWeight: 800 }}>
            Biểu đồ phân bố 3 cấp độ ({summary.periodLabel})
          </h3>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', fontSize: '0.78rem' }}>
            <span style={{ color: '#059669', fontWeight: 800 }}>● Con thích ăn</span>
            <span style={{ color: '#0284c7', fontWeight: 800 }}>● Con đã ăn</span>
            <span style={{ color: '#d97706', fontWeight: 800 }}>● Con chưa ăn (tiếp xúc)</span>
          </div>
        </div>

        <div className="feeding-chart-bars" role="img" aria-label="Biểu đồ 3 cấp độ ăn uống">
          {summary.buckets.map((bucket) => {
            const heightPct =
              bucket.total > 0 ? Math.max(16, (bucket.total / maxBucketTotal) * 100) : 6;
            const likedShare = bucket.total > 0 ? (bucket.likedCount / bucket.total) * 100 : 0;
            const eatenShare = bucket.total > 0 ? (bucket.eatenCount / bucket.total) * 100 : 0;
            const notEatenShare =
              bucket.total > 0 ? (bucket.notEatenCount / bucket.total) * 100 : 0;

            return (
              <div key={bucket.label} className="feeding-chart-col">
                <span className="feeding-chart-col__count">{bucket.total || ''}</span>
                <div className="feeding-chart-col__track">
                  <div className="feeding-chart-col__stack" style={{ height: `${heightPct}%` }}>
                    <div
                      style={{ height: `${likedShare}%`, background: '#10b981' }}
                      title={`Con thích ăn: ${bucket.likedCount}`}
                    />
                    <div
                      style={{ height: `${eatenShare}%`, background: '#38bdf8' }}
                      title={`Con đã ăn: ${bucket.eatenCount}`}
                    />
                    <div
                      style={{ height: `${notEatenShare}%`, background: '#fbbf24' }}
                      title={`Con chưa ăn: ${bucket.notEatenCount}`}
                    />
                  </div>
                </div>
                <span className="feeding-chart-col__label">{bucket.label}</span>
              </div>
            );
          })}
        </div>

        {timeframe === 'day' && summary.dayRecords.length > 0 ? (
          <div className="mobile-stack" style={{ gap: '0.45rem', marginTop: '0.5rem' }}>
            {summary.dayRecords.map((rec) => {
              const slotName =
                FEEDING_MEAL_SLOTS.find((s) => s.key === rec.mealSlot)?.label ?? rec.mealSlot;
              return (
                <div key={rec.id} className="task-eval-summary">
                  <strong>
                    {slotName} — {rec.activityTitle}
                  </strong>
                  <span style={{ fontSize: '0.84rem' }}>
                    Mức đạt:{' '}
                    {rec.rating === 'liked'
                      ? 'Con thích ăn'
                      : rec.rating === 'eaten'
                        ? 'Con đã ăn'
                        : 'Con chưa ăn (1 lượt tiếp xúc)'}
                    {rec.note ? ` • ${rec.note}` : ''}
                  </span>
                </div>
              );
            })}
          </div>
        ) : null}
      </Card>

      <Card>
        <h3 style={{ fontSize: '1.02rem', fontWeight: 800 }}>Hiệu quả theo phương pháp</h3>
        <div className="mobile-stack" style={{ gap: '0.55rem' }}>
          {summary.methodStats.map((stat) => (
            <div key={stat.methodTag} className="task-eval-summary">
              <div className="progress-card-head">
                <strong style={{ fontSize: '0.92rem' }}>{stat.label}</strong>
                <Badge tone={stat.cooperativeRate >= 50 ? 'success' : 'neutral'}>
                  Hợp tác ăn: {stat.cooperativeRate}% ({stat.cooperativeCount}/{stat.totalCount}{' '}
                  bữa)
                </Badge>
              </div>
              <div className="eval-progress-track" aria-hidden="true">
                <div
                  className="eval-progress-seg eval-progress-seg--ind"
                  style={{ width: `${stat.cooperativeRate}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Card
        className={
          summary.verdict === 'strong-improvement'
            ? 'feeding-pass-banner'
            : summary.verdict === 'needs-adjustment'
              ? 'feeding-retry-banner'
              : 'feeding-science-card'
        }
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <TrendingUp size={20} color="#047857" aria-hidden="true" />
          <h3 style={{ fontSize: '1.06rem', fontWeight: 800 }}>
            Kết luận tổng quan: {summary.verdictTitle}
          </h3>
        </div>

        <div className="grid-3">
          <div className="feeding-insight-card">
            <strong style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <CheckCircle2 size={16} color="#059669" />
              1. Điểm tích cực của con
            </strong>
            <p style={{ fontSize: '0.86rem', lineHeight: 1.5 }}>{summary.positiveHighlight}</p>
          </div>

          <div className="feeding-insight-card">
            <strong style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <Sparkles size={16} color="#0284c7" />
              2. Phương pháp phù hợp &amp; Gợi ý
            </strong>
            <p style={{ fontSize: '0.86rem', lineHeight: 1.5 }}>{summary.methodRecommendation}</p>
          </div>

          <div className="feeding-insight-card">
            <strong style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <AlertTriangle size={16} color="#d97706" />
              3. Lưu ý an toàn y khoa
            </strong>
            <p style={{ fontSize: '0.86rem', lineHeight: 1.5 }}>{summary.medicalSafetyNote}</p>
          </div>
        </div>
      </Card>

      <div className="mobile-card-actions" style={{ justifyContent: 'space-between' }}>
        <Button variant="secondary" onClick={onBack}>
          <ArrowLeft size={16} aria-hidden="true" />
          Quay lại Bước 4: Lộ trình
        </Button>
        <Button variant="secondary" onClick={onResetDemo}>
          <RotateCcw size={15} aria-hidden="true" />
          Đặt lại luồng Demo Kén ăn
        </Button>
      </div>
    </div>
  );
}
