import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  Sequence,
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
import { SUBTITLE_CUES_V4, SubtitleCueV4, TIMELINE_V4, getMouthOpen } from './timeline';

const FONT_STACK = "'Noto Sans', 'Segoe UI', Arial, sans-serif";
const STAGE_HEIGHT = 880;
const SUBTITLE_HEIGHT = 200;

const ROLE_STYLES: Record<
  SubtitleCueV4['roleTone'],
  { bg: string; border: string; text: string }
> = {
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
        boxShadow: '0 12px 28px rgba(72, 56, 38, 0.11)',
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

// Main world renderer driven by an explicit `worldFrame` so both Full Video & Preview Slice share 100% identical animation!
export const AnimatedWorldV4: React.FC<{ worldFrame: number }> = ({ worldFrame: f }) => {
  const T = TIMELINE_V4;

  // === 1. VIRTUAL CAMERA FRAMING (Continuous spatial geography: An LEFT, Cô + Bench RIGHT) ===
  // World coordinates: 1920x880 stage. Camera focuses on (camCx, camCy) with camZoom.
  let camCx = 960;
  let camCy = 440;
  let camZoom = 1.0;

  if (f < T.askCutFrame) {
    // Scene 1: Wide establishing playground shot (subtle gentle track as An walks toward Cô)
    camZoom = interpolate(f, [0, T.askCutFrame], [1.0, 1.05], {
      easing: Easing.inOut(Easing.sin),
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    camCx = interpolate(f, [36, T.askCutFrame], [940, 980], {
      easing: Easing.inOut(Easing.sin),
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    camCy = 445;
  } else if (f < T.anCutFrame) {
    // Scene 2: Action-matched cut to Medium Two-Shot framing An (left) & Cô (right) looking at each other
    camZoom = interpolate(f, [T.askCutFrame, T.anCutFrame], [1.34, 1.38], {
      easing: Easing.out(Easing.quad),
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    camCx = 945;
    camCy = 525;
  } else if (f < T.replyCutFrame) {
    // Scene 3: Sustained Medium Close-Up of An (holds ONE calm shot so shoulders, gaze down at ball & expression shifts are crystal clear!)
    camZoom = interpolate(f, [T.anCutFrame, T.replyCutFrame], [1.92, 1.98], {
      easing: Easing.inOut(Easing.sin),
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    // Frame An warmly on the left-center while keeping Cô softly attentive on the far right and open sky above between them!
    camCx = 855;
    camCy = 528;
  } else if (f < T.closingCutFrame) {
    // Scene 4: Medium-Wide following Cô pointing to bench -> both walking -> sitting down & placing ball!
    camZoom = interpolate(f, [T.replyCutFrame, T.walkToBenchStart, T.walkToBenchEnd, T.closingCutFrame], [1.18, 1.18, 1.28, 1.32], {
      easing: Easing.inOut(Easing.sin),
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    camCx = interpolate(f, [T.replyCutFrame, T.walkToBenchStart, T.walkToBenchEnd, T.closingCutFrame], [1110, 1125, 1345, 1365], {
      easing: Easing.inOut(Easing.sin),
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    camCy = interpolate(f, [T.replyCutFrame, T.closingCutFrame], [505, 520], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
  } else {
    // Scene 5: Calm, steady framing of An & Cô resting on the bench with open left sky for choice icons
    camZoom = 1.32;
    camCx = 1320;
    camCy = 515;
  }

  // Clamp camera translation so background edges never expose empty margins
  const maxTx = ((camZoom - 1) * 1920) / 2;
  const maxTy = ((camZoom - 1) * STAGE_HEIGHT) / 2;
  const rawTx = (960 - camCx) * camZoom;
  const rawTy = (STAGE_HEIGHT / 2 - camCy) * camZoom;
  const camTx = Math.max(-maxTx, Math.min(maxTx, rawTx));
  const camTy = Math.max(-maxTy, Math.min(maxTy, rawTy));

  // === 2. AN KINEMATICS & ACTING ===
  let anX = 350;
  let anY = 738;
  let anWalkPhase = 0;
  let anSeated = 0;
  let anShoulderDrop = 0;
  let anHeadTilt = 0;
  let anEyeX = 2.5;
  let anEyeY = 0;
  let anEyelidTired = 0;
  let anBrow: 'happy' | 'polite' | 'think' | 'tired' | 'calm' = 'happy';
  let anMouth: 'happy' | 'polite' | 'think' | 'tired' | 'calm' = 'happy';
  let anArmMode: 'catch' | 'hugBall' | 'placeBall' | 'restSeated' | 'idle' = 'catch';
  let anPlaceProgress = 0;
  let anSweat = 0;

  if (f < T.ballCatchFrame) {
    // Preparing & catching the bouncing ball from the left
    anX = 350;
    anArmMode = 'catch';
    anBrow = 'happy';
    anMouth = 'happy';
    anEyeX = -3;
    anEyeY = 1;
    anHeadTilt = -3;
  } else if (f < T.askCutFrame) {
    // Hugs ball & slows his walk rightward toward Cô (shoulders drop gently as play ends)
    const walkT = interpolate(f, [T.walkStartFrame, T.askCutFrame], [0, 1], {
      easing: Easing.out(Easing.quad),
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    anX = interpolate(walkT, [0, 1], [350, 690]);
    anWalkPhase = walkT * Math.PI * 5.2;
    anArmMode = 'hugBall';
    anShoulderDrop = interpolate(f, [T.walkStartFrame, T.askCutFrame], [0, 0.22], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    anBrow = 'calm';
    anMouth = 'calm';
    anEyeX = 3.2;
    anEyeY = -0.5;
  } else if (f < T.anCutFrame) {
    // Takes last 2 gentle slowing steps & comes to a stop facing Cô as she asks
    const stopT = interpolate(f, [T.askCutFrame, T.askCutFrame + 28], [0, 1], {
      easing: Easing.out(Easing.cubic),
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    anX = interpolate(stopT, [0, 1], [690, 738]);
    anWalkPhase = stopT < 0.99 ? Math.PI * 5.2 + stopT * Math.PI * 1.4 : 0;
    anArmMode = 'hugBall';
    anShoulderDrop = 0.2;
    anBrow = 'polite';
    anMouth = 'polite';
    anEyeX = 3.5;
    anEyeY = -2;
    anHeadTilt = -3;
  } else if (f < T.replyCutFrame) {
    // SUSTAINED CLOSE-UP OF AN — full emotional arc in ONE continuous shot!
    anX = 738;
    anArmMode = 'hugBall';

    if (f < T.anPauseStart) {
      // "Con khỏe ạ…" — upright habitual polite smile looking up at Cô
      anShoulderDrop = 0.1;
      anHeadTilt = -2;
      anEyeX = 3.5;
      anEyeY = -1.5;
      anBrow = 'polite';
      anMouth = 'polite';
    } else if (f < T.anTiredStart) {
      // NATURAL PAUSE (0.56s): shoulders soften & drop, head tilts down, eyes look down at the ball in his arms!
      const p = interpolate(f, [T.anPauseStart, T.anPauseStart + 12], [0, 1], {
        easing: Easing.inOut(Easing.quad),
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });
      anShoulderDrop = interpolate(p, [0, 1], [0.1, 0.88]);
      anHeadTilt = interpolate(p, [0, 1], [-2, 10.5]);
      anEyeX = interpolate(p, [0, 1], [3.5, 1.0]);
      anEyeY = interpolate(p, [0, 1], [-1.5, 6.5]); // Visibly looks right down at the ball!
      anEyelidTired = interpolate(p, [0, 1], [0, 0.45]);
      anBrow = 'think';
      anMouth = 'think';
    } else {
      // "À, con hơi mệt. Con muốn ngồi nghỉ một lát." — gently lifts eyes back to Cô, shoulders soft, eyelids gently half-lidded
      const lift = interpolate(f, [T.anTiredStart, T.anTiredStart + 12], [0, 1], {
        easing: Easing.out(Easing.quad),
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });
      anShoulderDrop = 0.92;
      anHeadTilt = interpolate(lift, [0, 1], [8.5, 3.5]);
      anEyeX = interpolate(lift, [0, 1], [1.5, 3.4]);
      anEyeY = interpolate(lift, [0, 1], [5.5, 0.5]);
      anEyelidTired = 0.68;
      anSweat = interpolate(f, [T.anTiredStart + 4, T.anTiredStart + 18], [0, 0.72], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });
      anBrow = 'tired';
      anMouth = 'tired';
    }
  } else if (f < T.walkToBenchStart) {
    // Watching Cô smile & point to the wooden bench with quiet relief
    anX = 738;
    anArmMode = 'hugBall';
    anShoulderDrop = interpolate(f, [T.replyCutFrame, T.walkToBenchStart], [0.85, 0.45], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    anEyelidTired = 0.35;
    anEyeX = 4.2;
    anEyeY = -1;
    anBrow = 'calm';
    anMouth = 'calm';
  } else if (f < T.walkToBenchEnd) {
    // Walking gently with Cô rightward over to the wooden bench!
    const w = interpolate(f, [T.walkToBenchStart, T.walkToBenchEnd], [0, 1], {
      easing: Easing.inOut(Easing.sin),
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    anX = interpolate(w, [0, 1], [738, 1385]);
    anY = interpolate(w, [0, 1], [738, 728]);
    anWalkPhase = w * Math.PI * 6.0;
    anArmMode = 'hugBall';
    anShoulderDrop = 0.35;
    anEyeX = 3.5;
    anEyeY = 0;
    anBrow = 'calm';
    anMouth = 'calm';
  } else if (f < T.placeBallEnd) {
    // Sits down smoothly on the left side of the bench, then gently sets the ball down beside his sneakers!
    anX = 1385;
    anY = 728;
    anSeated = interpolate(f, [T.sitStart, T.sitEnd], [0, 1], {
      easing: Easing.out(Easing.quad),
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    if (f < T.placeBallStart) {
      anArmMode = 'hugBall';
    } else {
      anArmMode = 'placeBall';
      anPlaceProgress = interpolate(f, [T.placeBallStart, T.placeBallEnd], [0, 1], {
        easing: Easing.inOut(Easing.quad),
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });
      anEyeY = anPlaceProgress * 4.5;
      anHeadTilt = anPlaceProgress * 6;
    }
    anBrow = 'calm';
    anMouth = 'calm';
  } else {
    // Resting comfortably on the bench with ball resting neatly by his sneakers!
    anX = 1385;
    anY = 728;
    anSeated = 1;
    anArmMode = 'restSeated';
    anShoulderDrop = 0.15;
    // Gently glances toward Cô then toward viewer during final question
    const lookViewer = interpolate(f, [T.closingAudioStart, T.closingAudioStart + 18], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    anEyeX = interpolate(lookViewer, [0, 1], [3, 0.5]);
    anEyeY = 0;
    anBrow = 'calm';
    anMouth = 'polite';
  }

  const anBlink =
    (f >= 82 && f <= 85) ||
    (f >= 213 && f <= 216) ||
    (f >= 340 && f <= 343) ||
    (f >= 515 && f <= 518) ||
    (f >= 610 && f <= 613);
  const anMouthOpen = getMouthOpen('anFull', f, T.anAudioStart);

  // === 3. TEACHER KINEMATICS & ACTING ===
  let tX = 1165;
  let tY = 742;
  let tFacing = -0.3; // Starts relaxed near bench looking subtly out, then turns warmly to An
  let tLean = 0;
  let tWalkPhase = 0;
  let tSeated = 0;
  let tGesture: 'relaxed' | 'ask' | 'listen' | 'pointBench' | 'sitRest' = 'relaxed';
  let tPoint = 0;
  let tHeadTilt = 0;
  let tEyeX = -2;
  let tEyeY = 1.5;

  if (f < T.teacherTurnStart) {
    tFacing = -0.25;
    tGesture = 'relaxed';
    tEyeX = -3;
    tEyeY = 0.5;
  } else if (f < T.askCutFrame) {
    // Smoothly turns head & body toward An as An walks closer (action-matched!)
    const turn = interpolate(f, [T.teacherTurnStart, T.askCutFrame], [0, 1], {
      easing: Easing.inOut(Easing.quad),
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    tFacing = interpolate(turn, [0, 1], [-0.25, -1.0]);
    tLean = turn * 0.6;
    tGesture = turn > 0.45 ? 'ask' : 'relaxed';
    tEyeX = -3.2;
    tEyeY = 2;
  } else if (f < T.anCutFrame) {
    // Leaning warmly toward An asking "An ơi, con thấy thế nào?"
    tFacing = -1.0;
    tLean = interpolate(f, [T.askCutFrame, T.askCutFrame + 14], [0.6, 1.0], {
      easing: Easing.out(Easing.quad),
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    tGesture = 'ask';
    tHeadTilt = -3;
    tEyeX = -3.5;
    tEyeY = 2.5;
  } else if (f < T.replyCutFrame) {
    // Attentively listening while An speaks in close-up
    tFacing = -1.0;
    tLean = 0.7;
    tGesture = 'listen';
    tEyeX = -3.5;
    tEyeY = 2.5;
  } else if (f < T.walkToBenchStart) {
    // Looks warmly at An, nods, speaks "Ừ, mình ngồi nghỉ nhé.", then points clearly to the bench on the right!
    tFacing = -0.7;
    tLean = 0.35;
    tGesture = f >= T.teacherPointStart ? 'pointBench' : 'listen';
    tPoint = interpolate(f, [T.teacherPointStart, T.teacherPointStart + 18], [0, 1], {
      easing: Easing.out(Easing.back(1.1)),
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    tHeadTilt = f < T.teacherPointStart ? Math.sin(((f - T.replyCutFrame) / 12) * Math.PI) * 5 : 2;
    tEyeX = f >= T.teacherPointStart + 10 ? 2.5 : -3.2;
    tEyeY = 1.5;
  } else if (f < T.walkToBenchEnd) {
    // Walks gently beside An over to the right side of the bench
    const w = interpolate(f, [T.walkToBenchStart, T.walkToBenchEnd], [0, 1], {
      easing: Easing.inOut(Easing.sin),
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    tX = interpolate(w, [0, 1], [1165, 1555]);
    tY = interpolate(w, [0, 1], [742, 732]);
    tWalkPhase = w * Math.PI * 5.2;
    tFacing = 0.65;
    tGesture = 'relaxed';
    tEyeX = 2.5;
    tEyeY = 1;
  } else {
    // Sits comfortably on the right side of the wooden bench looking warmly at An
    tX = 1555;
    tY = 732;
    tSeated = interpolate(f, [T.sitStart, T.sitEnd], [0, 1], {
      easing: Easing.out(Easing.quad),
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    tFacing = -0.65;
    tGesture = 'sitRest';
    tEyeX = -3;
    tEyeY = 1.5;
  }

  const tBlink =
    (f >= 60 && f <= 63) ||
    (f >= 145 && f <= 148) ||
    (f >= 352 && f <= 355) ||
    (f >= 492 && f <= 495) ||
    (f >= 592 && f <= 595);
  const tMouthOpen = Math.max(
    getMouthOpen('teacherAsk', f, T.teacherAskStart),
    getMouthOpen('teacherReply', f, T.teacherReplyStart)
  );

  // === 4. FREE BALL PHYSICS (Incoming bounce before f34, and resting beside An's feet after f452) ===
  const ballIncoming = f < T.ballCatchFrame;
  const ballRestingByFeet = f >= T.placeBallEnd;
  const incT = interpolate(f, [0, T.ballCatchFrame], [0, 1], {
    easing: Easing.out(Easing.quad),
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const incBallX = interpolate(incT, [0, 1], [85, 382]);
  const incBounce =
    f < 18
      ? Math.abs(Math.sin((f / 18) * Math.PI)) * 135
      : Math.abs(Math.sin(((f - 18) / 16) * Math.PI)) * 95;
  const incBallY = interpolate(incT, [0, 1], [705, 610]) - incBounce;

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
      {/* Unified 2D Camera Layer */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          transform: `translate(${camTx}px, ${camTy}px) scale(${camZoom})`,
          transformOrigin: 'center center',
        }}
      >
        {/* Depth-layered modern picture-book schoolyard background */}
        <Img
          src={staticFile('images/playground-bg-v4.jpg')}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center bottom',
          }}
        />

        {/* World-space SVG stage (Bench + An + Cô giáo + Free Ball) */}
        <svg
          width="1920"
          height={STAGE_HEIGHT}
          viewBox={`0 0 1920 ${STAGE_HEIGHT}`}
          style={{ position: 'absolute', inset: 0 }}
        >
          {/* Consistent wooden park bench under the right shady tree from Frame 1 to Frame 660 */}
          <BenchBackV4 x={1475} y={678} scale={1.06} />

          {/* Incoming bouncing ball before An catches it */}
          {ballIncoming && (
            <>
              <ellipse
                cx={incBallX}
                cy={732}
                rx={30 - incBounce * 0.08}
                ry={8}
                fill="#8E967E"
                opacity={0.26}
              />
              <BallV4 radius={35} cx={incBallX} cy={incBallY} rotation={incT * 420} />
            </>
          )}

          {/* Teacher Rig */}
          <TeacherRig
            x={tX}
            y={tY}
            scale={0.95}
            facing={tFacing}
            walkPhase={tWalkPhase}
            seated={tSeated}
            leanForward={tLean}
            headTilt={tHeadTilt}
            eyeX={tEyeX}
            eyeY={tEyeY}
            blink={tBlink}
            mouthOpen={tMouthOpen}
            gesture={tGesture}
            pointProgress={tPoint}
            breath={f / 18}
          />

          {/* An Rig (~62% of Teacher's height — natural 6-year-old proportions!) */}
          <AnRig
            x={anX}
            y={anY}
            scale={0.96}
            facing={1}
            walkPhase={anWalkPhase}
            seated={anSeated}
            shoulderDrop={anShoulderDrop}
            headTilt={anHeadTilt}
            eyeX={anEyeX}
            eyeY={anEyeY}
            eyelidTired={anEyelidTired}
            blink={anBlink}
            browMood={anBrow}
            mouthMood={anMouth}
            mouthOpen={anMouthOpen}
            armMode={anArmMode}
            placeProgress={anPlaceProgress}
            showSweat={anSweat}
            breath={f / 15}
          />

          {/* Ball resting neatly beside An's light-orange sneakers after he sets it down */}
          {ballRestingByFeet && (
            <>
              <ellipse cx={1446} cy={736} rx={30} ry={8} fill="#8E967E" opacity={0.26} />
              <BallV4 radius={34} cx={1446} cy={704} rotation={24} />
            </>
          )}
        </svg>
      </div>

      {/* === SCREEN-SPACE STORY ICONS (Synced to spoken keywords, ZERO character overlap!) === */}
      {/* Subtle 3 thought dots during An's downward-gaze thinking beat (f198 -> f216) */}
      {f >= T.anPauseStart && f < T.anTiredStart + 4 && (
        <div
          style={{
            position: 'absolute',
            left: 875,
            top: 220,
            display: 'flex',
            alignItems: 'flex-end',
            gap: 12,
            opacity: interpolate(
              f,
              [T.anPauseStart, T.anPauseStart + 5, T.anTiredStart, T.anTiredStart + 4],
              [0, 0.9, 0.9, 0],
              { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
            ),
          }}
        >
          <div style={{ width: 16, height: 16, borderRadius: '50%', background: '#FFFDF7', border: '3px solid #A8BEA5' }} />
          <div style={{ width: 22, height: 22, borderRadius: '50%', background: '#FFFDF7', border: '3px solid #A8BEA5', marginBottom: 14 }} />
          <div style={{ width: 28, height: 28, borderRadius: '50%', background: '#FFFDF7', border: '3px solid #A8BEA5', marginBottom: 30 }} />
        </div>
      )}

      {/* Scene 3: Feeling ("Hơi mệt") + Bench ("Ngồi nghỉ") icons enter cleanly in open sunlit sky ABOVE & BETWEEN An and Cô with ZERO overlap */}
      {f >= T.anTiredStart + 6 && f < T.replyCutFrame && (
        <div
          style={{
            position: 'absolute',
            left: 880,
            top: 56,
            display: 'flex',
            flexDirection: 'column',
            gap: 16,
          }}
        >
          <ChoiceCardV4 kind="hoi-met" enterFrame={T.anTiredStart + 6} frame={f} width={335} compact />
          <ChoiceCardV4 kind="ngoi-nghi" enterFrame={T.benchIconCue} frame={f} width={335} compact />
        </div>
      )}

      {/* Scene 5: 4 custom 2D icons appear softly in the open left sky during closing invitation */}
      {f >= T.closingCutFrame && (
        <div
          style={{
            position: 'absolute',
            left: 84,
            top: 230,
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

// === FULL V4 VIDEO COMPOSITION (22.00s, 1080p, 30fps) ===
export const ConThayTheNaoV4: React.FC = () => {
  const frame = useCurrentFrame();
  const T = TIMELINE_V4;

  return (
    <AbsoluteFill style={{ background: '#FCF8ED', fontFamily: FONT_STACK }}>
      <AnimatedWorldV4 worldFrame={frame} />
      <SubtitleBarV4 worldFrame={frame} />

      {/* Subtle foley SFX connecting visual action */}
      <Sequence from={2} durationInFrames={48}>
        <Audio src={staticFile('audio/sfx-ball-catch.wav')} volume={0.22} />
      </Sequence>
      <Sequence from={T.walkStartFrame} durationInFrames={76}>
        <Audio src={staticFile('audio/sfx-footsteps-sand.wav')} volume={0.06} />
      </Sequence>
      <Sequence from={T.walkToBenchStart} durationInFrames={58}>
        <Audio src={staticFile('audio/sfx-footsteps-sand.wav')} volume={0.05} />
      </Sequence>
      <Sequence from={T.placeBallEnd - 3} durationInFrames={16}>
        <Audio src={staticFile('audio/sfx-ball-place.wav')} volume={0.24} />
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

// === PREVIEW COMPOSITION: From An hugging ball walking toward Cô through "Con muốn ngồi nghỉ một lát." ===
export const PreviewDialogV4: React.FC = () => {
  const localFrame = useCurrentFrame();
  const T = TIMELINE_V4;
  const worldFrame = localFrame + T.previewFrom;

  return (
    <AbsoluteFill style={{ background: '#FCF8ED', fontFamily: FONT_STACK }}>
      <AnimatedWorldV4 worldFrame={worldFrame} />
      <SubtitleBarV4 worldFrame={worldFrame} />

      <Sequence from={T.walkStartFrame - T.previewFrom} durationInFrames={76}>
        <Audio src={staticFile('audio/sfx-footsteps-sand.wav')} volume={0.06} />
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

// === POSE & EXPRESSION SHEET STILL (for deliverable character asset pack!) ===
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
      <div
        style={{
          fontSize: 38,
          fontWeight: 800,
          color: '#243C36',
          marginBottom: 8,
        }}
      >
        Bộ tạo hình, tư thế & biểu cảm nhân vật V4 — “Con thấy thế nào?”
      </div>
      <div style={{ fontSize: 22, color: '#5D6E66', marginBottom: 24 }}>
        An (6 tuổi: lọn tóc vểnh, áo xanh ngọc, giày cam nhạt) · Cô giáo (áo khoác màu mơ, tóc buộc thấp) · Bộ icon đồng nét
      </div>

      <svg width="1812" height="880" viewBox="0 0 1812 880">
        {/* Top row: An's key poses */}
        {[
          { label: 'An · Ôm bóng bước đi', x: 165, props: { armMode: 'hugBall' as const, walkPhase: 0.9, browMood: 'happy' as const, mouthMood: 'happy' as const } },
          { label: 'An · Đáp câu quen', x: 470, props: { armMode: 'hugBall' as const, browMood: 'polite' as const, mouthMood: 'polite' as const, mouthOpen: 0.45 } },
          { label: 'An · Ngừng nghĩ, nhìn bóng', x: 785, props: { armMode: 'hugBall' as const, shoulderDrop: 0.8, headTilt: 8, eyeY: 5.5, browMood: 'think' as const, mouthMood: 'think' as const } },
          { label: 'An · Hơi mệt, muốn nghỉ', x: 1105, props: { armMode: 'hugBall' as const, shoulderDrop: 0.92, eyelidTired: 0.7, showSweat: 0.75, browMood: 'tired' as const, mouthMood: 'tired' as const, mouthOpen: 0.35 } },
        ].map((item) => (
          <g key={item.label}>
            <rect x={item.x - 135} y="16" width="270" height="390" rx="26" fill="#FFFDF7" stroke="#DFD4BC" strokeWidth="2.5" />
            <AnRig x={item.x} y={348} scale={0.95} {...item.props} />
            <text x={item.x} y={390} textAnchor="middle" fill="#3B4F48" fontSize="18" fontWeight="700">
              {item.label}
            </text>
          </g>
        ))}

        {/* Seated together on bench */}
        <g>
          <rect x="1285" y="16" width="510" height="390" rx="26" fill="#FFFDF7" stroke="#DFD4BC" strokeWidth="2.5" />
          <BenchBackV4 x={1540} y={295} scale={0.96} />
          <TeacherRig x={1612} y={338} scale={0.72} seated={1} facing={-0.65} gesture="sitRest" />
          <AnRig x={1458} y={335} scale={0.76} seated={1} armMode="restSeated" browMood="calm" mouthMood="polite" />
          <BallV4 radius={25} cx={1506} cy={322} rotation={24} />
          <text x="1540" y="390" textAnchor="middle" fill="#3B4F48" fontSize="20" fontWeight="700">
            Ngồi nghỉ trên ghế & đặt bóng cạnh chân
          </text>
        </g>

        {/* Bottom row: Teacher's key poses + matching V4 icon set */}
        {[
          { label: 'Cô giáo · Hỏi thăm', x: 225, props: { leanForward: 0.9, gesture: 'ask' as const, mouthOpen: 0.45 } },
          { label: 'Cô giáo · Lắng nghe', x: 565, props: { leanForward: 0.4, gesture: 'listen' as const } },
          { label: 'Cô giáo · Chỉ chiếc ghế', x: 920, props: { leanForward: 0.3, gesture: 'pointBench' as const, pointProgress: 1, facing: -0.6 } },
        ].map((item) => (
          <g key={item.label}>
            <rect x={item.x - 150} y="434" width="300" height="430" rx="26" fill="#FFFDF7" stroke="#DFD4BC" strokeWidth="2.5" />
            <TeacherRig x={item.x} y={810} scale={0.82} {...item.props} />
            <text x={item.x} y={848} textAnchor="middle" fill="#3B4F48" fontSize="20" fontWeight="700">
              {item.label}
            </text>
          </g>
        ))}

        {/* Matching V4 Icon Set card */}
        <g>
          <rect x="1115" y="434" width="680" height="430" rx="26" fill="#FFFDF7" stroke="#DFD4BC" strokeWidth="2.5" />
          <text x="1455" y="484" textAnchor="middle" fill="#243C36" fontSize="24" fontWeight="800">
            Bộ icon 2D đồng nét V4 (dùng chung video & bài đọc)
          </text>
          {(['khoe', 'hoi-met', 'choi-tiep', 'ngoi-nghi', 'nghe-doc'] as IconKindV4[]).map((k, idx) => {
            const col = idx % 3;
            const row = Math.floor(idx / 3);
            const cx = 1235 + col * 220;
            const cy = 580 + row * 155;
            return (
              <g key={k} transform={`translate(${cx - 48} ${cy - 48})`}>
                <rect x="-24" y="-16" width="144" height="128" rx="22" fill={ICON_TINTS_V4[k].bg} stroke={ICON_TINTS_V4[k].border} strokeWidth="2.5" />
                <StoryIconV4 kind={k} size={86} />
                <text x="48" y="102" textAnchor="middle" fill={ICON_TINTS_V4[k].text} fontSize="18" fontWeight="700">
                  {ICON_LABELS_V4[k]}
                </text>
              </g>
            );
          })}
        </g>
      </svg>
    </AbsoluteFill>
  );
};
