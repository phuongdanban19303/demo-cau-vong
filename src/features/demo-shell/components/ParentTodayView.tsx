import { useState } from 'react';
import {
  Activity,
  BookOpen,
  CalendarDays,
  Check,
  ClipboardCheck,
  ClipboardList,
  Play,
  RotateCcw,
  Smile,
  Sparkles,
} from 'lucide-react';
import {
  getActivityById,
  getActivityForTask,
  type ActivitySessionLog,
  type InProgressSessionSnapshot,
  type PendingActivitySession,
} from '@/features/activities';
import { NeedRequestsSection, type NeedRequest } from '@/features/quick-need';
import {
  findLatestTaskLog,
  TaskEvaluationPanel,
  TaskEvaluationSummary,
  type TimetableTask,
} from '@/features/roadmap';
import { Badge, Button, Card, Modal } from '@/components/ui';

export interface ParentTodayViewProps {
  childName?: string;
  needRequests: NeedRequest[];
  onSupportNeed: (id: string, result: string) => void;
  onDraftNeedResult: (id: string, result: string) => void;
  pausedChildSession: InProgressSessionSnapshot | null;
  onResumePausedSession: () => void;
  pendingSessions: PendingActivitySession[];
  onOpenPendingSession: (pending: PendingActivitySession) => void;
  todayTasks: TimetableTask[];
  activityLogs?: ActivitySessionLog[];
  onStartActivity: (activityId: string, taskId?: string) => void;
  onSaveTaskEvaluation?: (log: ActivitySessionLog) => void;
  onToggleTask: (taskId: string) => void;
  onOpenSchedule: () => void;
  onOpenMaterials: () => void;
  onOpenObservation?: () => void;
  onOpenFeedingDemo?: () => void;
  onSwitchToChild: () => void;
}

