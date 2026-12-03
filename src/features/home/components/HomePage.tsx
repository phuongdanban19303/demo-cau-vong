import { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Compass,
  Ear,
  FileText,
  Film,
  History,
  MessageCircle,
  Moon,
  Play,
  Repeat,
  ShieldAlert,
  Smile,
  Sparkles,
  Utensils,
  Volume2,
} from 'lucide-react';
import { APP_ILLUSTRATIONS, CARD_ILLUSTRATIONS } from '@/assets/illustrations';
import { PROBLEM_DOMAINS } from '@/features/assessment';
import {
  PROFILE_SECTIONS_META,
  PROFILE_SECTION_ORDER,
  getJourneyReadiness,
  getProfileSectionStatus,
} from '@/features/parent-onboarding';
import {
  LEARNING_MATERIALS,
  LearningMaterialDetail,
  getMaterialCardCopy,
} from '@/features/solutions';
import { Badge, Button, Card, Modal, PlayfulSticker } from '@/components/ui';
import type { ProblemId } from '@/types/care';
import type { JourneyReadinessInput, MaterialFeedbackValue } from '@/types/parentJourney';
import {
  DISCOVERY_KNOWLEDGE_ARTICLES,
  type DiscoveryKnowledgeArticle,
} from '../data/discoveryContent.data';
import { HOME_FEATURED_VIDEOS, type HomeJourneyTarget } from '../data/homeRoadmap.data';
import { KnowledgeArticleDetail } from './KnowledgeArticleDetail';
import { HomeGuidanceBanners } from '@/features/home/components/HomeGuidanceBanners';

const TOPIC_ICON_MAP: Record<ProblemId, typeof MessageCircle> = {
  communication: MessageCircle,
  repetitive: Repeat,
  sensory: Ear,
  'feeding-gi': Utensils,
  'emotion-sleep': Moon,
  'loud-force': Volume2,
  'self-injury': ShieldAlert,
};

export interface HomePageProps {
  childName?: string;
  hasStartedRoadmap: boolean;
  showTopbar?: boolean;
  journeyInput?: JourneyReadinessInput;
  viewedMaterialIds?: string[];
  completedVideoIds?: string[];
  passedMaterialQuizIds?: string[];
  savedMaterialIds?: string[];
  materialFeedback?: Record<string, MaterialFeedbackValue>;
  materialLastOpenedAt?: Record<string, string>;
  onStartRoadmap?: () => void;
  onExploreMaterials?: () => void;
  onSelectTopic?: (problemId: ProblemId) => void;
  onOpenUnderstand?: () => void;
  onPreviewPlan?: () => void;
  onOpenMaterial?: (materialId: string) => void;
  onMarkVideoCompleted?: (materialId: string) => void;
  onToggleSaved?: (materialId: string) => void;
  onMaterialFeedback?: (materialId: string, feedback: MaterialFeedbackValue) => void;
  onMaterialClose?: (info: { materialId: string; completed: boolean }) => void;
  onEnterChildMode?: () => void;
  onNavigateJourneyStep?: (target: HomeJourneyTarget) => void;
}

