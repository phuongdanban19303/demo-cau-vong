import { useMemo, useRef, useState } from 'react';
import { ArrowLeft, ChevronDown, Compass, SlidersHorizontal, Sparkles, Star } from 'lucide-react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import mascotCalmImg from '@/assets/illustrations/learning-path/mascot-calm.jpg';
import mascotConnectImg from '@/assets/illustrations/learning-path/mascot-connect.jpg';
import mascotExploreImg from '@/assets/illustrations/learning-path/mascot-explore.jpg';
import mascotLanguageImg from '@/assets/illustrations/learning-path/mascot-language.jpg';
import { getAgeGroupLabel } from '@/features/auth';
import type { ProblemId } from '@/features/assessment';
import type { DailyCheckIn } from '@/features/family-records';
import { StudyLessonPage, UNIFIED_LESSONS } from '@/features/solutions';
import type { AutismSupportLevel, ChildAgeGroup, ChildCapabilities } from '@/types/care';
import type { MaterialFeedbackValue } from '@/types/parentJourney';
import { buildLearningPathTree, mapChildAgeGroupToStudyAge } from '../services/learningPathBuilder';
import type {
  LearningPathCluster,
  LearningPathNode,
  PathClusterTone,
  PathMascotKey,
} from '../types/learningPath.types';
import { PathGlyph3D } from './PathGlyph3D';
import { PathLessonSheet } from './PathLessonSheet';
import { ClusterNatureScenery, PathMeadowFooter, PathSkyBanner } from './PathNatureBackdrop';
import { PathNode3D } from './PathNode3D';
import { PathRecommendStrip } from './PathRecommendStrip';
import styles from './LearningPathPage.module.css';

const MASCOT_BY_KEY: Record<PathMascotKey, string> = {
  connect: mascotConnectImg,
  language: mascotLanguageImg,
  calm: mascotCalmImg,
  explore: mascotExploreImg,
};

export interface LearningPathPageProps {
  childName?: string;
  childAgeGroup?: ChildAgeGroup;
  autismSupportLevel?: AutismSupportLevel;
  capabilities?: ChildCapabilities;
  selectedProblemIds: ProblemId[];
  observedSymptoms?: string[];
  selectedGoalIds?: string[];
  dailyCheckIns?: readonly DailyCheckIn[];
  skippedLessonIds?: readonly string[];
  viewedMaterialIds: string[];
  completedVideoIds: string[];
  completedReadingIds: string[];
  passedMaterialQuizIds: string[];
  savedMaterialIds: string[];
  materialFeedback?: Record<string, MaterialFeedbackValue>;
  onBack: () => void;
  onOpenProfileEditor?: () => void;
  onMarkViewed: (lessonId: string) => void;
  onMarkVideoCompleted?: (lessonId: string) => void;
  onMarkReadingCompleted?: (lessonId: string) => void;
  onPassVideoQuiz?: (lessonId: string) => void;
  onToggleSaved?: (lessonId: string) => void;
  onMaterialFeedback?: (lessonId: string, value: MaterialFeedbackValue) => void;
  onSkipLesson?: (lessonId: string) => void;
  onStartActivity?: (activityId: string) => void;
}

