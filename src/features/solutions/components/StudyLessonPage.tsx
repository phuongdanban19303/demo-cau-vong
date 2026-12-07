import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CircleCheck,
  Film,
  HeartHandshake,
  ListChecks,
  Lock,
  MessageCircle,
  Sparkles,
  Sun,
} from 'lucide-react';
import type { VideoQuizQuestion } from '../types/solution.types';
import type { StudyLesson } from '../types/studyLesson.types';
import { MaterialQuizPanel } from './MaterialQuizPanel';
import { StudyIcon3D } from './StudyIcon3D';
import styles from './StudyCatalog.module.css';

const LESSON_TABS = [
  { id: 'video', label: 'Video', icon: Film },
  { id: 'reading', label: 'Bài đọc', icon: BookOpen },
  { id: 'quiz', label: 'Trắc nghiệm', icon: ListChecks },
] as const;

type LessonTab = (typeof LESSON_TABS)[number]['id'];

export interface StudyAttempt {
  answers: Record<number, number>;
  checked: boolean;
  videoCompleted?: boolean;
  readingCompleted?: boolean;
}

interface StudyLessonPageProps {
  lesson: StudyLesson;
  attempt: StudyAttempt;
  passed: boolean;
  onAttempt: (attempt: StudyAttempt) => void;
  onPass: () => void;
  onBack: () => void;
}