export function HomePage({
  childName,
  hasStartedRoadmap,
  showTopbar = true,
  journeyInput,
  viewedMaterialIds = [],
  completedVideoIds = [],
  passedMaterialQuizIds = [],
  savedMaterialIds = [],
  materialFeedback = {},
  materialLastOpenedAt = {},
  onStartRoadmap,
  onExploreMaterials,
  onSelectTopic,
  onOpenUnderstand,
  onPreviewPlan,
  onOpenMaterial,
  onMarkVideoCompleted,
  onToggleSaved,
  onMaterialFeedback,
  onMaterialClose,
  onEnterChildMode,
}: HomePageProps) {
  const [activeMaterialId, setActiveMaterialId] = useState<string | null>(null);
  const [activeArticle, setActiveArticle] = useState<DiscoveryKnowledgeArticle | null>(null);
  const [readArticleIds, setReadArticleIds] = useState<string[]>([]);

  const activeMaterial = activeMaterialId
    ? (LEARNING_MATERIALS.find((item) => item.id === activeMaterialId) ?? null)
    : null;

  const trimmedName = childName?.trim();
  const handleUnderstandAction = onOpenUnderstand ?? onStartRoadmap ?? (() => {});
  const handleMaterialsAction = onExploreMaterials ?? onStartRoadmap ?? (() => {});

  const openMaterial = (materialId: string) => {
    setActiveArticle(null);
    setActiveMaterialId(materialId);
    onOpenMaterial?.(materialId);
  };

  const closeMaterial = () => {
    if (activeMaterialId) {
      onMaterialClose?.({
        materialId: activeMaterialId,
        completed: completedVideoIds.includes(activeMaterialId),
      });
    }
    setActiveMaterialId(null);
  };

  // Dynamic progress / readiness copy (zero fake percentage)
  const readiness = journeyInput ? getJourneyReadiness(journeyInput) : null;
  const confirmedCount = journeyInput
    ? PROFILE_SECTION_ORDER.filter(
        (sec) => getProfileSectionStatus(sec, journeyInput) === 'completed'
      ).length
    : 0;
  const startedCount = journeyInput
    ? PROFILE_SECTION_ORDER.filter(
        (sec) => getProfileSectionStatus(sec, journeyInput) !== 'not-started'
      ).length
    : 0;
  const nextMissingId = readiness?.missingSections[0];
  const nextMissingTitle = nextMissingId
    ? (PROFILE_SECTIONS_META.find((m) => m.id === nextMissingId)?.title ?? nextMissingId)
    : null;

  let progressTitle = 'Chưa có thông tin cá nhân hóa';
  let progressCtaLabel = 'Bắt đầu Hiểu con';
  let progressCtaAction = handleUnderstandAction;

  if (hasStartedRoadmap) {
    progressTitle = 'Lộ trình 4 tuần đang đồng hành';
    progressCtaLabel = 'Xem hoặc điều chỉnh Hiểu con';
  } else if (readiness?.canPreviewPlan) {
    progressTitle = 'Đã đủ 4 phần — sẵn sàng xem lịch 4 tuần';
    progressCtaLabel = 'Xem bản nháp lộ trình 4 tuần';
    progressCtaAction = onPreviewPlan ?? handleUnderstandAction;
  } else if (journeyInput && (confirmedCount > 0 || startedCount > 0)) {
    progressTitle = `Đã xác nhận ${confirmedCount}/4 phần${
      nextMissingTitle ? ` · Tiếp theo: ${nextMissingTitle}` : ''
    }`;
    progressCtaLabel = 'Tiếp tục Hiểu con';
  }

  // Recent learning materials sorted descending by lastOpenedAt
  const resumeMaterials = Array.from(new Set(viewedMaterialIds))
    .map((id) => LEARNING_MATERIALS.find((m) => m.id === id))
    .filter((item): item is NonNullable<typeof item> => Boolean(item))
    .sort((a, b) => {
      const aTime = Date.parse(materialLastOpenedAt[a.id] ?? '');
      const bTime = Date.parse(materialLastOpenedAt[b.id] ?? '');
      const aScore = Number.isFinite(aTime) ? aTime : 0;
      const bScore = Number.isFinite(bTime) ? bTime : 0;
      return bScore - aScore;
    })
    .slice(0, 4);

  return (
    <section aria-label="Trang chủ App Cầu Vồng" className="home-2d">
      {showTopbar ? (
        <header className="home-2d__topbar">
          <div className="topbar__brand">
            <img
              src={APP_ILLUSTRATIONS.mascot}
              alt="Linh vật App Cầu Vồng"
              className="brand-mascot cartoon-bob"
            />
            <div className="topbar__title">
              <span className="home-2d__brand-name">App Cầu Vồng</span>
              <p>{trimmedName ? `Đồng hành cùng ${trimmedName}` : 'Dịu nhẹ mỗi ngày'}</p>
            </div>
          </div>
          {onEnterChildMode ? (
            <Button variant="secondary" className="home-2d__child-pill" onClick={onEnterChildMode}>
              <Smile size={16} aria-hidden="true" />
              Vào Góc của con
            </Button>
          ) : null}
        </header>
      ) : null}

      <HomeGuidanceBanners
        onUnderstand={handleUnderstandAction}
        onCommunication={() =>
          onSelectTopic ? onSelectTopic('communication') : handleMaterialsAction()
        }
        onHealth={handleMaterialsAction}
      />

      {/* Block 1: Hero 2D */}
      <Card className="home-hero-2d">
        <div className="home-hero-2d__copy">
          <Badge tone="info" className="home-hero-2d__badge">
            <PlayfulSticker name="rainbow" size={14} />
            Nhẹ nhàng 5–8 phút/ngày
          </Badge>
          <h1 className="home-hero-2d__title">Đồng hành cùng con</h1>
          <p className="home-hero-2d__subtitle">Tìm hiểu, học thử, chia sẻ dần</p>
        </div>

        <div className="home-hero-2d__actions">
          <Button onClick={handleMaterialsAction} className="home-hero-2d__cta">
            <BookOpen size={15} aria-hidden="true" />
            Khám phá học liệu
            <ArrowRight size={15} aria-hidden="true" />
          </Button>
          <Button
            variant="secondary"
            className="home-hero-2d__cta-secondary"
            onClick={handleUnderstandAction}
          >
            <Sparkles size={15} aria-hidden="true" />
            Chia sẻ về con
          </Button>
        </div>
      </Card>

      {/* Block 2: Thẻ tiến độ động */}
      <Card className="home-progress-card">
        <div className="home-progress-card__copy">
          <Badge tone={hasStartedRoadmap || readiness?.canPreviewPlan ? 'success' : 'neutral'}>
            <Compass size={13} aria-hidden="true" />
            Tiến độ
          </Badge>
          <strong className="home-progress-card__title">{progressTitle}</strong>
        </div>
        <Button variant="secondary" onClick={progressCtaAction}>
          {progressCtaLabel}
        </Button>
      </Card>

      {/* Block 3: Học liệu khởi đầu (4 bài cơ bản + Xem tất cả) */}
      <section aria-label="Học liệu khởi đầu" className="home-section">
        <div className="home-section__head">
          <h2>Học liệu khởi đầu</h2>
          <Button variant="secondary" onClick={handleMaterialsAction}>
            Xem tất cả
          </Button>
        </div>

        <div className="home-video-grid">
          {HOME_FEATURED_VIDEOS.map((item) => {
            const material = LEARNING_MATERIALS.find((m) => m.id === item.materialId);
            if (!material) {
              return null;
            }
            const cardCopy = getMaterialCardCopy(material);
            return (
              <Card
                key={item.materialId}
                className={`home-video-card cartoon-card ${item.toneClass}`}
              >
                <div className="home-video-card__top">
                  <div className="home-video-card__thumb-wrap">
                    <img
                      src={CARD_ILLUSTRATIONS[item.cardKey]}
                      alt={cardCopy.displayTitle}
                      className="home-video-card__thumb"
                    />
                  </div>
                  <div className="home-video-card__badges">
                    <span className="home-video-card__duration">
                      <Film size={12} aria-hidden="true" />
                      {material.video.duration}
                    </span>
                  </div>
                </div>

                <h3 className="home-video-card__title">{cardCopy.displayTitle}</h3>
                <p className="home-video-card__cue">{cardCopy.shortDescription}</p>

                <Button
                  variant="secondary"
                  className="home-video-card__btn"
                  onClick={() => openMaterial(material.id)}
                >
                  <Play size={14} aria-hidden="true" />
                  Xem bài
                </Button>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Block 4: Chủ đề bố mẹ hay gặp (7 chip cuộn ngang gọn trên mobile, bọc lưới trên tablet/desktop) */}
      <section aria-label="Chủ đề bố mẹ hay gặp" className="home-section">
        <div className="home-section__head">
          <h2>Chủ đề bố mẹ hay gặp</h2>
          <Badge tone="info">7 nhóm chính</Badge>
        </div>

        <div className="home-topic-chips">
          {PROBLEM_DOMAINS.map((domain) => {
            const TopicIcon = TOPIC_ICON_MAP[domain.id];
            return (
              <button
                key={domain.id}
                type="button"
                className={`pill-btn home-topic-chip home-topic-chip--${domain.id}`}
                onClick={() => (onSelectTopic ? onSelectTopic(domain.id) : handleMaterialsAction())}
              >
                <TopicIcon size={14} aria-hidden="true" />
                <span>{domain.shortTitle}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Block 5: Hiểu về đồng hành (lưới thẻ 2 cột trên mobile, 4 cột trên desktop) */}
      <section aria-label="Hiểu về đồng hành" className="home-section">
        <div className="home-section__head">
          <h2>Hiểu về đồng hành</h2>
          <Badge tone="neutral">Tài liệu tham khảo</Badge>
        </div>

        <div className="home-articles-grid">
          {DISCOVERY_KNOWLEDGE_ARTICLES.map((article) => {
            const isRead = readArticleIds.includes(article.id);
            const isWho = article.id.startsWith('who-');
            return (
              <Card
                key={article.id}
                className={`home-article-card cartoon-card ${
                  isWho ? 'home-article-card--who' : 'home-article-card--guide'
                }`}
              >
                <div className="home-article-card__head">
                  <Badge tone={isWho ? 'neutral' : 'info'}>{article.shortTag}</Badge>
                  {isRead ? (
                    <Badge tone="success">Đã đọc</Badge>
                  ) : (
                    <span className="home-article-card__time">{article.readTime}</span>
                  )}
                </div>
                <h3 className="home-article-card__title">{article.title}</h3>
                <p className="home-article-card__summary">{article.shortSummary}</p>
                <Button
                  variant="secondary"
                  className="home-article-card__btn"
                  onClick={() => {
                    setActiveMaterialId(null);
                    setActiveArticle(article);
                  }}
                >
                  <FileText size={14} aria-hidden="true" />
                  Đọc bài
                </Button>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Block 6: Tiếp tục học (ẩn hoàn toàn khi rỗng) */}
      {resumeMaterials.length > 0 ? (
        <section aria-label="Tiếp tục học" className="home-section">
          <div className="home-section__head">
            <h2>Tiếp tục học</h2>
            <Badge tone="info">
              <History size={12} aria-hidden="true" />
              Gần đây
            </Badge>
          </div>

          <div className="home-resume-grid">
            {resumeMaterials.map((material) => {
              const cardCopy = getMaterialCardCopy(material);
              const passed = passedMaterialQuizIds.includes(material.id);
              const completed = completedVideoIds.includes(material.id);
              const statusText = passed ? 'Đã qua câu hỏi' : completed ? 'Đã học' : 'Đang học';
              return (
                <Card key={material.id} className="home-resume-card">
                  <div className="home-resume-card__info">
                    <Badge tone={passed ? 'success' : 'warning'}>{statusText}</Badge>
                    <strong>{cardCopy.displayTitle}</strong>
                  </div>
                  <Button variant="secondary" onClick={() => openMaterial(material.id)}>
                    Mở lại
                  </Button>
                </Card>
              );
            })}
          </div>
        </section>
      ) : null}

      <Modal
        isOpen={Boolean(activeMaterial)}
        variant="sheet"
        title={activeMaterial ? getMaterialCardCopy(activeMaterial).displayTitle : 'Học liệu'}
        onClose={closeMaterial}
      >
        {activeMaterial ? (
          <LearningMaterialDetail
            key={activeMaterial.id}
            material={activeMaterial}
            isSaved={savedMaterialIds.includes(activeMaterial.id)}
            feedback={materialFeedback[activeMaterial.id]}
            onVideoComplete={() => onMarkVideoCompleted?.(activeMaterial.id)}
            onToggleSaved={() => onToggleSaved?.(activeMaterial.id)}
            onMaterialFeedback={(value) => onMaterialFeedback?.(activeMaterial.id, value)}
            onRequestPersonalization={() => {
              closeMaterial();
              handleUnderstandAction();
            }}
          />
        ) : null}
      </Modal>

      <Modal
        isOpen={Boolean(activeArticle)}
        variant="sheet"
        title={activeArticle?.title ?? 'Bài đọc tham khảo'}
        onClose={() => setActiveArticle(null)}
      >
        {activeArticle ? (
          <KnowledgeArticleDetail
            article={activeArticle}
            isRead={readArticleIds.includes(activeArticle.id)}
            onMarkRead={(articleId) =>
              setReadArticleIds((prev) => (prev.includes(articleId) ? prev : [...prev, articleId]))
            }
          />
        ) : null}
      </Modal>
    </section>
  );
}
