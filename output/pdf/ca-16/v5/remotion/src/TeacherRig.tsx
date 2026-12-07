import React from 'react';
import { INK } from './PropsAndIcons';
import {
  ArmJoints,
  CharacterLegsState,
  LegJoints,
  TEACHER_LIMB_LENGTHS,
  Vec2,
  lerpVec2,
  rotateAround,
  solveTwoBoneIK,
} from './motionKinematics';

export interface TeacherRigProps {
  x: number;
  y: number; // Ground baseline y
  scale?: number;
  /** -1 = facing left toward An, 0 = front, +1 = facing right */
  facing?: number;
  walkPhase?: number;
  /** 0 = standing, 1 = seated comfortably on bench */
  seated?: number;
  /** Optional explicit bodyDrop override from motionKinematics */
  bodyDropOverride?: number;
  /** Optional explicit torsoRotate override from motionKinematics */
  torsoRotateOverride?: number;
  /** Optional explicit bunSway override from motionKinematics */
  bunSwayOverride?: number;
  /** 0..1 gentle forward lean toward An when asking */
  leanForward?: number;
  /** Head tilt in degrees */
  headTilt?: number;
  /** Pupil gaze offset */
  eyeX?: number;
  eyeY?: number;
  blink?: boolean;
  /** 0..1 audio-driven lip-sync opening */
  mouthOpen?: number;
  /** Standalone gesture (used when articulatedArms is not provided) */
  gesture?: 'relaxed' | 'ask' | 'listen' | 'pointBench' | 'sitRest';
  /** 0..1 progress of pointing gesture toward bench on the right */
  pointProgress?: number;
  breath?: number;
  /** Articulated 2-bone IK legs from motionKinematics */
  articulatedLegs?: CharacterLegsState;
  /** Articulated 2-bone IK arms from motionKinematics */
  articulatedArms?: { left: ArmJoints; right: ArmJoints };
}

function renderTeacherLeg(
  leg: LegJoints,
  trouserColor: string,
  shoeDir: number,
  seated: number,
  keyPrefix: string
) {
  const { hip, knee, ankle, footAngle } = leg;
  // Trouser cuff stops just above ankle so a warm hint of ankle meets the flat shoe
  const cuffEnd = lerpVec2(knee, ankle, 0.9);
  const shoeFlip = shoeDir > 0.25 ? -1 : 1;

  return (
    <g key={keyPrefix}>
      {/* Warm ankle peek */}
      <line
        x1={cuffEnd.x.toFixed(2)}
        y1={cuffEnd.y.toFixed(2)}
        x2={ankle.x.toFixed(2)}
        y2={ankle.y.toFixed(2)}
        stroke="#F3C5A3"
        strokeWidth="15"
        strokeLinecap="round"
      />

      {/* Seamless 2-bone sage-slate trousers (double-pass ink + fill -> smooth knee bend!) */}
      <path
        d={`M ${hip.x.toFixed(2)} ${hip.y.toFixed(2)} L ${knee.x.toFixed(2)} ${knee.y.toFixed(2)} L ${cuffEnd.x.toFixed(2)} ${cuffEnd.y.toFixed(2)}`}
        fill="none"
        stroke={INK}
        strokeWidth="31.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d={`M ${hip.x.toFixed(2)} ${hip.y.toFixed(2)} L ${knee.x.toFixed(2)} ${knee.y.toFixed(2)} L ${cuffEnd.x.toFixed(2)} ${cuffEnd.y.toFixed(2)}`}
        fill="none"
        stroke={trouserColor}
        strokeWidth="26"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Gentle fabric fold & knee highlight when sitting so bent knees read clearly */}
      {seated > 0.2 && (
        <>
          <path
            d={`M ${(knee.x - 9).toFixed(2)} ${(knee.y - 3).toFixed(2)} Q ${knee.x.toFixed(2)} ${(knee.y + 5).toFixed(2)} ${(knee.x + 9).toFixed(2)} ${(knee.y - 3).toFixed(2)}`}
            fill="none"
            stroke="#596E66"
            strokeWidth="2.4"
            strokeLinecap="round"
            opacity={seated * 0.72}
          />
          <ellipse
            cx={knee.x}
            cy={knee.y - 4}
            rx="7"
            ry="3.5"
            fill="#8EA59D"
            opacity={seated * 0.35}
          />
        </>
      )}

      {/* Warm brown flat shoe anchored cleanly at ankle (sole bottom at y = +13) */}
      <g
        transform={`translate(${ankle.x.toFixed(2)} ${ankle.y.toFixed(2)}) rotate(${footAngle.toFixed(2)}) scale(${shoeFlip} 1)`}
      >
        <path
          d="M-23 3 C-23 -4 -9 -6 10 -4 C18 -3 21 3 19 9 C17 13 -17 14 -23 8 Z"
          fill="#9B6F52"
          stroke={INK}
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
        <path
          d="M-12 -1 Q-2 2 8 -1"
          stroke="#7A5238"
          strokeWidth="1.9"
          fill="none"
          strokeLinecap="round"
        />
      </g>
    </g>
  );
}

