import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { AnRig } from './AnRig';
import { INK } from './PropsAndIcons';
import { AnimatedWorldV4 } from './VideoV4';
import { evaluateAnStaticStride } from './motionKinematics';

// Full-bleed 16:9 crop of the unified 1920x880 3D Pixar stage scaled cleanly to 1280x720
const FullBleedStageStill: React.FC<{ worldFrame: number }> = ({ worldFrame }) => {
  // 880 * 0.8182 = 720 -> width 1920 * 0.8182 = 1571 -> center horizontally (-145px)
  return (
    <AbsoluteFill style={{ background: '#FAF5E8', overflow: 'hidden' }}>
      <div
        style={{
          position: 'absolute',
          left: -145,
          top: 0,
          width: 1920,
          height: 880,
          transform: 'scale(0.8182)',
          transformOrigin: 'top left',
        }}
      >
        <AnimatedWorldV4 worldFrame={worldFrame} preferStill />
      </div>
    </AbsoluteFill>
  );
};

// Page 1: 3D Pixar — An hugging striped ball walking toward Cô with planted orange sneaker on sandy path
export const StillPage1Play: React.FC = () => (
  <AbsoluteFill style={{ background: '#FAF5E8', overflow: 'hidden' }}>
    <Img
      src={staticFile('images/3d/kf-2-walk-to-teacher.jpg')}
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
    />
  </AbsoluteFill>
);

// Page 2: 3D Pixar — Cô bends gently with soft 5-finger open palm asking "An ơi, con thấy thế nào?"
export const StillPage2Ask: React.FC = () => (
  <AbsoluteFill style={{ background: '#FAF5E8', overflow: 'hidden' }}>
    <Img
      src={staticFile('images/3d/kf-3-teacher-ask.jpg')}
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
    />
  </AbsoluteFill>
);

// Page 3: 3D Pixar — An pauses looking down thoughtfully at the ball in his arms (with soft thought dots)
export const StillPage3Think: React.FC = () => <FullBleedStageStill worldFrame={208} />;

// Page 4: 3D Pixar — An expresses "À, con hơi mệt. Con muốn ngồi nghỉ một lát." with synced Hơi mệt & Ngồi nghỉ cards
export const StillPage4Tired: React.FC = () => <FullBleedStageStill worldFrame={286} />;

// Page 5: 3D Pixar — An & Cô sitting comfortably on honey-wood bench, ball resting beside An's orange sneakers
export const StillPage5Rest: React.FC = () => (
  <AbsoluteFill style={{ background: '#FAF5E8', overflow: 'hidden' }}>
    <Img
      src={staticFile('images/3d/kf-7-bench-rest.jpg')}
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
    />
  </AbsoluteFill>
);

// Practice Step 1: 3D Pixar — Recall ("Nhớ lại chuyện của An": An hugging ball thoughtfully with bench visible on right)
export const StillPractice1Recall: React.FC = () => (
  <AbsoluteFill style={{ background: '#FAF5E8', overflow: 'hidden' }}>
    <Img
      src={staticFile('images/3d/kf-4-an-think.jpg')}
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        objectFit: 'cover',
        transform: 'scale(1.02)',
      }}
    />
  </AbsoluteFill>
);

// Practice Step 2: 3D Pixar — Your turn (calm sunlit 3D playground with coral-yellow striped ball on left & inviting wooden bench on right)
export const StillPractice2YourTurn: React.FC = () => (
  <AbsoluteFill style={{ background: '#FAF5E8', overflow: 'hidden' }}>
    <Img
      src={staticFile('images/3d/practice-2-yourturn-3d.jpg')}
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
    />
  </AbsoluteFill>
);

