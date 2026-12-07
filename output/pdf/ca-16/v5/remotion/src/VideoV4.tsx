import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  OffthreadVideo,
  Sequence,
  getStaticFiles,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { AnRig } from './AnRig';
import {
  BallV4,
  BenchBackV4,
  ICON_LABELS_V4,
  ICON_TINTS_V4,
  IconKindV4,
  StoryIconV4,
} from './PropsAndIcons';
import { TeacherRig } from './TeacherRig';
import { SUBTITLE_CUES_V4, SubtitleCueV4, TIMELINE_V4 } from './timeline';

const FONT_STACK = "'Noto Sans', 'Segoe UI', Arial, sans-serif";
const STAGE_HEIGHT = 880;
const SUBTITLE_HEIGHT = 200;

function hasStaticFile(relativePath: string): boolean {
  return getStaticFiles().some((file) => file.name === relativePath);
}

const ROLE_STYLES: Record<SubtitleCueV4['roleTone'], { bg: string; border: string; text: string }> =
  {
    neutral: { bg: '#EFE8D5', border: '#D7CBB0', text: '#5C4D3B' },
    teacher: { bg: '#FBE8DA', border: '#E4B595', text: '#8C4828' },
    child: { bg: '#DCF1EC', border: '#92C9BD', text: '#1F5A50' },
    prompt: { bg: '#FFF1CC', border: '#E5C36A', text: '#6D4F12' },
  };

