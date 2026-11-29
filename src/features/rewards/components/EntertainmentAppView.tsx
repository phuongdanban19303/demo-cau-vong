import { useCallback, useEffect, useId, useRef, useState } from 'react';
import {
  ArrowLeft,
  Bell,
  CheckCircle2,
  Eraser,
  Lock,
  Pause,
  Play,
  Unlock,
  Volume2,
} from 'lucide-react';
import { APP_ILLUSTRATIONS } from '@/assets/illustrations';
import { Badge, Button, Card } from '@/components/ui';
import {
  playGentleTransitionChime,
  speakVietnamese,
  stopVietnameseSpeech,
  unlockSpeechAudio,
} from '@/utils/vietnameseSpeech';
import { getNextActivityOptions, getRewardAppById } from '../data/rewards.data';
import {
  buildPreExpiryMessage,
  formatCountdownMmSs,
  pickUnshownCrossedMilestone,
} from '../services/rewardRedemption';
import type {
  DrawingStroke,
  NextActivityOption,
  RewardAppId,
  WarningMode,
} from '../types/reward.types';

export interface EntertainmentAppViewProps {
  appId: RewardAppId;
  expiresAt?: number;
  totalDurationMs?: number;
  warningMilestonesSeconds?: number[];
  warningMode?: WarningMode;
  nextActivity?: NextActivityOption;
  shownWarningMilestones?: number[];
  savedDrawingDataUrl?: string;
  savedDrawingStrokes?: DrawingStroke[];
  finishedEarly?: boolean;
  paused?: boolean;
  isFreeMode: boolean;
  onMarkWarningShown?: (milestoneSec: number) => void;
  onSaveDrawing?: (dataUrl: string | undefined, strokes: DrawingStroke[]) => void;
  onFinishEarly?: () => void;
  onBackToChildHome: () => void;
  onPickActivity?: () => void;
  onRequestParentMode?: () => void;
}

interface ActiveWarningBanner {
  milestone: number;
  isFinal: boolean;
  message: string;
}

const DRAW_COLORS = [
  { id: 'blue', label: 'Xanh dương', hex: '#0284c7' },
  { id: 'red', label: 'Đỏ cam', hex: '#ef4444' },
  { id: 'yellow', label: 'Vàng', hex: '#eab308' },
  { id: 'green', label: 'Xanh lá', hex: '#10b981' },
  { id: 'purple', label: 'Tím', hex: '#7c3aed' },
];

