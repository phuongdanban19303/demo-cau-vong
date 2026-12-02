import { AlertTriangle, CheckCircle2, Heart, Lightbulb, Sparkles, TrendingUp } from 'lucide-react';
import { Badge, Card, ProgressBar } from '@/components/ui';
import { TIMEFRAME_LABELS } from '../data/progress.data';
import type { FeedingImpactSummary, Timeframe } from '../types/progress.types';

export interface FeedingImpactSectionProps {
  timeframe: Timeframe;
  summary: FeedingImpactSummary;
}

export function FeedingImpactSection({ timeframe, summary }: FeedingImpactSectionProps) {
  const statusTone =
    summary.conclusionStatus === 'improved'
      ? 'success'
      : summary.conclusionStatus === 'not-yet'
        ? 'warning'
        : 'info';

  const maxBucketTotal = Math.max(
    1,
    ...summary.series.map((pt) => pt.notEaten + pt.eaten + pt.liked)
  );

  return (
    <section
      aria-label="Phân tích hiệu quả can thiệp kén ăn"
      style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}
    >
      <Card
        className={`feeding-conclusion-card feeding-conclusion-card--${summary.conclusionStatus}`}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            flexWrap: 'wrap',
            gap: '0.75rem',
          }}
        >
          <div style={{ display: 'flex', gap: '0.65rem', alignItems: 'flex-start' }}>
            <CheckCircle2
              size={22}
              color={
                summary.conclusionStatus === 'improved'
                  ? '#059669'
                  : summary.conclusionStatus === 'not-yet'
                    ? '#d97706'
                    : '#0284c7'
              }
              style={{ flexShrink: 0, marginTop: 2 }}
              aria-hidden="true"
            />
            <div>
              <h3 style={{ fontSize: '1.08rem', fontWeight: 800 }}>
                Phân tích hiệu quả kén ăn ({TIMEFRAME_LABELS[timeframe]})
              </h3>
              <p style={{ fontSize: '0.96rem', fontWeight: 800, marginTop: 2 }}>
                {summary.conclusionTitle}
              </p>
              <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginTop: 4 }}>
                {summary.conclusionSummary}
              </p>
            </div>
          </div>
          <Badge tone={statusTone}>
            {summary.totalEvaluations} lượt đánh giá ({TIMEFRAME_LABELS[timeframe]})
          </Badge>
        </div>

        <div className="grid-3" style={{ marginTop: '0.25rem' }}>
          <div className="feeding-insight-box feeding-insight-box--good">
            <div className="feeding-insight-box__head">
              <Sparkles size={15} color="#047857" aria-hidden="true" />
              <strong>Điều con làm được</strong>
            </div>
            <p>{summary.whatWorkedWell}</p>
          </div>
          <div className="feeding-insight-box feeding-insight-box--next">
            <div className="feeding-insight-box__head">
              <Lightbulb size={15} color="#0369a1" aria-hidden="true" />
              <strong>Gợi ý điều chỉnh</strong>
            </div>
            <p>{summary.nextAdjustmentTip}</p>
          </div>
          <div className="feeding-insight-box feeding-insight-box--warn">
            <div className="feeding-insight-box__head">
              <AlertTriangle size={15} color="#b45309" aria-hidden="true" />
              <strong>Mốc khám chuyên khoa</strong>
            </div>
            <p>{summary.medicalRedFlagAdvice}</p>
          </div>
        </div>
      </Card>

      <div className="grid-4">
        <Card className="progress-kpi-card">
          <div className="progress-kpi-card__head">
            <h3>Tỷ lệ Đã ăn + Thích ăn</h3>
            <TrendingUp size={18} color="#059669" aria-hidden="true" />
          </div>
          <strong className="kpi-value" style={{ color: '#059669' }}>
            {summary.acceptanceRate === null ? '—' : `${summary.acceptanceRate}%`}
          </strong>
          <Badge tone={summary.acceptanceDelta >= 0 ? 'success' : 'neutral'}>
            {summary.acceptanceDelta > 0
              ? `Cải thiện +${summary.acceptanceDelta}% trong kỳ`
              : `${summary.eatenCount + summary.likedCount}/${summary.totalEvaluations} lượt`}
          </Badge>
        </Card>

        <Card className="progress-kpi-card">
          <div className="progress-kpi-card__head">
            <h3>Tỷ lệ Con thích ăn</h3>
            <Heart size={18} color="#e11d48" aria-hidden="true" />
          </div>
          <strong className="kpi-value" style={{ color: '#e11d48' }}>
            {summary.likedRate === null ? '—' : `${summary.likedRate}%`}
          </strong>
          <Badge tone="neutral">{summary.likedCount} lượt con vui vẻ ăn</Badge>
        </Card>

        <Card className="progress-kpi-card">
          <div className="progress-kpi-card__head">
            <h3>Lượt tiếp xúc tích cực</h3>
            <Sparkles size={18} color="#0284c7" aria-hidden="true" />
          </div>
          <strong className="kpi-value" style={{ color: '#0284c7' }}>
            {summary.totalEvaluations} / {summary.exposureBenchmarkTarget}
          </strong>
          <Badge tone="info">Mốc quen món: 10–15 lần</Badge>
        </Card>

        <Card className="progress-kpi-card">
          <div className="progress-kpi-card__head">
            <h3>Phân bố 3 cấp</h3>
            <CheckCircle2 size={18} color="#d97706" aria-hidden="true" />
          </div>
          <div className="chip-list" style={{ marginTop: '0.25rem' }}>
            <span className="chip">Chưa ăn: {summary.notEatenCount}</span>
            <span className="chip">Đã ăn: {summary.eatenCount}</span>
            <span className="chip">Thích ăn: {summary.likedCount}</span>
          </div>
        </Card>
      </div>

      <div className="grid-2">
        <Card>
          <div className="progress-card-head">
            <h3>Xu hướng 3 cấp theo {TIMEFRAME_LABELS[timeframe]}</h3>
            <div className="chart-legend">
              <span>
                <span className="legend-dot" style={{ background: '#fbbf24' }} />
                Chưa ăn
              </span>
              <span>
                <span className="legend-dot" style={{ background: '#38bdf8' }} />
                Đã ăn
              </span>
              <span>
                <span className="legend-dot" style={{ background: '#10b981' }} />
                Thích ăn
              </span>
            </div>
          </div>

          <div
            className="feeding-stacked-chart"
            role="group"
            aria-label={`Biểu đồ 3 cấp độ ăn uống ${TIMEFRAME_LABELS[timeframe]}`}
          >
            {summary.series.map((point) => {
              const total = point.notEaten + point.eaten + point.liked;
              return (
                <div key={point.label} className="feeding-stacked-col">
                  <div className="feeding-stacked-col__bars">
                    {total === 0 ? (
                      <span className="feeding-stacked-col__empty" />
                    ) : (
                      <>
                        {point.liked > 0 ? (
                          <span
                            className="feeding-bar feeding-bar--liked"
                            style={{
                              height: `${Math.max(12, (point.liked / maxBucketTotal) * 90)}px`,
                            }}
                            title={`Thích ăn: ${point.liked}`}
                          />
                        ) : null}
                        {point.eaten > 0 ? (
                          <span
                            className="feeding-bar feeding-bar--eaten"
                            style={{
                              height: `${Math.max(12, (point.eaten / maxBucketTotal) * 90)}px`,
                            }}
                            title={`Đã ăn: ${point.eaten}`}
                          />
                        ) : null}
                        {point.notEaten > 0 ? (
                          <span
                            className="feeding-bar feeding-bar--not-eaten"
                            style={{
                              height: `${Math.max(12, (point.notEaten / maxBucketTotal) * 90)}px`,
                            }}
                            title={`Chưa ăn: ${point.notEaten}`}
                          />
                        ) : null}
                      </>
                    )}
                  </div>
                  <span className="feeding-stacked-col__label">{point.label}</span>
                </div>
              );
            })}
          </div>
        </Card>

        <Card>
          <div className="progress-card-head">
            <h3>Hiệu quả theo phương pháp đã áp dụng</h3>
            <Badge tone="neutral">{summary.methodBreakdown.length} phương pháp</Badge>
          </div>
          {summary.methodBreakdown.length === 0 ? (
            <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
              Chưa có dữ liệu phương pháp trong kỳ này.
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {summary.methodBreakdown.map((stat) => (
                <ProgressBar
                  key={stat.methodId}
                  value={stat.acceptedCount}
                  max={stat.total}
                  label={`${stat.methodLabel} (${stat.acceptedCount}/${stat.total} lượt Đã ăn/Thích ăn — ${stat.acceptanceRate}%)`}
                />
              ))}
            </div>
          )}
        </Card>
      </div>
    </section>
  );
}
