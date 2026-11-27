import { useEffect, useState } from 'react';
import {
  BarChart3,
  BookOpen,
  CalendarDays,
  Check,
  ClipboardCheck,
  Rainbow,
  RotateCcw,
  Star,
} from 'lucide-react';
import {
  ProblemSelector,
  type PriorityLevel,
  type ProblemId,
  type SelectedProblem,
} from '@/features/assessment';
import { SolutionsView } from '@/features/solutions';
import {
  generateTimetable,
  RoadmapView,
  type RoadmapDuration,
  type TimetableTask,
} from '@/features/roadmap';
import { ProgressView } from '@/features/progress';
import { Badge, Button } from '@/components/ui';

type DemoStep = 1 | 2 | 3 | 4;

interface DemoState {
  step: DemoStep;
  selectedProblems: SelectedProblem[];
  viewedMaterialIds: string[];
  duration: RoadmapDuration;
  tasks: TimetableTask[];
  stars: number;
}

const STORAGE_KEY = 'app-cau-vong-demo-state-v3';

function createInitialState(): DemoState {
  const defaultProblems: SelectedProblem[] = [{ id: 'communication', priority: 'moderate' }];
  return {
    step: 1,
    selectedProblems: defaultProblems,
    viewedMaterialIds: [],
    duration: '1m',
    tasks: generateTimetable(['communication'], '1m'),
    stars: 0,
  };
}

function loadSavedState(): DemoState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return createInitialState();
    }
    return JSON.parse(raw) as DemoState;
  } catch {
    return createInitialState();
  }
}

const STEP_ITEMS: Array<{ step: DemoStep; title: string; icon: typeof ClipboardCheck }> = [
  { step: 1, title: '1. Nhận diện vấn đề', icon: ClipboardCheck },
  { step: 2, title: '2. Học liệu hỗ trợ', icon: BookOpen },
  { step: 3, title: '3. Thời khóa biểu', icon: CalendarDays },
  { step: 4, title: '4. Biểu đồ tiến bộ', icon: BarChart3 },
];

