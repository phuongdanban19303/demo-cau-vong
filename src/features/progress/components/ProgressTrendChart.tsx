import { useState } from 'react';
import type { TrendPoint } from '../types/progress.types';

export interface ProgressTrendChartProps {
  series: TrendPoint[];
}

function describePoint(point: TrendPoint) {
  return `${point.label} · ${point.logsCount} buổi ghi nhận · ${point.gameWinsCount} lượt chơi đúng`;
}

export function ProgressTrendChart({ series }: ProgressTrendChartProps) {
  const [selectedLabel, setSelectedLabel] = useState<string | null>(null);
  const active = series.find((point) => point.label === selectedLabel);
  const maximum = Math.max(1, ...series.flatMap((point) => [point.logsCount, point.gameWinsCount]));

  return (
    <div
      role="group"
      aria-label="Biểu đồ số buổi và lượt chơi"
      className="progress-trend-container"
    >
      <div className="chart-legend">
        <span>
          <i className="legend-dot progress-log-bar" />
          Buổi ghi nhận
        </span>
        <span>
          <i className="legend-dot progress-game-bar" />
          Lượt chơi đúng
        </span>
      </div>

      <div className="progress-period-chart-wrap" onMouseLeave={() => setSelectedLabel(null)}>
        <div className="progress-period-grid-lines" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        <div className="progress-period-chart">
          {series.map((point) => {
            const isSelected = selectedLabel === point.label;
            const logHeight =
              point.logsCount > 0 ? Math.max(8, (100 * point.logsCount) / maximum) : 0;
            const gameHeight =
              point.gameWinsCount > 0 ? Math.max(8, (100 * point.gameWinsCount) / maximum) : 0;

            return (
              <button
                type="button"
                key={point.label}
                className={`progress-period-column ${
                  isSelected ? 'progress-period-column--active' : ''
                }`}
                aria-label={describePoint(point)}
                aria-pressed={isSelected}
                onMouseEnter={() => setSelectedLabel(point.label)}
                onFocus={() => setSelectedLabel(point.label)}
                onBlur={() => setSelectedLabel(null)}
                onClick={() =>
                  setSelectedLabel((prev) => (prev === point.label ? null : point.label))
                }
              >
                <span className="progress-period-bars" aria-hidden="true">
                  <span className="progress-bar-col">
                    {point.logsCount > 0 ? (
                      <em className="progress-bar-val progress-bar-val--log">{point.logsCount}</em>
                    ) : null}
                    <span className="progress-log-bar" style={{ height: `${logHeight}%` }} />
                  </span>
                  <span className="progress-bar-col">
                    {point.gameWinsCount > 0 ? (
                      <em className="progress-bar-val progress-bar-val--game">
                        {point.gameWinsCount}
                      </em>
                    ) : null}
                    <span className="progress-game-bar" style={{ height: `${gameHeight}%` }} />
                  </span>
                </span>
                <span className="progress-period-label">{point.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {active ? (
        <p role="tooltip" className="progress-period-detail progress-period-detail--active">
          {describePoint(active)}
        </p>
      ) : (
        <p className="progress-period-detail progress-period-detail--hint">
          Di chuột hoặc chạm vào một cột để xem chi tiết số buổi và lượt chơi.
        </p>
      )}
    </div>
  );
}