function renderTeacherArm(arm: ArmJoints, cardiganColor: string, isLeft: boolean) {
  const { shoulder, elbow, wrist, handAngle, handOpen } = arm;
  // Cardigan cuff sits ~90% down forearm
  const cuffPos = lerpVec2(elbow, wrist, 0.88);
  const dx = wrist.x - elbow.x;
  const dy = wrist.y - elbow.y;
  const len = Math.max(0.01, Math.hypot(dx, dy));
  const nx = (-dy / len) * 9.5;
  const ny = (dx / len) * 9.5;

  return (
    <g>
      {/* Seamless 2-bone cardigan arm (shoulder -> elbow -> cuff) */}
      <path
        d={`M ${shoulder.x.toFixed(2)} ${shoulder.y.toFixed(2)} L ${elbow.x.toFixed(2)} ${elbow.y.toFixed(2)} L ${cuffPos.x.toFixed(2)} ${cuffPos.y.toFixed(2)}`}
        fill="none"
        stroke={INK}
        strokeWidth="27.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d={`M ${shoulder.x.toFixed(2)} ${shoulder.y.toFixed(2)} L ${elbow.x.toFixed(2)} ${elbow.y.toFixed(2)} L ${cuffPos.x.toFixed(2)} ${cuffPos.y.toFixed(2)}`}
        fill="none"
        stroke={cardiganColor}
        strokeWidth="21.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Knit cardigan cuff rib line */}
      <line
        x1={(cuffPos.x - nx).toFixed(2)}
        y1={(cuffPos.y - ny).toFixed(2)}
        x2={(cuffPos.x + nx).toFixed(2)}
        y2={(cuffPos.y + ny).toFixed(2)}
        stroke="#C88459"
        strokeWidth="2.4"
        strokeLinecap="round"
      />

      {/* Soft connected hand oriented smoothly at wrist */}
      <g
        transform={`translate(${wrist.x.toFixed(2)} ${wrist.y.toFixed(2)}) rotate(${handAngle.toFixed(2)})`}
      >
        {handOpen > 0.55 ? (
          /* Soft inviting open palm with gentle curved fingers (never stiff or pointed!) */
          <>
            <path
              d={`M -4 -7 C 4 -9 14 -6 19 -1 C 21 2 18 6 12 7 C 5 8 -3 7 -5 3 Z`}
              fill="#FAD2B3"
              stroke={INK}
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            {/* Soft thumb curve */}
            <path
              d={`M -1 ${isLeft ? 5 : -5} Q 5 ${isLeft ? 11 : -11} 10 ${isLeft ? 7 : -7}`}
              fill="#FAD2B3"
              stroke={INK}
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </>
        ) : (
          <ellipse cx="2" cy="0" rx="10.2" ry="8.4" fill="#FAD2B3" stroke={INK} strokeWidth="2.4" />
        )}
      </g>
    </g>
  );
}

