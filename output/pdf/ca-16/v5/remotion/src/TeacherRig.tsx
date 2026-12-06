import React from 'react';
import { INK } from './PropsAndIcons';

export interface TeacherRigProps {
  x: number;
  y: number; // Ground baseline y
  scale?: number;
  /** -1 = facing left toward An, 0 = front, +1 = facing right */
  facing?: number;
  walkPhase?: number;
  /** 0 = standing, 1 = seated comfortably on bench */
  seated?: number;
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
  /** Gesture animation */
  gesture?: 'relaxed' | 'ask' | 'listen' | 'pointBench' | 'sitRest';
  /** 0..1 progress of pointing gesture toward bench on the right */
  pointProgress?: number;
  breath?: number;
}

/**
 * Articulated modern 2D picture-book rig for Cô giáo.
 * Matches character-turnaround-v4.jpg:
 * - Warm apricot-peach cardigan (#F4B788) with knit cuffs over cream blouse (#FFFDF5)
 * - Neat low-tied bun/ponytail at the nape ("tóc buộc thấp")
 * - Soft sage-slate trousers (#778C84) and warm brown flat shoes (#9B6F52)
 */
export const TeacherRig: React.FC<TeacherRigProps> = ({
  x,
  y,
  scale = 1,
  facing = -1,
  walkPhase = 0,
  seated = 0,
  leanForward = 0,
  headTilt = 0,
  eyeX = -2,
  eyeY = 1,
  blink = false,
  mouthOpen = 0,
  gesture = 'relaxed',
  pointProgress = 0,
  breath = 0,
}) => {
  const isWalking = Math.abs(walkPhase) > 0.001 && seated < 0.2;
  const walkSin = isWalking ? Math.sin(walkPhase) : 0;
  const walkBob = isWalking ? Math.abs(Math.sin(walkPhase)) * -5 : Math.sin(breath) * 1.4;
  const bodyDrop = seated * 62 + walkBob;
  const torsoRotate = facing < 0 ? -leanForward * 11 : leanForward * 11;
  const bunSway = Math.sin(breath * 1.1) * 2 + (isWalking ? walkSin * 4 : 0);

  const faceShift = facing * 7;

  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <defs>
        <radialGradient id="teacherSkinGrad" cx="45%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#FDE1C8" />
          <stop offset="80%" stopColor="#F8D0B0" />
          <stop offset="100%" stopColor="#ECC09D" />
        </radialGradient>
        <linearGradient id="apricotCardigan" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#F7C298" />
          <stop offset="100%" stopColor="#EAA879" />
        </linearGradient>
      </defs>

      {/* Soft ground shadow */}
      {seated < 0.7 && (
        <ellipse
          cx="0"
          cy="5"
          rx={56 - seated * 14}
          ry="12"
          fill="#8E967E"
          opacity={0.26 * (1 - seated * 0.6)}
        />
      )}

      {/* === SAGE-SLATE TROUSERS & BROWN FLATS === */}
      {seated < 0.5 ? (
        <g>
          {/* Left trouser leg */}
          <g transform={`translate(-19 -178) rotate(${walkSin * 16})`}>
            <path
              d="M-16 0 H16 L13 158 H-13 Z"
              fill="#6D827A"
              stroke={INK}
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
            {/* Ankle & brown flat shoe */}
            <rect x="-8" y="154" width="16" height="14" rx="5" fill="#F3C5A3" />
            <path
              d="M-24 171 C-24 164 -10 162 10 164 C18 165 21 171 19 177 C17 181 -18 182 -24 176 Z"
              fill="#9B6F52"
              stroke={INK}
              strokeWidth="2.6"
            />
          </g>

          {/* Right trouser leg */}
          <g transform={`translate(19 -178) rotate(${-walkSin * 16})`}>
            <path
              d="M-16 0 H16 L13 158 H-13 Z"
              fill="#7A9088"
              stroke={INK}
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
            <rect x="-8" y="154" width="16" height="14" rx="5" fill="#F6CAA9" />
            <path
              d="M-24 171 C-24 164 -10 162 10 164 C18 165 21 171 19 177 C17 181 -18 182 -24 176 Z"
              fill="#9B6F52"
              stroke={INK}
              strokeWidth="2.6"
            />
          </g>
        </g>
      ) : (
        /* Seated trousers resting gracefully on bench */
        <g transform={`translate(0 ${bodyDrop - 54})`}>
          {/* Seated thighs */}
          <rect x="-46" y="-132" width="92" height="36" rx="16" fill="#778C84" stroke={INK} strokeWidth="2.8" />
          {/* Left shin */}
          <rect x="-38" y="-114" width="28" height="106" rx="12" fill="#6F847C" stroke={INK} strokeWidth="2.8" />
          {/* Right shin */}
          <rect x="6" y="-114" width="28" height="106" rx="12" fill="#7A9088" stroke={INK} strokeWidth="2.8" />
          {/* Shoes */}
          <path
            d="M-46 -6 C-46 -13 -28 -15 -10 -12 C-3 -10 -1 -4 -3 1 C-5 5 -40 6 -46 0 Z"
            fill="#9B6F52"
            stroke={INK}
            strokeWidth="2.6"
          />
          <path
            d="M-2 -6 C-2 -13 16 -15 34 -12 C41 -10 43 -4 41 1 C39 5 4 6 -2 0 Z"
            fill="#9B6F52"
            stroke={INK}
            strokeWidth="2.6"
          />
        </g>
      )}

      {/* === UPPER TORSO (APRICOT CARDIGAN, CREAM BLOUSE, ARMS, HEAD WITH LOW BUN) === */}
      <g transform={`translate(0 ${bodyDrop}) rotate(${torsoRotate} 0 -178)`}>
        {/* Back pointing arm (extends rightward toward the bench when gesture === 'pointBench'!) */}
        {gesture === 'pointBench' && (
          <g transform={`translate(34 -286) rotate(${-22 + pointProgress * 10})`}>
            <path
              d={`M0 10 Q${36 + pointProgress * 22} ${12 - pointProgress * 8} ${68 + pointProgress * 46} ${2 - pointProgress * 12}`}
              fill="none"
              stroke={INK}
              strokeWidth="28"
              strokeLinecap="round"
            />
            <path
              d={`M0 10 Q${36 + pointProgress * 22} ${12 - pointProgress * 8} ${68 + pointProgress * 46} ${2 - pointProgress * 12}`}
              fill="none"
              stroke="#F3B586"
              strokeWidth="22"
              strokeLinecap="round"
            />
            {/* Open inviting hand pointing toward bench */}
            <g transform={`translate(${76 + pointProgress * 48} ${-2 - pointProgress * 13})`}>
              <ellipse cx="4" cy="0" rx="13" ry="9" fill="#FAD2B3" stroke={INK} strokeWidth="2.5" />
              <path d="M12 -2 L25 -5" stroke="#FAD2B3" strokeWidth="6" strokeLinecap="round" />
              <path d="M12 -2 L25 -5" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
            </g>
          </g>
        )}

        {/* Pelvis / trouser top */}
        <path
          d="M-38 -192 H38 L36 -166 H-36 Z"
          fill="#778C84"
          stroke={INK}
          strokeWidth="2.6"
        />

        {/* Cream blouse center */}
        <path
          d="M-34 -304 H34 L32 -184 H-32 Z"
          fill="#FFFDF5"
          stroke={INK}
          strokeWidth="2.5"
        />

        {/* Apricot knit cardigan left & right panels */}
        <path
          d="M-38 -304 C-16 -312 -14 -300 -14 -284 L-16 -178 H-46 C-52 -218 -48 -272 -38 -304 Z"
          fill="url(#apricotCardigan)"
          stroke={INK}
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
        <path
          d="M38 -304 C16 -312 14 -300 14 -284 L16 -178 H46 C52 -218 48 -272 38 -304 Z"
          fill="url(#apricotCardigan)"
          stroke={INK}
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
        {/* Knit ribbed cardigan hem lines */}
        <line x1="-44" y1="-190" x2="-17" y2="-190" stroke="#C88459" strokeWidth="2.2" />
        <line x1="17" y1="-190" x2="44" y2="-190" stroke="#C88459" strokeWidth="2.2" />

        {/* Neck */}
        <rect x="-12" y="-324" width="24" height="26" rx="10" fill="#F0C19F" stroke={INK} strokeWidth="2.5" />

        {/* === HEAD WITH NEAT LOW-TIED BUN ("TÓC BUỘC THẤP") === */}
        <g transform={`translate(0 -366) rotate(${headTilt})`}>
          {/* Signature low-tied bun behind the nape (clearly visible in 3/4 view!) */}
          <g transform={`translate(${facing <= 0 ? 34 : -34} 28) rotate(${bunSway})`}>
            <circle cx="0" cy="0" r="22" fill="#4D3428" stroke={INK} strokeWidth="2.8" />
            <path d="M-8 -8 Q4 -12 11 -2" stroke="#6E4E3E" strokeWidth="3.2" fill="none" strokeLinecap="round" opacity="0.55" />
            {/* Soft sage hair tie */}
            <path d="M-16 -8 Q-12 2 -16 10" stroke="#9CC2AC" strokeWidth="4.5" fill="none" strokeLinecap="round" />
          </g>

          {/* Back hair mass around nape */}
          <ellipse cx="0" cy="14" rx="46" ry="36" fill="#54392C" stroke={INK} strokeWidth="2.6" />

          {/* Ears */}
          <circle cx="-46" cy="4" r="10" fill="#FAD2B3" stroke={INK} strokeWidth="2.5" />
          <circle cx="46" cy="4" r="10" fill="#FAD2B3" stroke={INK} strokeWidth="2.5" />

          {/* Warm oval adult face */}
          <ellipse cx="0" cy="0" rx="45" ry="48" fill="url(#teacherSkinGrad)" stroke={INK} strokeWidth="2.8" />

          {/* Side-swept dark-brown hair crown & bangs */}
          <path
            d="M-47 0 C-51 -38 -24 -57 4 -55 C34 -54 51 -34 47 2 C41 -14 28 -25 10 -29 C-2 -14 -24 -10 -38 -16 C-42 -10 -44 -5 -47 0 Z"
            fill="#54392C"
            stroke={INK}
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <path d="M-22 -41 Q4 -47 24 -38" stroke="#755544" strokeWidth="3.8" fill="none" strokeLinecap="round" opacity="0.5" />

          {/* Facial features */}
          <g transform={`translate(${faceShift} 5)`}>
            {/* Rosy cheeks */}
            <ellipse cx="-24" cy="12" rx="8.5" ry="5" fill="#F2A691" opacity="0.62" />
            <ellipse cx="22" cy="12" rx="8.5" ry="5" fill="#F2A691" opacity="0.62" />

            {/* Kind soft eyebrows */}
            <path d="M-25 -15 Q-17 -20 -9 -15" stroke="#4D3327" strokeWidth="2.5" fill="none" strokeLinecap="round" />
            <path d="M9 -15 Q17 -20 25 -15" stroke="#4D3327" strokeWidth="2.5" fill="none" strokeLinecap="round" />

            {/* Warm expressive eyes */}
            {[-17, 17].map((ex) => (
              <g key={ex} transform={`translate(${ex} 0)`}>
                {blink ? (
                  <path d="M-6 1 Q0 5 6 1" stroke={INK} strokeWidth="2.6" fill="none" strokeLinecap="round" />
                ) : (
                  <>
                    <ellipse cx="0" cy="0" rx="6.2" ry="6.8" fill="#FFFDF9" stroke={INK} strokeWidth="2" />
                    <circle cx={eyeX * 0.65} cy={eyeY * 0.65} r="4.2" fill="#3C2920" />
                    <circle cx={eyeX * 0.65 - 1.4} cy={eyeY * 0.65 - 1.5} r="1.6" fill="#FFFFFF" />
                    {/* Subtle warm upper lash curve */}
                    <path d="M-7 -3 Q0 -8 7 -3" stroke={INK} strokeWidth="2.4" fill="none" strokeLinecap="round" />
                  </>
                )}
              </g>
            ))}

            {/* Gentle nose */}
            <path d="M-1 9 Q1.5 13 -1 14" stroke="#BC8463" strokeWidth="2" fill="none" strokeLinecap="round" />

            {/* Warm smile / gentle smiling-talk mouth */}
            {mouthOpen > 0.08 ? (
              <g transform="translate(0 21)">
                <path
                  d={`M${-8.5 - mouthOpen * 2.5} 0 Q0 ${3.5 + mouthOpen * 8.5} ${8.5 + mouthOpen * 2.5} 0 Q0 ${-1.2 + mouthOpen * 1.5} ${-8.5 - mouthOpen * 2.5} 0 Z`}
                  fill="#B45E54"
                  stroke={INK}
                  strokeWidth="2.2"
                  strokeLinejoin="round"
                />
                <ellipse cx="0" cy={1.8 + mouthOpen * 2.2} rx={3.8 + mouthOpen * 1.4} ry={1.2 + mouthOpen * 1.1} fill="#E69289" />
              </g>
            ) : (
              <path d="M-10 21 Q0 29 10 21" stroke="#8C4E42" strokeWidth="2.8" fill="none" strokeLinecap="round" />
            )}
          </g>
        </g>

        {/* === FRONT APRICOT CARDIGAN ARM & GESTURES === */}
        {gesture === 'ask' ? (
          /* Warm open-hand gesture toward An on the left */
          <g>
            <path
              d="M-38 -286 Q-62 -246 -84 -244"
              fill="none"
              stroke={INK}
              strokeWidth="28"
              strokeLinecap="round"
            />
            <path
              d="M-38 -286 Q-62 -246 -84 -244"
              fill="none"
              stroke="#F5BA8C"
              strokeWidth="22"
              strokeLinecap="round"
            />
            <ellipse cx="-94" cy="-244" rx="12" ry="8.5" fill="#FAD2B3" stroke={INK} strokeWidth="2.5" />
            {/* Other relaxed cardigan arm */}
            <path
              d="M38 -286 Q50 -238 42 -198"
              fill="none"
              stroke={INK}
              strokeWidth="27"
              strokeLinecap="round"
            />
            <path
              d="M38 -286 Q50 -238 42 -198"
              fill="none"
              stroke="#EEA97A"
              strokeWidth="21"
              strokeLinecap="round"
            />
            <circle cx="41" cy="-190" r="10" fill="#FAD2B3" stroke={INK} strokeWidth="2.4" />
          </g>
        ) : gesture === 'sitRest' ? (
          /* Relaxed arms resting softly on lap while sitting beside An */
          <g>
            <path d="M-38 -286 Q-50 -236 -26 -198" fill="none" stroke={INK} strokeWidth="27" strokeLinecap="round" />
            <path d="M-38 -286 Q-50 -236 -26 -198" fill="none" stroke="#F5BA8C" strokeWidth="21" strokeLinecap="round" />
            <ellipse cx="-20" cy="-195" rx="11" ry="8" fill="#FAD2B3" stroke={INK} strokeWidth="2.4" />
            <path d="M38 -286 Q48 -236 22 -198" fill="none" stroke={INK} strokeWidth="27" strokeLinecap="round" />
            <path d="M38 -286 Q48 -236 22 -198" fill="none" stroke="#EEA97A" strokeWidth="21" strokeLinecap="round" />
            <ellipse cx="16" cy="-195" rx="11" ry="8" fill="#FAD2B3" stroke={INK} strokeWidth="2.4" />
          </g>
        ) : gesture === 'pointBench' ? (
          /* Left arm relaxed warmly near chest/side while right arm points to bench */
          <g>
            <path d="M-38 -286 Q-50 -240 -34 -202" fill="none" stroke={INK} strokeWidth="27" strokeLinecap="round" />
            <path d="M-38 -286 Q-50 -240 -34 -202" fill="none" stroke="#F5BA8C" strokeWidth="21" strokeLinecap="round" />
            <circle cx="-32" cy="-194" r="10" fill="#FAD2B3" stroke={INK} strokeWidth="2.4" />
          </g>
        ) : (
          /* Relaxed listening / walking arms */
          <g>
            <path
              d={`M-38 -286 Q${-48 - walkSin * 10} -238 ${-42 - walkSin * 16} -196`}
              fill="none"
              stroke={INK}
              strokeWidth="27"
              strokeLinecap="round"
            />
            <path
              d={`M-38 -286 Q${-48 - walkSin * 10} -238 ${-42 - walkSin * 16} -196`}
              fill="none"
              stroke="#F5BA8C"
              strokeWidth="21"
              strokeLinecap="round"
            />
            <circle cx={-41 - walkSin * 16} cy="-188" r="10" fill="#FAD2B3" stroke={INK} strokeWidth="2.4" />

            <path
              d={`M38 -286 Q${48 + walkSin * 10} -238 ${42 + walkSin * 16} -196`}
              fill="none"
              stroke={INK}
              strokeWidth="27"
              strokeLinecap="round"
            />
            <path
              d={`M38 -286 Q${48 + walkSin * 10} -238 ${42 + walkSin * 16} -196`}
              fill="none"
              stroke="#EEA97A"
              strokeWidth="21"
              strokeLinecap="round"
            />
            <circle cx={41 + walkSin * 16} cy="-188" r="10" fill="#FAD2B3" stroke={INK} strokeWidth="2.4" />
          </g>
        )}
      </g>
    </g>
  );
};
