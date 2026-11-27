import type { DomainProgressPoint } from '../types/progress.types';

export interface BeforeAfterChartProps {
  items: DomainProgressPoint[];
}

export function BeforeAfterChart({ items }: BeforeAfterChartProps) {
  const rowHeight = 46;
  const width = 560;
  const labelW = 148;
  const maxBarW = 310;
  const height = Math.max(80, items.length * rowHeight + 24);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
      <div className="chart-legend">
        <span>
          <span className="legend-dot" style={{ background: '#94a3b8' }} />
          Trước lộ trình
        </span>
        <span>
          <span className="legend-dot" style={{ background: '#0284c7' }} />
          Sau lộ trình
        </span>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="chart-svg"
        role="img"
        aria-label="Biểu đồ so sánh Trước và Sau lộ trình"
      >
        {items.map((item, idx) => {
          const top = idx * rowHeight + 10;
          const beforeW = (item.beforeScore / 100) * maxBarW;
          const afterW = (item.afterScore / 100) * maxBarW;
          const delta = item.afterScore - item.beforeScore;

          return (
            <g key={item.problemId}>
              <text x={0} y={top + 20} fontSize="12" fontWeight="700" fill="#0f172a">
                {item.label}
              </text>

              <rect x={labelW} y={top + 4} width={beforeW} height={11} rx="4" fill="#94a3b8" />
              <text x={labelW + beforeW + 6} y={top + 13} fontSize="10.5" fill="#475569">
                {item.beforeScore}
              </text>

              <rect x={labelW} y={top + 19} width={afterW} height={13} rx="4" fill="#0284c7" />
              <text
                x={labelW + afterW + 6}
                y={top + 29}
                fontSize="11.5"
                fontWeight="700"
                fill="#0369a1"
              >
                {item.afterScore} (+{delta} điểm)
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