/**
 * Articulated modern 2D picture-book rig for Cô giáo.
 * Matches character-turnaround-v4.jpg with seamless 2-bone IK limbs, continuous stand-to-sit, and soft gestures.
 */
export const TeacherRig: React.FC<TeacherRigProps> = ({
  x,
  y,
  scale = 1,
  facing = -1,
  walkPhase = 0,
  seated = 0,
  bodyDropOverride,
  torsoRotateOverride,
  bunSwayOverride,
  leanForward = 0,
  headTilt = 0,
  eyeX = -2,
  eyeY = 1,
  blink = false,
  mouthOpen = 0,
  gesture = 'relaxed',
  pointProgress = 0,
  breath = 0,
  articulatedLegs,
  articulatedArms,
}) => {
  const isWalking = !articulatedLegs && Math.abs(walkPhase) > 0.001 && seated < 0.2;
  const walkSin = isWalking ? Math.sin(walkPhase) : 0;
  const walkBob = isWalking ? Math.abs(Math.sin(walkPhase)) * -4 : Math.sin(breath) * 1.1;

  const bodyDrop = bodyDropOverride ?? seated * 92.5 + walkBob;
  const torsoRotate = torsoRotateOverride ?? (facing < 0 ? -leanForward * 10 : leanForward * 8);
  const bunSway = bunSwayOverride ?? Math.sin(breath * 1.1) * 1.8 + (isWalking ? walkSin * 3.5 : 0);

  const hipY = TEACHER_LIMB_LENGTHS.hipBaseY + bodyDrop;
  const hipPivot: Vec2 = { x: 0, y: hipY };
  const faceShift = facing * 7;

  // Fallback articulated legs for standalone Stills/PoseSheet
  const legs: CharacterLegsState =
    articulatedLegs ??
    (() => {
      const lHip: Vec2 = { x: -18, y: hipY };
      const rHip: Vec2 = { x: 18, y: hipY };
      const kneeDir: 1 | -1 = facing >= 0 ? -1 : 1;
      const lStand = solveTwoBoneIK(
        lHip,
        { x: -18, y: -TEACHER_LIMB_LENGTHS.footHeight },
        TEACHER_LIMB_LENGTHS.thigh,
        TEACHER_LIMB_LENGTHS.shin,
        kneeDir
      );
      const rStand = solveTwoBoneIK(
        rHip,
        { x: 18, y: -TEACHER_LIMB_LENGTHS.footHeight },
        TEACHER_LIMB_LENGTHS.thigh,
        TEACHER_LIMB_LENGTHS.shin,
        kneeDir
      );
      const lKnee = lerpVec2(lStand.mid, { x: -26, y: -64 }, seated);
      const rKnee = lerpVec2(rStand.mid, { x: 13, y: -63 }, seated);
      const lAnkle = lerpVec2(lStand.end, { x: -24, y: -13 }, seated);
      const rAnkle = lerpVec2(rStand.end, { x: 16, y: -13 }, seated);
      return {
        left: {
          hip: lHip,
          knee: lKnee,
          ankle: lAnkle,
          footAngle: 0,
          worldSole: { x: x + lAnkle.x * scale, y: y + (lAnkle.y + 13) * scale },
          planted: true,
        },
        right: {
          hip: rHip,
          knee: rKnee,
          ankle: rAnkle,
          footAngle: 0,
          worldSole: { x: x + rAnkle.x * scale, y: y + (rAnkle.y + 13) * scale },
          planted: true,
        },
      };
    })();

  // Fallback articulated arms for standalone Stills/PoseSheet
  const arms: { left: ArmJoints; right: ArmJoints } =
    articulatedArms ??
    (() => {
      const lSh = rotateAround({ x: -38, y: -286 + bodyDrop }, hipPivot, torsoRotate);
      const rSh = rotateAround({ x: 38, y: -286 + bodyDrop }, hipPivot, torsoRotate);
      let lTarget: Vec2 = { x: lSh.x - 4, y: lSh.y + 104 };
      let rTarget: Vec2 = { x: rSh.x + 4, y: rSh.y + 104 };
      let lOpen = 0.2;
      let rOpen = 0.2;

      if (gesture === 'ask') {
        lTarget = { x: lSh.x - 62, y: lSh.y + 46 };
        lOpen = 0.9;
      } else if (gesture === 'pointBench') {
        rTarget = {
          x: rSh.x + 6 + pointProgress * 72,
          y: rSh.y + 102 - pointProgress * 60,
        };
        rOpen = 0.2 + pointProgress * 0.75;
      } else if (gesture === 'sitRest' || seated > 0.6) {
        lTarget = { x: -24, y: hipY - 12 };
        rTarget = { x: 20, y: hipY - 12 };
      }

      const lIK = solveTwoBoneIK(
        lSh,
        lTarget,
        TEACHER_LIMB_LENGTHS.upperArm,
        TEACHER_LIMB_LENGTHS.forearm,
        seated > 0.02 || gesture === 'sitRest' ? 1 : -1
      );
      const rIK = solveTwoBoneIK(
        rSh,
        rTarget,
        TEACHER_LIMB_LENGTHS.upperArm,
        TEACHER_LIMB_LENGTHS.forearm,
        seated > 0.02 || gesture === 'sitRest' ? -1 : 1
      );
      return {
        left: {
          shoulder: lIK.root,
          elbow: lIK.mid,
          wrist: lIK.end,
          handAngle: (Math.atan2(lIK.end.y - lIK.mid.y, lIK.end.x - lIK.mid.x) * 180) / Math.PI,
          handOpen: lOpen,
        },
        right: {
          shoulder: rIK.root,
          elbow: rIK.mid,
          wrist: rIK.end,
          handAngle: (Math.atan2(rIK.end.y - rIK.mid.y, rIK.end.x - rIK.mid.x) * 180) / Math.PI,
          handOpen: rOpen,
        },
      };
    })();

  const gradSuffix = `${Math.round(x)}_${Math.round(y)}`;

  return (
    <g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${scale})`}>
      <defs>
        <radialGradient id={`teacherSkinGrad_${gradSuffix}`} cx="45%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#FDE1C8" />
          <stop offset="80%" stopColor="#F8D0B0" />
          <stop offset="100%" stopColor="#ECC09D" />
        </radialGradient>
        <linearGradient id={`apricotCardigan_${gradSuffix}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#F7C298" />
          <stop offset="100%" stopColor="#EAA879" />
        </linearGradient>
      </defs>

      {/* Soft ground shadow when standing/walking; bench seat contact shadow when seated */}
      {seated < 0.85 && (
        <ellipse
          cx="0"
          cy="5"
          rx={54 - seated * 12}
          ry="12"
          fill="#8E967E"
          opacity={0.26 * (1 - seated)}
        />
      )}
      {seated > 0.2 && (
        <ellipse cx="-4" cy={hipY + 18} rx={48} ry="10" fill="#7D5436" opacity={0.26 * seated} />
      )}

      {/* === ARTICULATED SAGE-SLATE TROUSERS & BROWN FLATS (Zero binary swap!) === */}
      {renderTeacherLeg(legs.left, '#6D827A', facing, seated, 't-leg-l')}
      {renderTeacherLeg(legs.right, '#7A9088', facing, seated, 't-leg-r')}

      {/* Pelvis bridge connecting both hips smoothly */}
      <path
        d={`M-36 ${(hipY - 16).toFixed(2)} H36 C38 ${(hipY + 4).toFixed(2)} 34 ${(hipY + 14).toFixed(2)} 28 ${(hipY + 14).toFixed(2)} H-28 C-34 ${(hipY + 14).toFixed(2)} -38 ${(hipY + 4).toFixed(2)} -36 ${(hipY - 16).toFixed(2)} Z`}
        fill="#778C84"
        stroke={INK}
        strokeWidth="2.6"
        strokeLinejoin="round"
      />

      {/* Right arm behind torso when facing left & standing; rendered in front when seated so both hands rest on lap */}
      {facing < -0.1 && seated <= 0.35 && renderTeacherArm(arms.right, '#EEA97A', false)}

      {/* === UPPER TORSO (APRICOT CARDIGAN, CREAM BLOUSE, NECK, HEAD WITH LOW BUN) === */}
      <g
        transform={`translate(0 ${bodyDrop.toFixed(2)}) rotate(${torsoRotate.toFixed(2)} 0 ${TEACHER_LIMB_LENGTHS.hipBaseY})`}
      >
        {/* Cream blouse center */}
        <path d="M-34 -304 H34 L32 -184 H-32 Z" fill="#FFFDF5" stroke={INK} strokeWidth="2.5" />

        {/* Apricot knit cardigan left & right panels */}
        <path
          d="M-38 -304 C-16 -312 -14 -300 -14 -284 L-16 -178 H-46 C-52 -218 -48 -272 -38 -304 Z"
          fill={`url(#apricotCardigan_${gradSuffix})`}
          stroke={INK}
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
        <path
          d="M38 -304 C16 -312 14 -300 14 -284 L16 -178 H46 C52 -218 48 -272 38 -304 Z"
          fill={`url(#apricotCardigan_${gradSuffix})`}
          stroke={INK}
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
        {/* Knit ribbed cardigan hem lines */}
        <line x1="-44" y1="-190" x2="-17" y2="-190" stroke="#C88459" strokeWidth="2.2" />
        <line x1="17" y1="-190" x2="44" y2="-190" stroke="#C88459" strokeWidth="2.2" />

        {/* Neck */}
        <rect
          x="-12"
          y="-324"
          width="24"
          height="26"
          rx="10"
          fill="#F0C19F"
          stroke={INK}
          strokeWidth="2.5"
        />

        {/* === HEAD WITH NEAT LOW-TIED BUN === */}
        <g transform={`translate(0 -366) rotate(${headTilt.toFixed(2)})`}>
          {/* Neat low-tied bun tucked cleanly behind nape-side (never peeks below chin!) */}
          <g
            transform={`translate(${(-facing * 38).toFixed(2)} ${(18 + Math.abs(facing) * 6).toFixed(2)}) rotate(${bunSway.toFixed(2)}) scale(${(0.75 + Math.abs(facing) * 0.25).toFixed(2)})`}
          >
            <circle cx="0" cy="0" r="19" fill="#4D3428" stroke={INK} strokeWidth="2.8" />
            <path
              d="M-7 -7 Q3 -10 9 -2"
              stroke="#6E4E3E"
              strokeWidth="3"
              fill="none"
              strokeLinecap="round"
              opacity="0.55"
            />
            <path
              d="M-14 -7 Q-10 2 -14 8"
              stroke="#9CC2AC"
              strokeWidth="4.2"
              fill="none"
              strokeLinecap="round"
            />
          </g>

          <ellipse cx="0" cy="4" rx="45" ry="32" fill="#54392C" stroke={INK} strokeWidth="2.6" />
          <circle cx="-46" cy="4" r="10" fill="#FAD2B3" stroke={INK} strokeWidth="2.5" />
          <circle cx="46" cy="4" r="10" fill="#FAD2B3" stroke={INK} strokeWidth="2.5" />

          <ellipse
            cx="0"
            cy="0"
            rx="45"
            ry="48"
            fill={`url(#teacherSkinGrad_${gradSuffix})`}
            stroke={INK}
            strokeWidth="2.8"
          />

          <path
            d="M-47 0 C-51 -38 -24 -57 4 -55 C34 -54 51 -34 47 2 C41 -14 28 -25 10 -29 C-2 -14 -24 -10 -38 -16 C-42 -10 -44 -5 -47 0 Z"
            fill="#54392C"
            stroke={INK}
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <path
            d="M-22 -41 Q4 -47 24 -38"
            stroke="#755544"
            strokeWidth="3.8"
            fill="none"
            strokeLinecap="round"
            opacity="0.5"
          />

          <g transform={`translate(${faceShift.toFixed(2)} 5)`}>
            <ellipse cx="-24" cy="12" rx="8.5" ry="5" fill="#F2A691" opacity="0.62" />
            <ellipse cx="22" cy="12" rx="8.5" ry="5" fill="#F2A691" opacity="0.62" />

            <path
              d="M-25 -15 Q-17 -20 -9 -15"
              stroke="#4D3327"
              strokeWidth="2.5"
              fill="none"
              strokeLinecap="round"
            />
            <path
              d="M9 -15 Q17 -20 25 -15"
              stroke="#4D3327"
              strokeWidth="2.5"
              fill="none"
              strokeLinecap="round"
            />

            {[-17, 17].map((ex) => (
              <g key={ex} transform={`translate(${ex} 0)`}>
                {blink ? (
                  <path
                    d="M-6 1 Q0 5 6 1"
                    stroke={INK}
                    strokeWidth="2.6"
                    fill="none"
                    strokeLinecap="round"
                  />
                ) : (
                  <>
                    <ellipse
                      cx="0"
                      cy="0"
                      rx="6.2"
                      ry="6.8"
                      fill="#FFFDF9"
                      stroke={INK}
                      strokeWidth="2"
                    />
                    <circle cx={eyeX * 0.65} cy={eyeY * 0.65} r="4.2" fill="#3C2920" />
                    <circle cx={eyeX * 0.65 - 1.4} cy={eyeY * 0.65 - 1.5} r="1.6" fill="#FFFFFF" />
                    <path
                      d="M-7 -3 Q0 -8 7 -3"
                      stroke={INK}
                      strokeWidth="2.4"
                      fill="none"
                      strokeLinecap="round"
                    />
                  </>
                )}
              </g>
            ))}

            <path
              d="M-1 9 Q1.5 13 -1 14"
              stroke="#BC8463"
              strokeWidth="2"
              fill="none"
              strokeLinecap="round"
            />

            {mouthOpen > 0.08 ? (
              <g transform="translate(0 21)">
                <path
                  d={`M${-8.5 - mouthOpen * 2.5} 0 Q0 ${3.5 + mouthOpen * 8.5} ${8.5 + mouthOpen * 2.5} 0 Q0 ${-1.2 + mouthOpen * 1.5} ${-8.5 - mouthOpen * 2.5} 0 Z`}
                  fill="#B45E54"
                  stroke={INK}
                  strokeWidth="2.2"
                  strokeLinejoin="round"
                />
                <ellipse
                  cx="0"
                  cy={1.8 + mouthOpen * 2.2}
                  rx={3.8 + mouthOpen * 1.4}
                  ry={1.2 + mouthOpen * 1.1}
                  fill="#E69289"
                />
              </g>
            ) : (
              <path
                d="M-10 21 Q0 29 10 21"
                stroke="#8C4E42"
                strokeWidth="2.8"
                fill="none"
                strokeLinecap="round"
              />
            )}
          </g>
        </g>
      </g>

      {/* === FRONT ARTICULATED ARMS (connected smoothly to cardigan shoulders!) === */}
      {renderTeacherArm(arms.left, '#F5BA8C', true)}
      {(facing >= -0.1 || seated > 0.35) && renderTeacherArm(arms.right, '#EEA97A', false)}
    </g>
  );
};
