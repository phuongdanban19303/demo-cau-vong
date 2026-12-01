import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Pause,
  Play,
  Volume2,
} from 'lucide-react';
import { Badge, Button, Card, Modal, ProgressBar } from '@/components/ui';
import { speakVietnamese, stopVietnameseSpeech } from '@/utils/vietnameseSpeech';
import { FEEDING_LESSONS, FEEDING_METHOD_LABELS } from '../data/feedingDemo.data';
import type { FeedingLessonMaterial } from '../types/feedingDemo.types';

export interface FeedingStep2MaterialsProps {
  viewedLessonIds: string[];
  initialOpenLessonId?: string | null;
  onClearInitialLesson?: () => void;
  onMarkViewed: (lessonId: string) => void;
  onBack: () => void;
  onNext: () => void;
}

export function FeedingStep2Materials({
  viewedLessonIds,
  initialOpenLessonId,
  onClearInitialLesson,
  onMarkViewed,
  onBack,
  onNext,
}: FeedingStep2MaterialsProps) {
  const [activeLesson, setActiveLesson] = useState<FeedingLessonMaterial | null>(() => {
    if (!initialOpenLessonId) return null;
    return FEEDING_LESSONS.find((l) => l.id === initialOpenLessonId) ?? null;
  });
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentSec, setCurrentSec] = useState(0);

  useEffect(() => {
    if (initialOpenLessonId) {
      const found = FEEDING_LESSONS.find((l) => l.id === initialOpenLessonId);
      if (found) {
        setActiveLesson(found);
        setCurrentSec(0);
        setIsPlaying(false);
        onMarkViewed(found.id);
      }
      onClearInitialLesson?.();
    }
  }, [initialOpenLessonId, onClearInitialLesson, onMarkViewed]);

  useEffect(() => {
    if (!isPlaying || !activeLesson) {
      return;
    }
    const timer = window.setInterval(() => {
      setCurrentSec((prev) => {
        if (prev + 1 >= activeLesson.videoDurationSeconds) {
          setIsPlaying(false);
          return activeLesson.videoDurationSeconds;
        }
        return prev + 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [activeLesson, isPlaying]);

  const handleOpenLesson = (lesson: FeedingLessonMaterial) => {
    stopVietnameseSpeech();
    setActiveLesson(lesson);
    setCurrentSec(0);
    setIsPlaying(false);
    onMarkViewed(lesson.id);
  };

  const handleCloseModal = () => {
    stopVietnameseSpeech();
    setIsPlaying(false);
    setActiveLesson(null);
  };

  const activeChapter = activeLesson
    ? ([...activeLesson.chapters].reverse().find((ch) => currentSec >= ch.seconds) ??
      activeLesson.chapters[0]!)
    : null;

  const viewedCount = FEEDING_LESSONS.filter((l) => viewedLessonIds.includes(l.id)).length;

  return (
    <div className="mobile-stack">
      <Card>
        <div className="progress-card-head">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <BookOpen size={20} color="#0284c7" aria-hidden="true" />
            <h2 style={{ fontSize: '1.15rem', fontWeight: 800 }}>
              Bước 2: Học liệu &amp; Video hướng dẫn chuẩn nghiên cứu
            </h2>
          </div>
          <Badge tone="success">
            <CheckCircle2 size={14} aria-hidden="true" />
            Đã xem {viewedCount}/{FEEDING_LESSONS.length}
          </Badge>
        </div>
        <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)' }}>
          Xem 3 bài ngắn (~2 phút/bài) để nắm vững cách thiết lập khay 80/20, nối chuỗi thực phẩm và
          phòng táo bón trước khi làm bài kiểm tra mở khóa lộ trình.
        </p>
      </Card>

      <div className="mobile-stack">
        {FEEDING_LESSONS.map((lesson) => {
          const isViewed = viewedLessonIds.includes(lesson.id);
          return (
            <Card key={lesson.id}>
              <div className="progress-card-head">
                <Badge tone="info">{lesson.badge}</Badge>
                <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
                  <Badge tone="neutral">
                    <Clock size={12} aria-hidden="true" />
                    {lesson.durationLabel}
                  </Badge>
                  {isViewed ? <Badge tone="success">Đã xem</Badge> : null}
                </div>
              </div>

              <h3 style={{ fontSize: '1.04rem', fontWeight: 800 }}>{lesson.title}</h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>{lesson.summary}</p>
              <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#0369a1' }}>
                Phương pháp: {FEEDING_METHOD_LABELS[lesson.methodTag]}
              </span>

              <div className="mobile-card-actions">
                <Button onClick={() => handleOpenLesson(lesson)}>
                  <Play size={15} aria-hidden="true" />
                  Xem video &amp; hướng dẫn
                </Button>
              </div>
            </Card>
          );
        })}
      </div>

      <div className="mobile-card-actions" style={{ justifyContent: 'space-between' }}>
        <Button variant="secondary" onClick={onBack}>
          <ArrowLeft size={16} aria-hidden="true" />
          Quay lại Bước 1
        </Button>
        <Button onClick={onNext}>
          Sang Bước 3: Kiểm tra hiểu biết
          <ArrowRight size={16} aria-hidden="true" />
        </Button>
      </div>

      <Modal
        isOpen={Boolean(activeLesson)}
        title={activeLesson?.title ?? 'Chi tiết học liệu'}
        onClose={handleCloseModal}
      >
        {activeLesson && activeChapter ? (
          <div className="mobile-stack">
            <div className="feeding-video-box">
              <div className="progress-card-head">
                <Badge tone="info">Video mô phỏng ({activeLesson.durationLabel})</Badge>
                <span style={{ fontSize: '0.82rem', fontWeight: 700 }}>
                  {Math.floor(currentSec / 60)}:{String(currentSec % 60).padStart(2, '0')} / 02:00
                </span>
              </div>

              <div className="feeding-video-stage">
                <strong style={{ fontSize: '1rem', color: '#0c4a6e' }}>
                  {activeChapter.timestampLabel} — {activeChapter.title}
                </strong>
                <p style={{ fontSize: '0.9rem', color: '#1e293b', lineHeight: 1.5 }}>
                  {activeChapter.caption}
                </p>
              </div>

              <ProgressBar
                value={Math.round((currentSec / activeLesson.videoDurationSeconds) * 100)}
              />

              <div className="mobile-card-actions">
                <Button
                  onClick={() =>
                    setIsPlaying((prev) => {
                      if (!prev && currentSec >= activeLesson.videoDurationSeconds) {
                        setCurrentSec(0);
                      }
                      return !prev;
                    })
                  }
                >
                  {isPlaying ? (
                    <>
                      <Pause size={15} aria-hidden="true" />
                      Tạm dừng video
                    </>
                  ) : (
                    <>
                      <Play size={15} aria-hidden="true" />
                      Phát video mô phỏng
                    </>
                  )}
                </Button>
                <Button
                  variant="secondary"
                  onClick={() =>
                    speakVietnamese(`${activeChapter.title}. ${activeChapter.caption}`)
                  }
                >
                  <Volume2 size={15} aria-hidden="true" />
                  Nghe thuyết minh tiếng Việt
                </Button>
              </div>

              <div>
                <span
                  style={{
                    fontSize: '0.82rem',
                    fontWeight: 800,
                    color: 'var(--text-secondary)',
                    display: 'block',
                    marginBottom: '0.35rem',
                  }}
                >
                  Mốc chương video:
                </span>
                <div className="pill-group">
                  {activeLesson.chapters.map((ch) => (
                    <button
                      key={ch.id}
                      type="button"
                      className={`pill-btn ${activeChapter.id === ch.id ? 'pill-btn--active' : ''}`}
                      onClick={() => setCurrentSec(ch.seconds)}
                    >
                      {ch.timestampLabel} • {ch.title}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <h4 style={{ fontSize: '0.96rem', fontWeight: 800, marginBottom: '0.45rem' }}>
                Các bước thực hành tại nhà
              </h4>
              <div className="mobile-stack" style={{ gap: '0.45rem' }}>
                {activeLesson.steps.map((step) => (
                  <div key={step} className="task-eval-summary">
                    <span style={{ fontSize: '0.88rem' }}>{step}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid-2">
              <div className="feeding-do-box">
                <strong style={{ color: '#047857', fontSize: '0.92rem' }}>Nên làm</strong>
                <ul style={{ paddingLeft: '1.1rem', fontSize: '0.86rem', marginTop: '0.35rem' }}>
                  {activeLesson.dos.map((item) => (
                    <li key={item} style={{ marginBottom: '0.25rem' }}>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="feeding-dont-box">
                <strong style={{ color: '#b91c1c', fontSize: '0.92rem' }}>Cần tránh</strong>
                <ul style={{ paddingLeft: '1.1rem', fontSize: '0.86rem', marginTop: '0.35rem' }}>
                  {activeLesson.donts.map((item) => (
                    <li key={item} style={{ marginBottom: '0.25rem' }}>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div>
              <h4 style={{ fontSize: '0.96rem', fontWeight: 800, marginBottom: '0.45rem' }}>
                Thẻ hình trực quan dùng cùng con
              </h4>
              <div className="grid-3">
                {activeLesson.visualCards.map((vc) => (
                  <div key={vc.id} className="feeding-visual-card">
                    <span style={{ fontSize: '1.8rem' }} aria-hidden="true">
                      {vc.emoji}
                    </span>
                    <strong style={{ fontSize: '0.9rem' }}>{vc.title}</strong>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                      “{vc.cue}”
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mobile-card-actions" style={{ justifyContent: 'flex-end' }}>
              <Button onClick={handleCloseModal}>Hoàn tất xem bài này</Button>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