const ChoiceCardV4: React.FC<{
  kind: IconKindV4;
  enterFrame: number;
  frame: number;
  width?: number;
  compact?: boolean;
}> = ({ kind, enterFrame, frame, width = 380, compact = false }) => {
  const { fps } = useVideoConfig();
  const rel = frame - enterFrame;
  if (rel < 0) return null;

  const progress = spring({
    frame: rel,
    fps,
    config: { damping: 18, stiffness: 140, mass: 0.85 },
  });
  const opacity = interpolate(progress, [0, 1], [0, 1]);
  const translateY = interpolate(progress, [0, 1], [16, 0]);
  const tint = ICON_TINTS_V4[kind];

  return (
    <div
      style={{
        width,
        opacity,
        transform: `translateY(${translateY}px)`,
        background: tint.bg,
        border: `3.5px solid ${tint.border}`,
        borderRadius: 26,
        padding: compact ? '14px 20px' : '18px 26px',
        display: 'flex',
        alignItems: 'center',
        gap: compact ? 15 : 20,
        boxShadow: '0 12px 28px rgba(72, 56, 38, 0.14)',
        fontFamily: FONT_STACK,
      }}
    >
      <div
        style={{
          width: compact ? 64 : 78,
          height: compact ? 64 : 78,
          borderRadius: 20,
          background: '#FFFDF7',
          border: `2px solid ${tint.border}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        <StoryIconV4 kind={kind} size={compact ? 52 : 64} />
      </div>
      <div
        style={{
          fontSize: compact ? 31 : 36,
          fontWeight: 700,
          color: tint.text,
          lineHeight: 1.2,
          letterSpacing: '-0.01em',
        }}
      >
        {ICON_LABELS_V4[kind]}
      </div>
    </div>
  );
};

interface PixarLayerProps {
  src: string;
  opacity?: number;
  scale?: number;
  tx?: number;
  ty?: number;
  objectPosition?: string;
}

const PixarStillLayer: React.FC<PixarLayerProps> = ({
  src,
  opacity = 1,
  scale = 1,
  tx = 0,
  ty = 0,
  objectPosition = 'center center',
}) => (
  <Img
    src={staticFile(src)}
    style={{
      position: 'absolute',
      inset: 0,
      width: '100%',
      height: '100%',
      objectFit: 'cover',
      objectPosition,
      opacity,
      transform: `translate(${tx.toFixed(2)}px, ${ty.toFixed(2)}px) scale(${scale.toFixed(4)})`,
      transformOrigin: 'center center',
    }}
  />
);

/**
 * Unified 3D Pixar Stage renderer driven by `worldFrame` so Video MP4 and Story Book Stills share 100% identical 3D characters & framing!
 * Automatically detects and plays any drop-in AI video clips (`public/videos/clip1.mp4`..`clip5.mp4` from MiniMax / Kling / Vidu),
 * falling back per-scene to the matching 3D Pixar keyframe when a clip is not present.
 */
export const AnimatedWorldV4: React.FC<{ worldFrame: number; preferStill?: boolean }> = ({
  worldFrame: f,
  preferStill = false,
}) => {
  const T = TIMELINE_V4;

  const renderClipOrFallback = (
    clipPath: string,
    startFrame: number,
    endFrame: number,
    fallback: React.ReactNode,
    playbackRate = 1
  ) => {
    if (!preferStill && hasStaticFile(clipPath)) {
      return (
        <Sequence from={startFrame} durationInFrames={endFrame - startFrame} layout="none">
          <OffthreadVideo
            src={staticFile(clipPath)}
            muted
            playbackRate={playbackRate}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        </Sequence>
      );
    }
    return fallback;
  };

  // Render scene visual (auto drop-in AI video clips per scene, OR 3D Pixar keyframes with gentle sensory-friendly camera motion)
  const renderSceneVisual = () => {
    // Scene 1 (f0..f106): Sunny 3D Pixar playground — An hugging striped ball striding warmly toward Cô giáo
    if (f < T.askCutFrame) {
      const p = interpolate(f, [0, T.askCutFrame], [0, 1], {
        easing: Easing.inOut(Easing.sin),
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });
      const scale = interpolate(p, [0, 1], [1.01, 1.08]);
      const tx = interpolate(p, [0, 1], [24, -22]);
      const ty = interpolate(p, [0, 1], [0, -8]);
      return renderClipOrFallback(
        'videos/clip1.mp4',
        0,
        T.askCutFrame,
        <PixarStillLayer src="images/3d/kf-2-walk-to-teacher.jpg" scale={scale} tx={tx} ty={ty} />
      );
    }

    // Scene 2 (f106..f172): Medium two-shot — Cô leans down warmly with lifelike 5-finger open palm asking An
    if (f < T.anCutFrame) {
      const p = interpolate(f, [T.askCutFrame, T.anCutFrame], [0, 1], {
        easing: Easing.out(Easing.quad),
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });
      const scale = interpolate(p, [0, 1], [1.02, 1.07]);
      const tx = interpolate(p, [0, 1], [-8, 8]);
      return renderClipOrFallback(
        'videos/clip2.mp4',
        T.askCutFrame,
        T.anCutFrame,
        <PixarStillLayer src="images/3d/kf-3-teacher-ask.jpg" scale={scale} tx={tx} />
      );
    }

    // Scene 3 (f172..f306): Pixel-aligned medium close-up — An pauses looking down at ball -> smoothly shifts to gently tired speaking!
    if (f < T.replyCutFrame) {
      const p = interpolate(f, [T.anCutFrame, T.replyCutFrame], [0, 1], {
        easing: Easing.inOut(Easing.sin),
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });
      const scale = interpolate(p, [0, 1], [1.02, 1.07]);
      const ty = interpolate(p, [0, 1], [0, -6]);
      // Silky 14-frame crossfade right as An shifts from thinking ("Con khỏe ạ...") to tired ("À, con hơi mệt.")
      const tiredFade = interpolate(f, [T.anTiredStart - 4, T.anTiredStart + 10], [0, 1], {
        easing: Easing.inOut(Easing.quad),
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });
      return renderClipOrFallback(
        'videos/clip3.mp4',
        T.anCutFrame,
        T.replyCutFrame,
        <>
          <PixarStillLayer src="images/3d/kf-4-an-think.jpg" scale={scale} ty={ty} opacity={1} />
          {tiredFade > 0.001 && (
            <PixarStillLayer
              src="images/3d/kf-5-an-tired.jpg"
              scale={scale}
              ty={ty}
              opacity={tiredFade}
            />
          )}
        </>
      );
    }

    // Scene 4 (f306..f462): Cô replies warmly ("Ừ, mình ngồi nghỉ nhé.") -> calm transition to sitting together on honey-wood bench!
    if (f < T.closingCutFrame) {
      const replyT = interpolate(f, [T.replyCutFrame, T.walkToBenchStart + 10], [0, 1], {
        easing: Easing.inOut(Easing.sin),
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });
      const benchFade = interpolate(f, [T.walkToBenchStart + 4, T.walkToBenchStart + 32], [0, 1], {
        easing: Easing.inOut(Easing.quad),
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });
      const benchPush = interpolate(f, [T.walkToBenchStart + 4, T.closingCutFrame], [0, 1], {
        easing: Easing.out(Easing.quad),
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });
      return renderClipOrFallback(
        'videos/clip4.mp4',
        T.replyCutFrame,
        T.closingCutFrame,
        <>
          {benchFade < 0.999 && (
            <PixarStillLayer
              src="images/3d/kf-3-teacher-ask.jpg"
              scale={interpolate(replyT, [0, 1], [1.03, 1.07])}
              tx={interpolate(replyT, [0, 1], [10, -45])}
              opacity={1}
            />
          )}
          {benchFade > 0.001 && (
            <PixarStillLayer
              src="images/3d/kf-7-bench-rest.jpg"
              scale={interpolate(benchPush, [0, 1], [1.06, 1.01])}
              tx={interpolate(benchPush, [0, 1], [-22, 0])}
              opacity={benchFade}
            />
          )}
        </>,
        0.97
      );
    }

    // Scene 5 (f462..f660): Calm steady Pixar 3D bench resting scene with open left sky for the 4 closing choice cards
    const calmBreath = interpolate(f, [T.closingCutFrame, T.totalFrames], [1.01, 1.035], {
      easing: Easing.inOut(Easing.sin),
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    return renderClipOrFallback(
      'videos/clip5.mp4',
      T.closingCutFrame,
      T.totalFrames,
      <PixarStillLayer src="images/3d/kf-7-bench-rest.jpg" scale={calmBreath} />,
      0.87
    );
  };

  return (
    <div
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: 1920,
        height: STAGE_HEIGHT,
        overflow: 'hidden',
        background: '#FAF5E8',
      }}
    >
      {renderSceneVisual()}

      {/* === SCREEN-SPACE STORY ICONS (Synced to spoken keywords, ZERO face/character overlap!) === */}
      {/* Subtle 3 thought dots in open pastel sky during An's downward-gaze pause (f198..f218) */}
      {f >= T.anPauseStart && f < T.anTiredStart + 4 && (
        <div
          style={{
            position: 'absolute',
            left: 740,
            top: 165,
            display: 'flex',
            alignItems: 'flex-end',
            gap: 12,
            opacity: interpolate(
              f,
              [T.anPauseStart, T.anPauseStart + 5, T.anTiredStart, T.anTiredStart + 4],
              [0, 0.94, 0.94, 0],
              { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
            ),
          }}
        >
          <div
            style={{
              width: 16,
              height: 16,
              borderRadius: '50%',
              background: '#FFFDF7',
              border: '3px solid #A8BEA5',
              boxShadow: '0 4px 10px rgba(60,48,34,0.1)',
            }}
          />
          <div
            style={{
              width: 22,
              height: 22,
              borderRadius: '50%',
              background: '#FFFDF7',
              border: '3px solid #A8BEA5',
              marginBottom: 14,
              boxShadow: '0 4px 10px rgba(60,48,34,0.1)',
            }}
          />
          <div
            style={{
              width: 28,
              height: 28,
              borderRadius: '50%',
              background: '#FFFDF7',
              border: '3px solid #A8BEA5',
              marginBottom: 30,
              boxShadow: '0 4px 10px rgba(60,48,34,0.1)',
            }}
          />
        </div>
      )}

      {/* Scene 3: "Hơi mệt" + "Ngồi nghỉ" cards cleanly placed in open sky between An & Cô giáo */}
      {f >= T.anTiredStart + 6 && f < T.replyCutFrame && (
        <div
          style={{
            position: 'absolute',
            left: 745,
            top: 44,
            display: 'flex',
            flexDirection: 'column',
            gap: 16,
          }}
        >
          <ChoiceCardV4
            kind="hoi-met"
            enterFrame={T.anTiredStart + 6}
            frame={f}
            width={330}
            compact
          />
          <ChoiceCardV4
            kind="ngoi-nghi"
            enterFrame={T.benchIconCue}
            frame={f}
            width={330}
            compact
          />
        </div>
      )}

      {/* Scene 5: 4 custom 2D choice icons enter softly in the wide open left sky during closing invitation */}
      {f >= T.closingCutFrame && (
        <div
          style={{
            position: 'absolute',
            left: 84,
            top: 178,
            display: 'grid',
            gridTemplateColumns: '300px 300px',
            gap: 20,
          }}
        >
          <ChoiceCardV4 kind="khoe" enterFrame={512} frame={f} width={300} compact />
          <ChoiceCardV4 kind="hoi-met" enterFrame={524} frame={f} width={300} compact />
          <ChoiceCardV4 kind="choi-tiep" enterFrame={536} frame={f} width={300} compact />
          <ChoiceCardV4 kind="ngoi-nghi" enterFrame={548} frame={f} width={300} compact />
        </div>
      )}
    </div>
  );
};

const SubtitleBarV4: React.FC<{ worldFrame: number }> = ({ worldFrame: f }) => {
  const cue = SUBTITLE_CUES_V4.find((c) => f >= c.start && f < c.end);

  return (
    <div
      style={{
        position: 'absolute',
        bottom: 0,
        left: 0,
        width: 1920,
        height: SUBTITLE_HEIGHT,
        background: '#FCF8ED',
        borderTop: '4px solid #DDD3B8',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '10px 80px 14px',
        gap: 10,
        fontFamily: FONT_STACK,
        boxSizing: 'border-box',
      }}
    >
      {cue ? (
        <>
          <div
            style={{
              padding: '4px 20px',
              borderRadius: 999,
              background: ROLE_STYLES[cue.roleTone].bg,
              border: `2px solid ${ROLE_STYLES[cue.roleTone].border}`,
              color: ROLE_STYLES[cue.roleTone].text,
              fontSize: 25,
              fontWeight: 700,
            }}
          >
            {cue.role}
          </div>
          <div
            style={{
              fontSize: cue.lines.length > 1 ? 47 : 56,
              fontWeight: 700,
              color: '#1E3530',
              lineHeight: 1.24,
              textAlign: 'center',
              letterSpacing: '-0.01em',
            }}
          >
            {cue.lines.map((line, i) => (
              <div key={i}>{line}</div>
            ))}
          </div>
        </>
      ) : (
        <div
          style={{
            fontSize: 38,
            fontWeight: 700,
            color: '#5B6B63',
            letterSpacing: '-0.01em',
          }}
        >
          Con thấy thế nào?
        </div>
      )}
    </div>
  );
};

// === FULL V5 VIDEO COMPOSITION (22.00s, 1080p, 30fps, 3D Pixar visual + Vietnamese voices) ===
export const ConThayTheNaoV4: React.FC = () => {
  const frame = useCurrentFrame();
  const T = TIMELINE_V4;

  return (
    <AbsoluteFill style={{ background: '#FCF8ED', fontFamily: FONT_STACK }}>
      <AnimatedWorldV4 worldFrame={frame} />
      <SubtitleBarV4 worldFrame={frame} />

      {/* Subtle foley SFX connecting visual action */}
      {!hasStaticFile('videos/clip1.mp4') && (
        <Sequence from={2} durationInFrames={48}>
          <Audio src={staticFile('audio/sfx-ball-catch.wav')} volume={0.18} />
        </Sequence>
      )}
      <Sequence
        from={hasStaticFile('videos/clip1.mp4') ? 10 : T.walkStartFrame}
        durationInFrames={hasStaticFile('videos/clip1.mp4') ? 86 : 68}
      >
        <Audio src={staticFile('audio/sfx-footsteps-sand.wav')} volume={0.05} />
      </Sequence>
      <Sequence from={hasStaticFile('videos/clip4.mp4') ? 344 : 354} durationInFrames={54}>
        <Audio src={staticFile('audio/sfx-footsteps-sand.wav')} volume={0.045} />
      </Sequence>
      <Sequence
        from={hasStaticFile('videos/clip4.mp4') ? 435 : T.ballTouchFloorFrame - 1}
        durationInFrames={16}
      >
        <Audio src={staticFile('audio/sfx-ball-place.wav')} volume={0.22} />
      </Sequence>

      {/* Main Vietnamese two-voice dialogue */}
      <Sequence from={T.teacherAskStart} durationInFrames={58}>
        <Audio src={staticFile('audio/v4-teacher-ask.mp3')} volume={1} />
      </Sequence>
      <Sequence from={T.anAudioStart} durationInFrames={130}>
        <Audio src={staticFile('audio/v4-an-full.mp3')} volume={1} />
      </Sequence>
      <Sequence from={T.teacherReplyStart} durationInFrames={56}>
        <Audio src={staticFile('audio/v4-teacher-reply.mp3')} volume={1} />
      </Sequence>
      <Sequence from={T.closingAudioStart} durationInFrames={78}>
        <Audio src={staticFile('audio/v4-closing.mp3')} volume={1} />
      </Sequence>
    </AbsoluteFill>
  );
};

// === PREVIEW COMPOSITION ===
export const PreviewDialogV4: React.FC = () => {
  const localFrame = useCurrentFrame();
  const T = TIMELINE_V4;
  const worldFrame = localFrame + T.previewFrom;

  return (
    <AbsoluteFill style={{ background: '#FCF8ED', fontFamily: FONT_STACK }}>
      <AnimatedWorldV4 worldFrame={worldFrame} />
      <SubtitleBarV4 worldFrame={worldFrame} />

      <Sequence from={T.walkStartFrame - T.previewFrom} durationInFrames={68}>
        <Audio src={staticFile('audio/sfx-footsteps-sand.wav')} volume={0.05} />
      </Sequence>
      <Sequence from={T.teacherAskStart - T.previewFrom} durationInFrames={58}>
        <Audio src={staticFile('audio/v4-teacher-ask.mp3')} volume={1} />
      </Sequence>
      <Sequence from={T.anAudioStart - T.previewFrom} durationInFrames={130}>
        <Audio src={staticFile('audio/v4-an-full.mp3')} volume={1} />
      </Sequence>
    </AbsoluteFill>
  );
};

// === POSE & EXPRESSION SHEET STILL (legacy 2D rig showcase preserved) ===
export const PoseSheetV4: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        background: '#FAF5E8',
        fontFamily: FONT_STACK,
        padding: '38px 54px',
        boxSizing: 'border-box',
      }}
    >
      <div style={{ fontSize: 38, fontWeight: 800, color: '#243C36', marginBottom: 8 }}>
        Bộ tạo hình, tư thế & biểu cảm nhân vật V5 — “Con thấy thế nào?”
      </div>
      <div style={{ fontSize: 22, color: '#5D6E66', marginBottom: 24 }}>
        An (6 tuổi: lọn tóc vểnh, áo xanh ngọc, giày cam nhạt) · Cô giáo (áo khoác màu mơ, tóc buộc
        thấp) · Bộ icon đồng nét
      </div>

      <svg width="1812" height="880" viewBox="0 0 1812 880">
        {[
          {
            label: 'An · Ôm bóng bước đi',
            x: 165,
            props: {
              armMode: 'hugBall' as const,
              walkPhase: 0.9,
              browMood: 'happy' as const,
              mouthMood: 'happy' as const,
            },
          },
          {
            label: 'An · Đáp câu quen',
            x: 470,
            props: {
              armMode: 'hugBall' as const,
              browMood: 'polite' as const,
              mouthMood: 'polite' as const,
              mouthOpen: 0.45,
            },
          },
          {
            label: 'An · Ngừng nghĩ, nhìn bóng',
            x: 785,
            props: {
              armMode: 'hugBall' as const,
              shoulderDrop: 0.8,
              headTilt: 8,
              eyeY: 5.5,
              browMood: 'think' as const,
              mouthMood: 'think' as const,
            },
          },
          {
            label: 'An · Hơi mệt, muốn nghỉ',
            x: 1105,
            props: {
              armMode: 'hugBall' as const,
              shoulderDrop: 0.92,
              eyelidTired: 0.7,
              showSweat: 0.75,
              browMood: 'tired' as const,
              mouthMood: 'tired' as const,
              mouthOpen: 0.35,
            },
          },
        ].map((item) => (
          <g key={item.label}>
            <rect
              x={item.x - 135}
              y="16"
              width="270"
              height="390"
              rx="26"
              fill="#FFFDF7"
              stroke="#DFD4BC"
              strokeWidth="2.5"
            />
            <AnRig x={item.x} y={348} scale={0.95} {...item.props} />
            <text
              x={item.x}
              y={390}
              textAnchor="middle"
              fill="#3B4F48"
              fontSize="18"
              fontWeight="700"
            >
              {item.label}
            </text>
          </g>
        ))}

        <g>
          <rect
            x="1285"
            y="16"
            width="510"
            height="390"
            rx="26"
            fill="#FFFDF7"
            stroke="#DFD4BC"
            strokeWidth="2.5"
          />
          <BenchBackV4 x={1540} y={295} scale={0.96} />
          <TeacherRig x={1612} y={356} scale={0.76} seated={1} facing={-0.62} gesture="sitRest" />
          <AnRig
            x={1458}
            y={349}
            scale={0.78}
            seated={1}
            armMode="restSeated"
            browMood="calm"
            mouthMood="polite"
          />
          <BallV4 radius={25} cx={1506} cy={326} rotation={24} />
          <text x="1540" y="390" textAnchor="middle" fill="#3B4F48" fontSize="20" fontWeight="700">
            Ngồi nghỉ trên ghế & đặt bóng cạnh chân
          </text>
        </g>

        {[
          {
            label: 'Cô giáo · Hỏi thăm',
            x: 225,
            props: { leanForward: 0.9, gesture: 'ask' as const, mouthOpen: 0.45 },
          },
          {
            label: 'Cô giáo · Lắng nghe',
            x: 565,
            props: { leanForward: 0.4, gesture: 'listen' as const },
          },
          {
            label: 'Cô giáo · Chỉ chiếc ghế',
            x: 920,
            props: {
              leanForward: 0.25,
              gesture: 'pointBench' as const,
              pointProgress: 1,
              facing: -0.35,
            },
          },
        ].map((item) => (
          <g key={item.label}>
            <rect
              x={item.x - 150}
              y="434"
              width="300"
              height="430"
              rx="26"
              fill="#FFFDF7"
              stroke="#DFD4BC"
              strokeWidth="2.5"
            />
            <TeacherRig x={item.x} y={810} scale={0.82} {...item.props} />
            <text
              x={item.x}
              y={848}
              textAnchor="middle"
              fill="#3B4F48"
              fontSize="20"
              fontWeight="700"
            >
              {item.label}
            </text>
          </g>
        ))}

        <g>
          <rect
            x="1115"
            y="434"
            width="680"
            height="430"
            rx="26"
            fill="#FFFDF7"
            stroke="#DFD4BC"
            strokeWidth="2.5"
          />
          <text x="1455" y="484" textAnchor="middle" fill="#243C36" fontSize="24" fontWeight="800">
            Bộ icon 2D đồng nét V5 (dùng chung video & bài đọc)
          </text>
          {(['khoe', 'hoi-met', 'choi-tiep', 'ngoi-nghi', 'nghe-doc'] as IconKindV4[]).map(
            (k, idx) => {
              const col = idx % 3;
              const row = Math.floor(idx / 3);
              const cx = 1235 + col * 220;
              const cy = 580 + row * 155;
              return (
                <g key={k} transform={`translate(${cx - 48} ${cy - 48})`}>
                  <rect
                    x="-24"
                    y="-16"
                    width="144"
                    height="128"
                    rx="22"
                    fill={ICON_TINTS_V4[k].bg}
                    stroke={ICON_TINTS_V4[k].border}
                    strokeWidth="2.5"
                  />
                  <StoryIconV4 kind={k} size={86} />
                  <text
                    x="48"
                    y="102"
                    textAnchor="middle"
                    fill={ICON_TINTS_V4[k].text}
                    fontSize="18"
                    fontWeight="700"
                  >
                    {ICON_LABELS_V4[k]}
                  </text>
                </g>
              );
            }
          )}
        </g>
      </svg>
    </AbsoluteFill>
  );
};
