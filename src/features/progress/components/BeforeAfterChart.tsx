import { useState } from 'react';
import type { DomainProgressPoint } from '../types/progress.types';

export interface BeforeAfterChartProps {
  items: DomainProgressPoint[];
}

export function BeforeAfterChart({ items }: BeforeAfterChartProps) {
  const [activeProblemId, setActiveProblemId] = useState<string | null>(null);

  const rowHeight = 46;
  const width = 560;
  const labelW = 148;
  const maxBarW = 310;
  const height = Math.max(80, items.length * rowHeight + 24);

  const activeIndex = items.findIndex((item) => item.problemId === activeProblemId);
  const activeItem = activeIndex >= 0 ? items[activeIndex]! : null;
  const activeDelta = activeItem ? activeItem.afterScore - activeItem.beforeScore : 0;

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

      <div className="chart-interactive-wrap" onMouseLeave={() => setActiveProblemId(null)}>
        {activeItem ? (
          <div
            role="tooltip"
            aria-label={`Chi tiết so sánh nhóm ${activeItem.label}`}
            className="chart-tooltip chart-tooltip--wide"
            style={{
              left: '50%',
              transform: 'translateX(-50%)',
            }}
          >
            <div className="chart-tooltip__title">{activeItem.label}</div>
            <div className="chart-tooltip__row">
              <span className="legend-dot" style={{ background: '#94a3b8' }} />
              <span>
                Trước lộ trình: <strong>{activeItem.beforeScore}</strong>
              </span>
              <span>•</span>
              <span className="legend-dot" style={{ background: '#0284c7' }} />
              <span>
                Sau lộ trình: <strong>{activeItem.afterScore}</strong> (+{activeDelta} điểm)
              </span>
            </div>
            {(activeItem.logsCount && activeItem.logsCount > 0) ||
            (activeItem.gameWinsCount && activeItem.gameWinsCount > 0) ? (
              <div className="chart-tooltip__meta">
                Đóng góp: {activeItem.logsCount ?? 0} nhật ký • {activeItem.gameWinsCount ?? 0} lượt
                trò chơi đúng
              </div>
            ) : null}
            <div className="chart-tooltip__meta">{activeItem.highlight}</div>
          </div>
        ) : null}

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
            const isActive = item.problemId === activeProblemId;

            return (
              <g
                key={item.problemId}
                data-domain-row={item.problemId}
                tabIndex={0}
                aria-label={`Xem chi tiết ${item.label}`}
                style={{ cursor: 'pointer', outline: 'none' }}
                onMouseEnter={() => setActiveProblemId(item.problemId)}
                onFocus={() => setActiveProblemId(item.problemId)}
                onClick={() =>
                  setActiveProblemId((prev) => (prev === item.problemId ? null : item.problemId))
                }
              >
                <rect
                  x={0}
                  y={top - 3}
                  width={width}
                  height={rowHeight - 2}
                  rx="8"
                  fill={isActive ? '#f0f9ff' : 'transparent'}
                />

                <text x={8} y={top + 20} fontSize="12" fontWeight="700" fill="#0f172a">
                  {item.label}
                </text>

                <rect x={labelW} y={top + 4} width={beforeW} height={11} rx="4" fill="#94a3b8" />
                <text x={labelW + beforeW + 6} y={top + 13} fontSize="10.5" fill="#475569">
                  {item.beforeScore}
                </text>

                <rect
                  x={labelW}
                  y={top + 19}
                  width={afterW}
                  height={13}
                  rx="4"
                  fill={isActive ? '#0369a1' : '#0284c7'}
                />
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
    </div>
  );
}
