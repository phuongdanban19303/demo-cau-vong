import { useState } from 'react';
import {
  SKILL_GROUPS,
  SUPPORT_LEVEL_OPTIONS,
  type ActivitySessionLog,
  type SkillGroupId,
} from '@/features/activities';

export function SkillGroupSummary({ logs }: { logs: ActivitySessionLog[] }) {
  const [selected, setSelected] = useState<SkillGroupId | null>(null);
  const selectedGroup = SKILL_GROUPS.find((group) => group.id === selected);
  const groupLogs = logs.filter((log) => log.groupId === selected);
  const steps = groupLogs.flatMap((log) =>
    Object.values(
      log.stepSupportLevels ??
        Object.fromEntries((log.stepSummaries ?? []).map((step) => [step.id, step.supportLevel]))
    )
  );
  return (
    <div aria-label="Ghi nhận theo nhóm kỹ năng" role="group">
      <div className="pill-group">
        {SKILL_GROUPS.map((group) => (
          <button
            key={group.id}
            type="button"
            className={`pill-btn ${group.id === selected ? 'pill-btn--active' : ''}`}
            aria-expanded={group.id === selected}
            onClick={() => setSelected(group.id === selected ? null : group.id)}
          >
            {group.title} · {logs.filter((log) => log.groupId === group.id).length} buổi
          </button>
        ))}
      </div>
      {selectedGroup && (
        <section aria-label="Chi tiết nhóm kỹ năng">
          <h4>{selectedGroup.title}</h4>
          <ul>
            {SUPPORT_LEVEL_OPTIONS.map((option) => (
              <li key={option.value}>
                {option.label}:{' '}
                {groupLogs.filter((log) => log.supportLevel === option.value).length} buổi
              </li>
            ))}
          </ul>
          {steps.length > 0 && (
            <p>
              Con tự làm {steps.filter((level) => level === 'independent').length}/{steps.length}{' '}
              bước đã ghi nhận.
            </p>
          )}
        </section>
      )}
    </div>
  );
}
