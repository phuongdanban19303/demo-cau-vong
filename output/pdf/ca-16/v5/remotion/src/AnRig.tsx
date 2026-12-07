import React from 'react';
import { BallV4, INK } from './PropsAndIcons';
import {
  AN_LIMB_LENGTHS,
  ArmJoints,
  CharacterLegsState,
  LegJoints,
  Vec2,
  evaluateAnStaticStride,
  lerpVec2,
  rotateAround,
  solveTwoBoneIK,
  solveTwoBoneIKWithPole,
} from './motionKinematics';

export interface HeldBallLocal {
  x: number;
  y: number;
  radius: number;
  rotation: number;
}

export interface AnRigProps {
  x: number;
  y: number; // Ground / foot baseline y
  scale?: number;
  /** -1 = facing left, 1 = facing right, 0.35 = soft 3/4 right */
  facing?: number;
  /** Legacy/standalone walk pose phase (used when articulatedLegs is not provided) */
  walkPhase?: number;
  /** 0 = standing, 1 = sitting on bench */
  seated?: number;
  /** Optional explicit bodyDrop override from motionKinematics */
  bodyDropOverride?: number;
  /** Optional explicit torsoLean override from motionKinematics */
  torsoLeanOverride?: number;
  /** Optional explicit cowlickSpring override from motionKinematics */
  cowlickSpringOverride?: number;
  /** 0 = upright energetic, 1 = shoulders relaxed/dropped when tired */
  shoulderDrop?: number;
  /** Degrees head tilt (+ leans gently forward/down, - tilts up) */
  headTilt?: number;
  /** Pupil offset X (-5..+5) and Y (-4..+6, +6 looks down at hugged ball!) */
  eyeX?: number;
  eyeY?: number;
  /** 0 = wide awake, 1 = gently half-lidded tired eyes */
  eyelidTired?: number;
  /** true during brief natural blink */
  blink?: boolean;
  browMood?: 'happy' | 'polite' | 'think' | 'tired' | 'calm';
  mouthMood?: 'happy' | 'polite' | 'think' | 'tired' | 'calm';
  /** 0..1 audio-driven lip-sync opening */
  mouthOpen?: number;
  /** Standalone arm & ball interaction mode (used when articulatedArms is not provided) */
  armMode?: 'catch' | 'hugBall' | 'placeBall' | 'restSeated' | 'idle' | 'holdLeaf';
  /** 0..1 progress for placing ball onto ground beside sneakers */
  placeProgress?: number;
  /** Subtle tiny sheen drop when tired */
  showSweat?: number;
  /** Subtle breathing phase */
  breath?: number;
  /** Articulated 2-bone IK legs from motionKinematics */
  articulatedLegs?: CharacterLegsState;
  /** Articulated 2-bone IK arms from motionKinematics */
  articulatedArms?: { front: ArmJoints; back: ArmJoints };
  /** Exact local ball coordinates when An is holding/lowering the ball */
  heldBallLocal?: HeldBallLocal | null;
}