export function EntertainmentAppView({
  appId,
  expiresAt,
  totalDurationMs = 60_000,
  warningMilestonesSeconds = [],
  warningMode = 'visual',
  nextActivity = appId === 'drawing' ? 'view-drawing' : 'child-home',
  shownWarningMilestones = [],
  savedDrawingDataUrl,
  savedDrawingStrokes = [],
  finishedEarly = false,
  paused = false,
  isFreeMode,
  onMarkWarningShown,
  onSaveDrawing,
  onFinishEarly,
  onBackToChildHome,
  onPickActivity,
  onRequestParentMode,
}: EntertainmentAppViewProps) {
  const app = getRewardAppById(appId);
  const clipUid = useId().replace(/:/g, '');
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [isPlaying, setIsPlaying] = useState(false);
  const [selectedColor, setSelectedColor] = useState(DRAW_COLORS[0]!.hex);
  const [localFinishedEarly, setLocalFinishedEarly] = useState(false);
  const [activeWarning, setActiveWarning] = useState<ActiveWarningBanner | null>(null);
  const [strokes, setStrokes] = useState<DrawingStroke[]>(savedDrawingStrokes);
  const [drawingDataUrl, setDrawingDataUrl] = useState<string | undefined>(savedDrawingDataUrl);

  const [activeStroke, setActiveStroke] = useState<DrawingStroke | null>(null);
  const pointerRef = useRef<number | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const noteIntervalRef = useRef<number | null>(null);
  const shownMilestonesRef = useRef<number[]>(shownWarningMilestones);
  const expiredSpokenRef = useRef(false);

  useEffect(() => {
    for (const sec of shownWarningMilestones) {
      if (!shownMilestonesRef.current.includes(sec)) {
        shownMilestonesRef.current = [...shownMilestonesRef.current, sec];
      }
    }
  }, [shownWarningMilestones]);

  const remainingMs = isFreeMode ? null : Math.max(0, (expiresAt ?? 0) - nowMs);
  const isExpired = !isFreeMode && remainingMs !== null && remainingMs <= 0;
  const isEnded = isExpired || localFinishedEarly || (!isFreeMode && finishedEarly);
  const formattedTimer = remainingMs !== null ? formatCountdownMmSs(remainingMs) : null;
  const progressPercent =
    remainingMs !== null && totalDurationMs > 0
      ? Math.min(100, Math.max(0, (remainingMs / totalDurationMs) * 100))
      : 100;

  useEffect(() => {
    const syncClock = () => setNowMs(Date.now());
    const interval = window.setInterval(syncClock, 250);
    document.addEventListener('visibilitychange', syncClock);
    window.addEventListener('focus', syncClock);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', syncClock);
      window.removeEventListener('focus', syncClock);
    };
  }, []);

  // Pre-expiry milestone check: each milestone fires at most once per grant,
  // and jumping in at 00:08 only triggers the final milestone.
  useEffect(() => {
    if (isFreeMode || isEnded || remainingMs === null) {
      return;
    }
    const crossed = pickUnshownCrossedMilestone(
      warningMilestonesSeconds,
      shownMilestonesRef.current,
      remainingMs
    );
    if (!crossed) {
      return;
    }

    shownMilestonesRef.current = Array.from(
      new Set([...shownMilestonesRef.current, ...crossed.newlyConsumed])
    );
    onMarkWarningShown?.(crossed.milestone);

    const message = buildPreExpiryMessage(
      appId,
      Math.ceil(remainingMs / 1000),
      crossed.isFinal,
      nextActivity
    );
    const spokenMessage = buildPreExpiryMessage(
      appId,
      crossed.milestone,
      crossed.isFinal,
      nextActivity
    );
    const fallbackFinal = buildPreExpiryMessage(appId, crossed.milestone, true, nextActivity);
    setActiveWarning({
      milestone: crossed.milestone,
      isFinal: crossed.isFinal,
      message,
    });
    if (warningMode === 'visual-voice') {
      playGentleTransitionChime(crossed.isFinal ? 'expired' : 'warning');
      speakVietnamese(spokenMessage, {
        enabled: true,
        rate: 0.9,
        volume: 0.7,
        fallbackAudioTexts: [fallbackFinal],
        queue: true,
      });
    }
  }, [
    isFreeMode,
    isEnded,
    remainingMs,
    warningMilestonesSeconds,
    appId,
    nextActivity,
    warningMode,
    onMarkWarningShown,
  ]);

  // Speak expiry message once when countdown hits 00:00 (not on early finish)
  useEffect(() => {
    if (!isExpired || localFinishedEarly || finishedEarly) {
      return;
    }
    if (expiredSpokenRef.current) {
      return;
    }
    expiredSpokenRef.current = true;
    if (warningMode === 'visual-voice') {
      playGentleTransitionChime('expired');
      speakVietnamese(app.expiredMessage, {
        enabled: true,
        rate: 0.9,
        volume: 0.75,
        queue: true,
      });
    }
  }, [app.expiredMessage, finishedEarly, isExpired, localFinishedEarly, warningMode]);

  // Stop audio & playback when paused or finished early, and stop media playback on expiry
  useEffect(() => {
    if (paused || localFinishedEarly || finishedEarly) {
      stopVietnameseSpeech();
      if (isPlaying) {
        setIsPlaying(false);
      }
      return;
    }
    if (isEnded && isPlaying) {
      setIsPlaying(false);
    }
  }, [finishedEarly, isEnded, isPlaying, localFinishedEarly, paused]);

  useEffect(() => () => stopVietnameseSpeech(), []);

  useEffect(() => {
    if (appId !== 'music' || !isPlaying || isEnded || paused) {
      if (noteIntervalRef.current !== null) {
        window.clearInterval(noteIntervalRef.current);
        noteIntervalRef.current = null;
      }
      if (audioCtxRef.current) {
        void audioCtxRef.current.close().catch(() => undefined);
        audioCtxRef.current = null;
      }
      return;
    }

    try {
      const AudioCtx = window.AudioContext;
      if (!AudioCtx) {
        return;
      }
      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;
      const notes = [261.63, 293.66, 329.63, 392.0, 440.0];
      let step = 0;

      const playTone = () => {
        if (!audioCtxRef.current) {
          return;
        }
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = notes[step % notes.length]!;
        gain.gain.setValueAtTime(0.05, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.45);
        step += 1;
      };

      playTone();
      noteIntervalRef.current = window.setInterval(playTone, 650);
    } catch {
      // Ignore Web Audio errors in headless environments.
    }

    return () => {
      if (noteIntervalRef.current !== null) {
        window.clearInterval(noteIntervalRef.current);
        noteIntervalRef.current = null;
      }
      if (audioCtxRef.current) {
        void audioCtxRef.current.close().catch(() => undefined);
        audioCtxRef.current = null;
      }
    };
  }, [appId, isPlaying, isEnded, paused]);

  const getBoardPoint = (event: React.PointerEvent<SVGSVGElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    return {
      x: Math.round((((event.clientX || 0) - rect.left) * 520) / (rect.width || 520)),
      y: Math.round((((event.clientY || 0) - rect.top) * 300) / (rect.height || 300)),
    };
  };

  const inputEnded = () => isEnded || (!isFreeMode && Date.now() >= (expiresAt ?? 0));
  const handlePointerDown = (event: React.PointerEvent<SVGSVGElement>) => {
    if (inputEnded() || pointerRef.current !== null) return;
    pointerRef.current = event.pointerId;
    event.currentTarget.setPointerCapture?.(event.pointerId);
    setActiveStroke({ color: selectedColor, points: [getBoardPoint(event)] });
  };

  const handlePointerMove = (event: React.PointerEvent<SVGSVGElement>) => {
    if (inputEnded() || pointerRef.current !== event.pointerId) return;
    const point = getBoardPoint(event);
    setActiveStroke((line) => line && { ...line, points: [...line.points, point] });
  };

  const finishStroke = useCallback(() => {
    if (!activeStroke) return;
    const next = [...strokes, activeStroke];
    pointerRef.current = null;
    setActiveStroke(null);
    setStrokes(next);
    onSaveDrawing?.(drawingDataUrl, next);
  }, [activeStroke, strokes, onSaveDrawing, drawingDataUrl]);

  // Expiry may remove the drawing surface before the finger is lifted.
  useEffect(() => {
    if (isEnded) finishStroke();
  }, [isEnded, finishStroke]);

  const handleClearCanvas = () => {
    if (inputEnded()) return;
    pointerRef.current = null;
    setActiveStroke(null);
    setStrokes([]);
    setDrawingDataUrl(undefined);
    onSaveDrawing?.(undefined, []);
  };

  const handleFinishEarlyClick = () => {
    if (inputEnded()) return;
    finishStroke();
    setLocalFinishedEarly(true);
    onFinishEarly?.();
  };

  const drawingContent = (
    <>
      {drawingDataUrl && <image href={drawingDataUrl} width="520" height="300" />}
      {(activeStroke ? [...strokes, activeStroke] : strokes).map((stroke, index) => {
        const point = stroke.points[0];
        if (point && stroke.points.length === 1) {
          return <circle key={index} cx={point.x} cy={point.y} r={3} fill={stroke.color} />;
        }
        return (
          <polyline
            key={index}
            fill="none"
            stroke={stroke.color}
            strokeWidth={6}
            strokeLinecap="round"
            strokeLinejoin="round"
            points={stroke.points.map((p) => `${p.x},${p.y}`).join(' ')}
          />
        );
      })}
    </>
  );
  const nextActivityMeta = getNextActivityOptions(appId).find(
    (item) => item.value === nextActivity
  );
  const nextButtonLabel =
    nextActivity === 'pick-activity' ? 'Chọn hoạt động mới' : 'Về Góc của con';
  const liveWarningMessage = activeWarning
    ? activeWarning.isFinal
      ? activeWarning.message
      : buildPreExpiryMessage(appId, Math.ceil((remainingMs ?? 0) / 1000), false, nextActivity)
    : null;

  const topSandRatio = progressPercent / 100;
  const bottomSandRatio = 1 - topSandRatio;
  const isHourglassFlowing = !isFreeMode && !isEnded && !paused && topSandRatio > 0;
  const handleReplayPreExpiryVoice = () => {
    if (!activeWarning) return;
    unlockSpeechAudio();
    const spokenTarget = buildPreExpiryMessage(
      appId,
      activeWarning.milestone,
      activeWarning.isFinal,
      nextActivity
    );
    const fallbackFinal = buildPreExpiryMessage(appId, activeWarning.milestone, true, nextActivity);
    playGentleTransitionChime(activeWarning.isFinal ? 'expired' : 'warning');
    speakVietnamese(spokenTarget, {
      enabled: true,
      rate: 0.9,
      volume: 0.75,
      fallbackAudioTexts: [fallbackFinal],
    });
  };

  return (
    <section aria-label={app.name} className="activity-session">
      <div className="activity-session__topbar">
        <Button
          variant="secondary"
          onClick={() => {
            finishStroke();
            onBackToChildHome();
          }}
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Về Góc của con
        </Button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
          {isFreeMode ? (
            <Badge tone="success">
              <Unlock size={14} aria-hidden="true" />
              Mở tự do
            </Badge>
          ) : (
            <div
              className={`reward-timer-wrap reward-hourglass-card ${
                activeWarning?.isFinal ? 'reward-hourglass-card--final' : ''
              } ${isEnded ? 'reward-hourglass-card--ended' : ''}`}
            >
              <svg
                viewBox="0 0 48 56"
                className={`reward-hourglass-svg ${
                  isHourglassFlowing ? 'reward-hourglass-svg--active' : ''
                }`}
                aria-hidden="true"
              >
                <defs>
                  <clipPath id={`hg-top-${clipUid}`}>
                    <path d="M13 9 H35 L25.5 27 H22.5 Z" />
                  </clipPath>
                  <clipPath id={`hg-bot-${clipUid}`}>
                    <path d="M22.5 29 H25.5 L35 47 H13 Z" />
                  </clipPath>
                </defs>
                {/* Glass bulbs background */}
                <path
                  d="M12 8 H36 L26 27 V29 L36 48 H12 L22 29 V27 Z"
                  fill="#ffffff"
                  stroke="#0284c7"
                  strokeWidth="2.4"
                  strokeLinejoin="round"
                />
                {/* Top sand draining */}
                <rect
                  x="11"
                  y={27 - 18 * topSandRatio}
                  width="26"
                  height={Math.max(0, 18 * topSandRatio)}
                  fill={activeWarning?.isFinal ? '#f59e0b' : '#38bdf8'}
                  clipPath={`url(#hg-top-${clipUid})`}
                />
                {/* Bottom sand accumulating */}
                <rect
                  x="11"
                  y={47 - 18 * bottomSandRatio}
                  width="26"
                  height={Math.max(0, 18 * bottomSandRatio)}
                  fill={activeWarning?.isFinal ? '#f59e0b' : '#fbbf24'}
                  clipPath={`url(#hg-bot-${clipUid})`}
                />
                {/* Falling sand stream */}
                {isHourglassFlowing ? (
                  <line
                    x1="24"
                    y1="27"
                    x2="24"
                    y2="46"
                    className="reward-hourglass-stream"
                    stroke={activeWarning?.isFinal ? '#d97706' : '#0284c7'}
                    strokeWidth="2.2"
                    strokeLinecap="round"
                  />
                ) : null}
                {/* Playful wooden caps */}
                <rect
                  x="8"
                  y="3"
                  width="32"
                  height="5.5"
                  rx="2.75"
                  fill="#fbbf24"
                  stroke="#d97706"
                  strokeWidth="1.4"
                />
                <rect
                  x="8"
                  y="47.5"
                  width="32"
                  height="5.5"
                  rx="2.75"
                  fill="#fbbf24"
                  stroke="#d97706"
                  strokeWidth="1.4"
                />
                {/* Cute sparkle */}
                <circle cx="38.5" cy="14" r="1.8" fill="#fbbf24" />
                <circle cx="9.5" cy="40" r="1.5" fill="#38bdf8" />
              </svg>

              <div className="reward-hourglass-info">
                <Badge tone={isEnded ? 'danger' : activeWarning?.isFinal ? 'warning' : 'info'}>
                  <span>Còn</span>
                  <strong>{formattedTimer}</strong>
                </Badge>
                <div
                  className="reward-timer-track"
                  role="progressbar"
                  aria-label="Thanh thời gian còn lại"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={Math.round(progressPercent)}
                >
                  <div
                    className={`reward-timer-fill ${activeWarning?.isFinal ? 'reward-timer-fill--final' : ''}`}
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>
            </div>
          )}

          {!isEnded ? (
            <Button variant="secondary" onClick={handleFinishEarlyClick}>
              <CheckCircle2 size={15} aria-hidden="true" />
              Con xong rồi
            </Button>
          ) : null}

          {onRequestParentMode ? (
            <Button
              variant="secondary"
              onClick={onRequestParentMode}
              className="child-parent-switch-btn"
            >
              <Lock size={14} aria-hidden="true" />
              Dành cho bố mẹ
            </Button>
          ) : null}
        </div>
      </div>

      {!isEnded && activeWarning && liveWarningMessage ? (
        <div
          role="status"
          aria-label={liveWarningMessage}
          className={`pre-expiry-banner ${activeWarning.isFinal ? 'pre-expiry-banner--final' : ''}`}
        >
          <Bell size={18} aria-hidden="true" style={{ flexShrink: 0 }} />
          <span aria-hidden="true" style={{ flex: 1, fontWeight: 800 }}>
            {liveWarningMessage}
          </span>
          <Button variant="secondary" onClick={handleReplayPreExpiryVoice}>
            <Volume2 size={14} aria-hidden="true" />
            Nghe nhắc nhở
          </Button>
          {activeWarning.isFinal && nextActivityMeta ? (
            <span className="pre-expiry-next-chip">
              <img src={nextActivityMeta.image} alt="" className="pre-expiry-next-chip__img" />
              {nextActivityMeta.label}
            </span>
          ) : null}
        </div>
      ) : null}

      {isEnded ? (
        <Card className="activity-rest-card">
          <img
            src={APP_ILLUSTRATIONS.mascot}
            alt="Cầu Vồng thông báo kết thúc"
            className="activity-rest-card__img"
          />
          <h2 style={{ fontSize: '1.3rem', fontWeight: 800 }}>
            {localFinishedEarly || finishedEarly
              ? 'Hoan hô! Con đã hoàn thành rồi!'
              : app.expiredMessage}
          </h2>

          {appId === 'drawing' ? (
            <div className="drawing-review-card">
              <strong style={{ fontSize: '0.96rem' }}>Tranh của con đây</strong>
              <svg
                viewBox="0 0 520 300"
                role="img"
                aria-label="Tranh con vừa vẽ"
                className="drawing-review-svg"
              >
                {drawingContent}
              </svg>
            </div>
          ) : (
            <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)', maxWidth: '26rem' }}>
              Cảm ơn con đã chơi thật vui! Mình chuyển sang hoạt động tiếp theo nhé.
            </p>
          )}

          <Button
            onClick={
              nextActivity === 'pick-activity'
                ? (onPickActivity ?? onBackToChildHome)
                : onBackToChildHome
            }
            className="activity-start-btn"
          >
            {nextButtonLabel}
          </Button>
        </Card>
      ) : (
        <Card className={`entertainment-stage ${app.accentClass}`}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem' }}>
            <img src={app.image} alt={app.alt} className="reward-app-thumb" />
            <h2 style={{ fontSize: '1.25rem', fontWeight: 800 }}>{app.name}</h2>
          </div>

          {appId === 'drawing' ? (
            <div className="drawing-stage">
              <div className="drawing-toolbar">
                <div className="drawing-colors" role="group" aria-label="Chọn màu vẽ">
                  {DRAW_COLORS.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      aria-label={`Màu ${c.label}`}
                      aria-pressed={selectedColor === c.hex}
                      className={`drawing-color-btn ${selectedColor === c.hex ? 'drawing-color-btn--active' : ''}`}
                      style={{ backgroundColor: c.hex }}
                      onClick={() => setSelectedColor(c.hex)}
                    />
                  ))}
                </div>
                <Button variant="secondary" onClick={handleClearCanvas}>
                  <Eraser size={15} aria-hidden="true" />
                  Xóa bảng
                </Button>
              </div>
              <svg
                viewBox="0 0 520 300"
                preserveAspectRatio="none"
                role="img"
                aria-label="Bảng vẽ của con"
                className="drawing-canvas"
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={(event) => {
                  if (pointerRef.current === event.pointerId) finishStroke();
                }}
                onPointerCancel={finishStroke}
              >
                {drawingContent}
              </svg>
            </div>
          ) : null}

          {appId === 'music' ? (
            <div className="media-stage">
              <div className={`media-visual ${isPlaying ? 'media-visual--active' : ''}`}>
                <img src={app.image} alt={app.alt} className="media-visual__img" />
                <p style={{ fontWeight: 700, fontSize: '0.95rem' }}>
                  {isPlaying ? 'Đang phát giai điệu êm dịu...' : 'Bấm Phát nhạc để nghe nhé!'}
                </p>
              </div>
              <Button className="activity-start-btn" onClick={() => setIsPlaying((prev) => !prev)}>
                {isPlaying ? (
                  <Pause size={18} aria-hidden="true" />
                ) : (
                  <Play size={18} aria-hidden="true" />
                )}
                {isPlaying ? 'Dừng nhạc' : 'Phát nhạc'}
              </Button>
            </div>
          ) : null}

          {appId === 'cartoon' ? (
            <div className="media-stage">
              <div className={`cartoon-viewport ${isPlaying ? 'cartoon-viewport--playing' : ''}`}>
                <svg
                  viewBox="0 0 320 170"
                  className="cartoon-svg"
                  role="img"
                  aria-label="Cảnh hoạt hình Cầu Vồng"
                >
                  <rect width="320" height="170" rx="18" fill="#E0F2FE" />
                  <circle cx="255" cy="42" r="22" fill="#FDE047" />
                  <path
                    d="M55 128a105 105 0 0 1 210 0"
                    fill="none"
                    stroke="#FB7185"
                    strokeWidth="10"
                    strokeLinecap="round"
                  />
                  <path
                    d="M72 128a88 88 0 0 1 176 0"
                    fill="none"
                    stroke="#FACC15"
                    strokeWidth="10"
                    strokeLinecap="round"
                  />
                  <path
                    d="M89 128a71 71 0 0 1 142 0"
                    fill="none"
                    stroke="#38BDF8"
                    strokeWidth="10"
                    strokeLinecap="round"
                  />
                  <g className={isPlaying ? 'cartoon-cloud--moving' : ''}>
                    <path
                      d="M90 132h140a14 14 0 0 0 0-28 18 18 0 0 0-33-6 20 20 0 0 0-38 0 18 18 0 0 0-33 6 14 14 0 0 0-36 28Z"
                      fill="#FFFFFF"
                      stroke="#94A3B8"
                      strokeWidth="3"
                    />
                  </g>
                </svg>
                <p style={{ fontWeight: 700, fontSize: '0.95rem' }}>
                  {isPlaying ? 'Đang phát cảnh Cầu Vồng...' : 'Bấm Phát để xem cảnh hoạt hình!'}
                </p>
              </div>
              <Button className="activity-start-btn" onClick={() => setIsPlaying((prev) => !prev)}>
                {isPlaying ? (
                  <Pause size={18} aria-hidden="true" />
                ) : (
                  <Play size={18} aria-hidden="true" />
                )}
                {isPlaying ? 'Tạm dừng' : 'Phát'}
              </Button>
            </div>
          ) : null}
        </Card>
      )}
    </section>
  );
}