// Practice Step 3: Everyday scene — "Bé vừa đi dạo về nhà" with Mẹ welcoming An home
export const StillPractice3WalkHome: React.FC = () => {
  const anHomeX = 438;
  const anHomeY = 594;
  const anHomeScale = 0.84;
  const anHomeStride = evaluateAnStaticStride(anHomeX, anHomeY, anHomeScale, 24, 8);

  return (
    <AbsoluteFill style={{ background: '#FAF5E8', overflow: 'hidden' }}>
      <svg
        width="1280"
        height="720"
        viewBox="0 0 1280 720"
        style={{ position: 'absolute', inset: 0 }}
      >
        <defs>
          <linearGradient id="homeWall" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FDF9EE" />
            <stop offset="100%" stopColor="#F3EBD8" />
          </linearGradient>
          <linearGradient id="homeFloor" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#E9D6B5" />
            <stop offset="100%" stopColor="#DFC69F" />
          </linearGradient>
        </defs>

        <rect width="1280" height="500" fill="url(#homeWall)" />
        <rect y="500" width="1280" height="220" fill="url(#homeFloor)" />
        <line x1="0" y1="500" x2="1280" y2="500" stroke="#C5AE8D" strokeWidth="3" />

        <g transform="translate(465 62)">
          <rect
            x="0"
            y="0"
            width="330"
            height="214"
            rx="22"
            fill="#EBF5EE"
            stroke={INK}
            strokeWidth="3"
          />
          <circle cx="255" cy="56" r="28" fill="#F8DC88" opacity="0.85" />
          <path d="M2 160 Q95 126 190 150 T328 140 L328 212 L2 212 Z" fill="#C4DCB9" />
          <circle cx="80" cy="124" r="46" fill="#9DC2A3" opacity="0.9" />
          <line x1="165" y1="0" x2="165" y2="214" stroke="#FAF5E8" strokeWidth="10" />
          <line x1="0" y1="112" x2="330" y2="112" stroke="#FAF5E8" strokeWidth="10" />
          <rect
            x="0"
            y="0"
            width="330"
            height="214"
            rx="22"
            fill="none"
            stroke={INK}
            strokeWidth="3.2"
          />
          <rect
            x="-14"
            y="208"
            width="358"
            height="18"
            rx="8"
            fill="#D8B388"
            stroke={INK}
            strokeWidth="2.8"
          />
        </g>

        <g transform="translate(55 96)">
          <rect
            x="0"
            y="0"
            width="245"
            height="404"
            rx="18"
            fill="#E6F2EA"
            stroke={INK}
            strokeWidth="3"
          />
          <path d="M2 310 Q120 278 243 296 L243 402 L2 402 Z" fill="#C7DEC0" />
          <path
            d="M0 10 L74 34 L74 394 L0 404 Z"
            fill="#D6A578"
            stroke={INK}
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <circle cx="56" cy="215" r="7" fill="#F7D57E" stroke={INK} strokeWidth="2.2" />
          <ellipse
            cx="185"
            cy="522"
            rx="108"
            ry="22"
            fill="#D7B284"
            stroke={INK}
            strokeWidth="2.5"
            opacity="0.85"
          />
        </g>

        <g transform="translate(350 396)">
          <path
            d="M0 24 C-26 -8 -18 -46 0 -30 C18 -56 38 -20 12 22 Z"
            fill="#89B89B"
            stroke={INK}
            strokeWidth="2.6"
          />
          <path d="M-8 24 C-40 10 -44 -18 -14 -4" fill="#9EC7AC" stroke={INK} strokeWidth="2.5" />
          <path
            d="M-24 22 H28 L22 104 H-18 Z"
            fill="#DA9B78"
            stroke={INK}
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
        </g>

        <g transform="translate(885 338)">
          <ellipse cx="145" cy="214" rx="158" ry="20" fill="#BFA988" opacity="0.35" />
          <rect
            x="20"
            y="10"
            width="250"
            height="120"
            rx="34"
            fill="#DCE9DD"
            stroke={INK}
            strokeWidth="3"
          />
          <rect
            x="176"
            y="34"
            width="70"
            height="62"
            rx="20"
            transform="rotate(8 211 65)"
            fill="#F7D57E"
            stroke={INK}
            strokeWidth="2.6"
          />
          <rect
            x="0"
            y="96"
            width="290"
            height="72"
            rx="26"
            fill="#C9DEC9"
            stroke={INK}
            strokeWidth="3"
          />
          <rect
            x="-12"
            y="68"
            width="44"
            height="104"
            rx="20"
            fill="#BFD6C0"
            stroke={INK}
            strokeWidth="2.8"
          />
          <rect
            x="258"
            y="68"
            width="44"
            height="104"
            rx="20"
            fill="#BFD6C0"
            stroke={INK}
            strokeWidth="2.8"
          />
          <rect
            x="24"
            y="168"
            width="18"
            height="36"
            rx="7"
            fill="#A67248"
            stroke={INK}
            strokeWidth="2.6"
          />
          <rect
            x="248"
            y="168"
            width="18"
            height="36"
            rx="7"
            fill="#A67248"
            stroke={INK}
            strokeWidth="2.6"
          />
        </g>

        <g transform="translate(772 470)">
          <ellipse cx="0" cy="76" rx="54" ry="11" fill="#BFA988" opacity="0.35" />
          <rect
            x="-32"
            y="14"
            width="12"
            height="60"
            rx="5"
            fill="#A67248"
            stroke={INK}
            strokeWidth="2.4"
          />
          <rect
            x="20"
            y="14"
            width="12"
            height="60"
            rx="5"
            fill="#A67248"
            stroke={INK}
            strokeWidth="2.4"
          />
          <ellipse cx="0" cy="12" rx="56" ry="15" fill="#D5A070" stroke={INK} strokeWidth="2.8" />
          <path
            d="M-12 -28 H12 L9 8 H-9 Z"
            fill="#D4ECF4"
            stroke={INK}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path d="M-10 -12 H10 L9 7 H-9 Z" fill="#AEDBEE" />
        </g>

        <g transform="translate(658 594) scale(0.84)">
          <ellipse cx="0" cy="5" rx="58" ry="11.5" fill="#BFA988" opacity="0.34" />
          <path
            d="M-20 -174 L-26 -90 L-24 -12"
            fill="none"
            stroke={INK}
            strokeWidth="31"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M-20 -174 L-26 -90 L-24 -12"
            fill="none"
            stroke="#647888"
            strokeWidth="25.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M18 -174 L16 -90 L22 -12"
            fill="none"
            stroke={INK}
            strokeWidth="31"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M18 -174 L16 -90 L22 -12"
            fill="none"
            stroke="#6E8394"
            strokeWidth="25.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M-46 -2 C-46 -9 -30 -11 -11 -9 C-4 -8 -2 -2 -4 3 C-6 7 -40 8 -46 2 Z"
            fill="#E8B87D"
            stroke={INK}
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <path
            d="M0 -2 C0 -9 16 -11 35 -9 C42 -8 44 -2 42 3 C40 7 6 8 0 2 Z"
            fill="#E8B87D"
            stroke={INK}
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <path
            d="M-36 -184 H36 C38 -166 34 -156 26 -156 H-26 C-34 -156 -38 -166 -36 -184 Z"
            fill="#6B8090"
            stroke={INK}
            strokeWidth="2.6"
            strokeLinejoin="round"
          />

          <g transform="rotate(-7 0 -172)">
            <path
              d="M36 -284 L46 -234 L36 -194"
              fill="none"
              stroke={INK}
              strokeWidth="26.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M36 -284 L46 -234 L36 -194"
              fill="none"
              stroke="#7DA992"
              strokeWidth="21"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <ellipse
              cx="35"
              cy="-188"
              rx="10"
              ry="8.4"
              fill="#FAD4B6"
              stroke={INK}
              strokeWidth="2.4"
            />
            <path
              d="M-40 -300 C-22 -310 22 -310 40 -300 C48 -260 45 -198 39 -166 C14 -160 -14 -160 -39 -166 C-45 -198 -48 -260 -40 -300 Z"
              fill="#8BB8A0"
              stroke={INK}
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
            <path d="M-18 -304 Q0 -288 18 -304" fill="#FFFDF5" stroke={INK} strokeWidth="2.4" />
            <rect
              x="-12"
              y="-324"
              width="24"
              height="26"
              rx="10"
              fill="#F2C4A2"
              stroke={INK}
              strokeWidth="2.4"
            />

            <g transform="translate(0 -366) rotate(-2)">
              <ellipse
                cx="6"
                cy="4"
                rx="46"
                ry="34"
                fill="#54392C"
                stroke={INK}
                strokeWidth="2.8"
              />
              <circle cx="-44" cy="4" r="10" fill="#FAD4B6" stroke={INK} strokeWidth="2.5" />
              <ellipse
                cx="0"
                cy="0"
                rx="44"
                ry="47"
                fill="#FAD4B6"
                stroke={INK}
                strokeWidth="2.8"
              />
              <path
                d="M-46 0 C-50 -36 -22 -56 6 -54 C36 -52 50 -32 46 6 C38 -12 24 -24 6 -28 C-6 -14 -26 -10 -38 -16 Z"
                fill="#54392C"
                stroke={INK}
                strokeWidth="2.8"
              />
              <g transform="translate(-7 5)">
                <ellipse cx="-22" cy="12" rx="8.5" ry="5" fill="#F2A691" opacity="0.62" />
                <ellipse cx="22" cy="12" rx="8.5" ry="5" fill="#F2A691" opacity="0.62" />
                <path
                  d="M-24 -14 Q-16 -19 -8 -14"
                  stroke="#4D3327"
                  strokeWidth="2.4"
                  fill="none"
                  strokeLinecap="round"
                />
                <path
                  d="M8 -14 Q16 -19 24 -14"
                  stroke="#4D3327"
                  strokeWidth="2.4"
                  fill="none"
                  strokeLinecap="round"
                />
                <circle cx="-16" cy="0" r="4.3" fill="#3C2920" />
                <circle cx="-17.5" cy="-1.6" r="1.6" fill="#FFFFFF" />
                <circle cx="16" cy="0" r="4.3" fill="#3C2920" />
                <circle cx="14.5" cy="-1.6" r="1.6" fill="#FFFFFF" />
                <path
                  d="M-9 20 Q0 28 9 20"
                  stroke="#8C4E42"
                  strokeWidth="2.8"
                  fill="none"
                  strokeLinecap="round"
                />
              </g>
            </g>

            <path
              d="M-36 -284 L-58 -236 L-96 -232"
              fill="none"
              stroke={INK}
              strokeWidth="27"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M-36 -284 L-58 -236 L-96 -232"
              fill="none"
              stroke="#8BB8A0"
              strokeWidth="21.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <g transform="translate(-100 -232) rotate(172)">
              <path
                d="M-4 -7 C4 -9 14 -6 19 -1 C21 2 18 6 12 7 C5 8 -3 7 -5 3 Z"
                fill="#FAD4B6"
                stroke={INK}
                strokeWidth="2.4"
                strokeLinejoin="round"
              />
              <path
                d="M-1 5 Q5 11 10 7"
                fill="#FAD4B6"
                stroke={INK}
                strokeWidth="2.2"
                strokeLinecap="round"
              />
            </g>
          </g>
        </g>

        <AnRig
          x={anHomeX}
          y={anHomeY}
          scale={anHomeScale}
          facing={1}
          bodyDropOverride={anHomeStride.bodyDrop}
          articulatedLegs={anHomeStride.legs}
          shoulderDrop={0.32}
          eyeX={3}
          eyeY={-1}
          browMood="calm"
          mouthMood="calm"
          armMode="holdLeaf"
        />
      </svg>
    </AbsoluteFill>
  );
};
