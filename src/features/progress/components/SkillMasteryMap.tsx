import { useState } from 'react';
import { CalendarClock, CheckCircle2, RefreshCw } from 'lucide-react';
import type {
  SkillMasteryDomain,
  SkillMasteryDomainId,
  SkillMasterySummary,
} from '../services/skillMastery';
import styles from './SkillMasteryMap.module.css';

export interface SkillMasteryMapProps {
  childName?: string;
  summary: SkillMasterySummary;
  onReassess?: () => void;
}

const RADAR_ORDER: SkillMasteryDomainId[] = [
  'communication',
  'social',
  'sensory',
  'independence',
  'routine',
];

const RADAR_SHORT_LABELS: Record<SkillMasteryDomainId, string> = {
  communication: 'Giao tiếp',
  social: 'Tương tác',
  sensory: 'Giác quan',
  independence: 'Tự phục vụ',
  routine: 'Nề nếp',
};

const CX = 180;
const CY = 148;
const MAX_R = 90;
const GRID_LEVELS = [0.34, 0.67, 1];

function polarPoint(index: number, ratio: number): { x: number; y: number } {
  const angle = -Math.PI / 2 + (index * 2 * Math.PI) / 5;
  const r = MAX_R * ratio;
  return {
    x: Number((CX + r * Math.cos(angle)).toFixed(2)),
    y: Number((CY + r * Math.sin(angle)).toFixed(2)),
  };
}

function buildPolygonPoints(ratios: number[]): string {
  return ratios
    .map((ratio, idx) => {
      const pt = polarPoint(idx, ratio);
      return `${pt.x},${pt.y}`;
    })
    .join(' ');
}

function buildSectorWedgePoints(index: number): string {
  const step = (2 * Math.PI) / 5;
  const startAngle = -Math.PI / 2 + index * step - step / 2;
  const endAngle = -Math.PI / 2 + index * step + step / 2;
  const outerR = MAX_R + 42;
  const p1x = Number((CX + outerR * Math.cos(startAngle)).toFixed(2));
  const p1y = Number((CY + outerR * Math.sin(startAngle)).toFixed(2));
  const midAngle = -Math.PI / 2 + index * step;
  const pMidX = Number((CX + (outerR + 8) * Math.cos(midAngle)).toFixed(2));
  const pMidY = Number((CY + (outerR + 8) * Math.sin(midAngle)).toFixed(2));
  const p2x = Number((CX + outerR * Math.cos(endAngle)).toFixed(2));
  const p2y = Number((CY + outerR * Math.sin(endAngle)).toFixed(2));
  return `${CX},${CY} ${p1x},${p1y} ${pMidX},${pMidY} ${p2x},${p2y}`;
}

const LABEL_POSITIONS: Array<{ x: number; y: number; anchor: 'middle' | 'start' | 'end' }> = [
  { x: CX, y: 34, anchor: 'middle' },
  { x: 274, y: 118, anchor: 'start' },
  { x: 244, y: 244, anchor: 'start' },
  { x: 116, y: 244, anchor: 'end' },
  { x: 86, y: 118, anchor: 'end' },
];

function formatDeltaText(delta: number): string {
  if (delta > 0) {
    return `+${delta}%`;
  }
  return `${delta}%`;
}

function getDeltaToneClass(delta: number): string {
  if (delta > 0) {
    return styles.deltaUp ?? '';
  }
  if (delta < 0) {
    return styles.deltaDown ?? '';
  }
  return styles.deltaFlat ?? '';
}

function formatComparisonValue(domain: SkillMasteryDomain, includeDelta: boolean): string {
  if (domain.stage === 'not-started') {
    return 'Chưa có dữ liệu';
  }
  if (domain.baselinePercent !== null && domain.deltaPercent !== null) {
    const base = `${domain.baselinePercent}% → ${domain.percent}%`;
    return includeDelta ? `${base} (${formatDeltaText(domain.deltaPercent)})` : base;
  }
  return `${domain.percent}%`;
}

function getDeltaColor(delta: number | null): string {
  if (delta !== null && delta < 0) {
    return '#be123c';
  }
  if (delta === 0) {
    return '#5b4d7d';
  }
  return '#059669';
}

