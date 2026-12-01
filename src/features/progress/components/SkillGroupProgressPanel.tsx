import { useState } from 'react';
import {
  SKILL_GROUPS,
  SUPPORT_LEVEL_OPTIONS,
  type ActivitySessionLog,
  type SkillGroupId,
} from '@/features/activities';
import { Badge } from '@/components/ui';

const SUPPORT_TONE_CLASS = {
  independent: 'skill-metric-card--independent',
  prompted: 'skill-metric-card--prompted',
  'not-done': 'skill-metric-card--not-done',
} as const;

/**
 * Displays per-skill-group practice counts, support-level breakdown bars, and recorded step independence.
 */
export function SkillGroupProgressPanel({ logs }: { logs: ActivitySessionLog[] }) {
  const [selected, setSelected] = useState<SkillGroupId | null>(null);
  const selectedGroup = SKILL_GROUPS.find((group) => group.id === selected);
  const groupLogs = logs.filter((log) => log.groupId === selected);
  const steps = groupLogs.flatMap((log) =>
    Object.values(
      log.stepSupportLevels ??
        Object.fromEntries((log.stepSummaries ?? []).map((step) => [step.id, step.supportLevel]))
    )
  );
  const totalInGroup = groupLogs.length;
  const independentLogsCount = groupLogs.filter((l) => l.supportLevel === 'independent').length;
  const promptedLogsCount = groupLogs.filter((l) => l.supportLevel === 'prompted').length;
  const notDoneLogsCount = groupLogs.filter((l) => l.supportLevel === 'not-done').length;

  return (
    <div aria-label="Ghi nhận theo nhóm kỹ năng" role="group" className="skill-summary-wrap">
      <div className="pill-group">
        {SKILL_GROUPS.map((group) => {
          const count = logs.filter((log) => log.groupId === group.id).length;
          return (
            <button
              key={group.id}
              type="button"
              className={`pill-btn ${group.id === selected ? 'pill-btn--active' : ''}`}
              aria-expanded={group.id === selected}
              onClick={() => setSelected(group.id === selected ? null : group.id)}
            >
              {group.title} · {count} buổi
            </button>
          );
        })}
      </div>

      {selectedGroup ? (
        <section aria-label="Chi tiết nhóm kỹ năng" className="skill-summary-panel">
          <div className="skill-summary-panel__head">
            <h4>{selectedGroup.title}</h4>
            <Badge tone="info">{totalInGroup} buổi</Badge>
          </div>

          {totalInGroup > 0 ? (
            <div className="skill-ratio-bar" aria-hidden="true">
              {independentLogsCount > 0 ? (
                <span
                  className="skill-ratio-bar__seg skill-ratio-bar__seg--independent"
                  style={{ width: `${(independentLogsCount / totalInGroup) * 100}%` }}
                />
              ) : null}
              {promptedLogsCount > 0 ? (
                <span
                  className="skill-ratio-bar__seg skill-ratio-bar__seg--prompted"
                  style={{ width: `${(promptedLogsCount / totalInGroup) * 100}%` }}
                />
              ) : null}
              {notDoneLogsCount > 0 ? (
                <span
                  className="skill-ratio-bar__seg skill-ratio-bar__seg--not-done"
                  style={{ width: `${(notDoneLogsCount / totalInGroup) * 100}%` }}
                />
              ) : null}
            </div>
          ) : null}

          <ul className="skill-summary-metrics">
            {SUPPORT_LEVEL_OPTIONS.map((option) => {
              const count = groupLogs.filter((log) => log.supportLevel === option.value).length;
              return (
                <li
                  key={option.value}
                  className={`skill-metric-card ${SUPPORT_TONE_CLASS[option.value]}`}
                >
                  {option.label}: <strong>{count} buổi</strong>
                </li>
              );
            })}
          </ul>

          {steps.length > 0 ? (
            <p className="skill-summary-steps">
              Con tự làm {steps.filter((level) => level === 'independent').length}/{steps.length}{' '}
              bước đã ghi nhận.
            </p>
          ) : null}
        </section>
      ) : (
        <p className="skill-summary-hint">
          Chọn một nhóm kỹ năng ở trên để xem tỷ lệ Con tự làm, Có gợi ý và số bước đã ghi nhận.
        </p>
      )}
    </div>
  );
}