function renderAnLeg(
  leg: LegJoints,
  skinColor: string,
  shoeDir: number,
  seated: number,
  keyPrefix: string
) {
  const { hip, knee, ankle, footAngle } = leg;
  // White sock occupies lower 36% of shin (knee -> ankle)
  const sockTop = lerpVec2(knee, ankle, 0.62);
  // Subtle knee shadow crease when seated
  const shoeFlip = shoeDir < -0.25 ? -1 : 1;

  return (
    <g key={keyPrefix}>
      {/* Seamless 2-bone thigh + shin (double-pass ink + skin fill -> zero knee seam!) */}
      <path
        d={`M ${hip.x.toFixed(2)} ${hip.y.toFixed(2)} L ${knee.x.toFixed(2)} ${knee.y.toFixed(2)} L ${ankle.x.toFixed(2)} ${ankle.y.toFixed(2)}`}
        fill="none"
        stroke={INK}
        strokeWidth="22.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d={`M ${hip.x.toFixed(2)} ${hip.y.toFixed(2)} L ${knee.x.toFixed(2)} ${knee.y.toFixed(2)} L ${ankle.x.toFixed(2)} ${ankle.y.toFixed(2)}`}
        fill="none"
        stroke={skinColor}
        strokeWidth="17.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Soft rounded knee contour when sitting so knee bend reads clearly at phone size */}
      {seated > 0.25 && (
        <path
          d={`M ${(knee.x - 6).toFixed(2)} ${(knee.y - 3).toFixed(2)} Q ${knee.x.toFixed(2)} ${(knee.y + 4).toFixed(2)} ${(knee.x + 6).toFixed(2)} ${(knee.y - 3).toFixed(2)}`}
          fill="none"
          stroke="#D7A17D"
          strokeWidth="2.1"
          strokeLinecap="round"
          opacity={seated * 0.65}
        />
      )}

      {/* White sock along lower shin (stays 100% locked to ankle!) */}
      <path
        d={`M ${sockTop.x.toFixed(2)} ${sockTop.y.toFixed(2)} L ${ankle.x.toFixed(2)} ${ankle.y.toFixed(2)}`}
        fill="none"
        stroke={INK}
        strokeWidth="23.4"
        strokeLinecap="butt"
      />
      <path
        d={`M ${sockTop.x.toFixed(2)} ${sockTop.y.toFixed(2)} L ${ankle.x.toFixed(2)} ${ankle.y.toFixed(2)}`}
        fill="none"
        stroke="#FFFDF7"
        strokeWidth="18.4"
        strokeLinecap="butt"
      />
      {/* Crisp sock top rim */}
      <circle cx={sockTop.x} cy={sockTop.y} r="8.6" fill="#FFFDF7" />
      <line
        x1={sockTop.x - 9}
        y1={sockTop.y}
        x2={sockTop.x + 9}
        y2={sockTop.y}
        stroke={INK}
        strokeWidth="2.2"
        strokeLinecap="round"
      />

      {/* Light-orange sneaker anchored at ankle, sole bottom at y = +11 */}
      <g
        transform={`translate(${ankle.x.toFixed(2)} ${ankle.y.toFixed(2)}) rotate(${footAngle.toFixed(2)}) scale(${shoeFlip} 1)`}
      >
        <path
          d="M-13 -3 C-13 -9 -3 -10 11 -7 C21 -5 24 0 23 6 C22 10 16 11 -9 11 C-15 11 -16 4 -13 -3 Z"
          fill="#F3A876"
          stroke={INK}
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
        <path d="M-12 7 H22" stroke="#FAF2DA" strokeWidth="4" strokeLinecap="round" />
        <path d="M11 -4 C17 -3 21 1 21 5 H10 Z" fill="#FAF2DA" />
        <line
          x1="-1"
          y1="-5"
          x2="5"
          y2="-3"
          stroke="#FFFDF7"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </g>
    </g>
  );
}

function renderAnShortsCuff(hip: Vec2, knee: Vec2, fillColor: string, keyPrefix: string) {
  // Shorts leg covers upper 56% of hip->knee segment so shorts move continuously across stand, walk & sit!
  const cuffEnd = lerpVec2(hip, knee, 0.58);
  return (
    <g key={keyPrefix}>
      <path
        d={`M ${hip.x.toFixed(2)} ${hip.y.toFixed(2)} L ${cuffEnd.x.toFixed(2)} ${cuffEnd.y.toFixed(2)}`}
        fill="none"
        stroke={INK}
        strokeWidth="33"
        strokeLinecap="round"
      />
      <path
        d={`M ${hip.x.toFixed(2)} ${hip.y.toFixed(2)} L ${cuffEnd.x.toFixed(2)} ${cuffEnd.y.toFixed(2)}`}
        fill="none"
        stroke={fillColor}
        strokeWidth="27.6"
        strokeLinecap="round"
      />
    </g>
  );
}

