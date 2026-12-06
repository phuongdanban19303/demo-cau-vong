import React from 'react';
import { BallV4, INK } from './PropsAndIcons';

export interface AnRigProps {
  x: number;
  y: number; // Ground / foot baseline y
  scale?: number;
  /** -1 = facing left, 1 = facing right, 0.35 = soft 3/4 right */
  facing?: number;
  /** Continuous walk phase in radians (0 = standing still) */
  walkPhase?: number;
  /** 0 = standing, 1 = sitting on bench */
  seated?: number;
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
  /** Arm & ball interaction mode */
  armMode?: 'catch' | 'hugBall' | 'placeBall' | 'restSeated' | 'idle';
  /** 0..1 progress for placing ball onto ground beside sneakers */
  placeProgress?: number;
  /** Subtle tiny sheen drop when tired */
  showSweat?: number;
  /** Subtle breathing phase */
  breath?: number;
}

/**
 * Articulated modern 2D picture-book rig for An (~6 years old).
 * Matches character-turnaround-v4.jpg:
 * - Signature playful sticking-up cowlick tuft ("một lọn tóc vểnh")
 * - Calm jade-teal polo shirt (#4BB5A2) with cream collar & sleeve trim (#FAF2DA)
 * - Slate-navy shorts (#566A7F), white socks, light pastel-orange sneakers (#F3A876)
 */
