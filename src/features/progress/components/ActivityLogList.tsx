import { Clock } from 'lucide-react';
import {
  getSupportLevelLabel,
  SUPPORT_LEVEL_OPTIONS,
  type ActivitySessionLog,
} from '@/features/activities';
import { Badge, Button } from '@/components/ui';
import {
  formatLogTimestamp,
  SUPPORT_BADGE_TONE,
  type LogFilterValue,
} from '../services/logFormatting';

export interface ActivityLogFilterBarProps {
  logs: ActivitySessionLog[];
  activeFilter: LogFilterValue;
  onChangeFilter: (next: LogFilterValue) => void;
}

export function ActivityLogFilterBar({
  logs,
  activeFilter,
  onChangeFilter,
}: ActivityLogFilterBarProps) {
  return (
    <div className="activity-log-filters" role="group" aria-label="Lọc nhật ký theo mức hỗ trợ">
      <button
        type="button"
        aria-pressed={activeFilter === 'all'}
        className={`activity-log-filter-btn ${activeFilter === 'all' ? 'activity-log-filter-btn--active' : ''}`}
        onClick={() => onChangeFilter('all')}
      >
        Tất cả: {logs.length}
      </button>
      {SUPPORT_LEVEL_OPTIONS.map((opt) => {
        const count = logs.filter((log) => log.supportLevel === opt.value).length;
        const isActive = activeFilter === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            aria-pressed={isActive}
            className={`activity-log-filter-btn activity-log-filter-btn--${SUPPORT_BADGE_TONE[opt.value]} ${
              isActive ? 'activity-log-filter-btn--active' : ''
            }`}
            onClick={() => onChangeFilter(isActive ? 'all' : opt.value)}
          >
            {opt.label}: {count}
          </button>
        );
      })}
    </div>
  );
}

export interface ActivityLogListProps {
  logs: ActivitySessionLog[];
  compact?: boolean;
  emptyMessage?: string;
  onEditLog?: (log: ActivitySessionLog) => void;
}

export function ActivityLogList({
  logs,
  compact = false,
  emptyMessage = 'Không có buổi thực hành nào phù hợp bộ lọc này.',
  onEditLog,
}: ActivityLogListProps) {
  if (logs.length === 0) {
    return <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>{emptyMessage}</p>;
  }

  return (
    <div className={compact ? 'activity-log-list activity-log-list--compact' : 'activity-log-list'}>
      {logs.map((log) => {
        const supportLabel = getSupportLevelLabel(log.supportLevel);
        return (
          <article
            key={log.id}
            className={`activity-log-item ${compact ? 'activity-log-item--compact' : ''}`}
          >
            <div className="activity-log-item__head">
              <div
                style={{
                  display: 'flex',
                  gap: '0.35rem',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                }}
              >
                <strong style={{ fontSize: compact ? '0.9rem' : '0.96rem' }}>
                  {log.activityTitle}
                </strong>
                <Badge tone="info">{log.groupTitle}</Badge>
                {log.activityBadge ? <Badge tone="warning">{log.activityBadge}</Badge> : null}
                <Badge tone={SUPPORT_BADGE_TONE[log.supportLevel]}>{supportLabel}</Badge>
              </div>
              <span className="activity-log-item__time">
                <Clock size={12} aria-hidden="true" />
                {compact
                  ? formatLogTimestamp(log.completedAt)
                  : `Thực hành ${formatLogTimestamp(log.completedAt)}`}
              </span>
            </div>

            {!compact &&
              log.confirmedAt &&
              formatLogTimestamp(log.completedAt) !== formatLogTimestamp(log.confirmedAt) && (
                <p className="activity-log-item__time">
                  Xác nhận {formatLogTimestamp(log.confirmedAt)}
                </p>
              )}
            <p style={{ fontSize: compact ? '0.84rem' : '0.9rem', color: 'var(--text-primary)' }}>
              {log.summaryText}
            </p>

            {log.stepSummaries && log.stepSummaries.length > 0 ? (
              <div className="activity-step-summary-list">
                {log.stepSummaries.map((step) => (
                  <Badge key={step.id} tone={SUPPORT_BADGE_TONE[step.supportLevel]}>
                    {step.label}: {getSupportLevelLabel(step.supportLevel)}
                  </Badge>
                ))}
              </div>
            ) : null}

            {!compact && log.note ? (
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                Ghi chú: {log.note}
              </p>
            ) : null}

            {onEditLog ? (
              <div style={{ marginTop: '0.25rem' }}>
                <Button variant="secondary" onClick={() => onEditLog(log)}>
                  Sửa ghi nhận
                </Button>
              </div>
            ) : null}
          </article>
        );
      })}
    </div>
  );
}
