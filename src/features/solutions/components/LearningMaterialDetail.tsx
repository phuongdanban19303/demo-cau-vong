import { useState } from 'react';
import { Pause, Play, ThumbsUp, XCircle } from 'lucide-react';
import { Badge, Button, PlayfulSticker, ProgressBar } from '@/components/ui';
import type { LearningMaterial } from '../types/solution.types';

export interface LearningMaterialDetailProps {
  material: LearningMaterial;
}

export function LearningMaterialDetail({ material }: LearningMaterialDetailProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeChapterIdx, setActiveChapterIdx] = useState(0);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div className="video-player">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '0.75rem',
            flexWrap: 'wrap',
          }}
        >
          <div>
            <Badge tone="info">Video Demo • {material.video.duration}</Badge>
            <div style={{ fontWeight: 700, marginTop: '0.35rem' }}>{material.video.title}</div>
          </div>
          <Button
            variant={isPlaying ? 'secondary' : 'primary'}
            onClick={() => setIsPlaying((prev) => !prev)}
          >
            {isPlaying ? <Pause size={15} /> : <Play size={15} />}
            {isPlaying ? 'Tạm dừng' : 'Phát video mô phỏng'}
          </Button>
        </div>

        <ProgressBar
          value={
            ((activeChapterIdx + (isPlaying ? 1 : 0.4)) / material.video.chapters.length) * 100
          }
        />

        <p style={{ fontSize: '0.85rem', color: '#cbd5e1' }}>
          <strong>Trọng tâm:</strong> {material.video.keyTakeaway}
        </p>

        <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#94a3b8' }}>
          Mốc thời gian video:
        </div>
        <div className="video-chapters">
          {material.video.chapters.map((chapter, idx) => (
            <button
              key={chapter.time}
              type="button"
              className={`chapter-chip ${activeChapterIdx === idx ? 'chapter-chip--active' : ''}`}
              onClick={() => setActiveChapterIdx(idx)}
            >
              {chapter.time} • {chapter.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <h4 style={{ marginBottom: '0.4rem' }}>Các bước thực hành</h4>
        <ol className="symptom-list">
          {material.steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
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

      <div>
        <h4 style={{ marginBottom: '0.45rem' }}>Bộ thẻ trực quan cho trẻ</h4>
        <div className="visual-cards-grid">
          {material.visualCards.map((cardItem) => (
            <div key={cardItem.title} className="visual-card">
              <PlayfulSticker name={material.problemId} size={46} />
              <span>{cardItem.title}</span>
              <span style={{ fontSize: '0.75rem', fontWeight: 600 }}>{cardItem.cue}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