export function ParentTodayView({
  childName,
  needRequests,
  onSupportNeed,
  onDraftNeedResult,
  pausedChildSession,
  onResumePausedSession,
  pendingSessions,
  onOpenPendingSession,
  todayTasks,
  activityLogs = [],
  onStartActivity,
  onSaveTaskEvaluation,
  onToggleTask,
  onOpenSchedule,
  onOpenMaterials,
  onOpenObservation,
  onOpenFeedingDemo,
  onSwitchToChild,
}: ParentTodayViewProps) {
  const [evaluatingTaskId, setEvaluatingTaskId] = useState<string | null>(null);
  const evaluatingTask = todayTasks.find((task) => task.id === evaluatingTaskId) ?? null;
  const evaluatingTaskLog = evaluatingTask
    ? findLatestTaskLog(activityLogs, evaluatingTask.id)
    : undefined;
  const pausedActivity = pausedChildSession
    ? getActivityById(pausedChildSession.activityId)
    : undefined;

  return (
    <div className="mobile-stack" aria-label="Tổng quan hôm nay">
      {onOpenFeedingDemo ? (
        <Card className="feeding-showcase-cta">
          <div className="feeding-entry-row">
            <div className="feeding-entry-copy">
              <div
                style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}
              >
                <Badge tone="success">Luồng mẫu • 5 Bước</Badge>
                <strong style={{ fontSize: '0.96rem' }}>
                  Can thiệp Kén ăn &amp; Đánh giá 3 Cấp
                </strong>
              </div>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                SOS 6 nấc • Food Chaining • Theo dõi Ngày/Tuần/Tháng/Năm.
              </p>
            </div>
            <Button onClick={onOpenFeedingDemo} className="feeding-entry-btn">
              <Sparkles size={15} aria-hidden="true" />
              Mở Luồng Demo Kén ăn (5 bước)
            </Button>
          </div>
        </Card>
      ) : null}

      <NeedRequestsSection
        requests={needRequests}
        onSupport={onSupportNeed}
        onDraftResult={onDraftNeedResult}
      />

      {pausedChildSession && pausedActivity ? (
        <section aria-label="Buổi đang thực hiện dở">
          <Card className="mobile-priority-card mobile-priority-card--resume">
            <div className="progress-card-head">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <RotateCcw size={18} color="#0284c7" aria-hidden="true" />
                <h2 style={{ fontSize: '1.05rem', fontWeight: 800 }}>Buổi đang dở</h2>
              </div>
              <Badge tone="info">Chờ tiếp tục</Badge>
            </div>
            <p style={{ fontSize: '1rem', fontWeight: 700 }}>
              {pausedActivity.title}
              {childName?.trim() ? ` (${childName.trim()})` : ''}
            </p>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
              Con đã tạm dừng giữa chừng. Bố mẹ hoặc con có thể tiếp tục từ bước đang làm.
            </p>
            <div className="mobile-card-actions">
              <Button onClick={onResumePausedSession}>
                <Play size={16} aria-hidden="true" />
                Tiếp tục buổi đang dở
              </Button>
            </div>
          </Card>
        </section>
      ) : null}

      {pendingSessions.length > 0 ? (
        <section aria-label="Buổi chờ ghi nhận">
          <Card className="mobile-priority-card mobile-priority-card--pending">
            <div className="progress-card-head">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <ClipboardList size={18} color="#d97706" aria-hidden="true" />
                <h2 style={{ fontSize: '1.05rem', fontWeight: 800 }}>
                  Buổi chờ ghi nhận ({pendingSessions.length})
                </h2>
              </div>
              <Badge tone="warning">Cần xác nhận</Badge>
            </div>
            <div className="parent-today-list">
              {pendingSessions.map((pending) => (
                <div key={pending.id} className="parent-today-item">
                  <div>
                    <strong style={{ fontSize: '0.98rem' }}>{pending.activityTitle}</strong>
                    <div style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                      {pending.outcomeStatus === 'stopped-early'
                        ? `Con nghỉ sớm${pending.stoppedStepLabel ? ` ở bước ${pending.stoppedStepLabel}` : ''}`
                        : 'Con đã xong lượt chơi từ Góc của con'}
                    </div>
                  </div>
                  <Button onClick={() => onOpenPendingSession(pending)}>Ghi nhận ngay</Button>
                </div>
              ))}
            </div>
          </Card>
        </section>
      ) : null}

      <section aria-label="Lịch hôm nay">
        <Card>
          <div className="progress-card-head">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <CalendarDays size={19} color="#0284c7" aria-hidden="true" />
              <h2 style={{ fontSize: '1.05rem', fontWeight: 800 }}>
                Bài hôm nay ({todayTasks.length})
              </h2>
            </div>
            <Button
              variant="secondary"
              className="today-schedule-link-btn"
              onClick={onOpenSchedule}
            >
              Xem lịch tập
            </Button>
          </div>

          {todayTasks.length === 0 ? (
            <div className="mobile-empty-box">
              <p style={{ fontSize: '0.94rem', color: 'var(--text-secondary)' }}>
                Hôm nay chưa có bài nào trong lịch. Bố mẹ có thể chọn học liệu phù hợp hoặc thêm bài
                vào lịch tập.
              </p>
              <div className="mobile-card-actions">
                <Button variant="secondary" onClick={onOpenMaterials}>
                  <BookOpen size={16} aria-hidden="true" />
                  Xem học liệu
                </Button>
                <Button variant="secondary" onClick={onOpenSchedule}>
                  <CalendarDays size={16} aria-hidden="true" />
                  Lập lịch
                </Button>
              </div>
            </div>
          ) : (
            <div className="parent-today-list">
              {todayTasks.map((task) => {
                const linkedActivity = getActivityForTask(task);
                const taskLog = findLatestTaskLog(activityLogs, task.id);
                return (
                  <div key={task.id} className="parent-today-item mobile-task-card">
                    <div className="mobile-task-header">
                      <div style={{ minWidth: 0 }}>
                        <strong className="mobile-task-title">{task.title}</strong>
                        <div className="mobile-task-meta">
                          {task.durationMinutes} phút ·{' '}
                          {task.completed ? 'Đã hoàn thành' : 'Chưa thực hiện'}
                        </div>
                      </div>
                      <Badge
                        tone={task.completed ? 'success' : 'neutral'}
                        className="today-task-badge"
                      >
                        {task.completed ? 'Đã xong' : `${task.durationMinutes} phút`}
                      </Badge>
                    </div>

                    {taskLog ? <TaskEvaluationSummary log={taskLog} /> : null}

                    <div className="mobile-task-actions">
                      {linkedActivity ? (
                        <Button
                          className="mobile-task-primary-btn"
                          onClick={() => onStartActivity(linkedActivity.id, task.id)}
                        >
                          <Play size={15} aria-hidden="true" />
                          Bắt đầu cùng con
                        </Button>
                      ) : (
                        <Button variant="secondary" onClick={onOpenMaterials}>
                          <BookOpen size={15} aria-hidden="true" />
                          Xem hướng dẫn
                        </Button>
                      )}
                      {onSaveTaskEvaluation ? (
                        <Button
                          variant="secondary"
                          className="btn-eval"
                          onClick={() => setEvaluatingTaskId(task.id)}
                        >
                          <ClipboardCheck size={15} aria-hidden="true" />
                          {taskLog ? 'Sửa đánh giá' : 'Đánh giá buổi tập'}
                        </Button>
                      ) : null}
                      <Button
                        variant="secondary"
                        className={task.completed ? 'btn-done' : undefined}
                        onClick={() => onToggleTask(task.id)}
                      >
                        <Check size={15} aria-hidden="true" />
                        {task.completed ? 'Đã xong' : 'Hoàn thành'}
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      </section>

      <Modal
        isOpen={Boolean(evaluatingTask && onSaveTaskEvaluation)}
        variant="sheet"
        title={evaluatingTask ? `Đánh giá buổi tập: ${evaluatingTask.title}` : 'Đánh giá buổi tập'}
        onClose={() => setEvaluatingTaskId(null)}
      >
        {evaluatingTask && onSaveTaskEvaluation ? (
          <TaskEvaluationPanel
            key={evaluatingTask.id}
            embedded
            task={evaluatingTask}
            existingLog={evaluatingTaskLog}
            onSave={(log) => {
              onSaveTaskEvaluation(log);
              setEvaluatingTaskId(null);
            }}
            onCancel={() => setEvaluatingTaskId(null)}
          />
        ) : null}
      </Modal>

      <section aria-label="Thao tác nhanh cho gia đình">
        <Card>
          <div className="mobile-quick-actions">
            {onOpenObservation ? (
              <Button variant="secondary" onClick={onOpenObservation}>
                <Activity size={16} aria-hidden="true" />
                Ghi nhận dấu hiệu nhanh
              </Button>
            ) : null}
            <Button onClick={onSwitchToChild}>
              <Smile size={16} aria-hidden="true" />
              Mở Góc của con
            </Button>
          </div>
        </Card>
      </section>
    </div>
  );
}
