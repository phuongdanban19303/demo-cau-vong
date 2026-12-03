import { GOAL_DEFINITIONS, PROBLEM_DOMAINS } from '@/features/assessment';
import {
  getCompanionSummaryFromCapabilities,
  getJourneyReadiness,
  parseClockMinutes,
} from '@/features/parent-onboarding';
import {
  applySchedulePreviewPreservingHistory,
  generateSevenDayPreviewSchedule,
  getRoadmapStartDate,
  getRoadmapWeek,
  getTodayDayIndex,
  type TimetableTask,
} from '@/features/roadmap';
import type { GoalSelection, ProblemId } from '@/types/care';
import type { ExternalAssessmentInfo } from '@/types/parentJourney';
import type { FamilyState } from '../types/familyState.types';

export const PLAN_DURATION_WEEKS = 4;
export const MIN_PLAN_SESSION_MINUTES = 5;

export interface ParentPlanDraft {
  sourceFingerprint: string;
  roadmapStartDate: string;
  duration: '1m';
  selectedProblemIds: ProblemId[];
  selectedGoals: GoalSelection[];
  tasks: TimetableTask[];
  companionSummary: Array<{ label: string; value: string }>;
  externalSummaryNote: string | null;
}

export type CreateParentPlanDraftResult =
  | { ok: true; draft: ParentPlanDraft }
  | {
      ok: false;
      reason: 'not-ready' | 'window-too-short' | 'empty-schedule';
      message: string;
    };

export type ApplyParentPlanDraftResult =
  | { ok: true; state: FamilyState }
  | {
      ok: false;
      reason: 'not-ready' | 'stale-fingerprint' | 'empty-tasks';
      message: string;
    };

export function computePlanSourceFingerprint(state: FamilyState): string {
  const sortedConcerns = [...state.parentJourney.concernIds].sort();
  const sortedGoals = [...state.onboardingState.draftSelectedGoalIds].sort();
  const sortedSlots = [...state.onboardingState.profileDraft.preferredSlots].sort();
  const slotWindows = Object.fromEntries(
    sortedSlots.map((slot) => [
      slot,
      state.onboardingState.profileDraft.slotTimeWindows?.[slot] ?? null,
    ])
  );

  return JSON.stringify({
    concerns: sortedConcerns,
    goals: sortedGoals,
    capabilities: state.onboardingState.draftCapabilities,
    slots: sortedSlots,
    slotWindows,
    externalAssessment: state.parentJourney.externalAssessment ?? null,
    name: state.onboardingState.profileDraft.name.trim(),
    birthYear: state.onboardingState.profileDraft.birthYear ?? null,
    companionName: state.onboardingState.profileDraft.companionName.trim(),
  });
}

function formatExternalSummaryNote(ext: ExternalAssessmentInfo | null): string | null {
  if (!ext || (!ext.summary.trim() && !ext.provider?.trim())) {
    return null;
  }
  const parts = [ext.provider?.trim() ? `(${ext.provider.trim()})` : '', ext.summary.trim()].filter(
    Boolean
  );
  return `Phụ huynh cung cấp ${parts.join(' ')}`.trim();
}

export function createParentPlanDraft(
  state: FamilyState,
  now: Date = new Date()
): CreateParentPlanDraftResult {
  const readiness = getJourneyReadiness(
    {
      journey: state.parentJourney,
      onboarding: state.onboardingState,
    },
    now
  );

  if (!readiness.canPreviewPlan) {
    return {
      ok: false,
      reason: 'not-ready',
      message: 'Hãy hoàn tất và xác nhận đủ 4 phần trong Hiểu con trước khi tạo lịch 4 tuần.',
    };
  }

  const preferredSlots =
    state.onboardingState.profileDraft.preferredSlots.length > 0
      ? state.onboardingState.profileDraft.preferredSlots
      : (['evening'] as FamilyState['childProfile']['preferredSlots']);
  const windows = state.onboardingState.profileDraft.slotTimeWindows ?? {};

  for (const slot of preferredSlots) {
    const win = windows[slot];
    if (!win) {
      continue;
    }
    const startMin = parseClockMinutes(win.start);
    const endMin = parseClockMinutes(win.end);
    if (startMin === null || endMin === null || endMin - startMin < MIN_PLAN_SESSION_MINUTES) {
      return {
        ok: false,
        reason: 'window-too-short',
        message: 'Khung giờ rảnh tối thiểu phải dài ít nhất 5 phút để xếp được bài tập.',
      };
    }
  }

  const goalIds = state.onboardingState.draftSelectedGoalIds;
  const pickedGoals = GOAL_DEFINITIONS.filter((g) => goalIds.includes(g.id));
  if (pickedGoals.length === 0) {
    return {
      ok: false,
      reason: 'not-ready',
      message: 'Chọn ít nhất 1 mục tiêu kỹ năng trước khi tạo bản nháp lộ trình.',
    };
  }

  const roadmapStartDate = getRoadmapStartDate(now);
  const todayDayIndex = getTodayDayIndex(now);
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const externalSummaryNote = formatExternalSummaryNote(state.parentJourney.externalAssessment);
  const companionSummary = getCompanionSummaryFromCapabilities(
    state.onboardingState.draftCapabilities
  );
  const companionBrief = companionSummary.map((item) => `${item.label}: ${item.value}`).join(' · ');
  const combinedNote =
    [companionBrief, externalSummaryNote].filter(Boolean).join(' | ') || undefined;

  const tasks: TimetableTask[] = [];

  for (let weekNumber = 1; weekNumber <= PLAN_DURATION_WEEKS; weekNumber += 1) {
    const weekly = generateSevenDayPreviewSchedule({
      goals: pickedGoals,
      preferredSlots,
      weekNumber,
    });

    for (const item of weekly) {
      const slotWindow = windows[item.slot];
      if (weekNumber === 1) {
        if (item.dayIndex < todayDayIndex) {
          continue;
        }
        if (item.dayIndex === todayDayIndex && slotWindow) {
          const endMin = parseClockMinutes(slotWindow.end);
          if (endMin !== null && endMin - nowMinutes < MIN_PLAN_SESSION_MINUTES) {
            continue;
          }
        }
      }

      tasks.push({
        ...item,
        id: `${roadmapStartDate}::${item.id}`,
        timeWindow: slotWindow,
        personalNote: combinedNote,
      });
    }
  }

  if (tasks.length === 0) {
    return {
      ok: false,
      reason: 'empty-schedule',
      message: 'Không còn buổi nào phù hợp khung giờ hiện tại — hãy chọn khung giờ rộng hơn.',
    };
  }

  const nowIso = now.toISOString();
  const selectedGoals: GoalSelection[] = pickedGoals.map((goal) => ({
    goalId: goal.id,
    version: goal.version,
    problemId: goal.problemId,
    selectedAt: nowIso,
    sourceSnapshotId: `journey-${nowIso}`,
    sourceSymptoms: goal.sourceSymptoms,
    usualSupportCondition: goal.usualSupportCondition,
    difficultyLabel: goal.difficultyLabel,
    isPriority: true,
  }));

  return {
    ok: true,
    draft: {
      sourceFingerprint: computePlanSourceFingerprint(state),
      roadmapStartDate,
      duration: '1m',
      selectedProblemIds: state.parentJourney.concernIds,
      selectedGoals,
      tasks,
      companionSummary,
      externalSummaryNote,
    },
  };
}

