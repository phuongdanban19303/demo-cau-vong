import { useState } from 'react';
import type { TrendPoint } from '../types/progress.types';

export interface ProgressTrendChartProps {
  series: TrendPoint[];
}

function formatPointContributions(pt: TrendPoint): string | null {
  const parts: string[] = [];
  if (pt.logsCount && pt.logsCount > 0) {
    parts.push(`${pt.logsCount} nhật ký`);
  }
  if (pt.gameWinsCount && pt.gameWinsCount > 0) {
    parts.push(`${pt.gameWinsCount} lượt trò chơi đúng`);
  }
  if (pt.tasksCount && pt.tasksCount > 0) {
    parts.push(`${pt.tasksCount} bài lịch tập`);
  }
  return parts.length > 0 ? parts.join(' • ') : null;
}

export function ProgressTrendChart({ series }: ProgressTrendChartProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const width = 560;
  const height = 220;
  const padX = 44;
  const padY = 24;
  const plotW = width - padX * 2;
  const plotH = height - padY * 2;
  const baselineY = padY + plotH;

  const getX = (idx: number) =>
    series.length <= 1 ? padX + plotW / 2 : padX + (idx / (series.length - 1)) * plotW;
  const getY = (val: number) => padY + ((100 - val) / 100) * plotH;

  const colWidth = series.length <= 1 ? plotW : plotW / (series.length - 1);

  const interactionCoords = series.map((pt, idx) => `${getX(idx)},${getY(pt.interactionScore)}`);
  const interactionPoints = interactionCoords.join(' ');
  const interactionAreaPoints =
    series.length > 0
      ? `${getX(0)},${baselineY} ${interactionPoints} ${getX(series.length - 1)},${baselineY}`
      : '';
  const meltdownPoints = series
    .map((pt, idx) => `${getX(idx)},${getY(pt.meltdownLevel)}`)
    .join(' ');

  const activePoint =
    activeIndex !== null && activeIndex >= 0 && activeIndex < series.length
      ? series[activeIndex]
      : null;
  const prevPoint =
    activeIndex !== null && activeIndex > 0 ? (series[activeIndex - 1] ?? null) : null;

  const leftPct = activeIndex !== null ? (getX(activeIndex) / width) * 100 : 50;
  const tooltipTransform =
    leftPct < 24 ? 'translateX(0)' : leftPct > 76 ? 'translateX(-100%)' : 'translateX(-50%)';
  const activeContribution = activePoint ? formatPointContributions(activePoint) : null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
      <div className="chart-legend">
        <span>
          <span className="legend-dot" style={{ background: '#059669' }} />
          Tương tác &amp; Tự chủ (tăng)
        </span>
        <span>
          <span className="legend-dot" style={{ background: '#dc2626' }} />
          Căng thẳng / Meltdown (giảm)
        </span>
      </div>

      <div className="chart-interactive-wrap" onMouseLeave={() => setActiveIndex(null)}>
        {activePoint ? (
          <div
            role="tooltip"
            aria-label={`Chi tiết xu hướng ${activePoint.label}`}
            className="chart-tooltip"
            style={{
              left: `${leftPct}%`,
              transform: tooltipTransform,
            }}
          >
            <div className="chart-tooltip__title">Mốc {activePoint.label}</div>
            <div className="chart-tooltip__row">
              <span className="legend-dot" style={{ background: '#059669' }} />
              <span>
                Tương tác &amp; Tự chủ: <strong>{activePoint.interactionScore}</strong>
                {prevPoint && activePoint.interactionScore !== prevPoint.interactionScore
                  ? ` (${activePoint.interactionScore - prevPoint.interactionScore > 0 ? '+' : ''}${
                      activePoint.interactionScore - prevPoint.interactionScore
                    })`
                  : ''}
              </span>
            </div>
            <div className="chart-tooltip__row">
              <span className="legend-dot" style={{ background: '#dc2626' }} />
              <span>
                Căng thẳng / Meltdown: <strong>{activePoint.meltdownLevel}</strong>
                {prevPoint && activePoint.meltdownLevel !== prevPoint.meltdownLevel
                  ? ` (${activePoint.meltdownLevel - prevPoint.meltdownLevel > 0 ? '+' : ''}${
                      activePoint.meltdownLevel - prevPoint.meltdownLevel
                    })`
                  : ''}
              </span>
            </div>
            {activeContribution ? (
              <div className="chart-tooltip__meta">Ghi nhận tại mốc: {activeContribution}</div>
            ) : (
              <div className="chart-tooltip__meta">Chưa có buổi mới tại mốc này</div>
            )}
          </div>
        ) : null}

        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="chart-svg"
          role="img"
          aria-label="Biểu đồ xu hướng tiến bộ"
        >
          <defs>
            <linearGradient id="interactionAreaGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#059669" stopOpacity="0.24" />
              <stop offset="100%" stopColor="#059669" stopOpacity="0.02" />
            </linearGradient>
          </defs>

          {[0, 25, 50, 75, 100].map((tick) => {
            const y = getY(tick);
            return (
              <g key={tick}>
                <line
                  x1={padX}
                  y1={y}
                  x2={width - padX}
                  y2={y}
                  stroke="#e2e8f0"
                  strokeDasharray="4 4"
                />
                <text x={padX - 8} y={y + 4} textAnchor="end" fontSize="11" fill="#64748b">
                  {tick}
                </text>
              </g>
            );
          })}

          {interactionAreaPoints ? (
            <polygon fill="url(#interactionAreaGradient)" points={interactionAreaPoints} />
          ) : null}
          <polyline fill="none" stroke="#059669" strokeWidth="3" points={interactionPoints} />
          <polyline fill="none" stroke="#dc2626" strokeWidth="3" points={meltdownPoints} />

          {series.map((pt, idx) => {
            const cx = getX(idx);
            const cyInt = getY(pt.interactionScore);
            const cyMel = getY(pt.meltdownLevel);
            const isActive = activeIndex === idx;
            return (
              <g key={pt.label}>
                {isActive ? (
                  <line
                    x1={cx}
                    y1={padY}
                    x2={cx}
                    y2={baselineY}
                    stroke="#0284c7"
                    strokeWidth="1.5"
                    strokeDasharray="3 3"
                  />
                ) : null}

                <circle
                  cx={cx}
                  cy={cyInt}
                  r={isActive ? 6.5 : 4.5}
                  fill="#059669"
                  stroke={isActive ? '#ffffff' : 'none'}
                  strokeWidth={isActive ? 2 : 0}
                />
                <text
                  x={cx}
                  y={cyInt - 9}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="700"
                  fill="#047857"
                >
                  {pt.interactionScore}
                </text>

                <circle
                  cx={cx}
                  cy={cyMel}
                  r={isActive ? 6.5 : 4.5}
                  fill="#dc2626"
                  stroke={isActive ? '#ffffff' : 'none'}
                  strokeWidth={isActive ? 2 : 0}
                />
                <text
                  x={cx}
                  y={cyMel + 15}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="700"
                  fill="#b91c1c"
                >
                  {pt.meltdownLevel}
                </text>

                <text
                  x={cx}
                  y={height - 4}
                  textAnchor="middle"
                  fontSize="12"
                  fontWeight={isActive ? '800' : '600'}
                  fill={isActive ? '#0284c7' : '#334155'}
                >
                  {pt.label}
                </text>

                <rect
                  x={cx - colWidth / 2}
                  y={padY - 12}
                  width={colWidth}
                  height={height - padY + 12}
                  fill="transparent"
                  data-trend-index={idx}
                  tabIndex={0}
                  aria-label={`Xem số liệu mốc ${pt.label}`}
                  style={{ cursor: 'pointer', outline: 'none' }}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onFocus={() => setActiveIndex(idx)}
                  onClick={() => setActiveIndex((prev) => (prev === idx ? null : idx))}
                />
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