function renderAnArm(
  arm: ArmJoints,
  skinColor: string,
  sleeveColor: string,
  isFront: boolean,
  showLeaf = false
) {
  const { shoulder, elbow, wrist, handAngle, handOpen } = arm;
  // Sleeve extends 46% along shoulder -> elbow
  const sleeveEnd = lerpVec2(shoulder, elbow, 0.46);
  const dx = elbow.x - shoulder.x;
  const dy = elbow.y - shoulder.y;
  const len = Math.max(0.01, Math.hypot(dx, dy));
  const nx = (-dy / len) * 10.5;
  const ny = (dx / len) * 10.5;

  return (
    <g>
      {/* Seamless 2-bone upper arm + forearm */}
      <path
        d={`M ${shoulder.x.toFixed(2)} ${shoulder.y.toFixed(2)} L ${elbow.x.toFixed(2)} ${elbow.y.toFixed(2)} L ${wrist.x.toFixed(2)} ${wrist.y.toFixed(2)}`}
        fill="none"
        stroke={INK}
        strokeWidth="20.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d={`M ${shoulder.x.toFixed(2)} ${shoulder.y.toFixed(2)} L ${elbow.x.toFixed(2)} ${elbow.y.toFixed(2)} L ${wrist.x.toFixed(2)} ${wrist.y.toFixed(2)}`}
        fill="none"
        stroke={skinColor}
        strokeWidth="15.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Short jade-teal polo sleeve anchored smoothly at shoulder along upper-arm direction */}
      <path
        d={`M ${shoulder.x.toFixed(2)} ${shoulder.y.toFixed(2)} L ${sleeveEnd.x.toFixed(2)} ${sleeveEnd.y.toFixed(2)}`}
        fill="none"
        stroke={INK}
        strokeWidth="28.4"
        strokeLinecap="round"
      />
      <path
        d={`M ${shoulder.x.toFixed(2)} ${shoulder.y.toFixed(2)} L ${sleeveEnd.x.toFixed(2)} ${sleeveEnd.y.toFixed(2)}`}
        fill="none"
        stroke={sleeveColor}
        strokeWidth="23.2"
        strokeLinecap="round"
      />
      {/* Cream sleeve cuff trim */}
      <line
        x1={(sleeveEnd.x - nx).toFixed(2)}
        y1={(sleeveEnd.y - ny).toFixed(2)}
        x2={(sleeveEnd.x + nx).toFixed(2)}
        y2={(sleeveEnd.y + ny).toFixed(2)}
        stroke="#FAF2DA"
        strokeWidth="4.2"
        strokeLinecap="round"
      />

      {/* Optional cute green leaf held naturally in hand (Practice Step 3: walk home) */}
      {showLeaf && (
        <g
          transform={`translate(${(wrist.x + 4).toFixed(2)} ${(wrist.y - 2).toFixed(2)}) rotate(-26)`}
        >
          <path d="M-2 3 L4 -4" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
          <path
            d="M3 -3 C9 -20 26 -22 30 -13 C24 0 11 6 3 -3 Z"
            fill="#8EBD9E"
            stroke={INK}
            strokeWidth="2.3"
            strokeLinejoin="round"
          />
          <path
            d="M7 -5 Q16 -12 24 -12"
            stroke="#5E8F72"
            strokeWidth="1.6"
            fill="none"
            strokeLinecap="round"
          />
        </g>
      )}

      {/* Soft rounded child hand connected cleanly at wrist */}
      <g
        transform={`translate(${wrist.x.toFixed(2)} ${wrist.y.toFixed(2)}) rotate(${handAngle.toFixed(2)})`}
      >
        {handOpen > 0.55 ? (
          <>
            <ellipse
              cx="4"
              cy="0"
              rx="10.2"
              ry="8.2"
              fill={skinColor}
              stroke={INK}
              strokeWidth="2.5"
            />
            <path
              d={`M 3 ${isFront ? -6 : 6} Q 8 ${isFront ? -12 : 12} 12 ${isFront ? -8 : 8}`}
              fill={skinColor}
              stroke={INK}
              strokeWidth="2.3"
              strokeLinecap="round"
            />
          </>
        ) : (
          <ellipse
            cx="3"
            cy="0"
            rx="9.4"
            ry="8.4"
            fill={skinColor}
            stroke={INK}
            strokeWidth="2.5"
          />
        )}
      </g>
    </g>
  );
}

