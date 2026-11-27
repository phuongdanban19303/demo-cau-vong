import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Bell, CheckCircle2, Eraser, Lock, Pause, Play, Unlock } from 'lucide-react';
import { APP_ILLUSTRATIONS } from '@/assets/illustrations';
import { Badge, Button, Card } from '@/components/ui';
import { speakVietnamese, stopVietnameseSpeech } from '@/utils/vietnameseSpeech';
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
  isFreeMode: boolean;
  onMarkWarningShown?: (milestoneSec: number) => void;
  onSaveDrawing?: (dataUrl: string | undefined, strokes: DrawingStroke[]) => void;
  onFinishEarly?: () => void;
  onBackToChildHome: () => void;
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

function safeReadCanvas2d(canvas: HTMLCanvasElement | null): CanvasRenderingContext2D | null {
  if (!canvas || typeof canvas.getContext !== 'function') {
    return null;
  }
  if (typeof navigator !== 'undefined' && /jsdom/i.test(navigator.userAgent)) {
    return null;
  }
  try {
    return canvas.getContext('2d');
  } catch {
    return null;
  }
}

function safeCaptureDataUrl(canvas: HTMLCanvasElement | null): string | undefined {
  if (!canvas || typeof canvas.toDataURL !== 'function') {
    return undefined;
  }
  if (typeof navigator !== 'undefined' && /jsdom/i.test(navigator.userAgent)) {
    return undefined;
  }
  try {
    const url = canvas.toDataURL('image/png');
    return url && url.startsWith('data:image/png') && url.length > 30 ? url : undefined;
  } catch {
    return undefined;
  }
}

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
  isFreeMode,
  onMarkWarningShown,
  onSaveDrawing,
  onFinishEarly,
  onBackToChildHome,
  onRequestParentMode,
}: EntertainmentAppViewProps) {
  const app = getRewardAppById(appId);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [isPlaying, setIsPlaying] = useState(false);
  const [selectedColor, setSelectedColor] = useState(DRAW_COLORS[0]!.hex);
  const [localFinishedEarly, setLocalFinishedEarly] = useState(finishedEarly);
  const [activeWarning, setActiveWarning] = useState<ActiveWarningBanner | null>(null);
  const [strokes, setStrokes] = useState<DrawingStroke[]>(savedDrawingStrokes);
  const [drawingDataUrl, setDrawingDataUrl] = useState<string | undefined>(savedDrawingDataUrl);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);
  const activeStrokeRef = useRef<DrawingStroke | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const noteIntervalRef = useRef<number | null>(null);
  const shownMilestonesRef = useRef<number[]>(shownWarningMilestones);

  useEffect(() => {
    for (const sec of shownWarningMilestones) {
      if (!shownMilestonesRef.current.includes(sec)) {
        shownMilestonesRef.current = [...shownMilestonesRef.current, sec];
      }
    }
  }, [shownWarningMilestones]);

  const remainingMs = isFreeMode ? null : Math.max(0, (expiresAt ?? 0) - nowMs);
  const isExpired = !isFreeMode && remainingMs !== null && remainingMs <= 0;
  const isEnded = isExpired || localFinishedEarly;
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

    const message = buildPreExpiryMessage(appId, crossed.milestone, crossed.isFinal, nextActivity);
    setActiveWarning({
      milestone: crossed.milestone,
      isFinal: crossed.isFinal,
      message,
    });
    speakVietnamese(message, {
      enabled: warningMode === 'visual-voice',
      rate: 0.9,
      volume: 0.6,
    });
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

  // Stop audio & playback immediately when ended
  useEffect(() => {
    if (isEnded) {
      stopVietnameseSpeech();
      if (isPlaying) {
        setIsPlaying(false);
      }
    }
  }, [isEnded, isPlaying]);

  useEffect(() => () => stopVietnameseSpeech(), []);

  useEffect(() => {
    if (appId !== 'music' || !isPlaying || isEnded) {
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
  }, [appId, isPlaying, isEnded]);

  const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return { x: 20, y: 20 };
    }
    const rect = canvas.getBoundingClientRect();
    const scaleX = rect.width > 0 ? canvas.width / rect.width : 1;
    const scaleY = rect.height > 0 ? canvas.height / rect.height : 1;
    const clientX = Number.isFinite(e.clientX) ? e.clientX : 40;
    const clientY = Number.isFinite(e.clientY) ? e.clientY : 40;
    return {
      x: Math.round((clientX - rect.left) * scaleX),
      y: Math.round((clientY - rect.top) * scaleY),
    };
  };

  const commitActiveStroke = () => {
    const activeStroke = activeStrokeRef.current;
    if (!activeStroke) {
      return;
    }
    activeStrokeRef.current = null;
    isDrawingRef.current = false;
    setStrokes((prev) => {
      const nextStrokes = [...prev, activeStroke];
      const url = safeCaptureDataUrl(canvasRef.current);
      setDrawingDataUrl(url);
      onSaveDrawing?.(url, nextStrokes);
      return nextStrokes;
    });
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (isEnded) {
      return;
    }
    isDrawingRef.current = true;
    const pt = getCanvasPoint(e);
    activeStrokeRef.current = { color: selectedColor, points: [pt] };

    const ctx = safeReadCanvas2d(canvasRef.current);
    if (ctx) {
      ctx.beginPath();
      ctx.moveTo(pt.x, pt.y);
      ctx.strokeStyle = selectedColor;
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (isEnded || !isDrawingRef.current || !activeStrokeRef.current) {
      return;
    }
    const pt = getCanvasPoint(e);
    activeStrokeRef.current.points.push(pt);
    const ctx = safeReadCanvas2d(canvasRef.current);
    if (ctx) {
      ctx.lineTo(pt.x, pt.y);
      ctx.stroke();
    }
  };

  const handlePointerUp = () => {
    if (!isDrawingRef.current) {
      return;
    }
    commitActiveStroke();
  };

  const handleClearCanvas = () => {
    if (isEnded) {
      return;
    }
    const canvas = canvasRef.current;
    const ctx = safeReadCanvas2d(canvas);
    if (canvas && ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    setStrokes([]);
    setDrawingDataUrl(undefined);
    onSaveDrawing?.(undefined, []);
  };

  const handleFinishEarlyClick = () => {
    if (appId === 'drawing') {
      const url = safeCaptureDataUrl(canvasRef.current) ?? drawingDataUrl;
      setDrawingDataUrl(url);
      onSaveDrawing?.(url, strokes);
    }
    setLocalFinishedEarly(true);
    onFinishEarly?.();
  };

  const nextActivityMeta = getNextActivityOptions(appId).find(
    (item) => item.value === nextActivity
  );
  const nextButtonLabel =
    nextActivity === 'pick-activity' ? 'Chọn hoạt động mới' : 'Về Góc của con';

  return (
    <section aria-label={app.name} className="activity-session">
      <div className="activity-session__topbar">
        <Button variant="secondary" onClick={onBackToChildHome}>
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
            <div className="reward-timer-wrap">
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

      {!isEnded && activeWarning ? (
        <div
          role="status"
          className={`pre-expiry-banner ${activeWarning.isFinal ? 'pre-expiry-banner--final' : ''}`}
        >
          <Bell size={18} aria-hidden="true" style={{ flexShrink: 0 }} />
          <span style={{ flex: 1, fontWeight: 800 }}>{activeWarning.message}</span>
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
              {drawingDataUrl ? (
                <img src={drawingDataUrl} alt="Tranh con vừa vẽ" className="drawing-review-img" />
              ) : (
                <svg
                  viewBox="0 0 520 300"
                  role="img"
                  aria-label="Tranh con vừa vẽ"
                  className="drawing-review-svg"
                >
                  <rect width="520" height="300" rx="16" fill="#FFFFFF" />
                  {strokes.map((stroke, idx) => (
                    <polyline
                      key={idx}
                      fill="none"
                      stroke={stroke.color}
                      strokeWidth="6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      points={stroke.points.map((p) => `${p.x},${p.y}`).join(' ')}
                    />
                  ))}
                </svg>
              )}
            </div>
          ) : (
            <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)', maxWidth: '26rem' }}>
              Cảm ơn con đã chơi thật vui! Mình chuyển sang hoạt động tiếp theo nhé.
            </p>
          )}

          <Button onClick={onBackToChildHome} className="activity-start-btn">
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
              <canvas
                ref={canvasRef}
                width={520}
                height={300}
                aria-label="Bảng vẽ của con"
                className="drawing-canvas"
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerLeave={handlePointerUp}
              />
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