export function SkillMasteryMap({ childName, summary, onReassess }: SkillMasteryMapProps) {
  const [hoveredDomainId, setHoveredDomainId] = useState<SkillMasteryDomainId | null>(null);
  const [pinnedDomainId, setPinnedDomainId] = useState<SkillMasteryDomainId | null>(null);
  const [spotlightExpanded, setSpotlightExpanded] = useState(false);
  const activeDomainId = hoveredDomainId ?? pinnedDomainId;
  const safeChildName = childName?.trim() || 'bé';
  const { domains, reassessment } = summary;
  const baselineLegendLabel = reassessment.currentWeek <= 1 ? 'Mốc đầu' : 'Tuần 1';
  const currentLegendLabel =
    reassessment.currentWeek <= 1 ? 'Hiện tại' : `Tuần ${reassessment.currentWeek}`;

  const orderedDomains: SkillMasteryDomain[] = RADAR_ORDER.map(
    (id) => domains.find((d) => d.id === id) ?? domains[0]!
  );

  const activeDomain = activeDomainId
    ? (orderedDomains.find((d) => d.id === activeDomainId) ?? null)
    : null;

  const baselineRatios = orderedDomains.map((d) =>
    d.stage === 'not-started' ? 0.14 : Math.max(0.18, (d.baselinePercent ?? d.percent) / 100)
  );
  const currentRatios = orderedDomains.map((d) =>
    d.stage === 'not-started' ? 0.14 : Math.max(0.2, d.percent / 100)
  );

  const handleToggleDomain = (id: SkillMasteryDomainId) => {
    setPinnedDomainId((prev) => (prev === id ? null : id));
  };

  const isPopoverOpen = Boolean(activeDomain) && spotlightExpanded;

  return (
    <section className={styles.section} aria-label="Bản đồ thành thạo 5 kỹ năng">
      <div className={styles.radarCard}>
        <div className={styles.cardHeader}>
          <h3 className={styles.cardTitle}>Biểu đồ 5 nhóm kỹ năng</h3>
          <div className={styles.legend} aria-label="Chú giải biểu đồ">
            {summary.hasAnyBaseline ? (
              <span className={styles.legendItem}>
                <span className={styles.legendDotBaseline} aria-hidden="true" />
                <span>{baselineLegendLabel}</span>
              </span>
            ) : null}
            <span className={styles.legendItem}>
              <span className={styles.legendDotCurrent} aria-hidden="true" />
              <span>{currentLegendLabel}</span>
            </span>
          </div>
        </div>

        <div
          className={styles.radarStage}
          onMouseLeave={() => {
            setHoveredDomainId(null);
            setSpotlightExpanded(false);
          }}
        >
          <svg
            className={styles.radarSvg}
            viewBox="0 0 360 272"
            role="group"
            aria-label={`Biểu đồ mạng nhện 5 nhóm kỹ năng của ${safeChildName}`}
          >
            {GRID_LEVELS.map((level) => (
              <polygon
                key={level}
                points={buildPolygonPoints([level, level, level, level, level])}
                className={styles.gridRing}
              />
            ))}

            {orderedDomains.map((domain, idx) => {
              const end = polarPoint(idx, 1);
              const isActive = activeDomainId === domain.id;
              return (
                <line
                  key={`axis-${domain.id}`}
                  x1={CX}
                  y1={CY}
                  x2={end.x}
                  y2={end.y}
                  className={styles.axisLine}
                  style={
                    isActive
                      ? { stroke: domain.accentColor, strokeWidth: 2.2, opacity: 0.75 }
                      : undefined
                  }
                />
              );
            })}

            {summary.hasAnyBaseline ? (
              <polygon
                points={buildPolygonPoints(baselineRatios)}
                className={styles.baselinePoly}
              />
            ) : null}
            <polygon points={buildPolygonPoints(currentRatios)} className={styles.currentPoly} />

            {orderedDomains.map((domain, idx) => {
              const pt = polarPoint(idx, currentRatios[idx]!);
              const labelPos = LABEL_POSITIONS[idx]!;
              const isActive = activeDomainId === domain.id;
              const shortLabel = RADAR_SHORT_LABELS[domain.id];

              return (
                <g
                  key={domain.id}
                  className={styles.vertexGroup}
                  tabIndex={0}
                  role="button"
                  aria-label={`${domain.label}: ${
                    domain.stage === 'not-started' ? 'Chưa có dữ liệu' : `${domain.percent}%`
                  }`}
                  onMouseEnter={() => setHoveredDomainId(domain.id)}
                  onFocus={() => setHoveredDomainId(domain.id)}
                  onBlur={() => setHoveredDomainId(null)}
                  onClick={() => handleToggleDomain(domain.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleToggleDomain(domain.id);
                    }
                  }}
                >
                  <polygon points={buildSectorWedgePoints(idx)} fill="transparent" />
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={13}
                    fill={domain.accentColor}
                    className={`${styles.vertexHalo} ${isActive ? styles.vertexHaloActive : ''}`}
                  />
                  <circle cx={pt.x} cy={pt.y} r={16} fill="transparent" />
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={5.5}
                    fill={isActive ? domain.accentColor : '#059669'}
                    className={`${styles.vertexDot} ${isActive ? styles.vertexDotActive : ''}`}
                  />
                  <text
                    x={labelPos.x}
                    y={labelPos.y}
                    textAnchor={labelPos.anchor}
                    className={styles.axisLabel}
                    style={isActive ? { fill: domain.accentColor } : undefined}
                  >
                    {shortLabel}
                  </text>
                </g>
              );
            })}
          </svg>

          <div
            className={styles.spotlightWrap}
            onMouseEnter={() => {
              if (activeDomain) {
                setSpotlightExpanded(true);
              }
            }}
            onMouseLeave={() => setSpotlightExpanded(false)}
          >
            {activeDomain ? (
              <div
                className={`${styles.spotlightPopover} ${
                  isPopoverOpen ? styles.spotlightPopoverVisible : ''
                }`}
                style={{ borderColor: activeDomain.accentColor }}
                role="tooltip"
                aria-hidden={!isPopoverOpen}
              >
                <div className={styles.popoverHeader}>
                  <span className={styles.popoverTitleWrap}>
                    <span
                      className={styles.spotlightDot}
                      style={{ backgroundColor: activeDomain.accentColor }}
                      aria-hidden="true"
                    />
                    <strong className={styles.popoverTitle}>{activeDomain.label}</strong>
                  </span>
                  <span
                    className={`${styles.stageInline} ${styles[`stage_${activeDomain.stage}`]}`}
                  >
                    {activeDomain.stageLabel}
                  </span>
                </div>
                <div className={styles.popoverMetrics}>
                  <span
                    className={styles.spotlightValue}
                    style={{ color: getDeltaColor(activeDomain.deltaPercent) }}
                  >
                    {formatComparisonValue(activeDomain, true)}
                  </span>
                  <span className={styles.popoverEvidence}>{activeDomain.evidenceLabel}</span>
                </div>
                <p className={styles.popoverHint}>{activeDomain.nextStepHint}</p>
              </div>
            ) : null}

            <button
              type="button"
              className={`${styles.spotlightBar} ${activeDomain ? styles.spotlightBarActive : ''}`}
              aria-live="polite"
              aria-expanded={activeDomain ? isPopoverOpen : undefined}
              onClick={() => {
                if (activeDomain) {
                  setSpotlightExpanded((prev) => !prev);
                }
              }}
            >
              {activeDomain ? (
                <>
                  <span
                    className={styles.spotlightDot}
                    style={{ backgroundColor: activeDomain.accentColor }}
                    aria-hidden="true"
                  />
                  <span className={styles.spotlightTitle}>{activeDomain.label}:</span>
                  <span
                    className={styles.spotlightValue}
                    style={{ color: getDeltaColor(activeDomain.deltaPercent) }}
                  >
                    {formatComparisonValue(activeDomain, false)}
                  </span>
                  <span className={styles.spotlightEvidence}>• {activeDomain.evidenceLabel}</span>
                </>
              ) : (
                <span className={styles.spotlightHint}>
                  Chạm hoặc rê chuột vào từng đỉnh kỹ năng để xem chi tiết
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      <div className={styles.detailCard}>
        <div className={styles.cardHeader}>
          <h3 className={styles.cardTitle}>Chi tiết tiến bộ từng lĩnh vực</h3>
          <span className={styles.countBadge}>{summary.activeDomainsCount}/5 kỹ năng</span>
        </div>

        <div className={styles.detailList} onMouseLeave={() => setHoveredDomainId(null)}>
          {orderedDomains.map((domain) => {
            const isActive = activeDomainId === domain.id;
            const hasData = domain.stage !== 'not-started';
            const shortLabel = RADAR_SHORT_LABELS[domain.id];

            return (
              <div
                key={domain.id}
                className={`${styles.detailRow} ${isActive ? styles.detailRowActive : ''}`}
                style={isActive ? { borderColor: domain.accentColor } : undefined}
                onMouseEnter={() => setHoveredDomainId(domain.id)}
                onClick={() => handleToggleDomain(domain.id)}
              >
                <div className={styles.detailTop}>
                  <span className={styles.detailTitle} title={domain.label}>
                    {shortLabel}
                  </span>

                  <div className={styles.detailMetrics}>
                    {hasData ? (
                      domain.baselinePercent !== null && domain.deltaPercent !== null ? (
                        <>
                          <span className={styles.percentPair}>
                            <span className={styles.basePct}>{domain.baselinePercent}%</span>
                            <span className={styles.arrow} aria-hidden="true">
                              →
                            </span>
                            <strong
                              className={styles.currPct}
                              style={{ color: domain.accentColor }}
                            >
                              {domain.percent}%
                            </strong>
                          </span>
                          <span
                            className={`${styles.deltaPill} ${getDeltaToneClass(domain.deltaPercent)}`}
                          >
                            {formatDeltaText(domain.deltaPercent)}
                          </span>
                        </>
                      ) : (
                        <>
                          <strong className={styles.currPct} style={{ color: domain.accentColor }}>
                            {domain.percent}%
                          </strong>
                          <span className={styles.baselinePendingPill}>Mốc đầu</span>
                        </>
                      )
                    ) : (
                      <span className={styles.emptyPill}>Chưa có dữ liệu</span>
                    )}
                  </div>
                </div>

                <div className={styles.barTrack} style={{ backgroundColor: domain.trackColor }}>
                  <div
                    className={styles.barFill}
                    style={{
                      width: `${hasData ? domain.percent : 0}%`,
                      backgroundColor: domain.accentColor,
                    }}
                  />
                </div>

                <div className={styles.detailSub}>
                  <span className={styles.detailEvidence}>{domain.evidenceLabel}</span>
                  <span className={`${styles.stageInline} ${styles[`stage_${domain.stage}`]}`}>
                    {domain.stageLabel}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div
        className={`${styles.milestoneCard} ${reassessment.isDue ? styles.milestoneCardDue : ''}`}
        role="region"
        aria-label="Mốc đánh giá lại 4 tuần"
      >
        <div className={styles.milestoneMain}>
          <div className={styles.milestoneIcon} aria-hidden="true">
            {reassessment.isDue ? <CheckCircle2 size={20} /> : <CalendarClock size={20} />}
          </div>
          <div className={styles.milestoneText}>
            <span className={styles.milestoneEyebrow}>
              Chu kỳ 4 tuần • Tuần {reassessment.currentWeek}/4
            </span>
            <h4 className={styles.milestoneTitle}>
              {reassessment.isDue
                ? `Đã tròn 4 tuần đồng hành cùng ${safeChildName}!`
                : `Còn ${reassessment.daysRemaining} ngày tới mốc đánh giá lại 4 tuần`}
            </h4>
          </div>
        </div>

        <div
          className={styles.weekStepper}
          aria-label={`Tiến độ chu kỳ: ${reassessment.progressPercent}%`}
        >
          {([1, 2, 3, 4] as const).map((week) => {
            const reached = week <= reassessment.currentWeek;
            return (
              <div
                key={week}
                className={`${styles.weekNode} ${reached ? styles.weekNodeReached : ''}`}
              >
                <span className={styles.weekDot} />
                <span className={styles.weekLabel}>Tuần {week}</span>
              </div>
            );
          })}
        </div>

        {onReassess ? (
          <div className={styles.milestoneAction}>
            <button
              type="button"
              className={
                reassessment.isDue ? styles.reassessPrimaryBtn : styles.reassessSecondaryBtn
              }
              onClick={onReassess}
            >
              <RefreshCw size={15} aria-hidden="true" />
              <span>{reassessment.isDue ? 'Đánh giá lại 4 tuần' : 'Cập nhật hồ sơ'}</span>
            </button>
          </div>
        ) : null}
      </div>
    </section>
  );
}
