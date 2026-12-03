import { describe, expect, it } from 'vitest';
import { createInitialFamilyState } from './familyStateStorage';
import {
  applyParentPlanDraft,
  computePlanSourceFingerprint,
  createParentPlanDraft,
} from './parentPlan';

function createReadyState() {
  const state = createInitialFamilyState();
  state.parentJourney = {
    ...state.parentJourney,
    stage: 'assessed',
    concernIds: ['communication'],
    confirmedSections: ['about', 'concerns', 'capabilities', 'goals'],
    externalAssessment: {
      provider: 'Bệnh viện Nhi TW',
      summary: 'Bé phản hồi tốt với 2 thẻ ảnh lớn.',
      unmappedGoalNote: 'Chú ý thêm giờ ở lớp',
    },
  };
  state.onboardingState.profileDraft = {
    name: 'Bé Bông',
    birthYear: 2022,
    companionName: 'Mẹ',
    preferredSlots: ['evening'],
    slotTimeWindows: {
      evening: { start: '19:30', end: '20:30' },
    },
  };
  state.onboardingState.draftCapabilities = {
    communicationLevel: 'gestures-cards',
    visualSupport: 'two-cards',
    adultSupport: 'light-cue',
  };
  state.onboardingState.draftSelectedGoalIds = ['goal-comm-choice-aac'];
  return state;
}

describe('parentPlan service', () => {
  it('builds 4-week draft anchored from Monday with anchor-prefixed IDs, confirmed timeWindow, and Phụ huynh cung cấp note', () => {
    const state = createReadyState();
    // Wednesday 2026-12-02 10:00 local -> Monday anchor = 2026-11-30
    const now = new Date(2026, 11, 2, 10, 0, 0);
    const result = createParentPlanDraft(state, now);

    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect(result.draft.roadmapStartDate).toBe('2026-11-30');
    expect(result.draft.duration).toBe('1m');
    expect(result.draft.sourceFingerprint).toBe(computePlanSourceFingerprint(state));

    const weeks = new Set(result.draft.tasks.map((t) => t.weekNumber));
    expect(weeks).toEqual(new Set([1, 2, 3, 4]));
    expect(result.draft.tasks.every((t) => t.id.startsWith('2026-11-30::'))).toBe(true);
    expect(result.draft.tasks.every((t) => t.slot === 'evening')).toBe(true);
    expect(
      result.draft.tasks.every(
        (t) => t.timeWindow?.start === '19:30' && t.timeWindow?.end === '20:30'
      )
    ).toBe(true);

    // Mid-week Wednesday (dayIndex=2): week 1 must exclude Monday (0) & Tuesday (1), keep Wed..Sun
    const week1Days = result.draft.tasks.filter((t) => t.weekNumber === 1).map((t) => t.dayIndex);
    expect(week1Days.every((d) => d >= 2)).toBe(true);
    expect(result.draft.externalSummaryNote).toMatch(/Phụ huynh cung cấp.*2 thẻ ảnh lớn/i);
  });

  it('excludes today slot on Sunday night if time window already ended, while keeping weeks 2-4', () => {
    const state = createReadyState();
    state.onboardingState.profileDraft.slotTimeWindows = {
      evening: { start: '19:00', end: '19:30' },
    };
    // Sunday 2026-12-06 at 20:00 -> dayIndex 6 ended; weeks 2..4 still remain
    const sundayNight = new Date(2026, 11, 6, 20, 0, 0);
    const result = createParentPlanDraft(state, sundayNight);

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.draft.tasks.filter((t) => t.weekNumber === 1)).toHaveLength(0);
    expect(result.draft.tasks.some((t) => t.weekNumber === 2)).toBe(true);
  });

  it('rejects draft when confirmed slot windows are shorter than minimum 5-minute session duration', () => {
    const state = createReadyState();
    state.onboardingState.profileDraft.slotTimeWindows = {
      evening: { start: '19:00', end: '19:03' },
    };

    const result = createParentPlanDraft(state, new Date(2026, 11, 2, 10, 0, 0));
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.reason).toBe('window-too-short');
  });

  it('rejects stale fingerprint after Hiểu con change and rejects empty edited list', () => {
    const state = createReadyState();
    const now = new Date(2026, 11, 2, 10, 0, 0);
    const draftRes = createParentPlanDraft(state, now);
    expect(draftRes.ok).toBe(true);
    if (!draftRes.ok) return;

    // Empty edited list rejected
    const emptyApply = applyParentPlanDraft(state, draftRes.draft, [], now);
    expect(emptyApply.ok).toBe(false);
    if (!emptyApply.ok) {
      expect(emptyApply.reason).toBe('empty-tasks');
    }

    // Mutate concern/goal after generating draft -> stale fingerprint
    const mutated = createReadyState();
    mutated.onboardingState.profileDraft.slotTimeWindows = {
      evening: { start: '20:00', end: '21:00' },
    };
    const staleApply = applyParentPlanDraft(mutated, draftRes.draft, draftRes.draft.tasks, now);
    expect(staleApply.ok).toBe(false);
    if (!staleApply.ok) {
      expect(staleApply.reason).toBe('stale-fingerprint');
    }
  });

  it('commits exact edited task list on activation and preserves completed history + stars on re-assessment', () => {
    const state = createReadyState();
    const now = new Date(2026, 11, 2, 10, 0, 0);
    const draftRes = createParentPlanDraft(state, now);
    expect(draftRes.ok).toBe(true);
    if (!draftRes.ok) return;

    const editedTasks = draftRes.draft.tasks
      .slice(0, 5)
      .map((task, idx) => (idx === 0 ? { ...task, durationMinutes: 15 } : task));

    const activated = applyParentPlanDraft(state, draftRes.draft, editedTasks, now);
    expect(activated.ok).toBe(true);
    if (!activated.ok) return;

    expect(activated.state.parentJourney.activatedAt).not.toBeNull();
    expect(activated.state.tasks).toEqual(editedTasks);
    expect(activated.state.duration).toBe('1m');
    expect(activated.state.selectedGoals.map((g) => g.goalId)).toEqual(['goal-comm-choice-aac']);

    // Simulate active completed task & stars, then update schedule in week 1 day 2
    const withHistory = {
      ...activated.state,
      stars: 9,
      tasks: [
        { ...activated.state.tasks[0]!, id: 'completed-task-keep', completed: true, dayIndex: 0 },
        ...activated.state.tasks.slice(1),
      ],
    };
    const reDraftRes = createParentPlanDraft(withHistory, now);
    expect(reDraftRes.ok).toBe(true);
    if (!reDraftRes.ok) return;

    const nextEdited = reDraftRes.draft.tasks.slice(0, 3);
    const updated = applyParentPlanDraft(withHistory, reDraftRes.draft, nextEdited, now);
    expect(updated.ok).toBe(true);
    if (!updated.ok) return;

    expect(updated.state.stars).toBe(9);
    expect(updated.state.tasks.some((t) => t.id === 'completed-task-keep' && t.completed)).toBe(
      true
    );
  });

  it('creates flexible 4-week draft immediately without requiring explicit slotTimeWindows', () => {
    const state = createReadyState();
    state.onboardingState.profileDraft.slotTimeWindows = undefined;
    const now = new Date(2026, 11, 2, 10, 0, 0);
    const result = createParentPlanDraft(state, now);

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.draft.tasks.length).toBeGreaterThan(0);
    expect(new Set(result.draft.tasks.map((t) => t.weekNumber))).toEqual(new Set([1, 2, 3, 4]));
  });
});
