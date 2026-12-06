import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { AnRig } from './AnRig';
import { BallV4, BenchBackV4, INK, StoryIconV4 } from './PropsAndIcons';
import { AnimatedWorldV4 } from './VideoV4';

// Helper wrapper that renders any exact frame of our unified 1920x880 animated stage cleanly fitted to 1280x720 (16:9)
const StageSnapshot: React.FC<{ worldFrame: number }> = ({ worldFrame }) => (
  <AbsoluteFill style={{ background: '#FAF5E8', overflow: 'hidden' }}>
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        width: 1920,
        height: 880,
        transform: 'scale(0.66667)',
        transformOrigin: 'top left',
      }}
    >
      <AnimatedWorldV4 worldFrame={worldFrame} />
    </div>
    {/* Seamless soft warm ground strip below 880*0.6667 = 587px up to 720px so 16:9 fills edge-to-edge */}
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 0,
        height: 136,
        background: 'linear-gradient(180deg, #C7DABF 0%, #D5E3C8 100%)',
      }}
    />
  </AbsoluteFill>
);

// Better full-bleed 16:9 crop of the 1920x880 stage (zooms cleanly to cover 1280x720 with zero bottom seam!)
const FullBleedStageStill: React.FC<{ worldFrame: number; shiftY?: number }> = ({
  worldFrame,
  shiftY = 0,
}) => {
  // 880 * 0.8182 = 720 -> width 1920 * 0.8182 = 1571 -> center horizontally (-145px)
  return (
    <AbsoluteFill style={{ background: '#FAF5E8', overflow: 'hidden' }}>
      <div
        style={{
          position: 'absolute',
          left: -145,
          top: shiftY,
          width: 1920,
          height: 880,
          transform: 'scale(0.8182)',
          transformOrigin: 'top left',
        }}
      >
        <AnimatedWorldV4 worldFrame={worldFrame} />
      </div>
    </AbsoluteFill>
  );
};

// Page 1: An just finished playing ball, hugging it walking toward Cô (wide playground)
export const StillPage1Play: React.FC = () => <FullBleedStageStill worldFrame={58} />;

// Page 2: Cô turns & leans in warmly asking "An ơi, con thấy thế nào?"
export const StillPage2Ask: React.FC = () => <FullBleedStageStill worldFrame={136} />;

// Page 3: An says "Con khỏe ạ..." then pauses looking down at the ball to think
export const StillPage3Think: React.FC = () => <FullBleedStageStill worldFrame={208} />;

// Page 4: An expresses "À, con hơi mệt. Con muốn ngồi nghỉ một lát." with matching bench icon
export const StillPage4Tired: React.FC = () => <FullBleedStageStill worldFrame={286} />;

// Page 5: Cô & An sitting comfortably together on the wooden bench, ball placed beside An's sneakers
export const StillPage5Rest: React.FC = () => <FullBleedStageStill worldFrame={476} />;

// Practice Step 1: Recall — An hugging ball on the playground with wooden bench visible on right
export const StillPractice1Recall: React.FC = () => (
  <AbsoluteFill style={{ background: '#FAF5E8', overflow: 'hidden' }}>
    <Img
      src={staticFile('images/playground-bg-v4.jpg')}
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
    />
    <svg width="1280" height="720" viewBox="0 0 1280 720" style={{ position: 'absolute', inset: 0 }}>
      <BenchBackV4 x={980} y={536} scale={0.78} />
      <AnRig
        x={440}
        y={584}
        scale={0.86}
        facing={1}
        armMode="hugBall"
        shoulderDrop={0.55}
        headTilt={5}
        eyeX={3}
        eyeY={1}
        browMood="think"
        mouthMood="think"
      />
    </svg>
  </AbsoluteFill>
);

// Practice Step 2: Your turn — calm sunlit schoolyard with striped ball on left & inviting bench on right
export const StillPractice2YourTurn: React.FC = () => (
  <AbsoluteFill style={{ background: '#FAF5E8', overflow: 'hidden' }}>
    <Img
      src={staticFile('images/playground-bg-v4.jpg')}
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
    />
    <svg width="1280" height="720" viewBox="0 0 1280 720" style={{ position: 'absolute', inset: 0 }}>
      <BenchBackV4 x={940} y={530} scale={0.84} />
      <ellipse cx="385" cy="596" rx="44" ry="11" fill="#8E967E" opacity="0.28" />
      <BallV4 radius={48} cx={385} cy={550} rotation={-20} />
    </svg>
  </AbsoluteFill>
);

