import { useState } from 'react';
import { ArrowLeft, Lock, Star } from 'lucide-react';
import { Badge, Button, Card } from '@/components/ui';
import {
  buildFeedingPresetTasks,
  generateFourteenDaySampleRecords,
} from '../data/feedingDemo.data';
import { useFeedingDemoState } from '../hooks/useFeedingDemoState';
import type {
  FeedingDemoStep,
  FeedingPlanDuration,
  FeedingPlanTask,
} from '../types/feedingDemo.types';
import { FeedingStep1Assessment } from './FeedingStep1Assessment';
import { FeedingStep2Materials } from './FeedingStep2Materials';
import { FeedingStep3Quiz } from './FeedingStep3Quiz';
import { FeedingStep4Roadmap } from './FeedingStep4Roadmap';
import { FeedingStep5Analytics } from './FeedingStep5Analytics';

export interface FeedingDemoFlowProps {
  stars: number;
  onAwardStar: (label: string) => void;
  onBackToApp?: () => void;
}

const STEP_ITEMS: Array<{ step: FeedingDemoStep; label: string; requiresUnlock?: boolean }> = [
  { step: 1, label: '1. Vấn đề của con' },
  { step: 2, label: '2. Học liệu & Video' },
  { step: 3, label: '3. Kiểm tra hiểu biết' },
  { step: 4, label: '4. Lộ trình & Đánh giá', requiresUnlock: true },
  { step: 5, label: '5. Phân tích hiệu quả', requiresUnlock: true },
];

