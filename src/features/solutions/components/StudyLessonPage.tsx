import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BedDouble,
  Blocks,
  Bookmark,
  BookmarkCheck,
  BookOpen,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  Clock,
  Ear,
  Eye,
  Film,
  Footprints,
  HandHeart,
  Layers,
  Lightbulb,
  ListChecks,
  Lock,
  MessageCircle,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Target,
  ThumbsUp,
  Timer,
  Utensils,
  Volume2,
  VolumeX,
  XCircle,
} from 'lucide-react';
import { Badge, Button } from '@/components/ui';
import type { MaterialFeedbackValue } from '@/types/parentJourney';
import { speakVietnamese, stopVietnameseSpeech, unlockSpeechAudio } from '@/utils/vietnameseSpeech';
import { STUDY_TOPICS } from '../data/studyTopics.data';
import type { LegacySectionTarget, UnifiedLesson } from '../types/studyLesson.types';
import { UnifiedDemoStage } from './DemoVideoStage';
import { MaterialQuizPanel } from './MaterialQuizPanel';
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

const FEEDBACK_OPTIONS: Array<{ value: MaterialFeedbackValue; label: string }> = [
  { value: 'relevant', label: 'Có' },
  { value: 'not-relevant', label: 'Chưa phù hợp' },
  { value: 'unsure', label: 'Chưa rõ' },
];

const FEEDBACK_NOTES: Record<
  MaterialFeedbackValue,
  { tone: 'success' | 'warning' | 'info'; message: string }
> = {
  relevant: {
    tone: 'success',
    message: 'Đã ghi nhận gần nhu cầu — bài này sẽ được ưu tiên trong gợi ý.',
  },
  'not-relevant': {
    tone: 'warning',
    message: 'Đã đánh dấu chưa phù hợp — bài này sẽ được đẩy xuống cuối danh sách.',
  },
  unsure: {
    tone: 'info',
    message: 'Đã lưu phản hồi — bài này vẫn giữ nguyên để bạn xem lại sau.',
  },
};

function renderCueIcon(title: string, cue: string, idx: number) {
  const text = `${title} ${cue}`.toLowerCase();
  if (/mắt|nhìn|quan sát|tranh|màu|tất|sọc|chấm/.test(text)) {
    return <Eye size={20} aria-hidden="true" />;
  }
  if (/giây|đợi|chờ|phút|lịch|đồng hồ|sớm|xong/.test(text)) {
    return <Clock size={20} aria-hidden="true" />;
  }
  if (/nghe|tai|âm|tiếng|ồn|gọi|thì thầm|hạ tông/.test(text)) {
    return <Ear size={20} aria-hidden="true" />;
  }
  if (/chạm|tay|gối|đẩy|ôm|bóp|giữ|vững/.test(text)) {
    return <HandHeart size={20} aria-hidden="true" />;
  }
  if (/nói|từ|câu|hỏi|chào|trò chuyện|nữa|bù|bíp|nghỉ|không/.test(text)) {
    return <MessageCircle size={20} aria-hidden="true" />;
  }
  if (/ăn|món|khay|uống|bữa|phân|bụng|bồn cầu/.test(text)) {
    return <Utensils size={20} aria-hidden="true" />;
  }
  if (/ngủ|tối|đèn|màn hình|sáng|giường/.test(text)) {
    return <BedDouble size={20} aria-hidden="true" />;
  }
  if (/an toàn|bảo vệ|dọn|cảnh báo|đau/.test(text)) {
    return <ShieldCheck size={20} aria-hidden="true" />;
  }
  if (idx === 0) return <Sparkles size={20} aria-hidden="true" />;
  if (idx === 1) return <Blocks size={20} aria-hidden="true" />;
  return <HeartIconFallback />;
}

function HeartIconFallback() {
  return <Sparkles size={20} aria-hidden="true" />;
}

export interface StudyLessonPageProps {
  lesson: UnifiedLesson;
  initialSection?: LegacySectionTarget;
  initialExampleId?: string;
  isSaved?: boolean;
  feedback?: MaterialFeedbackValue;
  videoCompleted: boolean;
  readingCompleted: boolean;
  passed: boolean;
  quizAnswers: Record<number, number>;
  quizSubmitted: boolean;
  onSelectQuizOption: (questionIdx: number, optionIdx: number) => void;
  onSubmitQuiz: () => void;
  onRetryQuiz: () => void;
  onVideoComplete: () => void;
  onReadingComplete: () => void;
  onToggleSaved?: () => void;
  onMaterialFeedback?: (value: MaterialFeedbackValue) => void;
  onStartActivity?: (activityId: string) => void;
  backLabel?: string;
  onBack: () => void;
}