export function applyParentPlanDraft(
  prevState: FamilyState,
  draft: ParentPlanDraft,
  editedTasks: TimetableTask[],
  now: Date = new Date()
): ApplyParentPlanDraftResult {
  const readiness = getJourneyReadiness(
    {
      journey: prevState.parentJourney,
      onboarding: prevState.onboardingState,
    },
    now
  );
  if (!readiness.canPreviewPlan) {
    return {
      ok: false,
      reason: 'not-ready',
      message: 'Hồ sơ Hiểu con chưa đủ 4 phần đã xác nhận.',
    };
  }

  if (computePlanSourceFingerprint(prevState) !== draft.sourceFingerprint) {
    return {
      ok: false,
      reason: 'stale-fingerprint',
      message: 'Hồ sơ Hiểu con vừa thay đổi, vui lòng tạo lại bản nháp trước khi kích hoạt.',
    };
  }

  if (editedTasks.length === 0) {
    return {
      ok: false,
      reason: 'empty-tasks',
      message: 'Danh sách lịch tập đang trống — hãy giữ ít nhất 1 buổi trước khi kích hoạt.',
    };
  }

  const alreadyActive =
    Boolean(prevState.parentJourney.activatedAt) || prevState.parentJourney.legacyActivated;

  const windows = prevState.onboardingState.profileDraft.slotTimeWindows ?? {};
  const normalizedEdited = editedTasks.map((task) => ({
    ...task,
    timeWindow: task.timeWindow ?? windows[task.slot],
  }));

  const currentWeek = alreadyActive ? getRoadmapWeek(prevState.roadmapStartDate, now) : 1;
  const todayDayIndex = alreadyActive ? getTodayDayIndex(now) : 0;

  const finalTasks = alreadyActive
    ? applySchedulePreviewPreservingHistory(
        prevState.tasks,
        normalizedEdited,
        currentWeek,
        todayDayIndex
      )
    : normalizedEdited;

  const validProblemIds = new Set(PROBLEM_DOMAINS.map((d) => d.id));
  const selectedProblems = prevState.parentJourney.concernIds
    .filter((id) => validProblemIds.has(id))
    .map((id) => ({
      id,
      priority:
        prevState.selectedProblems.find((p) => p.id === id)?.priority ?? ('moderate' as const),
    }));

  const nowIso = now.toISOString();

  return {
    ok: true,
    state: {
      ...prevState,
      activeMode: 'parent',
      parentTab: alreadyActive ? 'schedule' : 'today',
      parentJourney: {
        ...prevState.parentJourney,
        activatedAt: prevState.parentJourney.activatedAt ?? nowIso,
      },
      onboardingState: {
        ...prevState.onboardingState,
        step: 'completed',
        completed: true,
        updatedAt: nowIso,
      },
      childProfile: {
        ...prevState.childProfile,
        ...prevState.onboardingState.profileDraft,
      },
      selectedProblems,
      selectedGoals: draft.selectedGoals,
      duration: '1m',
      roadmapStartDate: alreadyActive ? prevState.roadmapStartDate : draft.roadmapStartDate,
      tasks: finalTasks,
    },
  };
}