export function FeedingDemoFlow({ stars, onAwardStar, onBackToApp }: FeedingDemoFlowProps) {
  const { state, setState, resetFeedingDemo } = useFeedingDemoState();
  const [lessonToReopen, setLessonToReopen] = useState<string | null>(null);

  const isRoadmapUnlocked = state.passedQuiz || state.usedQuickDemoUnlock;

  const goToStep = (target: FeedingDemoStep) => {
    if (target >= 4 && !isRoadmapUnlocked) {
      return;
    }
    setState((prev) => ({ ...prev, activeStep: target }));
  };

  const handleChangeDuration = (duration: FeedingPlanDuration) => {
    setState((prev) => {
      const customTasks = prev.tasks.filter((t) => t.isCustom);
      return {
        ...prev,
        planDuration: duration,
        tasks: [...buildFeedingPresetTasks(duration), ...customTasks],
      };
    });
  };

  const handleAddCustomTask = (task: FeedingPlanTask) => {
    setState((prev) => ({
      ...prev,
      tasks: [task, ...prev.tasks],
    }));
  };

  const handleUpdateTask = (updated: FeedingPlanTask) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => (t.id === updated.id ? updated : t)),
    }));
  };

  const handleDeleteTask = (taskId: string) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((t) => t.id !== taskId),
    }));
  };

  const handleSeedSample14Days = () => {
    setState((prev) => ({
      ...prev,
      records: generateFourteenDaySampleRecords(prev.tasks),
    }));
  };

  return (
    <section aria-label="Luồng Demo Can thiệp Kén ăn 5 Bước" className="mobile-stack">
      <Card className="feeding-hero-header">
        <div className="feeding-hero-top">
          <div style={{ minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
              <Badge tone="success">Kén ăn &amp; Tiêu hóa</Badge>
              <Badge tone="warning">
                <Star size={13} aria-hidden="true" />
                {stars} sao khích lệ
              </Badge>
            </div>
            <h1
              style={{
                fontSize: '1.14rem',
                fontWeight: 800,
                marginTop: '0.35rem',
                lineHeight: 1.3,
              }}
            >
              Đồng hành cùng con vượt qua Kén ăn (5 Bước khép kín)
            </h1>
          </div>
          {onBackToApp ? (
            <Button variant="secondary" className="feeding-back-btn" onClick={onBackToApp}>
              <ArrowLeft size={15} aria-hidden="true" />
              Về Góc bố mẹ
            </Button>
          ) : null}
        </div>

        <nav className="feeding-stepper" aria-label="Tiến trình 5 bước can thiệp kén ăn">
          {STEP_ITEMS.map((item) => {
            const locked = Boolean(item.requiresUnlock && !isRoadmapUnlocked);
            const active = state.activeStep === item.step;
            return (
              <button
                key={item.step}
                type="button"
                disabled={locked}
                aria-current={active ? 'step' : undefined}
                onClick={() => goToStep(item.step)}
                className={`feeding-stepper__btn ${active ? 'feeding-stepper__btn--active' : ''}`}
              >
                {locked ? <Lock size={13} aria-hidden="true" /> : null}
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </Card>

      {state.activeStep === 1 ? (
        <FeedingStep1Assessment
          selectedSymptoms={state.selectedSymptoms}
          onChangeSymptoms={(next) => setState((prev) => ({ ...prev, selectedSymptoms: next }))}
          onNext={() => goToStep(2)}
        />
      ) : null}

      {state.activeStep === 2 ? (
        <FeedingStep2Materials
          viewedLessonIds={state.viewedLessonIds}
          initialOpenLessonId={lessonToReopen}
          onClearInitialLesson={() => setLessonToReopen(null)}
          onMarkViewed={(lessonId) =>
            setState((prev) =>
              prev.viewedLessonIds.includes(lessonId)
                ? prev
                : { ...prev, viewedLessonIds: [...prev.viewedLessonIds, lessonId] }
            )
          }
          onBack={() => goToStep(1)}
          onNext={() => goToStep(3)}
        />
      ) : null}

      {state.activeStep === 3 ? (
        <FeedingStep3Quiz
          answers={state.quizAnswers}
          submitted={state.quizSubmitted}
          score={state.quizScore}
          passed={state.passedQuiz}
          usedQuickDemoUnlock={state.usedQuickDemoUnlock}
          onSelectAnswer={(qId, optIdx) =>
            setState((prev) => ({
              ...prev,
              quizAnswers: { ...prev.quizAnswers, [qId]: optIdx },
            }))
          }
          onSubmitQuiz={(score, passed) =>
            setState((prev) => ({
              ...prev,
              quizSubmitted: true,
              quizScore: score,
              passedQuiz: passed,
            }))
          }
          onRetryQuiz={() =>
            setState((prev) => ({
              ...prev,
              quizAnswers: {},
              quizSubmitted: false,
              quizScore: 0,
            }))
          }
          onQuickDemoUnlock={() =>
            setState((prev) => ({
              ...prev,
              usedQuickDemoUnlock: true,
              activeStep: 4,
            }))
          }
          onOpenLessonFromQuiz={(lessonId) => {
            setLessonToReopen(lessonId);
            setState((prev) => ({ ...prev, activeStep: 2 }));
          }}
          onBack={() => goToStep(2)}
          onNext={() => goToStep(4)}
        />
      ) : null}

      {state.activeStep === 4 && isRoadmapUnlocked ? (
        <FeedingStep4Roadmap
          duration={state.planDuration}
          tasks={state.tasks}
          records={state.records}
          onChangeDuration={handleChangeDuration}
          onAddCustomTask={handleAddCustomTask}
          onUpdateTask={handleUpdateTask}
          onDeleteTask={handleDeleteTask}
          onRecordOutcome={(record) => {
            setState((prev) => ({
              ...prev,
              records: [record, ...prev.records],
            }));
            onAwardStar(`Ghi nhận bữa ăn đồng hành: ${record.activityTitle}`);
          }}
          onSeedSample14Days={handleSeedSample14Days}
          onBack={() => goToStep(3)}
          onNext={() => goToStep(5)}
        />
      ) : null}

      {state.activeStep === 5 && isRoadmapUnlocked ? (
        <FeedingStep5Analytics
          tasks={state.tasks}
          records={state.records}
          onSeedSample14Days={handleSeedSample14Days}
          onResetDemo={resetFeedingDemo}
          onBack={() => goToStep(4)}
        />
      ) : null}
    </section>
  );
}