export function LearningPathPage({
  childName,
  childAgeGroup,
  autismSupportLevel,
  capabilities,
  selectedProblemIds,
  observedSymptoms,
  selectedGoalIds,
  dailyCheckIns,
  skippedLessonIds,
  completedVideoIds,
  completedReadingIds,
  passedMaterialQuizIds,
  savedMaterialIds,
  materialFeedback,
  onBack,
  onOpenProfileEditor,
  onMarkViewed,
  onMarkVideoCompleted,
  onMarkReadingCompleted,
  onPassVideoQuiz,
  onToggleSaved,
  onMaterialFeedback,
  onSkipLesson,
  onStartActivity,
}: LearningPathPageProps) {
  const [selectedSheet, setSelectedSheet] = useState<{
    node: LearningPathNode;
    tone: PathClusterTone;
    clusterTitle: string;
  } | null>(null);
  const [activeLessonId, setActiveLessonId] = useState<string | null>(null);
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [showExtraClusters, setShowExtraClusters] = useState(false);
  const focusEndAnchorRef = useRef<HTMLDivElement | null>(null);

  const studyAge = mapChildAgeGroupToStudyAge(childAgeGroup);
  const ageLabel = getAgeGroupLabel(childAgeGroup);

  const tree = useMemo(
    () =>
      buildLearningPathTree({
        lessons: UNIFIED_LESSONS,
        matchInput: {
          selectedProblemIds,
          observedSymptoms,
          selectedGoalIds,
          capabilities,
          autismSupportLevel,
          childAgeGroup,
          studyAge,
          materialFeedback,
          childName,
        },
        dailyCheckIns,
        skippedLessonIds,
        completedVideoIds,
        completedReadingIds,
        passedMaterialQuizIds,
      }),
    [
      selectedProblemIds,
      observedSymptoms,
      selectedGoalIds,
      capabilities,
      autismSupportLevel,
      childAgeGroup,
      studyAge,
      materialFeedback,
      childName,
      dailyCheckIns,
      skippedLessonIds,
      completedVideoIds,
      completedReadingIds,
      passedMaterialQuizIds,
    ]
  );

  const extraClustersCount = tree.extraClusters.length;
  const hasFocusedView = tree.focusClusters.length > 0 && extraClustersCount > 0;
  const visibleClusters = useMemo(
    () =>
      hasFocusedView && showExtraClusters
        ? [...tree.focusClusters, ...tree.extraClusters]
        : tree.focusClusters,
    [hasFocusedView, showExtraClusters, tree.focusClusters, tree.extraClusters]
  );

  const visibleCompletedLessons = useMemo(
    () => visibleClusters.reduce((sum, cluster) => sum + cluster.completedCount, 0),
    [visibleClusters]
  );
  const visibleTotalLessons = useMemo(
    () => visibleClusters.reduce((sum, cluster) => sum + cluster.totalCount, 0),
    [visibleClusters]
  );
  const visibleCompletedClusters = useMemo(
    () => visibleClusters.filter((cluster) => cluster.milestoneCompleted).length,
    [visibleClusters]
  );

  const activeLesson = useMemo(
    () =>
      activeLessonId ? (UNIFIED_LESSONS.find((item) => item.id === activeLessonId) ?? null) : null,
    [activeLessonId]
  );

  const handleStartLesson = (node: LearningPathNode) => {
    setSelectedSheet(null);
    setQuizAnswers({});
    setQuizSubmitted(false);
    onMarkViewed(node.lesson.id);
    setActiveLessonId(node.lesson.id);
  };

  if (activeLesson) {
    const isSaved = savedMaterialIds.includes(activeLesson.id);
    return (
      <div className={styles.inlineLessonWrap}>
        <StudyLessonPage
          lesson={activeLesson}
          videoCompleted={completedVideoIds.includes(activeLesson.id)}
          readingCompleted={completedReadingIds.includes(activeLesson.id)}
          passed={passedMaterialQuizIds.includes(activeLesson.id)}
          isSaved={isSaved}
          feedback={materialFeedback?.[activeLesson.id]}
          quizAnswers={quizAnswers}
          quizSubmitted={quizSubmitted}
          onSelectQuizOption={(qIdx, optIdx) =>
            setQuizAnswers((prev) => ({ ...prev, [qIdx]: optIdx }))
          }
          onSubmitQuiz={() => {
            setQuizSubmitted(true);
            const allCorrect =
              activeLesson.quiz.length > 0 &&
              activeLesson.quiz.every((q, idx) => quizAnswers[idx] === q.correctIndex);
            if (allCorrect) {
              onPassVideoQuiz?.(activeLesson.id);
            }
          }}
          onRetryQuiz={() => {
            setQuizAnswers({});
            setQuizSubmitted(false);
          }}
          onVideoComplete={() => onMarkVideoCompleted?.(activeLesson.id)}
          onReadingComplete={() => onMarkReadingCompleted?.(activeLesson.id)}
          onToggleSaved={onToggleSaved ? () => onToggleSaved(activeLesson.id) : undefined}
          onMaterialFeedback={
            onMaterialFeedback ? (val) => onMaterialFeedback(activeLesson.id, val) : undefined
          }
          onStartActivity={onStartActivity}
          backLabel="Về lộ trình"
          onBack={() => setActiveLessonId(null)}
        />
      </div>
    );
  }

  const renderClusterSection = (
    cluster: LearningPathCluster,
    clusterIndex: number,
    options?: { isFirst?: boolean; isLast?: boolean; staggerIndex?: number }
  ) => {
    const mascotSrc = MASCOT_BY_KEY[cluster.mascotKey];
    const mascotOnRight = clusterIndex % 2 === 0;
    const isFirst = options?.isFirst ?? false;
    const isLast = options?.isLast ?? false;
    const staggerIdx = options?.staggerIndex ?? clusterIndex;

    return (
      <motion.div
        key={cluster.id}
        className={styles.clusterSection}
        initial={{ opacity: 0, y: 20, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -10, scale: 0.985 }}
        transition={{
          duration: 0.34,
          delay: Math.min(staggerIdx * 0.06, 0.24),
          ease: [0.22, 1, 0.36, 1],
        }}
      >
        <ClusterNatureScenery clusterIndex={clusterIndex} />

        <div
          className={`${styles.clusterTrunk} ${isFirst ? styles.clusterTrunkFirst : ''} ${
            isLast ? styles.clusterTrunkLast : ''
          }`}
          aria-hidden="true"
        />

        <div className={styles.clusterInner}>
          <div className={styles.clusterHeaderPill}>
            <span className={styles.clusterHeaderIcon}>
              <PathGlyph3D glyph={cluster.glyph} size={30} />
            </span>
            <div className={styles.clusterHeaderTitleWrap}>
              <h2 className={styles.clusterTitle}>
                {cluster.shortTitle}
                {cluster.isRecommendedForChild ? (
                  <Sparkles
                    size={14}
                    className={styles.recommendedSpark}
                    aria-label="Ưu tiên cho bé"
                  />
                ) : null}
              </h2>
              <div
                className={styles.clusterDots}
                aria-label={`${cluster.completedCount} trên ${cluster.totalCount} bài`}
              >
                {cluster.nodes.map((node) => (
                  <span
                    key={node.lesson.id}
                    className={`${styles.dot} ${
                      node.status === 'completed'
                        ? styles.dotDone
                        : node.status === 'skipped'
                          ? styles.dotSkipped
                          : node.status === 'current'
                            ? styles.dotCurrent
                            : ''
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className={styles.branchField}>
            <div
              className={`${styles.clusterMascotWrap} ${
                mascotOnRight ? styles.mascotRight : styles.mascotLeft
              }`}
              aria-hidden="true"
            >
              <img src={mascotSrc} alt="" className={styles.clusterMascotImg} />
              <span className={styles.mascotGroundShadow} />
            </div>

            {cluster.rows.map((row) => {
              if (row.kind === 'pair') {
                return (
                  <div key={row.id} className={styles.branchRowPair}>
                    <svg
                      className={styles.branchSvgPair}
                      viewBox="0 0 320 76"
                      preserveAspectRatio="none"
                      aria-hidden="true"
                    >
                      <path d="M160 2 C160 36, 74 22, 74 58" className={styles.branchStrokeOuter} />
                      <path d="M160 2 C160 36, 74 22, 74 58" className={styles.branchStrokeInner} />
                      <path
                        d="M160 2 C160 36, 246 22, 246 58"
                        className={styles.branchStrokeOuter}
                      />
                      <path
                        d="M160 2 C160 36, 246 22, 246 58"
                        className={styles.branchStrokeInner}
                      />
                      <circle cx="160" cy="8" r="6" className={styles.branchJoint} />
                    </svg>

                    <div className={styles.pairLeft}>
                      <PathNode3D
                        node={row.left}
                        tone={cluster.tone}
                        onSelect={(node) =>
                          setSelectedSheet({
                            node,
                            tone: cluster.tone,
                            clusterTitle: cluster.shortTitle,
                          })
                        }
                      />
                    </div>

                    <div className={styles.pairRight}>
                      <PathNode3D
                        node={row.right}
                        tone={cluster.tone}
                        onSelect={(node) =>
                          setSelectedSheet({
                            node,
                            tone: cluster.tone,
                            clusterTitle: cluster.shortTitle,
                          })
                        }
                      />
                    </div>
                  </div>
                );
              }

              const isLeft = row.kind === 'single-left';
              const singlePath = isLeft
                ? 'M160 2 C160 34, 88 24, 88 56'
                : 'M160 2 C160 34, 232 24, 232 56';

              return (
                <div
                  key={row.id}
                  className={`${styles.branchRowSingle} ${
                    isLeft ? styles.branchRowLeft : styles.branchRowRight
                  }`}
                >
                  <svg
                    className={styles.branchSvgSingle}
                    viewBox="0 0 320 70"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                  >
                    <path d={singlePath} className={styles.branchStrokeOuter} />
                    <path d={singlePath} className={styles.branchStrokeInner} />
                    <circle cx="160" cy="8" r="6" className={styles.branchJoint} />
                  </svg>

                  <div className={isLeft ? styles.singleLeftPos : styles.singleRightPos}>
                    <PathNode3D
                      node={row.node}
                      tone={cluster.tone}
                      onSelect={(node) =>
                        setSelectedSheet({
                          node,
                          tone: cluster.tone,
                          clusterTitle: cluster.shortTitle,
                        })
                      }
                    />
                  </div>
                </div>
              );
            })}

            <div className={styles.milestoneWrap}>
              <div
                className={`${styles.milestoneOrb} ${
                  cluster.milestoneCompleted ? styles.milestoneDone : ''
                }`}
                aria-label={
                  cluster.milestoneCompleted
                    ? `Đã hoàn thành cụm ${cluster.shortTitle}`
                    : `Cột mốc cụm ${cluster.shortTitle}`
                }
              >
                <PathGlyph3D glyph="milestone-star" size={32} />
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    );
  };

  return (
    <MotionConfig reducedMotion="user">
      <section className={styles.page} aria-label="Cây Lộ Trình Học Tập">
        <header className={styles.topBar}>
          <button type="button" className={styles.backBtn} onClick={onBack} aria-label="Quay lại">
            <ArrowLeft size={20} />
          </button>

          <div className={styles.topStats}>
            <span
              className={styles.starCounter}
              aria-label={`Đã học ${visibleCompletedLessons} trên ${visibleTotalLessons} bài`}
            >
              <Star size={15} fill="currentColor" aria-hidden="true" />
              <strong>
                {visibleCompletedLessons}/{visibleTotalLessons}
              </strong>
            </span>
            {ageLabel ? <span className={styles.ageChip}>{ageLabel}</span> : null}
          </div>

          <div className={styles.topActions}>
            {!tree.isPersonalized && onOpenProfileEditor ? (
              <button
                type="button"
                className={styles.iconActionBtn}
                onClick={onOpenProfileEditor}
                aria-label="Cá nhân hóa theo hồ sơ bé"
                title="Cá nhân hóa theo bé"
              >
                <SlidersHorizontal size={17} />
              </button>
            ) : (
              <span className={styles.topBarSpacer} aria-hidden="true" />
            )}
          </div>
        </header>

        <PathSkyBanner />

        <div className={styles.treeCanvas}>
          <div className={styles.treeTrunkZone}>
            {tree.focusClusters.map((cluster, idx) =>
              renderClusterSection(cluster, idx, {
                isFirst: idx === 0,
                isLast:
                  idx === tree.focusClusters.length - 1 && (!hasFocusedView || !showExtraClusters),
                staggerIndex: idx,
              })
            )}

            <div ref={focusEndAnchorRef} className={styles.focusEndAnchor} aria-hidden="true" />

            <AnimatePresence initial={false}>
              {hasFocusedView && showExtraClusters
                ? tree.extraClusters.map((cluster, extraIdx) =>
                    renderClusterSection(cluster, tree.focusClusters.length + extraIdx, {
                      isFirst: false,
                      isLast: extraIdx === tree.extraClusters.length - 1,
                      staggerIndex: extraIdx,
                    })
                  )
                : null}
            </AnimatePresence>
          </div>

          {tree.recommendations.length > 0 ? (
            <div
              className={`${styles.recommendAccordion} ${
                !showExtraClusters ? styles.recommendAccordionOpen : ''
              }`}
              aria-hidden={showExtraClusters}
            >
              <div className={styles.recommendAccordionInner}>
                <PathRecommendStrip
                  recommendations={tree.recommendations}
                  childName={childName}
                  onSelect={(rec) =>
                    setSelectedSheet({
                      node: rec.node,
                      tone: rec.tone,
                      clusterTitle: rec.clusterTitle,
                    })
                  }
                />
              </div>
            </div>
          ) : null}

          {hasFocusedView ? (
            <button
              type="button"
              className={styles.expandMoreBtn}
              aria-expanded={showExtraClusters}
              onClick={() => {
                setShowExtraClusters((prev) => {
                  const next = !prev;
                  if (!next && typeof focusEndAnchorRef.current?.scrollIntoView === 'function') {
                    focusEndAnchorRef.current.scrollIntoView({
                      behavior: 'smooth',
                      block: 'center',
                    });
                  }
                  return next;
                });
              }}
            >
              <ChevronDown
                size={16}
                aria-hidden="true"
                className={`${styles.expandChevron} ${
                  showExtraClusters ? styles.expandChevronRotated : ''
                }`}
              />
              <span>
                {showExtraClusters
                  ? 'Thu gọn chặng khác'
                  : `Xem thêm ${extraClustersCount} chặng phù hợp`}
              </span>
            </button>
          ) : null}

          <div className={styles.treeFooter}>
            <Compass size={16} aria-hidden="true" />
            <span>
              {visibleCompletedClusters}/{visibleClusters.length} chặng
            </span>
          </div>
        </div>

        <PathMeadowFooter />

        <PathLessonSheet
          node={selectedSheet?.node ?? null}
          tone={selectedSheet?.tone ?? 'sky'}
          clusterTitle={selectedSheet?.clusterTitle ?? ''}
          onClose={() => setSelectedSheet(null)}
          onStartLesson={handleStartLesson}
          onSkipLesson={
            onSkipLesson
              ? (node) => {
                  onSkipLesson(node.lesson.id);
                  setSelectedSheet(null);
                }
              : undefined
          }
        />
      </section>
    </MotionConfig>
  );
}