export const AnRig: React.FC<AnRigProps> = ({
  x,
  y,
  scale = 1,
  facing = 1,
  walkPhase = 0,
  seated = 0,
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
}) => {
  const isWalking = Math.abs(walkPhase) > 0.001 && seated < 0.2;
  const walkSin = isWalking ? Math.sin(walkPhase) : 0;
  const walkBob = isWalking ? Math.abs(Math.sin(walkPhase)) * -6 : Math.sin(breath) * 1.4;
  const cowlickSpring = isWalking ? Math.sin(walkPhase * 2) * 7 : Math.sin(breath * 1.2) * 2.5 - shoulderDrop * 6;

  // Seated vertical shift (feet rest comfortably near bench floor, hips snug on seat plank)
  const bodyDrop = seated * 42 + shoulderDrop * 5 + walkBob;
  const torsoLean = shoulderDrop * 4 + (armMode === 'placeBall' ? placeProgress * 14 : 0);

  // Leg kinematics (standing / walking vs sitting on bench)
  const leftLegAngle = seated > 0.1 ? 0 : walkSin * 20;
  const rightLegAngle = seated > 0.1 ? 0 : -walkSin * 20;

  // Ball position when held inside An's arms
  const showHeldBall = armMode === 'hugBall' || armMode === 'placeBall';
  const ballLocalX =
    armMode === 'placeBall' ? 28 + placeProgress * 36 : 20 + shoulderDrop * 2;
  const ballLocalY =
    armMode === 'placeBall' ? -136 + placeProgress * 108 : -140 + shoulderDrop * 6;

  // Slight 3/4 horizontal eye/nose shift based on facing
  const faceShift = facing * 6;

  // Brow path offsets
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

  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <defs>
        <radialGradient id="anSkinGrad" cx="42%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#FCDAC0" />
          <stop offset="80%" stopColor="#F7C9A5" />
          <stop offset="100%" stopColor="#ECBA94" />
        </radialGradient>
        <linearGradient id="anShirtGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#58C3B0" />
          <stop offset="100%" stopColor="#43A694" />
        </linearGradient>
      </defs>

      {/* Soft ground shadow */}
      {seated < 0.7 && (
        <ellipse
          cx="0"
          cy="4"
          rx={44 - seated * 10}
          ry="10"
          fill="#8E967E"
          opacity={0.26 * (1 - seated * 0.6)}
        />
      )}

      {/* === LEGS & LIGHT-ORANGE SNEAKERS === */}
      {seated < 0.5 ? (
        <g>
          {/* Back leg */}
          <g transform={`translate(-14 -82) rotate(${leftLegAngle})`}>
            <rect x="-11" y="28" width="20" height="40" rx="9" fill="#F5C5A0" stroke={INK} strokeWidth="2.6" />
            {/* White sock */}
            <rect x="-11.5" y="54" width="21" height="16" rx="4" fill="#FFFDF7" stroke={INK} strokeWidth="2.4" />
            {/* Light-orange sneaker */}
            <path
              d="M-14 68 C-14 62 -4 60 12 63 C22 65 25 71 24 77 C23 81 17 83 -10 83 C-16 83 -17 75 -14 68 Z"
              fill="#F3A876"
              stroke={INK}
              strokeWidth="2.6"
              strokeLinejoin="round"
            />
            <path d="M-13 78 H23" stroke="#FAF2DA" strokeWidth="4.2" strokeLinecap="round" />
            <path d="M12 67 C18 68 22 72 22 76 H10 Z" fill="#FAF2DA" />
            <line x1="0" y1="66" x2="6" y2="68" stroke="#FFFDF7" strokeWidth="2.2" strokeLinecap="round" />
          </g>

          {/* Front leg */}
          <g transform={`translate(14 -82) rotate(${rightLegAngle})`}>
            <rect x="-9" y="28" width="20" height="40" rx="9" fill="#F7CAA6" stroke={INK} strokeWidth="2.6" />
            <rect x="-9.5" y="54" width="21" height="16" rx="4" fill="#FFFDF7" stroke={INK} strokeWidth="2.4" />
            <path
              d="M-12 68 C-12 62 -2 60 14 63 C24 65 27 71 26 77 C25 81 19 83 -8 83 C-14 83 -15 75 -12 68 Z"
              fill="#F3A876"
              stroke={INK}
              strokeWidth="2.6"
              strokeLinejoin="round"
            />
            <path d="M-11 78 H25" stroke="#FAF2DA" strokeWidth="4.2" strokeLinecap="round" />
            <path d="M14 67 C20 68 24 72 24 76 H12 Z" fill="#FAF2DA" />
            <line x1="2" y1="66" x2="8" y2="68" stroke="#FFFDF7" strokeWidth="2.2" strokeLinecap="round" />
          </g>
        </g>
      ) : (
        /* Seated legs bent comfortably forward off the bench */
        <g transform={`translate(0 ${bodyDrop - 32})`}>
          {/* Left seated thigh + shin + orange sneaker */}
          <path
            d="M-24 -68 C-34 -66 -38 -50 -32 -14"
            fill="none"
            stroke="#F5C5A0"
            strokeWidth="20"
            strokeLinecap="round"
          />
          <path
            d="M-24 -68 C-34 -66 -38 -50 -32 -14"
            fill="none"
            stroke={INK}
            strokeWidth="2.6"
            strokeLinecap="round"
            opacity="0"
          />
          <rect x="-39" y="-54" width="19" height="44" rx="9" fill="#F5C5A0" stroke={INK} strokeWidth="2.6" />
          <rect x="-39.5" y="-26" width="20" height="15" rx="4" fill="#FFFDF7" stroke={INK} strokeWidth="2.4" />
          <path
            d="M-43 -12 C-43 -18 -31 -20 -18 -17 C-10 -15 -7 -9 -8 -3 C-9 1 -15 3 -39 3 C-45 3 -46 -5 -43 -12 Z"
            fill="#F3A876"
            stroke={INK}
            strokeWidth="2.6"
          />
          <path d="M-42 -2 H-9" stroke="#FAF2DA" strokeWidth="4" strokeLinecap="round" />

          {/* Right seated shin + orange sneaker */}
          <rect x="14" y="-54" width="19" height="44" rx="9" fill="#F7CAA6" stroke={INK} strokeWidth="2.6" />
          <rect x="13.5" y="-26" width="20" height="15" rx="4" fill="#FFFDF7" stroke={INK} strokeWidth="2.4" />
          <path
            d="M10 -12 C10 -18 22 -20 35 -17 C43 -15 46 -9 45 -3 C44 1 38 3 14 3 C8 3 7 -5 10 -12 Z"
            fill="#F3A876"
            stroke={INK}
            strokeWidth="2.6"
          />
          <path d="M11 -2 H44" stroke="#FAF2DA" strokeWidth="4" strokeLinecap="round" />
        </g>
      )}

      {/* === UPPER BODY (SHORTS, JADE-TEAL SHIRT, ARMS, HEAD) === */}
      <g transform={`translate(0 ${bodyDrop}) rotate(${torsoLean} 0 -100)`}>
        {/* Back arm (behind ball when hugging) */}
        {armMode === 'catch' ? (
          <g transform="translate(22 -164)">
            <path
              d="M0 4 Q28 -6 46 8"
              fill="none"
              stroke="#F4C39D"
              strokeWidth="17"
              strokeLinecap="round"
            />
            <path
              d="M0 4 Q28 -6 46 8"
              fill="none"
              stroke={INK}
              strokeWidth="2.5"
              strokeLinecap="round"
              opacity="0.35"
            />
            <circle cx="48" cy="9" r="9.5" fill="#F7CAA6" stroke={INK} strokeWidth="2.5" />
          </g>
        ) : armMode === 'hugBall' ? (
          <g transform="translate(24 -162)">
            <path
              d="M0 6 Q24 18 18 32"
              fill="none"
              stroke="#F4C39D"
              strokeWidth="17"
              strokeLinecap="round"
            />
          </g>
        ) : null}

        {/* Slate-navy shorts */}
        <path
          d={
            seated > 0.5
              ? 'M-35 -106 H35 C40 -86 42 -66 36 -56 H6 L0 -70 L-6 -56 H-36 C-42 -66 -40 -86 -35 -106 Z'
              : 'M-33 -106 H33 L37 -60 C37 -56 32 -54 26 -54 H6 L0 -68 L-6 -54 H-26 C-32 -54 -37 -56 -37 -60 Z'
          }
          fill="#566A7F"
          stroke={INK}
          strokeWidth="2.7"
          strokeLinejoin="round"
        />

        {/* Rounded soft jade-teal polo shirt (#4BB5A2) */}
        <path
          d={`M-32 -172 C-20 ${-184 + shoulderDrop * 5} 20 ${-184 + shoulderDrop * 5} 32 -172 C42 -152 40 -122 36 -102 C14 -96 -14 -96 -36 -102 C-40 -122 -42 -152 -32 -172 Z`}
          fill="url(#anShirtGrad)"
          stroke={INK}
          strokeWidth="2.7"
          strokeLinejoin="round"
        />

        {/* Back sleeve */}
        <path
          d={`M26 ${-170 + shoulderDrop * 4} C40 -164 46 -146 42 -136 L28 -138 Z`}
          fill="#43A694"
          stroke={INK}
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
        <line x1="29" y1="-139" x2="42" y2="-137" stroke="#FAF2DA" strokeWidth="4" strokeLinecap="round" />

        {/* Cream polo collar & short placket (exact match to turnaround sheet!) */}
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

        {/* === HEAD WITH SIGNATURE PLAYFUL COWLICK ("MỘT LỌN VỂNH") === */}
        <g transform={`translate(0 ${-234 + shoulderDrop * 5}) rotate(${headTilt})`}>
          {/* Ears */}
          <circle cx="-46" cy="4" r="10.5" fill="#F7C9A5" stroke={INK} strokeWidth="2.6" />
          <circle cx="46" cy="4" r="10.5" fill="#F7C9A5" stroke={INK} strokeWidth="2.6" />
          <path d="M-48 2 Q-45 5 -47 8" stroke="#D39C79" strokeWidth="2" fill="none" strokeLinecap="round" />
          <path d="M48 2 Q45 5 47 8" stroke="#D39C79" strokeWidth="2" fill="none" strokeLinecap="round" />

          {/* Soft rounded child head */}
          <ellipse cx="0" cy="0" rx="46" ry="44" fill="url(#anSkinGrad)" stroke={INK} strokeWidth="2.8" />

          {/* Warm chestnut-brown hair cap + soft layered bangs */}
          <path
            d="M-47 -2 C-50 -36 -26 -54 2 -52 C32 -52 50 -32 47 -2 C41 -14 34 -24 22 -26 C18 -14 6 -16 -2 -24 C-10 -14 -24 -14 -32 -22 C-37 -14 -42 -8 -47 -2 Z"
            fill="#54392C"
            stroke={INK}
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          {/* Subtle hair shine */}
          <path
            d="M-24 -38 Q0 -44 22 -36"
            stroke="#735343"
            strokeWidth="4"
            strokeLinecap="round"
            fill="none"
            opacity="0.55"
          />
          {/* Signature bouncing cowlick hair tuft ("lọn tóc vểnh") */}
          <g transform={`translate(6 -49) rotate(${cowlickSpring})`}>
            <path
              d="M-4 3 C-6 -14 4 -25 17 -24 C10 -17 11 -7 12 2 Z"
              fill="#54392C"
              stroke={INK}
              strokeWidth="2.6"
              strokeLinejoin="round"
            />
          </g>

          {/* Facial features shifted subtly for 3/4 charm */}
          <g transform={`translate(${faceShift} 4)`}>
            {/* Rosy cheeks */}
            <ellipse cx="-24" cy="11" rx="8.5" ry="5.2" fill="#F2A28D" opacity="0.68" />
            <ellipse cx="22" cy="11" rx="8.5" ry="5.2" fill="#F2A28D" opacity="0.68" />

            {/* Eyebrows */}
            <path d={leftBrowPath} stroke="#4D3327" strokeWidth="2.8" fill="none" strokeLinecap="round" />
            <path d={rightBrowPath} stroke="#4D3327" strokeWidth="2.8" fill="none" strokeLinecap="round" />

            {/* Eyes (with gaze tracking + gentle tired eyelids + natural blink) */}
            {[-17, 17].map((ex) => (
              <g key={ex} transform={`translate(${ex} 0)`}>
                {blink ? (
                  <path d="M-6 1 Q0 5 6 1" stroke={INK} strokeWidth="2.8" fill="none" strokeLinecap="round" />
                ) : (
                  <>
                    <ellipse cx="0" cy="0" rx="6.5" ry="7.2" fill="#FFFDF9" stroke={INK} strokeWidth="2" />
                    <circle cx={eyeX * 0.7} cy={eyeY * 0.75} r="4.5" fill="#3C2920" />
                    <circle cx={eyeX * 0.7 - 1.5} cy={eyeY * 0.75 - 1.7} r="1.7" fill="#FFFFFF" />
                    {/* Soft upper eyelid lowering when tired */}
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

            {/* Cute tiny button nose */}
            <path d="M-1.5 9 Q1 12 3 9.5" stroke="#B67E5D" strokeWidth="2.2" fill="none" strokeLinecap="round" />

            {/* Expressive animated mouth (warm gentle lip-sync!) */}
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
              <path d="M-10 17 Q0 27 10 17" stroke={INK} strokeWidth="2.8" fill="#D97B72" strokeLinecap="round" />
            ) : mouthMood === 'polite' || mouthMood === 'calm' ? (
              <path d="M-8 19 Q0 24.5 8 19" stroke={INK} strokeWidth="2.6" fill="none" strokeLinecap="round" />
            ) : mouthMood === 'think' ? (
              <path d="M-5 20 Q1 19 6 20.5" stroke={INK} strokeWidth="2.5" fill="none" strokeLinecap="round" />
            ) : (
              /* Gently tired small calm mouth */
              <path d="M-6 21.5 Q0 18.8 6 21.5" stroke={INK} strokeWidth="2.5" fill="none" strokeLinecap="round" />
            )}

            {/* Tiny subtle sweat drop when tired */}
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

        {/* === HELD BALL (right against An's chest / lowering to ground when placing!) === */}
        {showHeldBall && <BallV4 radius={35} cx={ballLocalX} cy={ballLocalY} rotation={-18 + placeProgress * 45} />}

        {/* === FRONT ARM & SLEEVE (wraps around the ball, catches, places, or rests!) === */}
        <path
          d={`M-28 ${-170 + shoulderDrop * 4} C-42 -162 -47 -144 -42 -134 L-27 -136 Z`}
          fill="#4BB5A2"
          stroke={INK}
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
        <line x1="-42" y1="-135" x2="-28" y2="-137" stroke="#FAF2DA" strokeWidth="4" strokeLinecap="round" />

        {armMode === 'catch' ? (
          <g>
            <path d="M-32 -140 Q0 -132 32 -148" fill="none" stroke="#F7CAA6" strokeWidth="18" strokeLinecap="round" />
            <path d="M-32 -140 Q0 -132 32 -148" fill="none" stroke={INK} strokeWidth="2.5" strokeLinecap="round" opacity="0.28" />
            <circle cx="34" cy="-149" r="10" fill="#F7CAA6" stroke={INK} strokeWidth="2.6" />
          </g>
        ) : armMode === 'hugBall' ? (
          <g>
            {/* Front arm hugging the ball warmly against chest */}
            <path
              d={`M-32 ${-140 + shoulderDrop * 5} Q-14 ${-116 + shoulderDrop * 6} ${14} ${-134 + shoulderDrop * 6}`}
              fill="none"
              stroke={INK}
              strokeWidth="22"
              strokeLinecap="round"
            />
            <path
              d={`M-32 ${-140 + shoulderDrop * 5} Q-14 ${-116 + shoulderDrop * 6} ${14} ${-134 + shoulderDrop * 6}`}
              fill="none"
              stroke="#F7CAA6"
              strokeWidth="16.5"
              strokeLinecap="round"
            />
            <circle cx="16" cy={-135 + shoulderDrop * 6} r="9.5" fill="#F7CAA6" stroke={INK} strokeWidth="2.5" />
          </g>
        ) : armMode === 'placeBall' ? (
          <g>
            <path
              d={`M-30 -140 Q-12 ${-110 + placeProgress * 45} ${ballLocalX - 10} ${ballLocalY - 4}`}
              fill="none"
              stroke={INK}
              strokeWidth="21"
              strokeLinecap="round"
            />
            <path
              d={`M-30 -140 Q-12 ${-110 + placeProgress * 45} ${ballLocalX - 10} ${ballLocalY - 4}`}
              fill="none"
              stroke="#F7CAA6"
              strokeWidth="15.5"
              strokeLinecap="round"
            />
            <circle cx={ballLocalX - 10} cy={ballLocalY - 4} r="9.5" fill="#F7CAA6" stroke={INK} strokeWidth="2.5" />
          </g>
        ) : armMode === 'restSeated' ? (
          <g>
            <path d="M-32 -138 Q-34 -102 -18 -88" fill="none" stroke={INK} strokeWidth="21" strokeLinecap="round" />
            <path d="M-32 -138 Q-34 -102 -18 -88" fill="none" stroke="#F7CAA6" strokeWidth="15.5" strokeLinecap="round" />
            <circle cx="-17" cy="-87" r="9" fill="#F7CAA6" stroke={INK} strokeWidth="2.4" />
            <path d="M32 -138 Q34 -102 20 -88" fill="none" stroke={INK} strokeWidth="21" strokeLinecap="round" />
            <path d="M32 -138 Q34 -102 20 -88" fill="none" stroke="#F7CAA6" strokeWidth="15.5" strokeLinecap="round" />
            <circle cx="19" cy="-87" r="9" fill="#F7CAA6" stroke={INK} strokeWidth="2.4" />
          </g>
        ) : (
          <g>
            <path
              d={`M-32 -138 Q${-36 - walkSin * 12} -106 ${-28 - walkSin * 18} -86`}
              fill="none"
              stroke={INK}
              strokeWidth="21"
              strokeLinecap="round"
            />
            <path
              d={`M-32 -138 Q${-36 - walkSin * 12} -106 ${-28 - walkSin * 18} -86`}
              fill="none"
              stroke="#F7CAA6"
              strokeWidth="15.5"
              strokeLinecap="round"
            />
          </g>
        )}
      </g>
    </g>
  );
};
