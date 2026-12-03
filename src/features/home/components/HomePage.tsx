import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Compass,
  ExternalLink,
  HeartPulse,
  MessageCircleHeart,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { Badge, Button, Card, Modal, PlayfulSticker } from '@/components/ui';
import type { ProblemId } from '@/types/care';
import type { HomeGuidanceTrackingState, HomeTopicId } from '@/types/parentJourney';
import {
  AUTISM_ORIENTATION_CARDS,
  HOME_TOPIC_DETAILS,
  WHY_CHOOSE_RAINBOW,
  type HomeTopicDetail,
} from '../data/homeTopics.data';
import {
  getMissingHomeTopicIds,
  shouldShowCompanionScrollPopup,
  shouldShowMissingTopicsPopup,
} from '../services/homePromptPolicy';
import { HomeGuidanceBanners } from './HomeGuidanceBanners';

const TOPIC_ICON_MAP: Record<HomeTopicId, typeof Compass> = {
  behavior: Compass,
  communication: MessageCircleHeart,
  health: HeartPulse,
};

export interface HomePageProps {
  childName?: string;
  hasCompletedProfile?: boolean;
  homeGuidance?: HomeGuidanceTrackingState;
  onMarkTopicViewed?: (topicId: HomeTopicId) => void;
  onCompanionPopupShown?: () => void;
  onTopicsPopupShown?: () => void;
  onDismissTopicsPopup?: () => void;
  onExploreMaterials: () => void;
  onOpenProfileEditor: () => void;
  onSelectTopic?: (problemId: ProblemId) => void;
}

const DEFAULT_HOME_GUIDANCE: HomeGuidanceTrackingState = {
  viewedTopicIds: [],
  companionPopupShownCount: 0,
  topicsPopupShownCount: 0,
  topicsPopupDismissed: false,
};