// Practice Step 3: Brand-new everyday scene — "Bé vừa đi dạo về nhà" with Ba/Mẹ welcoming An home!
export const StillPractice3WalkHome: React.FC = () => (
  <AbsoluteFill style={{ background: '#FAF5E8', overflow: 'hidden' }}>
    <svg width="1280" height="720" viewBox="0 0 1280 720" style={{ position: 'absolute', inset: 0 }}>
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

      {/* Warm cream home wall & wooden floor */}
      <rect width="1280" height="500" fill="url(#homeWall)" />
      <rect y="500" width="1280" height="220" fill="url(#homeFloor)" />
      <line x1="0" y1="500" x2="1280" y2="500" stroke="#C5AE8D" strokeWidth="3" />

      {/* Sunny afternoon window showing soft outdoor tree & sky */}
      <g transform="translate(465 86)">
        <rect x="0" y="0" width="330" height="220" rx="22" fill="#EBF5EE" stroke={INK} strokeWidth="3" />
        <circle cx="255" cy="58" r="28" fill="#F8DC88" opacity="0.85" />
        <path d="M2 165 Q95 130 190 155 T328 145 L328 218 L2 218 Z" fill="#C4DCB9" />
        <circle cx="80" cy="128" r="46" fill="#9DC2A3" opacity="0.9" />
        {/* Window panes */}
        <line x1="165" y1="0" x2="165" y2="220" stroke="#FAF5E8" strokeWidth="10" />
        <line x1="0" y1="115" x2="330" y2="115" stroke="#FAF5E8" strokeWidth="10" />
        <rect x="0" y="0" width="330" height="220" rx="22" fill="none" stroke={INK} strokeWidth="3.2" />
        {/* Window sill */}
        <rect x="-14" y="214" width="358" height="18" rx="8" fill="#D8B388" stroke={INK} strokeWidth="2.8" />
      </g>

      {/* Left open wooden front doorway (An just walked in from a walk!) */}
      <g transform="translate(55 96)">
        <rect x="0" y="0" width="245" height="404" rx="18" fill="#E6F2EA" stroke={INK} strokeWidth="3" />
        <path d="M2 310 Q120 278 243 296 L243 402 L2 402 Z" fill="#C7DEC0" />
        {/* Open door panel */}
        <path d="M0 10 L74 34 L74 394 L0 404 Z" fill="#D6A578" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
        <circle cx="56" cy="215" r="7" fill="#F7D57E" stroke={INK} strokeWidth="2.2" />
        {/* Cozy woven doormat */}
        <ellipse cx="185" cy="522" rx="108" ry="22" fill="#D7B284" stroke={INK} strokeWidth="2.5" opacity="0.85" />
      </g>

      {/* Soft sage potted plant */}
      <g transform="translate(362 396)">
        <path d="M0 24 C-26 -8 -18 -46 0 -30 C18 -56 38 -20 12 22 Z" fill="#89B89B" stroke={INK} strokeWidth="2.6" />
        <path d="M-8 24 C-40 10 -44 -18 -14 -4" fill="#9EC7AC" stroke={INK} strokeWidth="2.5" />
        <path d="M-24 22 H28 L22 104 H-18 Z" fill="#DA9B78" stroke={INK} strokeWidth="2.8" strokeLinejoin="round" />
      </g>

      {/* Cozy pastel armchair / sofa on the right with warm yellow cushion */}
      <g transform="translate(885 338)">
        <ellipse cx="145" cy="214" rx="158" ry="20" fill="#BFA988" opacity="0.35" />
        {/* Sofa back */}
        <rect x="20" y="10" width="250" height="120" rx="34" fill="#DCE9DD" stroke={INK} strokeWidth="3" />
        {/* Sunny yellow pillow */}
        <rect x="176" y="34" width="70" height="62" rx="20" transform="rotate(8 211 65)" fill="#F7D57E" stroke={INK} strokeWidth="2.6" />
        {/* Seat cushion & armrests */}
        <rect x="0" y="96" width="290" height="72" rx="26" fill="#C9DEC9" stroke={INK} strokeWidth="3" />
        <rect x="-12" y="68" width="44" height="104" rx="20" fill="#BFD6C0" stroke={INK} strokeWidth="2.8" />
        <rect x="258" y="68" width="44" height="104" rx="20" fill="#BFD6C0" stroke={INK} strokeWidth="2.8" />
        {/* Wooden sofa feet */}
        <rect x="24" y="168" width="18" height="36" rx="7" fill="#A67248" stroke={INK} strokeWidth="2.6" />
        <rect x="248" y="168" width="18" height="36" rx="7" fill="#A67248" stroke={INK} strokeWidth="2.6" />
      </g>

      {/* Low round wooden side table with a cool glass of water */}
      <g transform="translate(772 470)">
        <ellipse cx="0" cy="76" rx="54" ry="11" fill="#BFA988" opacity="0.35" />
        <rect x="-32" y="14" width="12" height="60" rx="5" fill="#A67248" stroke={INK} strokeWidth="2.4" />
        <rect x="20" y="14" width="12" height="60" rx="5" fill="#A67248" stroke={INK} strokeWidth="2.4" />
        <ellipse cx="0" cy="12" rx="56" ry="15" fill="#D5A070" stroke={INK} strokeWidth="2.8" />
        {/* Little glass of water */}
        <path d="M-12 -28 H12 L9 8 H-9 Z" fill="#D4ECF4" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
        <path d="M-10 -12 H10 L9 7 H-9 Z" fill="#AEDBEE" />
      </g>

      {/* Warm Parent (Mẹ) welcoming An home on the right-center (matching picture-book style!) */}
      <g transform="translate(658 588) scale(0.84)">
        <ellipse cx="0" cy="5" rx="54" ry="11" fill="#BFA988" opacity="0.32" />
        {/* Legs & home slippers */}
        <rect x="-30" y="-172" width="26" height="156" rx="10" fill="#647888" stroke={INK} strokeWidth="2.8" />
        <rect x="4" y="-172" width="26" height="156" rx="10" fill="#6E8394" stroke={INK} strokeWidth="2.8" />
        <ellipse cx="-20" cy="-2" rx="22" ry="10" fill="#E8B87D" stroke={INK} strokeWidth="2.5" />
        <ellipse cx="18" cy="-2" rx="22" ry="10" fill="#E8B87D" stroke={INK} strokeWidth="2.5" />

        {/* Gently leaning welcoming upper body */}
        <g transform="rotate(-9 0 -170)">
          {/* Soft warm sage-cream home sweater */}
          <path
            d="M-40 -300 C-22 -310 22 -310 40 -300 C48 -260 44 -200 38 -166 H-38 C-44 -200 -48 -260 -40 -300 Z"
            fill="#8BB8A0"
            stroke={INK}
            strokeWidth="2.8"
          />
          {/* Cream collar */}
          <path d="M-18 -304 Q0 -288 18 -304" fill="#FFFDF5" stroke={INK} strokeWidth="2.4" />
          {/* Neck */}
          <rect x="-12" y="-324" width="24" height="26" rx="10" fill="#F2C4A2" stroke={INK} strokeWidth="2.4" />

          {/* Head (soft shoulder-length warm hair, kind smiling parent face) */}
          <g transform="translate(0 -366)">
            <ellipse cx="6" cy="14" rx="48" ry="44" fill="#54392C" stroke={INK} strokeWidth="2.8" />
            <circle cx="-44" cy="4" r="10" fill="#FAD4B6" stroke={INK} strokeWidth="2.5" />
            <ellipse cx="0" cy="0" rx="44" ry="47" fill="#FAD4B6" stroke={INK} strokeWidth="2.8" />
            <path
              d="M-46 0 C-50 -36 -22 -56 6 -54 C36 -52 50 -32 46 6 C38 -12 24 -24 6 -28 C-6 -14 -26 -10 -38 -16 Z"
              fill="#54392C"
              stroke={INK}
              strokeWidth="2.8"
            />
            <g transform="translate(-7 5)">
              <ellipse cx="-22" cy="12" rx="8.5" ry="5" fill="#F2A691" opacity="0.62" />
              <ellipse cx="22" cy="12" rx="8.5" ry="5" fill="#F2A691" opacity="0.62" />
              <path d="M-24 -14 Q-16 -19 -8 -14" stroke="#4D3327" strokeWidth="2.4" fill="none" strokeLinecap="round" />
              <path d="M8 -14 Q16 -19 24 -14" stroke="#4D3327" strokeWidth="2.4" fill="none" strokeLinecap="round" />
              <circle cx="-16" cy="0" r="4.3" fill="#3C2920" />
              <circle cx="-17.5" cy="-1.6" r="1.6" fill="#FFFFFF" />
              <circle cx="16" cy="0" r="4.3" fill="#3C2920" />
              <circle cx="14.5" cy="-1.6" r="1.6" fill="#FFFFFF" />
              <path d="M-9 20 Q0 28 9 20" stroke="#8C4E42" strokeWidth="2.8" fill="none" strokeLinecap="round" />
            </g>
          </g>

          {/* Warm open welcoming arm toward An */}
          <path d="M-36 -282 Q-64 -242 -88 -240" fill="none" stroke={INK} strokeWidth="27" strokeLinecap="round" />
          <path d="M-36 -282 Q-64 -242 -88 -240" fill="none" stroke="#8BB8A0" strokeWidth="21" strokeLinecap="round" />
          <ellipse cx="-98" cy="-240" rx="12" ry="8.5" fill="#FAD4B6" stroke={INK} strokeWidth="2.5" />
          <path d="M36 -282 Q48 -236 38 -196" fill="none" stroke={INK} strokeWidth="26" strokeLinecap="round" />
          <path d="M36 -282 Q48 -236 38 -196" fill="none" stroke="#7DA992" strokeWidth="20" strokeLinecap="round" />
          <circle cx="38" cy="-188" r="10" fill="#FAD4B6" stroke={INK} strokeWidth="2.4" />
        </g>
      </g>

      {/* An walking in from his afternoon walk (exact same V5 rig!) */}
      <AnRig
        x={448}
        y={590}
        scale={0.84}
        facing={1}
        walkPhase={0.55}
        shoulderDrop={0.35}
        eyeX={3}
        eyeY={-1}
        browMood="calm"
        mouthMood="calm"
        armMode="idle"
      />
      {/* Cute small backpack strap detail + subtle green leaf An picked up on the walk */}
      <g transform="translate(476 502) rotate(-18)">
        <path
          d="M0 0 C8 -16 24 -18 28 -10 C22 2 10 8 0 0 Z"
          fill="#8EBD9E"
          stroke={INK}
          strokeWidth="2.3"
          strokeLinejoin="round"
        />
      </g>
    </svg>
  </AbsoluteFill>
);