export function StudyLessonPage({
  lesson,
  initialSection = 'video',
  initialExampleId,
  isSaved = false,
  feedback,
  videoCompleted,
  readingCompleted,
  passed,
  quizAnswers,
  quizSubmitted,
  onSelectQuizOption,
  onSubmitQuiz,
  onRetryQuiz,
  onVideoComplete,
  onReadingComplete,
  onToggleSaved,
  onMaterialFeedback,
  onStartActivity,
  backLabel = 'Về danh mục',
  onBack,
}: StudyLessonPageProps) {
  const initialTab: LessonTab = initialSection === 'video' ? 'video' : 'reading';
  const [tab, setTab] = useState<LessonTab>(initialTab);
  const [detailsExpanded, setDetailsExpanded] = useState(false);

  const primaryExamples = lesson.reading.examples.filter((ex) => !ex.supplementary);
  const supplementaryExamples = lesson.reading.examples.filter((ex) => ex.supplementary);
  const initialSelectedExample =
    (initialExampleId && lesson.reading.examples.find((ex) => ex.id === initialExampleId)?.id) ||
    primaryExamples[0]?.id ||
    lesson.reading.examples[0]?.id ||
    '';

  const [selectedExampleId, setSelectedExampleId] = useState<string>(initialSelectedExample);
  const [showExtraExamples, setShowExtraExamples] = useState<boolean>(() =>
    Boolean(initialExampleId && supplementaryExamples.some((ex) => ex.id === initialExampleId))
  );

  // Interactive parent practice states on Reading tab
  const [checkedSteps, setCheckedSteps] = useState<number[]>([]);
  const [checkedPrepItems, setCheckedPrepItems] = useState<string[]>([]);
  const [activeCueTitle, setActiveCueTitle] = useState<string | null>(null);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [pauseSecondsLeft, setPauseSecondsLeft] = useState<number | null>(null);

  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const goalSectionRef = useRef<HTMLElement | null>(null);
  const practiceSectionRef = useRef<HTMLElement | null>(null);
  const examplesSectionRef = useRef<HTMLElement | null>(null);
  const observationsSectionRef = useRef<HTMLElement | null>(null);
  const id = useId();

  useEffect(() => {
    setTab(initialSection === 'video' ? 'video' : 'reading');
    const matched = initialExampleId
      ? lesson.reading.examples.find((ex) => ex.id === initialExampleId)
      : undefined;
    setSelectedExampleId(
      matched?.id ?? primaryExamples[0]?.id ?? lesson.reading.examples[0]?.id ?? ''
    );
    setShowExtraExamples(Boolean(matched?.supplementary));
    setDetailsExpanded(false);
    setCheckedSteps([]);
    setCheckedPrepItems([]);
    setActiveCueTitle(null);
    setSpeakingId(null);
    setPauseSecondsLeft(null);
    stopVietnameseSpeech();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lesson.id, initialSection, initialExampleId]);

  useEffect(() => {
    if (tab !== 'reading') {
      stopVietnameseSpeech();
      setSpeakingId(null);
      setPauseSecondsLeft(null);
      return;
    }
    const targetRef =
      initialSection === 'examples'
        ? examplesSectionRef
        : initialSection === 'observations'
          ? observationsSectionRef
          : null;
    if (targetRef?.current && typeof targetRef.current.scrollIntoView === 'function') {
      targetRef.current.scrollIntoView({ block: 'start' });
    }
  }, [tab, initialSection]);

  const timerActive = pauseSecondsLeft !== null && pauseSecondsLeft > 0;
  useEffect(() => {
    if (!timerActive) return undefined;
    const interval = window.setInterval(() => {
      setPauseSecondsLeft((prev) => {
        if (prev === null || prev <= 0) return prev;
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [timerActive]);

  useEffect(() => {
    return () => {
      stopVietnameseSpeech();
    };
  }, []);

  const effectiveVideoDone = videoCompleted || passed;
  const effectiveReadingDone = readingCompleted || passed;
  const quizUnlocked = effectiveVideoDone && effectiveReadingDone;

  const topic = STUDY_TOPICS.find((t) => t.id === lesson.topicId);
  const visibleExamples = showExtraExamples ? lesson.reading.examples : primaryExamples;
  const activeExampleIdx = Math.max(
    0,
    visibleExamples.findIndex((ex) => ex.id === selectedExampleId)
  );
  const activeExample =
    visibleExamples[activeExampleIdx] ??
    lesson.reading.examples.find((ex) => ex.id === selectedExampleId) ??
    lesson.reading.examples[0];

  const totalSteps = lesson.reading.practice.steps.length;

  function selectTab(nextTab: LessonTab) {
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

  function togglePracticeStep(index: number) {
    setCheckedSteps((prev) =>
      prev.includes(index) ? prev.filter((item) => item !== index) : [...prev, index]
    );
  }

  function togglePrepItem(item: string) {
    setCheckedPrepItems((prev) =>
      prev.includes(item) ? prev.filter((entry) => entry !== item) : [...prev, item]
    );
  }

  function handleSpeakToggle(key: string, text: string) {
    unlockSpeechAudio();
    if (speakingId === key) {
      stopVietnameseSpeech(true);
      setSpeakingId(null);
      return;
    }
    setSpeakingId(key);
    speakVietnamese(text, { rate: 0.94 });
  }

  function scrollToSection(ref: React.RefObject<HTMLElement | null>) {
    if (ref.current && typeof ref.current.scrollIntoView === 'function') {
      ref.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  return (
    <article className={styles.lesson} aria-labelledby={`${id}-title`}>
      <div className={styles.lessonTopBar}>
        <button type="button" className={styles.back} onClick={onBack}>
          <ArrowLeft size={18} aria-hidden="true" /> {backLabel}
        </button>
        {onToggleSaved ? (
          <Button
            variant="secondary"
            className="material-detail-save-btn"
            aria-pressed={isSaved}
            onClick={onToggleSaved}
          >
            {isSaved ? (
              <BookmarkCheck size={15} aria-hidden="true" />
            ) : (
              <Bookmark size={15} aria-hidden="true" />
            )}
            <span>{isSaved ? 'Đã lưu bài' : 'Lưu bài'}</span>
          </Button>
        ) : null}
      </div>

      <header className={styles.lessonHeader}>
        <div className={styles.lessonHeaderRow}>
          <div className={styles.lessonHeaderBadges}>
            <Badge tone="info">{topic?.shortTitle ?? lesson.topicId}</Badge>
            <Badge tone="neutral">{lesson.methodTag}</Badge>
            <Badge tone="neutral">{lesson.durationLabel}</Badge>
          </div>
          {passed ? (
            <p className={styles.passed}>
              <CircleCheck size={17} aria-hidden="true" /> Đã đạt trắc nghiệm
            </p>
          ) : null}
        </div>
        <h2 id={`${id}-title`} tabIndex={-1} data-study-title>
          {lesson.title}
        </h2>
      </header>

      <div role="tablist" aria-label="Nội dung bài học" className={styles.tabs}>
        {LESSON_TABS.map(({ id: tabId, label, icon: Icon }, index) => {
          const done =
            (tabId === 'video' && effectiveVideoDone) ||
            (tabId === 'reading' && effectiveReadingDone) ||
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

      <section
        id={`${id}-panel-video`}
        role="tabpanel"
        aria-labelledby={`${id}-tab-video`}
        className={styles.panel}
        hidden={tab !== 'video'}
        tabIndex={tab === 'video' ? 0 : -1}
      >
        <UnifiedDemoStage
          lesson={lesson}
          isTabActive={tab === 'video'}
          onComplete={onVideoComplete}
        />
        <div className={styles.stepBar}>
          {effectiveVideoDone ? (
            <>
              <span className={styles.stepDoneBadge}>
                <CircleCheck size={15} aria-hidden="true" /> Đã hoàn thành Video
              </span>
              <button type="button" className={styles.action} onClick={() => selectTab('reading')}>
                Sang tab Bài đọc <ArrowRight size={16} aria-hidden="true" />
              </button>
            </>
          ) : (
            <button type="button" className={styles.action} onClick={onVideoComplete}>
              <CircleCheck size={16} aria-hidden="true" /> Đã xem xong Video
            </button>
          )}
        </div>
      </section>

      <section
        id={`${id}-panel-reading`}
        role="tabpanel"
        aria-labelledby={`${id}-tab-reading`}
        className={styles.panel}
        hidden={tab !== 'reading'}
        tabIndex={tab === 'reading' ? 0 : -1}
      >
        {tab === 'reading' ? (
          <div className={styles.readingBlocks}>
            {/* Quick-jump navigation ribbon (clean single row) */}
            <div className={styles.readingRibbon} aria-label="Điều hướng nhanh bài đọc">
              <div className={styles.readingJumpPills}>
                <button
                  type="button"
                  className={styles.readingJumpPill}
                  onClick={() => scrollToSection(goalSectionRef)}
                >
                  Mục tiêu
                </button>
                <button
                  type="button"
                  className={styles.readingJumpPill}
                  onClick={() => scrollToSection(practiceSectionRef)}
                >
                  Cách làm
                </button>
                <button
                  type="button"
                  className={styles.readingJumpPill}
                  onClick={() => scrollToSection(examplesSectionRef)}
                >
                  Ví dụ ({visibleExamples.length})
                </button>
                <button
                  type="button"
                  className={styles.readingJumpPill}
                  onClick={() => scrollToSection(observationsSectionRef)}
                >
                  Quan sát
                </button>
              </div>
            </div>

            {/* 1. Mục tiêu */}
            <section
              ref={goalSectionRef}
              className={`${styles.readingBlockCard} ${styles.readingBookCard}`}
              aria-label="Mục tiêu"
            >
              <div className={styles.readingBlockHeadRow}>
                <div className={styles.readingBlockHead}>
                  <span className={styles.readingBlockIcon} aria-hidden="true">
                    <Target size={16} />
                  </span>
                  <h3>Mục tiêu</h3>
                </div>
                <button
                  type="button"
                  className={styles.speakMiniBtn}
                  aria-pressed={speakingId === 'goal'}
                  onClick={() => handleSpeakToggle('goal', lesson.reading.goal)}
                >
                  {speakingId === 'goal' ? (
                    <VolumeX size={14} aria-hidden="true" />
                  ) : (
                    <Volume2 size={14} aria-hidden="true" />
                  )}
                  <span>{speakingId === 'goal' ? 'Dừng' : 'Nghe'}</span>
                </button>
              </div>
              <div className={styles.storyGoalCardClean}>
                <div className={styles.storyGoalArtWrap}>
                  <img
                    src={lesson.illustration}
                    alt={lesson.title}
                    className={styles.storyGoalThumb}
                  />
                </div>
                <div className={styles.storyGoalCopy}>
                  <p>{lesson.reading.goal}</p>
                </div>
              </div>
            </section>

            {/* 2. Hiểu kỹ năng */}
            <section
              className={`${styles.readingBlockCard} ${styles.readingBookCard}`}
              aria-label="Hiểu kỹ năng"
            >
              <div className={styles.readingBlockHead}>
                <span className={styles.readingBlockIcon} aria-hidden="true">
                  <Lightbulb size={16} />
                </span>
                <h3>Hiểu kỹ năng</h3>
              </div>
              <p className={styles.readingLeadText}>{lesson.reading.understand.summary}</p>
              {lesson.reading.understand.details.length > 0 ? (
                <div className={styles.expandBox}>
                  <button
                    type="button"
                    className={styles.expandToggleBtn}
                    aria-expanded={detailsExpanded}
                    onClick={() => setDetailsExpanded((prev) => !prev)}
                  >
                    <span>
                      {detailsExpanded ? 'Thu gọn diễn giải chi tiết' : 'Xem diễn giải chi tiết'}
                    </span>
                    <ChevronDown
                      size={15}
                      className={detailsExpanded ? styles.rotatedIcon : ''}
                      aria-hidden="true"
                    />
                  </button>
                  {detailsExpanded ? (
                    <div className={styles.expandContent}>
                      {lesson.reading.understand.details.map((detail) => (
                        <p key={detail}>{detail}</p>
                      ))}
                    </div>
                  ) : null}
                </div>
              ) : null}
            </section>

            {/* 3. Cách thực hành */}
            <section
              ref={practiceSectionRef}
              className={`${styles.readingBlockCard} ${styles.readingBookCard}`}
              aria-label="Cách thực hành"
            >
              <div className={styles.readingBlockHeadRow}>
                <div className={styles.readingBlockHead}>
                  <span className={styles.readingBlockIcon} aria-hidden="true">
                    <Footprints size={16} />
                  </span>
                  <h3>Cách thực hành</h3>
                </div>
                <span className={styles.readingStepsCounter} aria-live="polite">
                  Đã thử {checkedSteps.length}/{totalSteps} bước
                </span>
              </div>

              <div className={styles.startNowBanner}>
                <div className={styles.startNowCopy}>
                  <strong>Bắt đầu ngay:</strong> <span>{lesson.reading.practice.startNow}</span>
                </div>
                <button
                  type="button"
                  className={styles.speakMiniBtn}
                  aria-pressed={speakingId === 'start-now'}
                  onClick={() => handleSpeakToggle('start-now', lesson.reading.practice.startNow)}
                >
                  {speakingId === 'start-now' ? (
                    <VolumeX size={14} aria-hidden="true" />
                  ) : (
                    <Volume2 size={14} aria-hidden="true" />
                  )}
                  <span>{speakingId === 'start-now' ? 'Dừng' : 'Nghe'}</span>
                </button>
              </div>

              {lesson.reading.practice.safetyAlert ? (
                <div className={styles.safetyAlertBox} role="note" aria-label="Lưu ý an toàn">
                  <ShieldAlert size={18} aria-hidden="true" />
                  <div>
                    <strong>Lưu ý an toàn:</strong>{' '}
                    <span>{lesson.reading.practice.safetyAlert}</span>
                  </div>
                </div>
              ) : null}

              <ol className={styles.interactiveStepList}>
                {lesson.reading.practice.steps.map((step, index) => {
                  const isChecked = checkedSteps.includes(index);
                  return (
                    <li key={step}>
                      <button
                        type="button"
                        aria-pressed={isChecked}
                        className={`${styles.interactiveStepCard} ${
                          isChecked ? styles.interactiveStepCardDone : ''
                        }`}
                        onClick={() => togglePracticeStep(index)}
                      >
                        <span className={styles.interactiveStepBadge} aria-hidden="true">
                          {isChecked ? <Check size={14} /> : index + 1}
                        </span>
                        <span className={styles.interactiveStepContent}>
                          <span className={styles.interactiveStepLabel}>
                            Bước {index + 1} {isChecked ? '• Đã thử' : ''}
                          </span>
                          <span className={styles.interactiveStepText}>{step}</span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ol>

              {/* Interactive 3-second waiting rhythm tool for parents */}
              <div className={styles.pauseTimerCard} aria-label="Tập đếm nhịp chờ 3 giây">
                <div className={styles.pauseTimerCopy}>
                  <Timer size={16} aria-hidden="true" />
                  <span>
                    {pauseSecondsLeft === null
                      ? 'Thực hành đợi 3 giây trước khi gợi ý để con chủ động'
                      : pauseSecondsLeft > 0
                        ? `Đang giữ nhịp chờ cùng con: ${pauseSecondsLeft} giây…`
                        : 'Hết 3 giây rồi! Khen hoặc gợi ý 1 bước nhỏ cho con nhé.'}
                  </span>
                </div>
                <div className={styles.pauseTimerActions}>
                  {pauseSecondsLeft === null || pauseSecondsLeft === 0 ? (
                    <button
                      type="button"
                      className={styles.pauseTimerBtn}
                      onClick={() => setPauseSecondsLeft(3)}
                    >
                      {pauseSecondsLeft === 0 ? 'Đếm lại 3s' : 'Thử đếm 3 giây'}
                    </button>
                  ) : (
                    <button
                      type="button"
                      className={styles.pauseTimerResetBtn}
                      onClick={() => setPauseSecondsLeft(null)}
                    >
                      <RotateCcw size={13} aria-hidden="true" /> Hủy
                    </button>
                  )}
                </div>
              </div>

              <div className={styles.doDontShowcase}>
                <div className={`${styles.doDontPanel} ${styles.doDontPanelDo}`}>
                  <h4 className={styles.doDontTitleDo}>
                    <ThumbsUp size={15} aria-hidden="true" />
                    Nên làm
                  </h4>
                  <ul className={styles.doDontList}>
                    {lesson.reading.practice.doList.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>

                <div className={`${styles.doDontPanel} ${styles.doDontPanelDont}`}>
                  <h4 className={styles.doDontTitleDont}>
                    <XCircle size={15} aria-hidden="true" />
                    Cần tránh
                  </h4>
                  <ul className={styles.doDontList}>
                    {lesson.reading.practice.dontList.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {lesson.reading.practice.visualCards.length > 0 ? (
                <div className={styles.cueShowcaseWrap}>
                  <div className={styles.cueShowcaseHead}>
                    <strong>Thẻ nhắc nhanh</strong>
                    <span>Chạm thẻ để nghe gợi ý</span>
                  </div>
                  <div className={styles.cueShowcaseGrid}>
                    {lesson.reading.practice.visualCards.map((cardItem, idx) => {
                      const active = activeCueTitle === cardItem.title;
                      return (
                        <button
                          key={cardItem.title}
                          type="button"
                          aria-pressed={active}
                          className={`${styles.cueCardBtn} ${active ? styles.cueCardBtnActive : ''}`}
                          onClick={() => {
                            setActiveCueTitle(cardItem.title);
                            handleSpeakToggle(
                              `cue-${cardItem.title}`,
                              `${cardItem.title}. ${cardItem.cue}`
                            );
                          }}
                        >
                          <span className={styles.cueCardIconWrap} data-tone={idx % 3}>
                            {renderCueIcon(cardItem.title, cardItem.cue, idx)}
                          </span>
                          <span className={styles.cueCardTitle}>{cardItem.title}</span>
                          <span className={styles.cueCardSubtitle}>{cardItem.cue}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : null}
            </section>

            {/* 4. Ví dụ */}
            <section
              ref={examplesSectionRef}
              className={`${styles.readingBlockCard} ${styles.readingBookCard}`}
              aria-label="Ví dụ"
            >
              <div className={styles.readingBlockHeadRow}>
                <div className={styles.readingBlockHead}>
                  <span className={styles.readingBlockIcon} aria-hidden="true">
                    <Layers size={16} />
                  </span>
                  <h3>Ví dụ</h3>
                </div>
                {visibleExamples.length > 1 ? (
                  <span className={styles.examplePagerBadge}>
                    Ví dụ {activeExampleIdx + 1}/{visibleExamples.length}
                  </span>
                ) : null}
              </div>

              <div
                className={styles.exampleSwitcherGrid}
                role="group"
                aria-label="Chọn ví dụ thực hành"
              >
                {visibleExamples.map((example, idx) => {
                  const isSelected = activeExample?.id === example.id;
                  return (
                    <button
                      key={example.id}
                      type="button"
                      aria-pressed={isSelected}
                      className={`${styles.exampleTabPill} ${
                        isSelected ? styles.exampleTabPillActive : ''
                      }`}
                      onClick={() => setSelectedExampleId(example.id)}
                    >
                      <span className={styles.exampleTabNum} aria-hidden="true">
                        {idx + 1}
                      </span>
                      <span className={styles.exampleTabCopy}>
                        <span className={styles.exampleTabTitle}>{example.title}</span>
                        {example.levelBadge ? (
                          <span className={styles.exampleTabMeta}>{example.levelBadge}</span>
                        ) : null}
                      </span>
                    </button>
                  );
                })}
              </div>

              {supplementaryExamples.length > 0 ? (
                <button
                  type="button"
                  className={styles.expandToggleBtn}
                  aria-expanded={showExtraExamples}
                  onClick={() => setShowExtraExamples((prev) => !prev)}
                >
                  <span>
                    {showExtraExamples
                      ? 'Thu gọn ví dụ bổ sung'
                      : `Xem thêm ${supplementaryExamples.length} ví dụ bổ sung`}
                  </span>
                  <ChevronDown
                    size={15}
                    className={showExtraExamples ? styles.rotatedIcon : ''}
                    aria-hidden="true"
                  />
                </button>
              ) : null}

              {activeExample ? (
                <article
                  className={styles.exampleShowcaseCard}
                  aria-label={`Chi tiết ví dụ: ${activeExample.title}`}
                >
                  <div className={styles.exampleShowcaseTop}>
                    <div className={styles.exampleDetailHeader}>
                      <h4>{activeExample.title}</h4>
                      <div className={styles.exampleDetailBadges}>
                        {activeExample.levelBadge ? (
                          <Badge tone="info">{activeExample.levelBadge}</Badge>
                        ) : null}
                        {activeExample.sourceCode ? (
                          <Badge tone="neutral">{activeExample.sourceCode}</Badge>
                        ) : null}
                      </div>
                    </div>
                    {visibleExamples.length > 1 ? (
                      <div className={styles.examplePrevNextGroup}>
                        <button
                          type="button"
                          className={styles.examplePrevNextBtn}
                          aria-label="Ví dụ trước"
                          disabled={activeExampleIdx <= 0}
                          onClick={() => {
                            const prev = visibleExamples[activeExampleIdx - 1];
                            if (prev) setSelectedExampleId(prev.id);
                          }}
                        >
                          <ChevronLeft size={16} aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          className={styles.examplePrevNextBtn}
                          aria-label="Ví dụ tiếp theo"
                          disabled={activeExampleIdx >= visibleExamples.length - 1}
                          onClick={() => {
                            const next = visibleExamples[activeExampleIdx + 1];
                            if (next) setSelectedExampleId(next.id);
                          }}
                        >
                          <ChevronRight size={16} aria-hidden="true" />
                        </button>
                      </div>
                    ) : null}
                  </div>

                  {activeExample.image ? (
                    <div className={styles.exampleArtWrap}>
                      <img
                        src={activeExample.image}
                        alt={activeExample.imageAlt ?? activeExample.title}
                        className={styles.exampleArtImg}
                      />
                    </div>
                  ) : null}

                  <p className={styles.readingLeadText}>{activeExample.summary}</p>

                  {activeExample.objectsToPrepare && activeExample.objectsToPrepare.length > 0 ? (
                    <div className={styles.examplePrepSection}>
                      <span className={styles.examplePrepHeading}>
                        Chuẩn bị (chạm để đánh dấu đã lấy):
                      </span>
                      <div className={styles.examplePrepPills}>
                        {activeExample.objectsToPrepare.map((obj) => {
                          const prepKey = `${activeExample.id}:${obj}`;
                          const ready = checkedPrepItems.includes(prepKey);
                          return (
                            <button
                              key={obj}
                              type="button"
                              aria-pressed={ready}
                              className={`${styles.examplePrepPill} ${
                                ready ? styles.examplePrepPillReady : ''
                              }`}
                              onClick={() => togglePrepItem(prepKey)}
                            >
                              {ready ? (
                                <Check size={13} aria-hidden="true" />
                              ) : (
                                <span className={styles.examplePrepDot} aria-hidden="true" />
                              )}
                              <span>{obj}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ) : null}

                  <ol className={styles.exampleTimelineList}>
                    {activeExample.steps.map((step, sIdx) => (
                      <li key={step} className={styles.exampleTimelineItem}>
                        <span className={styles.exampleTimelineNum} aria-hidden="true">
                          {sIdx + 1}
                        </span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ol>

                  {activeExample.cueText ? (
                    <div className={styles.exampleCueBanner}>
                      <div className={styles.exampleCueCopy}>
                        <span className={styles.exampleCueTag}>Câu gợi ý</span>
                        <p>“{activeExample.cueText}”</p>
                      </div>
                      <button
                        type="button"
                        className={styles.speakMiniBtn}
                        aria-pressed={speakingId === `ex-cue-${activeExample.id}`}
                        onClick={() =>
                          handleSpeakToggle(`ex-cue-${activeExample.id}`, activeExample.cueText!)
                        }
                      >
                        {speakingId === `ex-cue-${activeExample.id}` ? (
                          <VolumeX size={14} aria-hidden="true" />
                        ) : (
                          <Volume2 size={14} aria-hidden="true" />
                        )}
                        <span>
                          {speakingId === `ex-cue-${activeExample.id}` ? 'Dừng' : 'Nghe mẫu'}
                        </span>
                      </button>
                    </div>
                  ) : null}

                  {activeExample.activityId && onStartActivity ? (
                    <div className={styles.exampleActionRow}>
                      <Button onClick={() => onStartActivity(activeExample.activityId!)}>
                        <Sparkles size={15} aria-hidden="true" />
                        {activeExample.activityLabel ?? 'Bắt đầu cùng con'}
                      </Button>
                    </div>
                  ) : null}
                </article>
              ) : null}
            </section>

            {/* 5. Điều cần quan sát */}
            <section
              ref={observationsSectionRef}
              className={`${styles.readingBlockCard} ${styles.readingBookCard}`}
              aria-label="Điều cần quan sát"
            >
              <div className={styles.readingBlockHead}>
                <span className={styles.readingBlockIcon} aria-hidden="true">
                  <Eye size={16} />
                </span>
                <h3>Điều cần quan sát</h3>
              </div>
              <ul className={styles.observationList}>
                {lesson.reading.observations.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              {lesson.reading.observations.redFlags &&
              lesson.reading.observations.redFlags.length > 0 ? (
                <div className={styles.safetyAlertBox} role="note" aria-label="Dấu hiệu cần lưu ý">
                  <ShieldAlert size={18} aria-hidden="true" />
                  <div>
                    <strong>Dấu hiệu cần gặp chuyên gia / y tế:</strong>
                    <ul className={styles.redFlagList}>
                      {lesson.reading.observations.redFlags.map((flag) => (
                        <li key={flag}>{flag}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              ) : null}
            </section>

            {onMaterialFeedback ? (
              <section className="material-feedback-box" aria-label="Đánh giá mức độ gần nhu cầu">
                <strong className="material-feedback-title">
                  Nội dung có gần nhu cầu? (Tùy chọn)
                </strong>
                <div
                  className="pill-group material-feedback-pills"
                  role="group"
                  aria-label="Nội dung có gần nhu cầu?"
                >
                  {FEEDBACK_OPTIONS.map((opt) => {
                    const active = feedback === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        aria-pressed={active}
                        className={`pill-btn pill-btn--sm ${active ? 'pill-btn--active' : ''}`}
                        onClick={() => onMaterialFeedback(opt.value)}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
                {feedback ? (
                  <p
                    className={`material-feedback-note material-feedback-note--${FEEDBACK_NOTES[feedback].tone}`}
                    role="status"
                  >
                    {FEEDBACK_NOTES[feedback].message}
                  </p>
                ) : null}
              </section>
            ) : null}

            <div className={styles.stepBar}>
              {effectiveReadingDone ? (
                <>
                  <span className={styles.stepDoneBadge}>
                    <CircleCheck size={15} aria-hidden="true" /> Đã hoàn thành Bài đọc
                  </span>
                  <button type="button" className={styles.action} onClick={() => selectTab('quiz')}>
                    Sang tab Trắc nghiệm <ArrowRight size={16} aria-hidden="true" />
                  </button>
                </>
              ) : (
                <button type="button" className={styles.action} onClick={onReadingComplete}>
                  <CircleCheck size={16} aria-hidden="true" /> Đã đọc xong bài
                </button>
              )}
            </div>
          </div>
        ) : null}
      </section>

      <section
        id={`${id}-panel-quiz`}
        role="tabpanel"
        aria-labelledby={`${id}-tab-quiz`}
        className={styles.panel}
        hidden={tab !== 'quiz'}
        tabIndex={tab === 'quiz' ? 0 : -1}
      >
        {tab === 'quiz' &&
          (!quizUnlocked ? (
            <div className={styles.quizGateCard} role="note" aria-label="Khóa trắc nghiệm">
              <div className={styles.quizGateHead}>
                <Lock size={18} aria-hidden="true" />
                <strong>Hoàn thành Video và Bài đọc để mở Trắc nghiệm</strong>
              </div>
              <div className={styles.quizGateChecklist}>
                <div className={styles.quizGateItem}>
                  <span>
                    1. Video minh họa:{' '}
                    <strong>{effectiveVideoDone ? 'Đã xong' : 'Chưa xong'}</strong>
                  </span>
                  {!effectiveVideoDone ? (
                    <button
                      type="button"
                      className={styles.back}
                      onClick={() => selectTab('video')}
                    >
                      Mở tab Video
                    </button>
                  ) : null}
                </div>
                <div className={styles.quizGateItem}>
                  <span>
                    2. Bài đọc hướng dẫn:{' '}
                    <strong>{effectiveReadingDone ? 'Đã xong' : 'Chưa xong'}</strong>
                  </span>
                  {!effectiveReadingDone ? (
                    <button
                      type="button"
                      className={styles.back}
                      onClick={() => selectTab('reading')}
                    >
                      Mở tab Bài đọc
                    </button>
                  ) : null}
                </div>
              </div>
            </div>
          ) : (
            <MaterialQuizPanel
              key={`study-quiz-${lesson.id}`}
              questions={lesson.quiz}
              answers={quizAnswers}
              submitted={quizSubmitted}
              isPassed={passed}
              onSelectOption={onSelectQuizOption}
              onSubmit={onSubmitQuiz}
              onRetry={onRetryQuiz}
            />
          ))}
      </section>
    </article>
  );
}
