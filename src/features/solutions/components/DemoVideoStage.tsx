import { useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { PROBLEM_DOMAINS, type ProblemId } from '@/features/assessment';
import { Badge, Button, ProgressBar } from '@/components/ui';
import { speakVietnamese, stopVietnameseSpeech } from '@/utils/vietnameseSpeech';
import { STUDY_TOPICS } from '../data/studyTopics.data';
import type { LearningMaterial, VideoChapter } from '../types/solution.types';
import type { UnifiedLesson } from '../types/studyLesson.types';

export interface DemoVideoStageProps {
  material: LearningMaterial;
  onComplete?: () => void;
}

export interface UnifiedDemoStageProps {
  lesson: UnifiedLesson;
  isTabActive?: boolean;
  onComplete?: () => void;
}

function parseMmSsToSeconds(mmss: string): number {
  const parts = mmss.split(':').map(Number);
  if (parts.length !== 2 || Number.isNaN(parts[0]) || Number.isNaN(parts[1])) {
    return 120;
  }
  return parts[0]! * 60 + parts[1]!;
}

function formatSecondsMmSs(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function renderSimulationScene(
  simulationKey: string,
  fallbackProblemId: ProblemId,
  activeChapterIdx: number,
  isPlaying: boolean
) {
  switch (simulationKey) {
    case 'match-pairs':
      return (
        <g>
          <rect width="480" height="220" rx="18" fill="#F0FDFA" />
          {/* Sample basket at top */}
          <rect
            x="168"
            y="20"
            width="144"
            height="68"
            rx="16"
            fill="#FFFFFF"
            stroke="#0D9488"
            strokeWidth="3.5"
          />
          <text x="240" y="38" textAnchor="middle" fill="#0F766E" fontSize="12" fontWeight="800">
            Mẫu trong giỏ
          </text>
          {/* Blue stripe sock sample */}
          <rect
            x="220"
            y="46"
            width="40"
            height="32"
            rx="8"
            fill="#BAE6FD"
            stroke="#0284C7"
            strokeWidth="2.5"
          />
          <line x1="224" y1="56" x2="256" y2="56" stroke="#0284C7" strokeWidth="3" />
          <line x1="224" y1="65" x2="256" y2="65" stroke="#0284C7" strokeWidth="3" />

          {/* Left choice (matching blue stripe sock) */}
          <rect
            x="84"
            y="114"
            width="132"
            height="84"
            rx="14"
            fill="#FFFFFF"
            stroke={activeChapterIdx >= 1 ? '#0284C7' : '#94A3B8'}
            strokeWidth={activeChapterIdx >= 1 ? 4 : 2.5}
          />
          <rect
            x="128"
            y="128"
            width="44"
            height="36"
            rx="9"
            fill="#BAE6FD"
            stroke="#0284C7"
            strokeWidth="2.5"
          />
          <line x1="132" y1="140" x2="168" y2="140" stroke="#0284C7" strokeWidth="3" />
          <line x1="132" y1="150" x2="168" y2="150" stroke="#0284C7" strokeWidth="3" />
          <text x="150" y="184" textAnchor="middle" fill="#1E293B" fontSize="13" fontWeight="700">
            Tất sọc xanh
          </text>

          {/* Right choice (yellow dot sock) */}
          <rect
            x="264"
            y="114"
            width="132"
            height="84"
            rx="14"
            fill="#FFFBEB"
            stroke="#F59E0B"
            strokeWidth="2.5"
          />
          <rect
            x="308"
            y="128"
            width="44"
            height="36"
            rx="9"
            fill="#FEF08A"
            stroke="#D97706"
            strokeWidth="2.5"
          />
          <circle cx="322" cy="142" r="4" fill="#D97706" />
          <circle cx="338" cy="150" r="4" fill="#D97706" />
          <text x="330" y="184" textAnchor="middle" fill="#1E293B" fontSize="13" fontWeight="700">
            Tất chấm vàng
          </text>

          {activeChapterIdx >= 2 ? (
            <path d="M210 92L160 112" stroke="#0D9488" strokeWidth="3.5" strokeDasharray="6 4" />
          ) : null}
          {isPlaying ? <circle cx="426" cy="40" r="9" fill="#2DD4BF" fillOpacity="0.7" /> : null}
        </g>
      );

    case 'follow-instructions':
      return (
        <g>
          <rect width="480" height="220" rx="18" fill="#EFF6FF" />
          {['1 bước', '2 bước', '3 bước'].map((label, idx) => {
            const x = 44 + idx * 140;
            const active = idx === Math.min(2, activeChapterIdx);
            return (
              <g key={label}>
                <rect
                  x={x}
                  y="44"
                  width="112"
                  height="126"
                  rx="16"
                  fill={active ? '#FFFFFF' : '#F8FAFC'}
                  stroke={active ? '#0284C7' : '#BAE6FD'}
                  strokeWidth={active ? 4 : 2.5}
                />
                <circle
                  cx={x + 56}
                  cy="86"
                  r="24"
                  fill={idx === 0 ? '#FEF3C7' : idx === 1 ? '#DCFCE7' : '#FCE7F3'}
                  stroke="#1E293B"
                  strokeWidth="2.5"
                />
                <text
                  x={x + 56}
                  y="92"
                  textAnchor="middle"
                  fill="#1E293B"
                  fontSize="16"
                  fontWeight="800"
                >
                  {idx + 1}
                </text>
                <text
                  x={x + 56}
                  y="142"
                  textAnchor="middle"
                  fill="#0F172A"
                  fontSize="14"
                  fontWeight="800"
                >
                  {label}
                </text>
              </g>
            );
          })}
          {isPlaying ? <circle cx="436" cy="34" r="8" fill="#38BDF8" /> : null}
        </g>
      );

    case 'answer-questions':
    case 'single-words':
    case 'phrases-sentences':
    case 'retell-event':
    case 'respond-called':
    case 'conversation-turns':
    case 'express-wants':
    case 'attention-sharing':
      return renderGroupSceneIllustration('communication', activeChapterIdx, isPlaying);

    case 'transition-prep':
    case 'expand-play':
      return renderGroupSceneIllustration('repetitive', activeChapterIdx, isPlaying);

    case 'sensory-overload':
      return renderGroupSceneIllustration('sensory', activeChapterIdx, isPlaying);

    case 'regulation-activity':
      return renderGroupSceneIllustration('loud-force', activeChapterIdx, isPlaying);

    case 'introduce-foods':
    case 'track-digestion':
      return renderGroupSceneIllustration('feeding-gi', activeChapterIdx, isPlaying);

    case 'support-overload':
    case 'sleep-routine':
      return renderGroupSceneIllustration('emotion-sleep', activeChapterIdx, isPlaying);

    case 'adjust-volume':
    case 'gentle-touch':
      return renderGroupSceneIllustration('loud-force', activeChapterIdx, isPlaying);

    case 'spot-early-signs':
    case 'immediate-safety':
      return renderGroupSceneIllustration('self-injury', activeChapterIdx, isPlaying);

    default:
      return renderGroupSceneIllustration(fallbackProblemId, activeChapterIdx, isPlaying);
  }
}

function renderGroupSceneIllustration(
  problemId: ProblemId,
  activeChapterIdx: number,
  isPlaying: boolean
) {
  switch (problemId) {
    case 'communication':
      return (
        <g>
          <rect width="480" height="220" rx="18" fill="#E0F2FE" />
          <circle cx="135" cy="105" r="32" fill="#FDE68A" stroke="#1E293B" strokeWidth="3.5" />
          <path
            d="M98 186c0-28 20-44 37-44s37 16 37 44"
            fill="#38BDF8"
            stroke="#1E293B"
            strokeWidth="3.5"
          />
          <circle cx="345" cy="118" r="26" fill="#FED7AA" stroke="#1E293B" strokeWidth="3.5" />
          <path
            d="M316 186c0-22 14-36 29-36s29 14 29 36"
            fill="#34D399"
            stroke="#1E293B"
            strokeWidth="3.5"
          />
          <line
            x1="175"
            y1="110"
            x2="310"
            y2="115"
            stroke="#0284C7"
            strokeWidth="3"
            strokeDasharray="6 6"
          />
          <circle
            cx="240"
            cy={activeChapterIdx >= 1 ? 68 : 88}
            r="24"
            fill="#FFFFFF"
            fillOpacity="0.82"
            stroke="#0284C7"
            strokeWidth="3"
          />
          <circle cx="232" cy="60" r="6" fill="#BAE6FD" />
          {activeChapterIdx >= 2 ? (
            <rect
              x="212"
              y="132"
              width="58"
              height="40"
              rx="8"
              fill="#FACC15"
              stroke="#1E293B"
              strokeWidth="3"
            />
          ) : null}
          {isPlaying ? <circle cx="275" cy="52" r="10" fill="#F472B6" fillOpacity="0.7" /> : null}
        </g>
      );
    case 'repetitive':
      return (
        <g>
          <rect width="480" height="220" rx="18" fill="#F3E8FF" />
          {['Trước', 'Bây giờ', 'Đã xong'].map((slot, idx) => {
            const x = 44 + idx * 140;
            const highlighted = idx === Math.min(2, activeChapterIdx);
            return (
              <g key={slot}>
                <rect
                  x={x}
                  y="42"
                  width="112"
                  height="110"
                  rx="14"
                  fill={highlighted ? '#FFFFFF' : '#FAF5FF'}
                  stroke={highlighted ? '#7C3AED' : '#C4B5FD'}
                  strokeWidth={highlighted ? 4 : 2.5}
                />
                <rect
                  x={x + 22}
                  y="66"
                  width="68"
                  height="44"
                  rx="10"
                  fill={idx === 2 ? '#BBF7D0' : '#DDD6FE'}
                />
                <text
                  x={x + 56}
                  y="136"
                  textAnchor="middle"
                  fill="#1E293B"
                  fontSize="14"
                  fontWeight="700"
                >
                  {slot}
                </text>
              </g>
            );
          })}
          <rect x="44" y="172" width="392" height="16" rx="8" fill="#E2E8F0" />
          <rect
            x="44"
            y="172"
            width={activeChapterIdx === 0 ? 320 : activeChapterIdx === 1 ? 180 : 80}
            height="16"
            rx="8"
            fill="#F59E0B"
          />
        </g>
      );
    case 'sensory':
      return (
        <g>
          <rect width="480" height="220" rx="18" fill="#FEF3C7" />
          <path
            d="M56 184h180l-16-48H72z"
            fill="#38BDF8"
            stroke="#1E293B"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          <ellipse
            cx="146"
            cy="134"
            rx="58"
            ry="22"
            fill="#BAE6FD"
            stroke="#1E293B"
            strokeWidth="3"
          />
          <circle
            cx="356"
            cy="82"
            r="28"
            fill="#FDE047"
            fillOpacity="0.9"
            stroke="#F59E0B"
            strokeWidth="3"
          />
          <rect x="348" y="110" width="16" height="74" rx="6" fill="#78350F" />
          <path
            d="M236 116a42 42 0 0 1 84 0"
            fill="none"
            stroke="#1E293B"
            strokeWidth="6"
            strokeLinecap="round"
          />
          <rect
            x="224"
            y="114"
            width="18"
            height="36"
            rx="8"
            fill="#10B981"
            stroke="#1E293B"
            strokeWidth="3"
          />
          <rect
            x="314"
            y="114"
            width="18"
            height="36"
            rx="8"
            fill="#10B981"
            stroke="#1E293B"
            strokeWidth="3"
          />
        </g>
      );
    case 'feeding-gi':
      return (
        <g>
          <rect width="480" height="220" rx="18" fill="#DCFCE7" />
          <circle cx="176" cy="112" r="68" fill="#FFFFFF" stroke="#1E293B" strokeWidth="4" />
          <path d="M176 44v136" stroke="#CBD5E1" strokeWidth="3" />
          <circle cx="142" cy="108" r="20" fill="#FACC15" stroke="#1E293B" strokeWidth="2.5" />
          <circle cx="208" cy="114" r="16" fill="#FB923C" stroke="#1E293B" strokeWidth="2.5" />
          <circle
            cx="348"
            cy="122"
            r="42"
            fill="#FEF08A"
            stroke="#16A34A"
            strokeWidth="3.5"
            strokeDasharray={activeChapterIdx === 0 ? '6 4' : undefined}
          />
          <circle cx="348" cy="122" r="14" fill="#EF4444" stroke="#1E293B" strokeWidth="2.5" />
        </g>
      );
    case 'emotion-sleep':
      return (
        <g>
          <rect width="480" height="220" rx="18" fill="#E0E7FF" />
          <path
            d="M126 52a44 44 0 1 0 20 82 34 34 0 0 1-20-82Z"
            fill="#FDE047"
            stroke="#1E293B"
            strokeWidth="3.5"
          />
          <circle cx="240" cy="70" r="10" fill="#FACC15" />
          <circle cx="340" cy="58" r="7" fill="#FDE047" />
          <path
            d="M190 150c30-28 50-28 80 0s50 28 80 0"
            fill="none"
            stroke="#38BDF8"
            strokeWidth="6"
            strokeLinecap="round"
          />
          <rect
            x="280"
            y="96"
            width="90"
            height="42"
            rx="12"
            fill="#FFFFFF"
            stroke="#6366F1"
            strokeWidth="3"
          />
          <text x="325" y="122" textAnchor="middle" fill="#312E81" fontSize="14" fontWeight="800">
            An toàn
          </text>
        </g>
      );
    case 'loud-force':
      return (
        <g>
          <rect width="480" height="220" rx="18" fill="#ECFDF5" />
          <rect
            x="64"
            y="134"
            width="44"
            height="36"
            rx="10"
            fill="#38BDF8"
            stroke="#1E293B"
            strokeWidth="2.5"
          />
          <rect
            x="116"
            y="116"
            width="44"
            height="54"
            rx="10"
            fill="#34D399"
            stroke="#1E293B"
            strokeWidth="2.5"
          />
          <rect
            x="168"
            y="96"
            width="44"
            height="74"
            rx="10"
            fill="#FACC15"
            stroke="#1E293B"
            strokeWidth={activeChapterIdx === 0 ? '4' : '2.5'}
          />
          <rect
            x="220"
            y="76"
            width="44"
            height="94"
            rx="10"
            fill="#FB923C"
            stroke="#1E293B"
            strokeWidth="2.5"
          />
          <rect
            x="272"
            y="56"
            width="44"
            height="114"
            rx="10"
            fill="#F87171"
            stroke="#1E293B"
            strokeWidth="2.5"
          />
          <circle cx="382" cy="116" r="42" fill="#A7F3D0" stroke="#059669" strokeWidth="3.5" />
          <text x="190" y="192" textAnchor="middle" fill="#065F46" fontSize="14" fontWeight="800">
            Giọng mức 2 êm dịu
          </text>
          <text x="382" y="121" textAnchor="middle" fill="#064E3B" fontSize="13" fontWeight="800">
            Bóp nhẹ
          </text>
        </g>
      );
    case 'self-injury':
      return (
        <g>
          <rect width="480" height="220" rx="18" fill="#F5F3FF" />
          <rect
            x="92"
            y="84"
            width="132"
            height="86"
            rx="28"
            fill="#DDD6FE"
            stroke="#6D28D9"
            strokeWidth="3.5"
          />
          <path
            d="M158 148s-26-17-26-34a15 15 0 0 1 26-9 15 15 0 0 1 26 9c0 17-26 34-26 34Z"
            fill="#FDA4AF"
            stroke="#E11D48"
            strokeWidth="2.5"
          />
          <rect
            x="258"
            y="88"
            width="148"
            height="72"
            rx="16"
            fill="#FFFFFF"
            stroke="#7C3AED"
            strokeWidth="3"
          />
          <text x="332" y="120" textAnchor="middle" fill="#4C1D95" fontSize="14" fontWeight="800">
            Mẹ ở đây
          </text>
          <text x="332" y="142" textAnchor="middle" fill="#6D28D9" fontSize="12" fontWeight="700">
            Chắn gối • Giảm ồn
          </text>
        </g>
      );
  }
}

interface StageCoreProps {
  title: string;
  duration: string;
  keyTakeaway: string;
  chapters: VideoChapter[];
  subtitles: string[];
  badgeLabel: string;
  videoSrc?: string;
  videoPoster?: string;
  videoLabel?: string;
  simulationKey: string;
  problemId: ProblemId;
  isTabActive?: boolean;
  onComplete?: () => void;
}

function SharedDemoStage({
  title,
  duration,
  keyTakeaway,
  chapters,
  subtitles,
  badgeLabel,
  videoSrc,
  videoPoster,
  videoLabel,
  simulationKey,
  problemId,
  isTabActive = true,
  onComplete,
}: StageCoreProps) {
  const hasRealVideo = Boolean(videoSrc);
  const totalSeconds = Math.max(15, parseMmSsToSeconds(duration));
  const chapterOffsets = chapters.map((ch) => parseMmSsToSeconds(ch.time));

  const [isPlaying, setIsPlaying] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const videoElRef = useRef<HTMLVideoElement>(null);
  const lastSpokenChapterRef = useRef<number | null>(null);
  const completedNotifiedRef = useRef(false);

  useEffect(() => () => stopVietnameseSpeech(), []);

  useEffect(() => {
    if (!isTabActive) {
      setIsPlaying(false);
      stopVietnameseSpeech();
      const video = videoElRef.current;
      if (video && !video.paused) {
        video.pause();
      }
    }
  }, [isTabActive]);

  useEffect(() => {
    if (elapsedSeconds >= totalSeconds && !completedNotifiedRef.current) {
      completedNotifiedRef.current = true;
      onComplete?.();
    }
  }, [elapsedSeconds, totalSeconds, onComplete]);

  useEffect(() => {
    if (!isPlaying || hasRealVideo || !isTabActive) {
      return;
    }
    const timer = window.setInterval(() => {
      setElapsedSeconds((prev) => {
        if (prev + 1 >= totalSeconds) {
          setIsPlaying(false);
          return totalSeconds;
        }
        return prev + 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isPlaying, totalSeconds, hasRealVideo, isTabActive]);

  const activeChapterIdx = chapterOffsets.reduce(
    (bestIdx, startSec, idx) => (elapsedSeconds >= startSec ? idx : bestIdx),
    0
  );
  const activeChapter = chapters[activeChapterIdx] ?? chapters[0];
  const currentSubtitle = subtitles[activeChapterIdx] ?? subtitles[0] ?? keyTakeaway;

  useEffect(() => {
    if (hasRealVideo || !isPlaying || !voiceEnabled || !isTabActive) {
      lastSpokenChapterRef.current = null;
      return;
    }
    if (lastSpokenChapterRef.current === activeChapterIdx) {
      return;
    }
    lastSpokenChapterRef.current = activeChapterIdx;
    if (activeChapter) {
      speakVietnamese(`${activeChapter.label}. ${currentSubtitle}`, { enabled: true });
    }
  }, [
    hasRealVideo,
    isPlaying,
    voiceEnabled,
    isTabActive,
    activeChapterIdx,
    activeChapter,
    currentSubtitle,
  ]);

  const progressPercent = Math.min(100, Math.round((elapsedSeconds / totalSeconds) * 100));

  const handleTogglePlay = () => {
    if (elapsedSeconds >= totalSeconds) {
      lastSpokenChapterRef.current = null;
      setElapsedSeconds(0);
      setIsPlaying(true);
      return;
    }
    const nextPlaying = !isPlaying;
    setIsPlaying(nextPlaying);
    if (!nextPlaying) {
      stopVietnameseSpeech();
    }
  };

  const handleSelectChapter = (idx: number) => {
    const startSec = chapterOffsets[idx] ?? 0;
    setElapsedSeconds(startSec);
    if (hasRealVideo) {
      const el = videoElRef.current;
      if (el) {
        el.currentTime = startSec;
        void el.play().catch(() => {});
      }
      return;
    }
    if (!isPlaying && voiceEnabled) {
      const ch = chapters[idx];
      const hint = subtitles[idx] ?? subtitles[0] ?? keyTakeaway;
      if (ch) {
        speakVietnamese(`${ch.label}. ${hint}`, { enabled: true });
      }
    }
  };

  const handleToggleVoice = () => {
    const nextVoice = !voiceEnabled;
    setVoiceEnabled(nextVoice);
    if (!nextVoice) {
      stopVietnameseSpeech();
      return;
    }
    if (activeChapter) {
      lastSpokenChapterRef.current = activeChapterIdx;
      speakVietnamese(`${activeChapter.label}. ${currentSubtitle}`, { enabled: true });
    }
  };

  return (
    <div className="video-player">
      <div className="video-player__head">
        <div className="video-player__title-wrap">
          <div className="video-player__badges">
            <Badge tone="info">{badgeLabel}</Badge>
            <Badge tone="warning">
              {formatSecondsMmSs(elapsedSeconds)} / {duration}
            </Badge>
          </div>
          <div className="video-player__title">{title}</div>
        </div>

        {!hasRealVideo ? (
          <div className="video-player__actions">
            <Button variant="secondary" onClick={handleToggleVoice}>
              {voiceEnabled ? (
                <Volume2 size={15} aria-hidden="true" />
              ) : (
                <VolumeX size={15} aria-hidden="true" />
              )}
              {voiceEnabled ? 'Thuyết minh: Bật' : 'Nghe thuyết minh'}
            </Button>
            <Button variant={isPlaying ? 'secondary' : 'primary'} onClick={handleTogglePlay}>
              {elapsedSeconds >= totalSeconds ? (
                <>
                  <RotateCcw size={15} aria-hidden="true" />
                  Phát lại mô phỏng
                </>
              ) : isPlaying ? (
                <>
                  <Pause size={15} aria-hidden="true" />
                  Tạm dừng
                </>
              ) : (
                <>
                  <Play size={15} aria-hidden="true" />
                  Phát mô phỏng
                </>
              )}
            </Button>
          </div>
        ) : null}
      </div>

      <div className={`demo-video-stage ${isPlaying ? 'demo-video-stage--playing' : ''}`}>
        {hasRealVideo ? (
          <video
            ref={videoElRef}
            className="demo-video-stage__mp4"
            controls
            playsInline
            preload="metadata"
            poster={videoPoster}
            src={videoSrc}
            aria-label={videoLabel ?? title}
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
            onTimeUpdate={(event) => {
              setElapsedSeconds(Math.floor(event.currentTarget.currentTime));
            }}
            onEnded={() => {
              setIsPlaying(false);
              setElapsedSeconds(totalSeconds);
              if (!completedNotifiedRef.current) {
                completedNotifiedRef.current = true;
                onComplete?.();
              }
            }}
          />
        ) : (
          <svg
            viewBox="0 0 480 220"
            role="img"
            aria-label={`Mô phỏng 2D: ${title}`}
            className="demo-video-stage__svg"
          >
            {renderSimulationScene(simulationKey, problemId, activeChapterIdx, isPlaying)}
          </svg>
        )}
        {activeChapter ? (
          <div className="demo-video-subtitle" role="status">
            <strong>
              {activeChapter.time} • {activeChapter.label}:
            </strong>{' '}
            <span>{currentSubtitle}</span>
          </div>
        ) : null}
      </div>

      <ProgressBar value={Math.max(4, progressPercent)} />

      <div className="video-player__chapters-hint">
        Mốc nội dung (bấm để chuyển nhanh từng phần):
      </div>
      <div className="video-chapters">
        {chapters.map((chapter, idx) => (
          <button
            key={chapter.time}
            type="button"
            className={`chapter-chip ${activeChapterIdx === idx ? 'chapter-chip--active' : ''}`}
            onClick={() => handleSelectChapter(idx)}
          >
            {chapter.time} • {chapter.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export function UnifiedDemoStage({
  lesson,
  isTabActive = true,
  onComplete,
}: UnifiedDemoStageProps) {
  const topic = STUDY_TOPICS.find((item) => item.id === lesson.topicId);
  const topicLabel = topic?.shortTitle ?? lesson.topicId;
  const isRealVideo = lesson.demo.mode === 'video' && Boolean(lesson.demo.videoSrc);

  return (
    <SharedDemoStage
      title={lesson.demo.title}
      duration={lesson.demo.duration}
      keyTakeaway={lesson.demo.keyTakeaway}
      chapters={lesson.demo.chapters}
      subtitles={lesson.demo.subtitles}
      badgeLabel={isRealVideo ? `Video ca minh họa • ${topicLabel}` : `Mô phỏng • ${topicLabel}`}
      videoSrc={isRealVideo ? lesson.demo.videoSrc : undefined}
      videoPoster={lesson.demo.videoPoster}
      videoLabel={lesson.demo.videoLabel}
      simulationKey={lesson.simulationKey}
      problemId={lesson.primaryProblemId}
      isTabActive={isTabActive}
      onComplete={onComplete}
    />
  );
}

export function DemoVideoStage({ material, onComplete }: DemoVideoStageProps) {
  const domainLabel =
    PROBLEM_DOMAINS.find((d) => d.id === material.problemId)?.shortTitle ?? material.problemId;
  const hasRealVideo = Boolean(material.video.src);

  return (
    <SharedDemoStage
      title={material.video.title}
      duration={material.video.duration}
      keyTakeaway={material.video.keyTakeaway}
      chapters={material.video.chapters}
      subtitles={material.steps}
      badgeLabel={hasRealVideo ? `Video ca lâm sàng • ${domainLabel}` : `Mô phỏng • ${domainLabel}`}
      videoSrc={material.video.src}
      videoLabel={material.video.title}
      simulationKey={material.id === 'sol-cog-socks' ? 'match-pairs' : material.problemId}
      problemId={material.problemId}
      onComplete={onComplete}
    />
  );
}
