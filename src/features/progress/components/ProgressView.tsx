import { useState } from 'react';
import {
  Activity,
  Award,
  BarChart3,
  CheckCircle2,
  HeartHandshake,
  RotateCcw,
  Star,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { APP_ILLUSTRATIONS } from '@/assets/illustrations';
import type { ProblemId } from '@/features/assessment';
import { Badge, Button, Card, CategoryIcon, PlayfulSticker } from '@/components/ui';
import { DOMAIN_IMPACT_BASELINE, TIMEFRAME_METRICS } from '../data/progress.data';
import type { Timeframe } from '../types/progress.types';
import { BeforeAfterChart } from './BeforeAfterChart';
import { ProgressTrendChart } from './ProgressTrendChart';

export interface ProgressViewProps {
  selectedProblemIds: ProblemId[];
  stars: number;
  completedTasksCount: number;
  totalTasksCount: number;
  onBack: () => void;
  onResetDemo: () => void;
}

const TIMEFRAMES: Timeframe[] = ['week', 'month', 'year'];

export function ProgressView({
  selectedProblemIds,
  stars,
  completedTasksCount,
  totalTasksCount,
  onBack,
  onResetDemo,
}: ProgressViewProps) {
  const [timeframe, setTimeframe] = useState<Timeframe>('week');
  const currentMetrics = TIMEFRAME_METRICS[timeframe];
  const impactItems = selectedProblemIds.map((id) => DOMAIN_IMPACT_BASELINE[id]);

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
            đồng hành thực tế.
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
          <Badge tone="info">{currentMetrics.sessionsCount} phiên tập</Badge>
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

      <div className="grid-2">
        <Card>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>
              Xu hướng cải thiện ({currentMetrics.label})
            </h3>
            <Activity size={18} color="#0284c7" aria-hidden="true" />
          </div>
          <ProgressTrendChart series={currentMetrics.series} />
        </Card>

        <Card>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>So sánh Trước vs. Sau lộ trình</h3>
            <Award size={18} color="#059669" aria-hidden="true" />
          </div>
          <BeforeAfterChart items={impactItems} />
        </Card>
      </div>

      <Card>
        <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>Nhận xét theo từng nhóm vấn đề</h3>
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
