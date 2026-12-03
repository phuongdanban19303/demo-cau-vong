import { useState } from 'react';
import { ArrowRight, Clock, Film, Play, Smile, Sparkles } from 'lucide-react';
import { APP_ILLUSTRATIONS, CARD_ILLUSTRATIONS, HOME_ILLUSTRATIONS } from '@/assets/illustrations';
import { LEARNING_MATERIALS, LearningMaterialDetail } from '@/features/solutions';
import { Badge, Button, Card, Modal, PlayfulSticker } from '@/components/ui';
import {
  HOME_FEATURED_VIDEOS,
  HOME_ROADMAP_STEPS,
  type HomeJourneyTarget,
} from '../data/homeRoadmap.data';

export interface HomePageProps {
  childName?: string;
  hasStartedRoadmap: boolean;
  onStartRoadmap: () => void;
  onEnterChildMode: () => void;
  onNavigateJourneyStep?: (target: HomeJourneyTarget) => void;
}

/**
 * Cute 2D cartoon Home-First landing view showcasing the 4-step companion roadmap
 * and parent reference video tutorials before requiring form onboarding.
 */
export function HomePage({
  childName,
  hasStartedRoadmap,
  onStartRoadmap,
  onEnterChildMode,
  onNavigateJourneyStep,
}: HomePageProps) {
  const [activeMaterialId, setActiveMaterialId] = useState<string | null>(null);

  const activeMaterial = activeMaterialId
    ? (LEARNING_MATERIALS.find((item) => item.id === activeMaterialId) ?? null)
    : null;

  const trimmedName = childName?.trim();
  const primaryLabel = hasStartedRoadmap ? 'Tiếp tục lộ trình' : 'Bắt đầu lộ trình của bé';

  const handleJourneyClick = (target: HomeJourneyTarget) => {
    if (onNavigateJourneyStep) {
      onNavigateJourneyStep(target);
      return;
    }
    if (target === 'materials') {
      const firstId = HOME_FEATURED_VIDEOS[0]?.materialId ?? null;
      setActiveMaterialId(firstId);
      return;
    }
    onStartRoadmap();
  };

  return (
    <section aria-label="Trang chủ App Cầu Vồng" className="home-2d">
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
        <Button variant="secondary" className="home-2d__child-pill" onClick={onEnterChildMode}>
          <Smile size={16} aria-hidden="true" />
          Vào Góc của con
        </Button>
      </header>

      <Card className="home-hero-2d">
        <div className="home-hero-2d__grid">
          <div className="home-hero-2d__copy">
            <Badge tone="info" className="home-hero-2d__badge">
              <PlayfulSticker name="rainbow" size={16} />
              Nhẹ nhàng 5–8 phút/ngày
            </Badge>
            <h1 className="home-hero-2d__title">Đồng hành cùng con mỗi ngày</h1>
            <p className="home-hero-2d__subtitle">
              Xem trước video cho cha mẹ hoặc đi từng bước dễ hiểu.
            </p>
            <div className="home-hero-2d__actions">
              <Button onClick={onStartRoadmap} className="home-hero-2d__cta">
                <Sparkles size={16} aria-hidden="true" />
                {primaryLabel}
                <ArrowRight size={16} aria-hidden="true" />
              </Button>
            </div>
          </div>

          <div className="home-hero-2d__art-wrap">
            <img
              src={HOME_ILLUSTRATIONS.hero}
              alt="Minh họa Cầu Vồng đồng hành cùng mẹ và bé"
              className="home-hero-2d__img cartoon-float"
            />
          </div>
        </div>
      </Card>

      <section aria-label="Lộ trình tính năng 4 bước" className="home-section">
        <div className="home-section__head">
          <h2>Lộ trình tính năng</h2>
          <Badge tone="neutral">4 bước đơn giản</Badge>
        </div>

        <div className="home-journey-grid">
          {HOME_ROADMAP_STEPS.map((step) => (
            <button
              key={step.id}
              type="button"
              className={`home-journey-card cartoon-card ${step.toneClass}`}
              onClick={() => handleJourneyClick(step.target)}
            >
              <div className="home-journey-card__img-box">
                <img
                  src={HOME_ILLUSTRATIONS[step.imageKey]}
                  alt={step.title}
                  className="home-journey-card__img"
                />
              </div>
              <strong className="home-journey-card__title">{step.title}</strong>
              <span className="home-journey-card__sub">{step.subtitle}</span>
            </button>
          ))}
        </div>
      </section>

      <section
        id="home-videos-section"
        aria-label="Kho Video tham khảo cho cha mẹ"
        className="home-section"
      >
        <div className="home-section__head">
          <h2>Video học liệu cho cha mẹ</h2>
          <Badge tone="success">Xem trước miễn phí</Badge>
        </div>

        <div className="home-video-grid">
          {HOME_FEATURED_VIDEOS.map((item) => {
            const material = LEARNING_MATERIALS.find((m) => m.id === item.materialId);
            if (!material) {
              return null;
            }
            return (
              <Card
                key={item.materialId}
                className={`home-video-card cartoon-card ${item.toneClass}`}
              >
                <div className="home-video-card__top">
                  <div className="home-video-card__thumb-wrap">
                    <img
                      src={CARD_ILLUSTRATIONS[item.cardKey]}
                      alt={item.shortTitle}
                      className="home-video-card__thumb"
                    />
                  </div>
                  <div className="home-video-card__badges">
                    <span className="home-video-card__duration">
                      <Film size={12} aria-hidden="true" />
                      {material.video.duration}
                    </span>
                    <span className="home-video-card__time">
                      <Clock size={12} aria-hidden="true" />
                      {material.durationLabel}
                    </span>
                  </div>
                </div>

                <h3 className="home-video-card__title">{item.shortTitle}</h3>
                <p className="home-video-card__cue">{item.shortCue}</p>

                <Button
                  variant="secondary"
                  className="home-video-card__btn"
                  onClick={() => setActiveMaterialId(material.id)}
                >
                  <Play size={14} aria-hidden="true" />
                  Xem video
                </Button>
              </Card>
            );
          })}
        </div>
      </section>

      <Modal
        isOpen={Boolean(activeMaterial)}
        variant="sheet"
        title={activeMaterial?.title ?? 'Video học liệu'}
        onClose={() => setActiveMaterialId(null)}
      >
        {activeMaterial ? (
          <LearningMaterialDetail key={activeMaterial.id} material={activeMaterial} />
        ) : null}
      </Modal>
    </section>
  );
}