export function DemoShell() {
  const [state, setState] = useState<DemoState>(loadSavedState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors in restricted browser environments.
    }
  }, [state]);

  const selectedProblemIds = state.selectedProblems.map((p) => p.id);
  const activeTasks = state.tasks.filter((t) => selectedProblemIds.includes(t.problemId));
  const completedTasksCount = activeTasks.filter((t) => t.completed).length;

  const handleToggleProblem = (id: ProblemId) => {
    setState((prev) => {
      const exists = prev.selectedProblems.some((p) => p.id === id);
      const nextSelected = exists
        ? prev.selectedProblems.filter((p) => p.id !== id)
        : [...prev.selectedProblems, { id, priority: 'moderate' as PriorityLevel }];
      const nextIds = nextSelected.map((p) => p.id);
      return {
        ...prev,
        selectedProblems: nextSelected,
        tasks: generateTimetable(nextIds, prev.duration),
      };
    });
  };

  const handleApplyPreset = (problemIds: ProblemId[]) => {
    setState((prev) => ({
      ...prev,
      selectedProblems: problemIds.map((id) => ({ id, priority: 'moderate' as PriorityLevel })),
      tasks: generateTimetable(problemIds, prev.duration),
    }));
  };

  const handleChangePriority = (id: ProblemId, priority: PriorityLevel) => {
    setState((prev) => ({
      ...prev,
      selectedProblems: prev.selectedProblems.map((p) => (p.id === id ? { ...p, priority } : p)),
    }));
  };

  const handleMarkViewed = (materialId: string) => {
    setState((prev) => {
      if (prev.viewedMaterialIds.includes(materialId)) {
        return prev;
      }
      return { ...prev, viewedMaterialIds: [...prev.viewedMaterialIds, materialId] };
    });
  };

  const handleChangeDuration = (duration: RoadmapDuration) => {
    setState((prev) => ({
      ...prev,
      duration,
      tasks: generateTimetable(
        prev.selectedProblems.map((p) => p.id),
        duration
      ),
    }));
  };

  const handleToggleTask = (taskId: string) => {
    setState((prev) => {
      let earnedStar = 0;
      const nextTasks = prev.tasks.map((task) => {
        if (task.id !== taskId) {
          return task;
        }
        if (!task.completed) {
          earnedStar = 1;
          return { ...task, completed: true };
        }
        return task;
      });
      return { ...prev, tasks: nextTasks, stars: prev.stars + earnedStar };
    });
  };

  const handleCompleteWeekSample = (weekNumber: number) => {
    setState((prev) => {
      let earnedStars = 0;
      const activeIds = prev.selectedProblems.map((p) => p.id);
      const nextTasks = prev.tasks.map((task) => {
        if (
          task.weekNumber === weekNumber &&
          activeIds.includes(task.problemId) &&
          !task.completed
        ) {
          earnedStars += 1;
          return { ...task, completed: true };
        }
        return task;
      });
      return { ...prev, tasks: nextTasks, stars: prev.stars + earnedStars };
    });
  };

  const handleResetDemo = () => {
    setState(createInitialState());
  };

  return (
    <main className="app-shell">
      <header className="app-header">
        <div className="app-header__top">
          <div className="topbar__brand">
            <div className="brand-logo" aria-hidden="true">
              <Rainbow size={20} />
            </div>
            <div className="topbar__title">
              <h1>App Cầu Vồng — Đồng hành Can thiệp ASD</h1>
              <p>Vấn đề → Học liệu → Thời khóa biểu → Biểu đồ cải thiện</p>
            </div>
          </div>
          <div className="topbar__actions">
            <Badge tone="warning">
              <Star size={14} aria-hidden="true" />
              {state.stars} sao
            </Badge>
            <Button variant="secondary" onClick={handleResetDemo}>
              <RotateCcw size={14} aria-hidden="true" />
              Reset Demo
            </Button>
          </div>
        </div>

        <nav className="compact-stepper" aria-label="Tiến trình 4 bước">
          {STEP_ITEMS.map((item) => {
            const disabled = item.step > 1 && selectedProblemIds.length === 0;
            const isActive = state.step === item.step;
            const isDone = state.step > item.step;
            const Icon = item.icon;
            return (
              <button
                key={item.step}
                type="button"
                disabled={disabled}
                className={`step-pill ${isActive ? 'step-pill--active' : isDone ? 'step-pill--done' : ''}`}
                onClick={() => setState((prev) => ({ ...prev, step: item.step }))}
              >
                <span className="step-pill__icon">
                  {isDone ? (
                    <Check size={14} aria-hidden="true" />
                  ) : (
                    <Icon size={14} aria-hidden="true" />
                  )}
                </span>
                <span>{item.title}</span>
              </button>
            );
          })}
        </nav>
      </header>

      {state.step === 1 ? (
        <ProblemSelector
          selectedProblems={state.selectedProblems}
          onToggleProblem={handleToggleProblem}
          onChangePriority={handleChangePriority}
          onApplyPreset={handleApplyPreset}
          onNext={() => setState((prev) => ({ ...prev, step: 2 }))}
        />
      ) : null}

      {state.step === 2 ? (
        <SolutionsView
          selectedProblemIds={selectedProblemIds}
          viewedMaterialIds={state.viewedMaterialIds}
          onMarkViewed={handleMarkViewed}
          onBack={() => setState((prev) => ({ ...prev, step: 1 }))}
          onNext={() => setState((prev) => ({ ...prev, step: 3 }))}
        />
      ) : null}

      {state.step === 3 ? (
        <RoadmapView
          selectedProblemIds={selectedProblemIds}
          duration={state.duration}
          tasks={state.tasks}
          stars={state.stars}
          onChangeDuration={handleChangeDuration}
          onToggleTask={handleToggleTask}
          onCompleteWeekSample={handleCompleteWeekSample}
          onBack={() => setState((prev) => ({ ...prev, step: 2 }))}
          onNext={() => setState((prev) => ({ ...prev, step: 4 }))}
        />
      ) : null}

      {state.step === 4 ? (
        <ProgressView
          selectedProblemIds={selectedProblemIds}
          stars={state.stars}
          completedTasksCount={completedTasksCount}
          totalTasksCount={activeTasks.length}
          onBack={() => setState((prev) => ({ ...prev, step: 3 }))}
          onResetDemo={handleResetDemo}
        />
      ) : null}
    </main>
  );
}