export function StudyLessonPage({
  lesson,
  attempt,
  passed,
  onAttempt,
  onPass,
  onBack,
}: StudyLessonPageProps) {
  const [tab, setTab] = useState<LessonTab>('video');
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const videoRef = useRef<HTMLVideoElement>(null);
  const id = useId();
  const videoCompleted = Boolean(attempt.videoCompleted || passed);
  const readingCompleted = Boolean(attempt.readingCompleted || passed);
  const quizUnlocked = videoCompleted && readingCompleted;
  const correctCount = lesson.quiz.filter(
    (question, index) => attempt.answers[index] === question.correctIndex
  ).length;
  const allAnswered = lesson.quiz.every((_, index) => attempt.answers[index] !== undefined);
  const quizQuestions: VideoQuizQuestion[] = lesson.quiz.map((q) => ({
    question: q.prompt,
    options: q.options,
    correctIndex: q.correctIndex,
    explanation: q.explanation,
  }));

  useEffect(() => {
    const video = videoRef.current;
    return () => {
      if (video?.paused === false) video.pause();
    };
  }, [tab]);

  function selectTab(nextTab: LessonTab) {
    if (tab === 'video' && nextTab !== 'video' && videoRef.current?.paused === false) {
      videoRef.current.pause();
    }
    setTab(nextTab);
  }

  function handleTabKey(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const last = LESSON_TABS.length - 1;
    const indexes: Record<string, number> = {
      ArrowLeft: index === 0 ? last : index - 1,
      ArrowRight: index === last ? 0 : index + 1,
      Home: 0,
      End: last,
    };
    const next = indexes[event.key];
    if (next === undefined) return;
    event.preventDefault();
    selectTab(LESSON_TABS[next]!.id);
    tabRefs.current[next]?.focus();
  }

  function markVideoCompleted() {
    if (!attempt.videoCompleted) {
      onAttempt({ ...attempt, videoCompleted: true });
    }
  }

  function markReadingCompleted() {
    if (!attempt.readingCompleted) {
      onAttempt({ ...attempt, readingCompleted: true });
    }
  }

  function checkQuiz() {
    if (!quizUnlocked || !allAnswered || attempt.checked) return;
    onAttempt({ ...attempt, checked: true, videoCompleted: true, readingCompleted: true });
    if (correctCount === lesson.quiz.length) onPass();
  }

  function retryQuiz() {
    onAttempt({
      ...attempt,
      answers: {},
      checked: false,
      videoCompleted: true,
      readingCompleted: true,
    });
  }

  return (
    <article className={styles.lesson} aria-labelledby={`${id}-title`}>
      <button type="button" className={styles.back} onClick={onBack}>
        <ArrowLeft size={18} aria-hidden="true" /> Về danh mục
      </button>
      <header className={styles.lessonHeader}>
        <h2 id={`${id}-title`} tabIndex={-1} data-study-title>
          {lesson.title}
        </h2>
        {passed && (
          <p className={styles.passed}>
            <CircleCheck size={17} aria-hidden="true" /> Đã đạt trắc nghiệm
          </p>
        )}
      </header>

      <div role="tablist" aria-label="Nội dung bài học" className={styles.tabs}>
        {LESSON_TABS.map(({ id: tabId, label, icon: Icon }, index) => {
          const done =
            (tabId === 'video' && videoCompleted) ||
            (tabId === 'reading' && readingCompleted) ||
            (tabId === 'quiz' && passed);
          const locked = tabId === 'quiz' && !quizUnlocked;
          return (
            <button
              key={tabId}
              ref={(element) => {
                tabRefs.current[index] = element;
              }}
              id={`${id}-tab-${tabId}`}
              aria-controls={`${id}-panel-${tabId}`}
              aria-label={done ? `${label} (Đã hoàn thành)` : label}
              type="button"
              role="tab"
              aria-selected={tab === tabId}
              tabIndex={tab === tabId ? 0 : -1}
              onClick={() => selectTab(tabId)}
              onKeyDown={(event) => handleTabKey(event, index)}
            >
              <Icon size={17} aria-hidden="true" />
              <span>{label}</span>
              {done ? (
                <CircleCheck size={14} className={styles.tabDoneIcon} aria-hidden="true" />
              ) : locked ? (
                <Lock size={13} className={styles.tabLockIcon} aria-hidden="true" />
              ) : null}
            </button>
          );
        })}
      </div>

      {LESSON_TABS.map(({ id: tabId }) => (
        <section
          key={tabId}
          id={`${id}-panel-${tabId}`}
          role="tabpanel"
          aria-labelledby={`${id}-tab-${tabId}`}
          className={styles.panel}
          hidden={tab !== tabId}
          tabIndex={tab === tabId ? 0 : -1}
        >
          {tab === 'video' && tabId === 'video' && (
            <>
              <h3>Video demo</h3>
              <p>Video mẫu dùng chung · Con thấy thế nào?</p>
              <video
                ref={videoRef}
                aria-label="Video mẫu Con thấy thế nào?"
                controls
                playsInline
                preload="metadata"
                poster={lesson.video.poster}
                src={lesson.video.src}
                onEnded={markVideoCompleted}
              />
              <div className={styles.stepBar}>
                {videoCompleted ? (
                  <>
                    <span className={styles.stepDoneBadge}>
                      <CircleCheck size={15} aria-hidden="true" /> Đã hoàn thành Video
                    </span>
                    <button
                      type="button"
                      className={styles.action}
                      onClick={() => selectTab('reading')}
                    >
                      Sang tab Bài đọc <ArrowRight size={16} aria-hidden="true" />
                    </button>
                  </>
                ) : (
                  <button type="button" className={styles.action} onClick={markVideoCompleted}>
                    <CircleCheck size={16} aria-hidden="true" /> Đã xem xong Video
                  </button>
                )}
              </div>
            </>
          )}
          {tab === 'reading' && tabId === 'reading' && (
            <>
              <div className={styles.storyGoalCard}>
                <span className={styles.storyGoalIcon} aria-hidden="true">
                  <StudyIcon3D variant={lesson.group} size={28} />
                </span>
                <div className={styles.storyGoalCopy}>
                  <span className={styles.storyEyebrow}>
                    <Sparkles size={13} aria-hidden="true" />
                    Mục tiêu câu chuyện
                  </span>
                  <p>{lesson.goal}</p>
                </div>
              </div>

              <div className={styles.storyArtFrame}>
                <span className={styles.storyArtChip}>
                  <BookOpen size={13} aria-hidden="true" />
                  Tranh minh họa tình huống
                </span>
                <img className={styles.readingArt} src={lesson.illustration} alt="" />
              </div>

              <div className={styles.storyScenes}>
                {lesson.reading.paragraphs.map((paragraph, idx) => {
                  const SceneIcon = idx === 0 ? Sun : idx === 1 ? MessageCircle : HeartHandshake;
                  return (
                    <article
                      key={paragraph}
                      className={`${styles.storySceneCard} ${idx % 2 === 1 ? styles.storySceneCardAlt : ''}`}
                    >
                      <div className={styles.storySceneHead}>
                        <span className={styles.storySceneIcon} aria-hidden="true">
                          <SceneIcon size={15} />
                        </span>
                        <strong>
                          Cảnh {idx + 1} · {idx === 0 ? 'Tình huống gợi mở' : 'Thực hành & lan tỏa'}
                        </strong>
                      </div>
                      <p className={styles.storySceneBody}>{paragraph}</p>
                    </article>
                  );
                })}
              </div>

              <div className={styles.stepBar}>
                {readingCompleted ? (
                  <>
                    <span className={styles.stepDoneBadge}>
                      <CircleCheck size={15} aria-hidden="true" /> Đã hoàn thành Bài đọc
                    </span>
                    <button
                      type="button"
                      className={styles.action}
                      onClick={() => selectTab('quiz')}
                    >
                      Sang tab Trắc nghiệm <ArrowRight size={16} aria-hidden="true" />
                    </button>
                  </>
                ) : (
                  <button type="button" className={styles.action} onClick={markReadingCompleted}>
                    <CircleCheck size={16} aria-hidden="true" /> Đã đọc xong bài
                  </button>
                )}
              </div>
            </>
          )}
          {tabId === 'quiz' &&
            (!quizUnlocked ? (
              <div className={styles.quizGateCard} role="note" aria-label="Khóa trắc nghiệm">
                <div className={styles.quizGateHead}>
                  <Lock size={18} aria-hidden="true" />
                  <strong>Hoàn thành Video và Bài đọc để mở Trắc nghiệm</strong>
                </div>
                <div className={styles.quizGateChecklist}>
                  <div className={styles.quizGateItem}>
                    <span>
                      1. Video demo: <strong>{videoCompleted ? 'Đã xong' : 'Chưa xong'}</strong>
                    </span>
                    {!videoCompleted && (
                      <button
                        type="button"
                        className={styles.back}
                        onClick={() => selectTab('video')}
                      >
                        Mở tab Video
                      </button>
                    )}
                  </div>
                  <div className={styles.quizGateItem}>
                    <span>
                      2. Bài đọc: <strong>{readingCompleted ? 'Đã xong' : 'Chưa xong'}</strong>
                    </span>
                    {!readingCompleted && (
                      <button
                        type="button"
                        className={styles.back}
                        onClick={() => selectTab('reading')}
                      >
                        Mở tab Bài đọc
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <MaterialQuizPanel
                key={`study-quiz-${lesson.id}`}
                questions={quizQuestions}
                answers={attempt.answers}
                submitted={attempt.checked}
                isPassed={passed}
                onSelectOption={(questionIdx, optionIdx) =>
                  onAttempt({
                    ...attempt,
                    checked: false,
                    answers: { ...attempt.answers, [questionIdx]: optionIdx },
                    videoCompleted: true,
                    readingCompleted: true,
                  })
                }
                onSubmit={checkQuiz}
                onRetry={retryQuiz}
              />
            ))}
        </section>
      ))}
    </article>
  );
}
