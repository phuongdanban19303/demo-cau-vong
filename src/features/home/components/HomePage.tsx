import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import {
  ArrowRight,
  Baby,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Compass,
  ExternalLink,
  HeartPulse,
  MessageCircleHeart,
  Play,
  Scissors,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { HOME_ILLUSTRATIONS } from '@/assets/illustrations';
import { Badge, Button, Card, Modal } from '@/components/ui';
import { DailyCheckInCard, type DailyCheckInCardProps } from '@/features/family-records';
import { AutismFlipBookDialog } from '@/features/home/components/AutismFlipBookDialog';
import { AutismVideoDialog } from '@/features/home/components/AutismVideoDialog';
import { CraftToolsFlipBookDialog } from '@/features/home/components/CraftToolsFlipBookDialog';
import styles from '@/features/home/components/HomePage.module.css';
import type { ProblemId } from '@/types/care';
import type { HomeGuidanceTrackingState, HomeTopicId } from '@/types/parentJourney';
import {
  AUTISM_ORIENTATION_CARDS,
  HOME_TOPIC_DETAILS,
  WHY_CHOOSE_RAINBOW,
  type HomeTopicDetail,
} from '../data/homeTopics.data';
import { getMissingHomeTopicIds, selectNextHomeBottomPopup } from '../services/homePromptPolicy';
import { HomeGuidanceBanners } from './HomeGuidanceBanners';
import { HomePopup3DScene } from './HomePopup3DScene';
import { WeeklyHomeDashboard } from './WeeklyHomeDashboard';
import type { ParentMicroMissionId, WeeklyDashboardSummary } from '../services/weeklyDashboard';

const TOPIC_ICON_MAP: Record<HomeTopicId, typeof Compass> = {
  behavior: Compass,
  communication: MessageCircleHeart,
  health: HeartPulse,
};

const SUPPORT_PILLAR_VISUALS: Record<
  string,
  { icon: typeof Compass; tone: 'sky' | 'rose' | 'emerald' | 'violet' }
> = {
  'age-fit': { icon: Baby, tone: 'sky' },
  'sensory-safe': { icon: Sparkles, tone: 'rose' },
  'dual-space': { icon: ShieldCheck, tone: 'emerald' },
  'evidence-based': { icon: HeartPulse, tone: 'violet' },
};

export interface HomePageProps {
  childName?: string;
  hasCompletedProfile?: boolean;
  remainingTodayCount?: number;
  homeGuidance?: HomeGuidanceTrackingState;
  dailyCheckIn?: Omit<DailyCheckInCardProps, 'onDialogChange'>;
  learningPathEntry?: ReactNode;
  weeklyDashboard?: {
    summary: WeeklyDashboardSummary;
    onToggleMission: (
      missionId: ParentMicroMissionId,
      isCurrentlyCompleted: boolean,
      isAutoEligible: boolean
    ) => void;
    onOpenProgress?: () => void;
  };
  onMarkTopicViewed?: (topicId: HomeTopicId) => void;
  onCompanionPopupShown?: () => void;
  onTopicsPopupShown?: () => void;
  onDismissTopicsPopup?: () => void;
  onExploreMaterials: () => void;
  onOpenProfileEditor: () => void;
  onOpenSchedule?: () => void;
  onSelectTopic?: (problemId: ProblemId) => void;
}

const DEFAULT_HOME_GUIDANCE: HomeGuidanceTrackingState = {
  viewedTopicIds: [],
  companionPopupShownCount: 0,
  topicsPopupShownCount: 0,
  topicsPopupDismissed: false,
};

const [orientationIntro] = AUTISM_ORIENTATION_CARDS;

export function HomePage({
  childName,
  hasCompletedProfile = false,
  remainingTodayCount = 0,
  homeGuidance = DEFAULT_HOME_GUIDANCE,
  dailyCheckIn,
  learningPathEntry,
  weeklyDashboard,
  onMarkTopicViewed,
  onCompanionPopupShown,
  onTopicsPopupShown,
  onDismissTopicsPopup,
  onExploreMaterials,
  onOpenProfileEditor,
  onOpenSchedule,
}: HomePageProps) {
  const [activeTopic, setActiveTopic] = useState<HomeTopicDetail | null>(null);
  const [autismVideoOpen, setAutismVideoOpen] = useState(false);
  const [autismGuideOpen, setAutismGuideOpen] = useState(false);
  const [craftBookOpen, setCraftBookOpen] = useState(false);
  const [dailyCheckInOpen, setDailyCheckInOpen] = useState(false);
  const [companionPopupOpen, setCompanionPopupOpen] = useState(false);
  const [topicsPopupOpen, setTopicsPopupOpen] = useState(false);
  const [supportExpanded, setSupportExpanded] = useState(false);
  const shownBottomPopupThisVisitRef = useRef(false);
  const hasScrolledDownRef = useRef(false);
  const bottomSentinelRef = useRef<HTMLDivElement | null>(null);
  const dailyCheckInRef = useRef<HTMLDivElement | null>(null);
  const orientationSectionRef = useRef<HTMLElement | null>(null);
  const companionSectionRef = useRef<HTMLElement | null>(null);
  const sectionJumpScrollY = useRef<number | null>(null);

  const hasAnyModalOpen =
    Boolean(activeTopic) ||
    autismVideoOpen ||
    autismGuideOpen ||
    craftBookOpen ||
    dailyCheckInOpen ||
    companionPopupOpen ||
    topicsPopupOpen;

  const goToHomeSection = (section: HTMLElement | null) => {
    if (!section) {
      return;
    }
    section.focus({ preventScroll: true });
    section.scrollIntoView({ block: 'start', behavior: 'instant' });
    sectionJumpScrollY.current = window.scrollY;
  };

  const openTopicModal = useCallback(
    (topicId: HomeTopicId) => {
      const detail = HOME_TOPIC_DETAILS.find((item) => item.id === topicId) ?? null;
      if (!detail) {
        return;
      }
      setCompanionPopupOpen(false);
      setTopicsPopupOpen(false);
      setActiveTopic(detail);
      onMarkTopicViewed?.(topicId);
    },
    [onMarkTopicViewed]
  );

  const maybeTriggerBottomPrompts = useCallback(() => {
    if (
      !hasScrolledDownRef.current ||
      hasAnyModalOpen ||
      sectionJumpScrollY.current === window.scrollY
    ) {
      return;
    }
    const nextPopup = selectNextHomeBottomPopup(homeGuidance, {
      hasOpenModal: false,
      shownBottomPopupThisVisit: shownBottomPopupThisVisitRef.current,
    });
    if (!nextPopup) {
      return;
    }
    shownBottomPopupThisVisitRef.current = true;
    if (nextPopup === 'companion') {
      setCompanionPopupOpen(true);
      onCompanionPopupShown?.();
      return;
    }
    setTopicsPopupOpen(true);
    onTopicsPopupShown?.();
  }, [hasAnyModalOpen, homeGuidance, onCompanionPopupShown, onTopicsPopupShown]);

  useEffect(() => {
    const target = bottomSentinelRef.current;
    if (!target) {
      return;
    }

    let observer: IntersectionObserver | null = null;
    if (typeof window !== 'undefined' && typeof window.IntersectionObserver === 'function') {
      observer = new window.IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            maybeTriggerBottomPrompts();
          }
        },
        { threshold: 0.2 }
      );
      observer.observe(target);
    }

    let lastScrollY = window.scrollY;
    const handleScroll = () => {
      const doc = document.documentElement;
      const scrollY = window.scrollY || doc.scrollTop;
      const movedDown = scrollY > lastScrollY;
      lastScrollY = scrollY;
      if (sectionJumpScrollY.current === scrollY) {
        return;
      }
      sectionJumpScrollY.current = null;
      if (movedDown) {
        hasScrolledDownRef.current = true;
      }
      const scrollBottom = scrollY + window.innerHeight;
      const docHeight = doc.scrollHeight;
      if (docHeight > 0 && scrollBottom >= docHeight - 48) {
        maybeTriggerBottomPrompts();
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      observer?.disconnect();
      window.removeEventListener('scroll', handleScroll);
    };
  }, [maybeTriggerBottomPrompts]);

  const handleCloseCompanionPopup = () => {
    setCompanionPopupOpen(false);
  };

  const missingTopicIds = getMissingHomeTopicIds(homeGuidance.viewedTopicIds);
  const missingTopics = HOME_TOPIC_DETAILS.filter((t) => missingTopicIds.includes(t.id));
  const nextTopic = missingTopics[0];
  const topicCount = HOME_TOPIC_DETAILS.length;
  const viewedCount = topicCount - missingTopics.length;
  const trimmedName = childName?.trim();
  const practice = hasCompletedProfile
    ? {
        title: 'Chọn hoạt động cho con',
        summary: 'Tìm video hướng dẫn và bài tập để cùng con thực hành tại nhà.',
        label: 'Mở Góc Học Tập',
        onClick: onExploreMaterials,
      }
    : {
        title: 'Tạo hồ sơ cho con',
        summary: 'Trả lời 5 câu hỏi để mở học liệu phù hợp với con.',
        label: 'Hoàn tất hồ sơ',
        onClick: onOpenProfileEditor,
      };

  let nextStep = practice;
  if (hasCompletedProfile && onOpenSchedule && remainingTodayCount > 0) {
    nextStep = {
      title: 'Cùng con tập hôm nay',
      summary: `Còn ${remainingTodayCount} bài trong lịch hôm nay.`,
      label: 'Xem bài hôm nay',
      onClick: onOpenSchedule,
    };
  } else if (nextTopic) {
    nextStep = {
      title: viewedCount === 0 ? 'Hiểu con từng bước' : nextTopic.shortTitle,
      summary:
        viewedCount === 0
          ? 'Bắt đầu bằng cách nhận ra khi con cần hỗ trợ.'
          : `${nextTopic.shortSubtitle}.`,
      label: viewedCount === 0 ? 'Bắt đầu tìm hiểu' : 'Tiếp tục tìm hiểu',
      onClick: () => openTopicModal(nextTopic.id),
    };
  }

  return (
    <section aria-label="Trang chủ App Cầu Vồng" className={styles.home}>
      <div className={styles.start}>
        <section aria-label="Bước tiếp theo" className={styles.hero}>
          <div className={styles.heroCopy}>
            <span className={styles.heroLabel}>Bước tiếp theo</span>
            <h2>{nextStep.title}</h2>
            <p>{nextStep.summary}</p>
            <Button className={styles.primaryAction} onClick={nextStep.onClick}>
              {nextStep.label}
              <ArrowRight size={17} aria-hidden="true" />
            </Button>
          </div>
          <img src={HOME_ILLUSTRATIONS.hero} alt="" className={styles.heroArt} />
        </section>

        <section aria-label="3 chủ đề cốt lõi cho bố mẹ" className={styles.path}>
          <div className={styles.pathHeader}>
            <h2>Hiểu con qua 3 chủ đề</h2>
            <span>
              {viewedCount}/{topicCount} đã xem
            </span>
          </div>
          <progress
            className={styles.pathProgress}
            aria-label="Tiến độ xem chủ đề"
            value={viewedCount}
            max={topicCount}
          />
          <ul className={styles.topicList}>
            {HOME_TOPIC_DETAILS.map((topic) => {
              const Icon = TOPIC_ICON_MAP[topic.id];
              const viewed = !missingTopicIds.includes(topic.id);
              const suggested = topic.id === nextTopic?.id;
              return (
                <li key={topic.id}>
                  <button
                    type="button"
                    className={styles.topic}
                    data-suggested={suggested || undefined}
                    onClick={() => openTopicModal(topic.id)}
                  >
                    <span className={styles.topicIcon} data-topic={topic.id}>
                      <Icon size={19} aria-hidden="true" />
                    </span>
                    <span className={styles.topicCopy}>
                      <strong>{topic.shortTitle}</strong>
                      <span>{topic.shortSubtitle}</span>
                    </span>
                    {viewed ? (
                      <span className={styles.topicDone}>
                        <CheckCircle2 size={15} aria-hidden="true" />
                        <span>Đã xem</span>
                      </span>
                    ) : (
                      <span className={styles.topicArrow}>
                        {suggested ? <span>Tiếp theo</span> : null}
                        <ChevronRight size={17} aria-hidden="true" />
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      </div>

      {dailyCheckIn && (
        <div ref={dailyCheckInRef}>
          <DailyCheckInCard {...dailyCheckIn} onDialogChange={setDailyCheckInOpen} />
        </div>
      )}

      {learningPathEntry ? <div>{learningPathEntry}</div> : null}

      {weeklyDashboard && (
        <WeeklyHomeDashboard
          childName={childName}
          hasCompletedProfile={hasCompletedProfile}
          dashboard={weeklyDashboard.summary}
          onToggleMission={weeklyDashboard.onToggleMission}
          onOpenProfileEditor={onOpenProfileEditor}
          onOpenSchedule={onOpenSchedule}
          onOpenProgress={weeklyDashboard.onOpenProgress}
          onScrollToCheckIn={() =>
            dailyCheckInRef.current?.scrollIntoView({ block: 'center', behavior: 'smooth' })
          }
        />
      )}

      <section aria-label="Khám phá thêm" className={styles.discovery}>
        <h2>Khám phá thêm</h2>
        <HomeGuidanceBanners
          onUnderstand={() => openTopicModal('behavior')}
          onCommunication={() => openTopicModal('communication')}
          onHealth={() => openTopicModal('health')}
          onOrientation={() => goToHomeSection(orientationSectionRef.current)}
          onCompanion={() => goToHomeSection(companionSectionRef.current)}
        />
      </section>

      <div className={styles.followup}>
        <section
          ref={orientationSectionRef}
          aria-label="Định hình kiến thức phổ tự kỷ"
          className={styles.orientation}
          tabIndex={-1}
        >
          <h2>Hiểu đúng về phổ tự kỷ</h2>
          <button
            type="button"
            className={styles.orientationCoverButton}
            aria-haspopup="dialog"
            aria-label="Mở video Hiểu đúng về phổ tự kỷ"
            onClick={() => setAutismVideoOpen(true)}
          >
            <span className={styles.orientationCoverFrame}>
              <img
                src={HOME_ILLUSTRATIONS.autismVideoCover}
                alt="Ảnh bìa video Hiểu đúng về phổ tự kỷ"
                className={styles.orientationCoverImg}
                width={1672}
                height={941}
                loading="lazy"
              />
              <span className={styles.orientationCoverSheen} aria-hidden="true" />
              <span className={styles.orientationCoverScrim} aria-hidden="true" />
              <span className={styles.orientationCoverDuration} aria-hidden="true">
                <span className={styles.orientationCoverWave}>
                  <span />
                  <span />
                  <span />
                </span>
                <span>02:13</span>
              </span>
              <span className={styles.orientationCoverTrack} aria-hidden="true">
                <span className={styles.orientationCoverTrackFill}>
                  <span className={styles.orientationCoverTrackDot} />
                </span>
              </span>
            </span>
          </button>
          <div className={styles.orientationCopy}>
            <h3>{orientationIntro.title}</h3>
            <p>{orientationIntro.summary}</p>
          </div>
          <div className={styles.orientationActions}>
            <Button
              variant="primary"
              className={`${styles.primaryAction} ${styles.orientationPrimaryAction}`}
              aria-haspopup="dialog"
              onClick={() => setAutismVideoOpen(true)}
            >
              <Play size={16} aria-hidden="true" />
              Xem video
            </Button>
            <Button
              variant="secondary"
              className={styles.orientationAction}
              aria-haspopup="dialog"
              onClick={() => setAutismGuideOpen(true)}
            >
              <BookOpen size={15} aria-hidden="true" />
              Đọc cẩm nang
              <ChevronRight size={15} aria-hidden="true" />
            </Button>
          </div>
        </section>

        <section
          ref={companionSectionRef}
          aria-label="Tại sao chọn App Cầu Vồng"
          className={styles.practice}
          tabIndex={-1}
        >
          <div className={styles.practiceIntro}>
            <h2>
              {trimmedName
                ? `Đồng hành nhẹ nhàng cùng ${trimmedName}`
                : 'Đồng hành cùng con mỗi ngày'}
            </h2>
            <p>{practice.summary}</p>
          </div>
          <div className={styles.practiceActions}>
            <Button className={styles.primaryAction} onClick={practice.onClick}>
              <BookOpen size={17} aria-hidden="true" />
              {practice.label}
            </Button>
            {hasCompletedProfile && onOpenSchedule ? (
              <Button
                variant="secondary"
                className={styles.scheduleAction}
                onClick={onOpenSchedule}
              >
                <CalendarDays size={17} aria-hidden="true" />
                Xem lịch học
              </Button>
            ) : null}
            <Button
              variant="secondary"
              className={styles.craftAction}
              aria-haspopup="dialog"
              onClick={() => setCraftBookOpen(true)}
            >
              <Scissors size={17} aria-hidden="true" />
              Dụng cụ học tập
            </Button>
          </div>
          <MotionConfig reducedMotion="user">
            <div className={styles.details}>
              <button
                type="button"
                className={styles.supportToggle}
                aria-expanded={supportExpanded}
                aria-controls="home-support-pillars"
                onClick={() => setSupportExpanded((prev) => !prev)}
              >
                <span className={styles.supportToggleLead}>
                  <span className={styles.supportDots} aria-hidden="true">
                    <span />
                    <span />
                    <span />
                    <span />
                  </span>
                  <span>Cùng Con hỗ trợ gia đình thế nào?</span>
                </span>
                <span className={styles.supportToggleRight}>
                  <span className={styles.supportPillBadge}>4 điểm</span>
                  <motion.span
                    className={styles.supportChevronWrap}
                    animate={{ rotate: supportExpanded ? 180 : 0 }}
                    transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                    aria-hidden="true"
                  >
                    <ChevronDown size={16} />
                  </motion.span>
                </span>
              </button>

              <AnimatePresence initial={false}>
                {supportExpanded ? (
                  <motion.div
                    id="home-support-pillars"
                    className={styles.supportPanel}
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <span className={styles.supportShimmerBar} aria-hidden="true" />
                    <ul className={styles.supportList}>
                      {WHY_CHOOSE_RAINBOW.map((item, idx) => {
                        const visual = SUPPORT_PILLAR_VISUALS[item.id] ?? {
                          icon: Sparkles,
                          tone: 'sky' as const,
                        };
                        const PillarIcon = visual.icon;
                        return (
                          <motion.li
                            key={item.id}
                            className={styles.supportCard}
                            data-tone={visual.tone}
                            initial={{ opacity: 0, y: 12, scale: 0.97 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            transition={{
                              duration: 0.34,
                              delay: idx * 0.06,
                              ease: [0.22, 1, 0.36, 1],
                            }}
                            whileHover={{ y: -2 }}
                            whileTap={{ scale: 0.99 }}
                          >
                            <motion.span
                              className={styles.supportCardOrb}
                              animate={{ y: [0, -2.8, 0] }}
                              transition={{
                                duration: 3.4 + idx * 0.45,
                                repeat: Infinity,
                                ease: 'easeInOut',
                              }}
                              aria-hidden="true"
                            >
                              <PillarIcon size={18} />
                            </motion.span>
                            <div className={styles.supportCardBody}>
                              <div className={styles.supportCardHead}>
                                <strong>{item.title}</strong>
                                <span className={styles.supportCardIndex}>0{idx + 1}</span>
                              </div>
                              <p>{item.summary}</p>
                            </div>
                          </motion.li>
                        );
                      })}
                    </ul>
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </div>
          </MotionConfig>
        </section>
      </div>

      <div
        ref={bottomSentinelRef}
        data-testid="home-bottom-sentinel"
        className="home-bottom-sentinel"
        aria-hidden="true"
      />

      <AutismVideoDialog isOpen={autismVideoOpen} onClose={() => setAutismVideoOpen(false)} />
      <AutismFlipBookDialog isOpen={autismGuideOpen} onClose={() => setAutismGuideOpen(false)} />
      <CraftToolsFlipBookDialog isOpen={craftBookOpen} onClose={() => setCraftBookOpen(false)} />

      {/* Modal chi tiết cho 3 chủ đề */}
      <Modal
        isOpen={Boolean(activeTopic)}
        variant="sheet"
        title={activeTopic?.modalTitle ?? 'Chi tiết chủ đề'}
        onClose={() => setActiveTopic(null)}
      >
        {activeTopic ? (
          <MotionConfig reducedMotion="user">
            {(() => {
              const TopicIcon = TOPIC_ICON_MAP[activeTopic.id];
              return (
                <div className="mobile-stack home-topic-modal-body" data-topic={activeTopic.id}>
                  <motion.div
                    className="home-topic-lead-card"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <motion.span
                      className="home-topic-lead-card__orb"
                      animate={{ y: [0, -2.5, 0] }}
                      transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                      aria-hidden="true"
                    >
                      <TopicIcon size={20} />
                    </motion.span>
                    <div className="home-topic-lead-card__copy">
                      <span className="home-topic-lead-card__tag">{activeTopic.shortTitle}</span>
                      <p className="home-topic-modal-lead">{activeTopic.leadSummary}</p>
                    </div>
                  </motion.div>

                  <div className="home-topic-steps">
                    {activeTopic.steps.map((step, idx) => (
                      <motion.div
                        key={step.title}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          duration: 0.34,
                          delay: 0.06 + idx * 0.08,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                        whileHover={{ y: -1.5 }}
                      >
                        <Card className="home-topic-step-card">
                          <span className="home-topic-step-card__num" aria-hidden="true">
                            0{idx + 1}
                          </span>
                          <div className="home-topic-step-card__body">
                            <h4>{step.title}</h4>
                            <p>{step.description}</p>
                          </div>
                        </Card>
                      </motion.div>
                    ))}
                  </div>

                  {activeTopic.researchLinks.length > 0 ? (
                    <motion.div
                      className="home-topic-links"
                      role="region"
                      aria-label="Nguồn tham khảo & nghiên cứu"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.34, delay: 0.28, ease: [0.22, 1, 0.36, 1] }}
                    >
                      <strong className="home-topic-links__title">
                        <Sparkles size={14} aria-hidden="true" />
                        Tài liệu & nghiên cứu tham khảo
                      </strong>
                      <div className="home-topic-links__list">
                        {activeTopic.researchLinks.map((link) => (
                          <a
                            key={link.url}
                            href={link.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="home-research-link"
                          >
                            <span>{link.label}</span>
                            <span className="home-research-link__icon" aria-hidden="true">
                              <ExternalLink size={14} />
                            </span>
                          </a>
                        ))}
                      </div>
                    </motion.div>
                  ) : null}

                  <p className="home-topic-disclaimer">{activeTopic.disclaimer}</p>

                  <div className="home-topic-modal-actions">
                    <Button
                      className="home-topic-cta-btn"
                      onClick={() => {
                        setActiveTopic(null);
                        onExploreMaterials();
                      }}
                    >
                      <BookOpen size={16} aria-hidden="true" />
                      Sang Góc Học Tập
                    </Button>
                  </div>
                </div>
              );
            })()}
          </MotionConfig>
        ) : null}
      </Modal>

      {/* Popup 1: Đồng Hành Cùng Con ở giữa màn hình với scene Three.js cầu vồng */}
      <Modal
        isOpen={companionPopupOpen}
        variant="center"
        className="home-center-popup-modal home-center-popup-modal--companion"
        title="Đồng Hành Cùng Con"
        onClose={handleCloseCompanionPopup}
      >
        <div className="home-center-popup-body">
          <HomePopup3DScene variant="companion" />
          <motion.div
            className="home-center-popup-copy"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08, duration: 0.26 }}
          >
            <Badge tone="info" className="home-center-popup-pill">
              <Sparkles size={13} aria-hidden="true" />
              Sẵn sàng bắt đầu
            </Badge>
            <p className="home-center-popup-text">
              Bố mẹ đã xem hết phần định hướng trang chủ! Sẵn sàng mở <strong>Góc Học Tập</strong>{' '}
              để chọn bài tập ngắn 5–8 phút cho bé hôm nay nhé.
            </p>
          </motion.div>
          <motion.div
            className="home-center-popup-actions"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.14, duration: 0.26 }}
          >
            <Button
              onClick={() => {
                setCompanionPopupOpen(false);
                onExploreMaterials();
              }}
            >
              <Sparkles size={15} aria-hidden="true" />
              Đến Góc Học Tập
            </Button>
            <Button variant="secondary" onClick={handleCloseCompanionPopup}>
              Để sau
            </Button>
          </motion.div>
        </div>
      </Modal>

      {/* Popup 2: Gợi ý xem nốt 3 chủ đề ở giữa màn hình với scene Three.js khối ngọc tri thức */}
      <Modal
        isOpen={topicsPopupOpen}
        variant="center"
        className="home-center-popup-modal home-center-popup-modal--topics"
        title="Còn chủ đề hữu ích bố mẹ chưa xem"
        onClose={() => {
          setTopicsPopupOpen(false);
          onDismissTopicsPopup?.();
        }}
      >
        <div className="home-center-popup-body">
          <HomePopup3DScene variant="topics" />
          <motion.div
            className="home-center-popup-copy"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08, duration: 0.26 }}
          >
            <Badge tone="warning" className="home-center-popup-pill">
              <Compass size={13} aria-hidden="true" />
              Gợi ý dành riêng cho bố mẹ
            </Badge>
            <p className="home-center-popup-text">
              Bố mẹ có thể chạm xem nhanh để hiểu rõ hành vi, giao tiếp y khoa và sức khỏe của con:
            </p>
          </motion.div>
          <div className="home-popup-topic-list">
            {missingTopics.map((topic, index) => (
              <motion.div
                key={topic.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.12 + index * 0.05, duration: 0.24 }}
              >
                <Button
                  variant="secondary"
                  className="home-popup-topic-btn"
                  onClick={() => openTopicModal(topic.id)}
                >
                  <span>{topic.shortTitle}</span>
                  <ArrowRight size={15} aria-hidden="true" />
                </Button>
              </motion.div>
            ))}
          </div>
          <div className="home-center-popup-actions home-center-popup-actions--single">
            <Button
              variant="secondary"
              onClick={() => {
                setTopicsPopupOpen(false);
                onDismissTopicsPopup?.();
              }}
            >
              Không, để lúc khác
            </Button>
          </div>
        </div>
      </Modal>
    </section>
  );
}
