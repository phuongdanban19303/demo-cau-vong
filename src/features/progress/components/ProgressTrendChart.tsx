import type { TrendPoint } from '../types/progress.types';

export interface ProgressTrendChartProps {
  series: TrendPoint[];
}

export function ProgressTrendChart({ series }: ProgressTrendChartProps) {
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

  const interactionCoords = series.map((pt, idx) => `${getX(idx)},${getY(pt.interactionScore)}`);
  const interactionPoints = interactionCoords.join(' ');
  const interactionAreaPoints =
    series.length > 0
      ? `${getX(0)},${baselineY} ${interactionPoints} ${getX(series.length - 1)},${baselineY}`
      : '';
  const meltdownPoints = series
    .map((pt, idx) => `${getX(idx)},${getY(pt.meltdownLevel)}`)
    .join(' ');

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
          return (
            <g key={pt.label}>
              <circle cx={cx} cy={cyInt} r="4.5" fill="#059669" />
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

              <circle cx={cx} cy={cyMel} r="4.5" fill="#dc2626" />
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
                fontWeight="600"
                fill="#334155"
              >
                {pt.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