/**
 * Articulated modern 2D picture-book rig for An (~6 years old).
 * Matches character-turnaround-v4.jpg with seamless 2-bone IK limbs and continuous stand-to-sit geometry.
 */
export const AnRig: React.FC<AnRigProps> = ({
  x,
  y,
  scale = 1,
  facing = 1,
  walkPhase = 0,
  seated = 0,
  bodyDropOverride,
  torsoLeanOverride,
  cowlickSpringOverride,
  shoulderDrop = 0,
  headTilt = 0,
  eyeX = 1.5,
  eyeY = 0,
  eyelidTired = 0,
  blink = false,
  browMood = 'calm',
  mouthMood = 'calm',
  mouthOpen = 0,
  armMode = 'idle',
  placeProgress = 0,
  showSweat = 0,
  breath = 0,
  articulatedLegs,
  articulatedArms,
  heldBallLocal,
}) => {
  // Compute standalone defaults if articulatedLegs / articulatedArms are not passed (e.g. PoseSheetV4 or Practice Stills)
  const standaloneStride =
    !articulatedLegs && Math.abs(walkPhase) > 0.001 && seated < 0.2
      ? evaluateAnStaticStride(x, y, scale, 21, 7)
      : null;

  const bodyDrop =
    bodyDropOverride ??
    (standaloneStride
      ? standaloneStride.bodyDrop + shoulderDrop * 3
      : seated * 10 + shoulderDrop * 2.5 + Math.sin(breath) * 1.1);

  const torsoLean =
    torsoLeanOverride ?? shoulderDrop * 3.2 + (armMode === 'placeBall' ? placeProgress * 36 : 0);

  const cowlickSpring =
    cowlickSpringOverride ??
    (Math.abs(walkPhase) > 0.001 && seated < 0.2
      ? Math.sin(walkPhase * 2) * 5
      : Math.sin(breath * 1.2) * 2.2 - shoulderDrop * 5.5);

  const hipY = AN_LIMB_LENGTHS.hipBaseY + bodyDrop;
  const hipPivot: Vec2 = { x: 0, y: hipY };

  // Fallback articulated legs for standalone Stills/PoseSheet
  const legs: CharacterLegsState =
    articulatedLegs ??
    standaloneStride?.legs ??
    (() => {
      const sitT = seated;
      const lHip: Vec2 = { x: -13.5, y: hipY };
      const rHip: Vec2 = { x: 13.5, y: hipY };
      const kneeDir: 1 | -1 = facing >= 0 ? -1 : 1;
      const lStand = solveTwoBoneIK(
        lHip,
        { x: -13.5, y: -AN_LIMB_LENGTHS.footHeight },
        AN_LIMB_LENGTHS.thigh,
        AN_LIMB_LENGTHS.shin,
        kneeDir
      );
      const rStand = solveTwoBoneIK(
        rHip,
        { x: 13.5, y: -AN_LIMB_LENGTHS.footHeight },
        AN_LIMB_LENGTHS.thigh,
        AN_LIMB_LENGTHS.shin,
        kneeDir
      );
      const lKnee = lerpVec2(lStand.mid, { x: -23, y: -53 }, sitT);
      const rKnee = lerpVec2(rStand.mid, { x: 21, y: -53 }, sitT);
      const lAnkle = lerpVec2(lStand.end, { x: -24, y: -14 }, sitT);
      const rAnkle = lerpVec2(rStand.end, { x: 22, y: -14 }, sitT);
      return {
        left: {
          hip: lHip,
          knee: lKnee,
          ankle: lAnkle,
          footAngle: 0,
          worldSole: { x: x + lAnkle.x * scale, y: y + (lAnkle.y + 11) * scale },
          planted: true,
        },
        right: {
          hip: rHip,
          knee: rKnee,
          ankle: rAnkle,
          footAngle: 0,
          worldSole: { x: x + rAnkle.x * scale, y: y + (rAnkle.y + 11) * scale },
          planted: true,
        },
      };
    })();

  // Fallback articulated arms & ball for standalone Stills/PoseSheet
  const defaultFrontShoulder = rotateAround(
    { x: -26, y: -156 + bodyDrop + shoulderDrop * 4.5 },
    hipPivot,
    torsoLean
  );
  const defaultBackShoulder = rotateAround(
    { x: 24, y: -156 + bodyDrop + shoulderDrop * 4.5 },
    hipPivot,
    torsoLean
  );

  const fallbackShowBall =
    heldBallLocal === undefined && (armMode === 'hugBall' || armMode === 'placeBall');
  const fallbackBallPos: HeldBallLocal | null = fallbackShowBall
    ? {
        x: armMode === 'placeBall' ? 20 + placeProgress * 36 : 18 + shoulderDrop * 1.5,
        y:
          armMode === 'placeBall'
            ? -134 + bodyDrop + placeProgress * 96
            : -135 + bodyDrop + shoulderDrop * 5,
        radius: 34,
        rotation: -18 + placeProgress * 42,
      }
    : null;

  const activeBall = heldBallLocal !== undefined ? heldBallLocal : fallbackBallPos;

  const arms: { front: ArmJoints; back: ArmJoints } =
    articulatedArms ??
    (() => {
      let fTarget: Vec2 = { x: -28, y: -88 + bodyDrop };
      let bTarget: Vec2 = { x: 28, y: -90 + bodyDrop };
      let fOpen = 0.25;
      let bOpen = 0.25;

      if (armMode === 'hugBall' && activeBall) {
        fTarget = { x: activeBall.x - 4, y: activeBall.y + 6 };
        bTarget = { x: activeBall.x + 24, y: activeBall.y + 18 };
      } else if (armMode === 'placeBall' && activeBall) {
        fTarget = { x: activeBall.x - 12, y: activeBall.y - 12 };
        bTarget = { x: activeBall.x + 12, y: activeBall.y - 14 };
      } else if (armMode === 'restSeated') {
        fTarget = { x: -20, y: -68 };
        bTarget = { x: 20, y: -68 };
      } else if (armMode === 'catch') {
        fTarget = { x: -52, y: -136 + bodyDrop };
        bTarget = { x: -20, y: -138 + bodyDrop };
        fOpen = 0.85;
        bOpen = 0.85;
      } else if (armMode === 'holdLeaf') {
        fTarget = { x: -28, y: -79 + bodyDrop };
        bTarget = { x: 46, y: -92 + bodyDrop };
        fOpen = 0.2;
        bOpen = 0.3;
      }

      const fIK = solveTwoBoneIKWithPole(
        defaultFrontShoulder,
        fTarget,
        AN_LIMB_LENGTHS.upperArm,
        AN_LIMB_LENGTHS.forearm,
        { x: defaultFrontShoulder.x - 36, y: defaultFrontShoulder.y + 115 }
      );
      const bIK = solveTwoBoneIKWithPole(
        defaultBackShoulder,
        bTarget,
        AN_LIMB_LENGTHS.upperArm,
        AN_LIMB_LENGTHS.forearm,
        { x: defaultBackShoulder.x + 12, y: defaultBackShoulder.y + 125 }
      );
      return {
        front: {
          shoulder: fIK.root,
          elbow: fIK.mid,
          wrist: fIK.end,
          handAngle: (Math.atan2(fIK.end.y - fIK.mid.y, fIK.end.x - fIK.mid.x) * 180) / Math.PI,
          handOpen: fOpen,
        },
        back: {
          shoulder: bIK.root,
          elbow: bIK.mid,
          wrist: bIK.end,
          handAngle: (Math.atan2(bIK.end.y - bIK.mid.y, bIK.end.x - bIK.mid.x) * 180) / Math.PI,
          handOpen: bOpen,
        },
      };
    })();

  // Slight 3/4 horizontal eye/nose shift based on facing
  const faceShift = facing * 6;

  const leftBrowPath =
    browMood === 'tired'
      ? 'M-25 -15 Q-17 -19 -10 -14'
      : browMood === 'think'
        ? 'M-25 -16 Q-17 -20 -10 -17'
        : browMood === 'happy'
          ? 'M-25 -18 Q-17 -23 -10 -18'
          : 'M-25 -16 Q-17 -20 -10 -16';
  const rightBrowPath =
    browMood === 'tired'
      ? 'M10 -14 Q17 -19 25 -15'
      : browMood === 'think'
        ? 'M10 -19 Q17 -23 25 -18'
        : browMood === 'happy'
          ? 'M10 -18 Q17 -23 25 -18'
          : 'M10 -16 Q17 -20 25 -16';

  const gradSuffix = `${Math.round(x)}_${Math.round(y)}`;

  return (
    <g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${scale})`}>
      <defs>
        <radialGradient id={`anSkinGrad_${gradSuffix}`} cx="42%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#FCDAC0" />
          <stop offset="80%" stopColor="#F7C9A5" />
          <stop offset="100%" stopColor="#ECBA94" />
        </radialGradient>
        <linearGradient id={`anShirtGrad_${gradSuffix}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#58C3B0" />
          <stop offset="100%" stopColor="#43A694" />
        </linearGradient>
      </defs>

      {/* Soft ground shadow when standing/walking; subtle bench seat contact shadow when seated */}
      {seated < 0.85 && (
        <ellipse
          cx="0"
          cy="4"
          rx={44 - seated * 10}
          ry="10"
          fill="#8E967E"
          opacity={0.26 * (1 - seated)}
        />
      )}
      {seated > 0.2 && (
        <ellipse cx="0" cy={hipY + 21} rx={38} ry="8.5" fill="#7D5436" opacity={0.26 * seated} />
      )}

      {/* === BACK ARM (behind torso when standing/holding ball; rendered in front of torso when resting on lap) === */}
      {(activeBall || seated <= 0.35) &&
        renderAnArm(arms.back, '#F4C39D', '#43A694', false, armMode === 'holdLeaf')}

      {/* === ARTICULATED LEGS & LIGHT-ORANGE SNEAKERS (Zero binary swap!) === */}
      {renderAnLeg(legs.left, '#F5C5A0', facing, seated, 'an-left-leg')}
      {renderAnLeg(legs.right, '#F7CAA6', facing, seated, 'an-right-leg')}

      {/* Articulated shorts cuffs following thigh angles smoothly across stand, walk & sit */}
      {renderAnShortsCuff(legs.left.hip, legs.left.knee, '#4F6276', 'an-shorts-l')}
      {renderAnShortsCuff(legs.right.hip, legs.right.knee, '#566A7F', 'an-shorts-r')}

      {/* === UPPER BODY (SHORTS WAISTBAND, JADE-TEAL POLO, NECK, HEAD) === */}
      <g
        transform={`translate(0 ${bodyDrop.toFixed(2)}) rotate(${torsoLean.toFixed(2)} 0 ${AN_LIMB_LENGTHS.hipBaseY})`}
      >
        {/* Shorts pelvis core seamlessly bridging both thigh cuffs */}
        <path
          d={`M-33 -108 H33 C36 -94 35 -78 30 -72 H-30 C-35 -78 -36 -94 -33 -108 Z`}
          fill="#566A7F"
          stroke={INK}
          strokeWidth="2.6"
          strokeLinejoin="round"
        />

        {/* Rounded soft jade-teal polo shirt (#4BB5A2) */}
        <path
          d={`M-32 -172 C-20 ${-184 + shoulderDrop * 5} 20 ${-184 + shoulderDrop * 5} 32 -172 C42 -152 40 -122 36 -102 C14 -96 -14 -96 -36 -102 C-40 -122 -42 -152 -32 -172 Z`}
          fill={`url(#anShirtGrad_${gradSuffix})`}
          stroke={INK}
          strokeWidth="2.7"
          strokeLinejoin="round"
        />

        {/* Cream polo collar & short placket */}
        <path
          d={`M-14 ${-179 + shoulderDrop * 4} L0 ${-164 + shoulderDrop * 4} L14 ${-179 + shoulderDrop * 4}`}
          fill="none"
          stroke={INK}
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <path
          d={`M-16 ${-180 + shoulderDrop * 4} L-19 ${-165 + shoulderDrop * 4} L-3 ${-161 + shoulderDrop * 4} L0 ${-170 + shoulderDrop * 4} Z`}
          fill="#FAF2DA"
          stroke={INK}
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <path
          d={`M16 ${-180 + shoulderDrop * 4} L19 ${-165 + shoulderDrop * 4} L3 ${-161 + shoulderDrop * 4} L0 ${-170 + shoulderDrop * 4} Z`}
          fill="#FAF2DA"
          stroke={INK}
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <rect
          x="-3.5"
          y={-166 + shoulderDrop * 4}
          width="7"
          height="16"
          rx="3"
          fill="#FAF2DA"
          stroke={INK}
          strokeWidth="2.1"
        />

        {/* Neck */}
        <rect
          x="-11"
          y={-194 + shoulderDrop * 4}
          width="22"
          height="19"
          rx="9"
          fill="#F0BE99"
          stroke={INK}
          strokeWidth="2.4"
        />

        {/* === HEAD WITH SIGNATURE PLAYFUL COWLICK === */}
        <g
          transform={`translate(0 ${(-234 + shoulderDrop * 5).toFixed(2)}) rotate(${headTilt.toFixed(2)})`}
        >
          <circle cx="-46" cy="4" r="10.5" fill="#F7C9A5" stroke={INK} strokeWidth="2.6" />
          <circle cx="46" cy="4" r="10.5" fill="#F7C9A5" stroke={INK} strokeWidth="2.6" />
          <path
            d="M-48 2 Q-45 5 -47 8"
            stroke="#D39C79"
            strokeWidth="2"
            fill="none"
            strokeLinecap="round"
          />
          <path
            d="M48 2 Q45 5 47 8"
            stroke="#D39C79"
            strokeWidth="2"
            fill="none"
            strokeLinecap="round"
          />

          <ellipse
            cx="0"
            cy="0"
            rx="46"
            ry="44"
            fill={`url(#anSkinGrad_${gradSuffix})`}
            stroke={INK}
            strokeWidth="2.8"
          />

          <path
            d="M-47 -2 C-50 -36 -26 -54 2 -52 C32 -52 50 -32 47 -2 C41 -14 34 -24 22 -26 C18 -14 6 -16 -2 -24 C-10 -14 -24 -14 -32 -22 C-37 -14 -42 -8 -47 -2 Z"
            fill="#54392C"
            stroke={INK}
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <path
            d="M-24 -38 Q0 -44 22 -36"
            stroke="#735343"
            strokeWidth="4"
            strokeLinecap="round"
            fill="none"
            opacity="0.55"
          />
          <g transform={`translate(6 -49) rotate(${cowlickSpring.toFixed(2)})`}>
            <path
              d="M-4 3 C-6 -14 4 -25 17 -24 C10 -17 11 -7 12 2 Z"
              fill="#54392C"
              stroke={INK}
              strokeWidth="2.6"
              strokeLinejoin="round"
            />
          </g>

          <g transform={`translate(${faceShift.toFixed(2)} 4)`}>
            <ellipse cx="-24" cy="11" rx="8.5" ry="5.2" fill="#F2A28D" opacity="0.68" />
            <ellipse cx="22" cy="11" rx="8.5" ry="5.2" fill="#F2A28D" opacity="0.68" />

            <path
              d={leftBrowPath}
              stroke="#4D3327"
              strokeWidth="2.8"
              fill="none"
              strokeLinecap="round"
            />
            <path
              d={rightBrowPath}
              stroke="#4D3327"
              strokeWidth="2.8"
              fill="none"
              strokeLinecap="round"
            />

            {[-17, 17].map((ex) => (
              <g key={ex} transform={`translate(${ex} 0)`}>
                {blink ? (
                  <path
                    d="M-6 1 Q0 5 6 1"
                    stroke={INK}
                    strokeWidth="2.8"
                    fill="none"
                    strokeLinecap="round"
                  />
                ) : (
                  <>
                    <ellipse
                      cx="0"
                      cy="0"
                      rx="6.5"
                      ry="7.2"
                      fill="#FFFDF9"
                      stroke={INK}
                      strokeWidth="2"
                    />
                    <circle cx={eyeX * 0.7} cy={eyeY * 0.75} r="4.5" fill="#3C2920" />
                    <circle cx={eyeX * 0.7 - 1.5} cy={eyeY * 0.75 - 1.7} r="1.7" fill="#FFFFFF" />
                    {eyelidTired > 0.05 && (
                      <path
                        d={`M-7.5 ${-8 + eyelidTired * 7} Q0 ${-6 + eyelidTired * 8} 7.5 ${-8 + eyelidTired * 7} L7.5 -9 L-7.5 -9 Z`}
                        fill="#F7C9A5"
                      />
                    )}
                    {eyelidTired > 0.15 && (
                      <path
                        d={`M-6.8 ${-8 + eyelidTired * 7.2} Q0 ${-6 + eyelidTired * 8} 6.8 ${-8 + eyelidTired * 7.2}`}
                        stroke={INK}
                        strokeWidth="2.5"
                        fill="none"
                        strokeLinecap="round"
                      />
                    )}
                  </>
                )}
              </g>
            ))}

            <path
              d="M-1.5 9 Q1 12 3 9.5"
              stroke="#B67E5D"
              strokeWidth="2.2"
              fill="none"
              strokeLinecap="round"
            />

            {mouthOpen > 0.08 ? (
              <g transform="translate(0 19)">
                <path
                  d={`M${-7 - mouthOpen * 2.5} ${-1} Q0 ${2 + mouthOpen * 9} ${7 + mouthOpen * 2.5} ${-1} Q0 ${-2 + mouthOpen * 2} ${-7 - mouthOpen * 2.5} ${-1} Z`}
                  fill="#B45D53"
                  stroke={INK}
                  strokeWidth="2.2"
                  strokeLinejoin="round"
                />
                <ellipse
                  cx="0"
                  cy={1.2 + mouthOpen * 2.4}
                  rx={3.5 + mouthOpen * 1.4}
                  ry={1.2 + mouthOpen * 1.1}
                  fill="#E89389"
                />
              </g>
            ) : mouthMood === 'happy' ? (
              <path
                d="M-10 17 Q0 27 10 17"
                stroke={INK}
                strokeWidth="2.8"
                fill="#D97B72"
                strokeLinecap="round"
              />
            ) : mouthMood === 'polite' || mouthMood === 'calm' ? (
              <path
                d="M-8 19 Q0 24.5 8 19"
                stroke={INK}
                strokeWidth="2.6"
                fill="none"
                strokeLinecap="round"
              />
            ) : mouthMood === 'think' ? (
              <path
                d="M-5 20 Q1 19 6 20.5"
                stroke={INK}
                strokeWidth="2.5"
                fill="none"
                strokeLinecap="round"
              />
            ) : (
              <path
                d="M-6 21.5 Q0 18.8 6 21.5"
                stroke={INK}
                strokeWidth="2.5"
                fill="none"
                strokeLinecap="round"
              />
            )}

            {showSweat > 0.05 && (
              <path
                d="M-36 -10 C-36 -10 -31 -3 -31 0.5 C-31 3 -33.2 5 -36 5 C-38.8 5 -41 3 -41 0.5 C-41 -3 -36 -10 -36 -10 Z"
                fill="#C7E3EE"
                stroke={INK}
                strokeWidth="1.9"
                opacity={showSweat}
              />
            )}
          </g>
        </g>
      </g>

      {/* === HELD BALL (sandwiched cleanly between An's chest/back arm and front arm!) === */}
      {activeBall && (
        <BallV4
          radius={activeBall.radius}
          cx={activeBall.x}
          cy={activeBall.y}
          rotation={activeBall.rotation}
        />
      )}

      {/* === FRONT ARTICULATED ARM (plus back arm when seated at rest so both hands rest visibly on lap!) === */}
      {!activeBall &&
        seated > 0.35 &&
        renderAnArm(arms.back, '#F4C39D', '#43A694', false, armMode === 'holdLeaf')}
      {renderAnArm(arms.front, '#F7CAA6', '#4BB5A2', true)}
    </g>
  );
};