export function HomePage({
  childName,
  hasCompletedProfile = false,
  homeGuidance = DEFAULT_HOME_GUIDANCE,
  onMarkTopicViewed,
  onCompanionPopupShown,
  onTopicsPopupShown,
  onDismissTopicsPopup,
  onExploreMaterials,
  onOpenProfileEditor,
}: HomePageProps) {
  const [activeTopic, setActiveTopic] = useState<HomeTopicDetail | null>(null);
  const [companionPopupOpen, setCompanionPopupOpen] = useState(false);
  const [topicsPopupOpen, setTopicsPopupOpen] = useState(false);
  const shownCompanionThisVisitRef = useRef(false);
  const shownTopicsThisVisitRef = useRef(false);
  const bottomSentinelRef = useRef<HTMLDivElement | null>(null);

  const hasAnyModalOpen = Boolean(activeTopic) || companionPopupOpen || topicsPopupOpen;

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
    if (hasAnyModalOpen) {
      return;
    }
    if (
      shouldShowCompanionScrollPopup(homeGuidance, {
        hasOpenModal: false,
        shownThisVisit: shownCompanionThisVisitRef.current,
      })
    ) {
      shownCompanionThisVisitRef.current = true;
      setCompanionPopupOpen(true);
      onCompanionPopupShown?.();
      return;
    }

    if (
      !shownTopicsThisVisitRef.current &&
      shouldShowMissingTopicsPopup(homeGuidance, { hasOpenModal: false })
    ) {
      shownTopicsThisVisitRef.current = true;
      setTopicsPopupOpen(true);
      onTopicsPopupShown?.();
    }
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

    const handleScroll = () => {
      const doc = document.documentElement;
      const scrollBottom = (window.scrollY || doc.scrollTop) + window.innerHeight;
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
    if (
      !shownTopicsThisVisitRef.current &&
      shouldShowMissingTopicsPopup(homeGuidance, { hasOpenModal: false })
    ) {
      shownTopicsThisVisitRef.current = true;
      setTopicsPopupOpen(true);
      onTopicsPopupShown?.();
    }
  };

  const missingTopicIds = getMissingHomeTopicIds(homeGuidance.viewedTopicIds);
  const missingTopics = HOME_TOPIC_DETAILS.filter((t) => missingTopicIds.includes(t.id));
  const trimmedName = childName?.trim();

  return (
    <section aria-label="Trang chủ App Cầu Vồng" className="home-2d home-v3">
      {/* 1. Banner trượt ngang luân phiên chiếm tối đa ~1/3 màn hình */}
      <HomeGuidanceBanners
        onUnderstand={() => openTopicModal('behavior')}
        onCommunication={() => openTopicModal('communication')}
        onHealth={() => openTopicModal('health')}
      />

      {/* 2. 3 Nút chủ đề cốt lõi bên dưới banner */}
      <section aria-label="3 chủ đề cốt lõi cho bố mẹ" className="home-section">
        <div className="home-section__head">
          <h2>Kiến thức cốt lõi</h2>
          <Badge tone="info">{homeGuidance.viewedTopicIds.length}/3 chủ đề đã xem</Badge>
        </div>

        <div className="home-core-topics-grid">
          {HOME_TOPIC_DETAILS.map((topic) => {
            const Icon = TOPIC_ICON_MAP[topic.id];
            const viewed = homeGuidance.viewedTopicIds.includes(topic.id);
            return (
              <button
                key={topic.id}
                type="button"
                className={`home-core-topic-btn home-core-topic-btn--${topic.id}`}
                onClick={() => openTopicModal(topic.id)}
              >
                <div className="home-core-topic-btn__top">
                  <span className="home-core-topic-btn__icon">
                    <Icon size={18} aria-hidden="true" />
                  </span>
                  {viewed ? (
                    <Badge tone="success">
                      <CheckCircle2 size={12} aria-hidden="true" />
                      Đã xem
                    </Badge>
                  ) : (
                    <Badge tone={topic.tone}>{topic.badgeText}</Badge>
                  )}
                </div>
                <strong className="home-core-topic-btn__title">{topic.shortTitle}</strong>
                <span className="home-core-topic-btn__sub">{topic.shortSubtitle}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. Orientation & Định hình lại kiến thức về phổ tự kỷ */}
      <section aria-label="Định hình kiến thức phổ tự kỷ" className="home-section">
        <div className="home-section__head">
          <h2>Hiểu đúng về phổ tự kỷ</h2>
          <Badge tone="neutral">Orientation</Badge>
        </div>

        <div className="home-orientation-grid">
          {AUTISM_ORIENTATION_CARDS.map((item) => (
            <Card
              key={item.id}
              className={`home-orientation-card home-orientation-card--${item.tone}`}
            >
              <h3>{item.title}</h3>
              <p>{item.summary}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* 4. Lý do chọn App Cầu Vồng */}
      <section aria-label="Tại sao chọn App Cầu Vồng" className="home-section">
        <Card className="home-why-card">
          <div className="home-why-card__head">
            <Badge tone="info">
              <PlayfulSticker name="rainbow" size={14} />
              Vì sao chọn App Cầu Vồng?
            </Badge>
            <h2>
              {trimmedName
                ? `Đồng hành nhẹ nhàng cùng ${trimmedName}`
                : 'Đồng hành cùng con mỗi ngày'}
            </h2>
          </div>

          <div className="home-why-grid">
            {WHY_CHOOSE_RAINBOW.map((pillar) => (
              <div key={pillar.id} className="home-why-item">
                <ShieldCheck size={17} color="#0284c7" aria-hidden="true" />
                <div>
                  <strong>{pillar.title}</strong>
                  <p>{pillar.summary}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="home-why-card__actions">
            {hasCompletedProfile ? (
              <Button onClick={onExploreMaterials}>
                <BookOpen size={15} aria-hidden="true" />
                Mở Góc Học Tập
                <ArrowRight size={15} aria-hidden="true" />
              </Button>
            ) : (
              <Button onClick={onOpenProfileEditor}>
                <Sparkles size={15} aria-hidden="true" />
                Hoàn tất hồ sơ 5 câu hỏi
                <ArrowRight size={15} aria-hidden="true" />
              </Button>
            )}
          </div>
        </Card>
      </section>

      <div
        ref={bottomSentinelRef}
        data-testid="home-bottom-sentinel"
        className="home-bottom-sentinel"
        aria-hidden="true"
      />

      {/* Modal chi tiết cho 3 chủ đề */}
      <Modal
        isOpen={Boolean(activeTopic)}
        variant="sheet"
        title={activeTopic?.modalTitle ?? 'Chi tiết chủ đề'}
        onClose={() => setActiveTopic(null)}
      >
        {activeTopic ? (
          <div className="mobile-stack home-topic-modal-body">
            <p className="home-topic-modal-lead">{activeTopic.leadSummary}</p>

            <div className="home-topic-steps">
              {activeTopic.steps.map((step) => (
                <Card key={step.title} className="home-topic-step-card">
                  <h4>{step.title}</h4>
                  <p>{step.description}</p>
                </Card>
              ))}
            </div>

            {activeTopic.researchLinks.length > 0 ? (
              <div
                className="home-topic-links"
                role="region"
                aria-label="Nguồn tham khảo & nghiên cứu"
              >
                <strong>Tài liệu & nghiên cứu tham khảo</strong>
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
                      <ExternalLink size={14} aria-hidden="true" />
                    </a>
                  ))}
                </div>
              </div>
            ) : null}

            <p className="home-topic-disclaimer">{activeTopic.disclaimer}</p>

            <div className="home-topic-modal-actions">
              <Button
                onClick={() => {
                  setActiveTopic(null);
                  onExploreMaterials();
                }}
              >
                <BookOpen size={15} aria-hidden="true" />
                Sang Góc Học Tập
              </Button>
            </div>
          </div>
        ) : null}
      </Modal>

      {/* Popup 1: Đồng Hành Cùng Con khi cuộn hết Trang chủ (tối đa 3 lần) */}
      <Modal
        isOpen={companionPopupOpen}
        variant="sheet"
        title="Đồng Hành Cùng Con"
        onClose={handleCloseCompanionPopup}
      >
        <div className="mobile-stack home-animated-popup">
          <p style={{ fontSize: '0.96rem', color: 'var(--text-secondary)' }}>
            Bố mẹ đã xem hết phần định hướng trang chủ! Sẵn sàng mở <strong>Góc Học Tập</strong> để
            chọn bài tập ngắn 5–8 phút cho bé hôm nay nhé.
          </p>
          <div className="home-popup-actions">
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
          </div>
        </div>
      </Modal>

      {/* Popup 2: Gợi ý xem nốt 3 chủ đề nếu chưa xem hết (tối đa 2 lần, từ chối là dừng) */}
      <Modal
        isOpen={topicsPopupOpen}
        variant="sheet"
        title="Còn chủ đề hữu ích bố mẹ chưa xem"
        onClose={() => {
          setTopicsPopupOpen(false);
          onDismissTopicsPopup?.();
        }}
      >
        <div className="mobile-stack home-animated-popup">
          <p style={{ fontSize: '0.94rem', color: 'var(--text-secondary)' }}>
            Bố mẹ có thể chạm xem nhanh để hiểu rõ hành vi, giao tiếp y khoa và sức khỏe của con:
          </p>
          <div className="home-popup-topic-list">
            {missingTopics.map((topic) => (
              <Button
                key={topic.id}
                variant="secondary"
                className="home-popup-topic-btn"
                onClick={() => openTopicModal(topic.id)}
              >
                <span>{topic.shortTitle}</span>
                <ArrowRight size={15} aria-hidden="true" />
              </Button>
            ))}
          </div>
          <div className="home-popup-actions">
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
