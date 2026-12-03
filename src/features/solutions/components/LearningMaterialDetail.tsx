import { Lightbulb, ThumbsUp, XCircle } from 'lucide-react';
import { Badge, PlayfulSticker } from '@/components/ui';
import type { LearningMaterial } from '../types/solution.types';
import { DemoVideoStage } from './DemoVideoStage';

export interface LearningMaterialDetailProps {
  material: LearningMaterial;
  onVideoComplete?: () => void;
}

export function LearningMaterialDetail({ material, onVideoComplete }: LearningMaterialDetailProps) {
  return (
    <div className="material-detail-sections">
      <DemoVideoStage material={material} onComplete={onVideoComplete} />

      <div className="material-takeaway-box">
        <Lightbulb
          size={18}
          color="#d97706"
          style={{ flexShrink: 0, marginTop: 2 }}
          aria-hidden="true"
        />
        <div>
          <strong style={{ fontSize: '0.88rem' }}>Trọng tâm bố mẹ cần nhớ:</strong>{' '}
          <span style={{ fontSize: '0.88rem', color: 'var(--text-primary)' }}>
            {material.video.keyTakeaway}
          </span>
        </div>
      </div>

      <section aria-label="Các bước thực hành" className="material-section-block">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
          <Badge tone="info">Phần 1</Badge>
          <h4 style={{ margin: 0 }}>Các bước thực hành cùng con</h4>
        </div>
        <ol className="material-steps-grid">
          {material.steps.map((step, index) => (
            <li key={step} className="material-step-card">
              <span className="material-step-num">{index + 1}</span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
      </section>

      <section aria-label="Nên làm và Cần tránh" className="material-section-block">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
          <Badge tone="success">Phần 2</Badge>
          <h4 style={{ margin: 0 }}>Nguyên tắc thực hành</h4>
        </div>
        <div className="do-dont-grid">
          <div className="do-box">
            <h4
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.35rem',
                color: '#047857',
                marginBottom: '0.4rem',
              }}
            >
              <ThumbsUp size={16} aria-hidden="true" />
              Nên làm
            </h4>
            <ul className="symptom-list" style={{ color: '#065f46' }}>
              {material.doList.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>

          <div className="dont-box">
            <h4
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.35rem',
                color: '#b91c1c',
                marginBottom: '0.4rem',
              }}
            >
              <XCircle size={16} aria-hidden="true" />
              Cần tránh
            </h4>
            <ul className="symptom-list" style={{ color: '#991b1b' }}>
              {material.dontList.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section aria-label="Bộ thẻ trực quan cho trẻ" className="material-section-block">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
          <Badge tone="warning">Phần 3</Badge>
          <h4 style={{ margin: 0 }}>Bộ thẻ trực quan dùng cùng con</h4>
        </div>
        <div className="visual-cards-grid">
          {material.visualCards.map((cardItem) => (
            <div key={cardItem.title} className="visual-card">
              <PlayfulSticker name={material.problemId} size={46} />
              <span>{cardItem.title}</span>
              <span style={{ fontSize: '0.75rem', fontWeight: 600 }}>{cardItem.cue}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
