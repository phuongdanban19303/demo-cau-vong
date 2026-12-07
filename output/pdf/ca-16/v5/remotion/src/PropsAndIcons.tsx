import React from 'react';

export const INK = '#593E31';
export const INK_SOFT = '#785847';

export type IconKindV4 = 'khoe' | 'hoi-met' | 'choi-tiep' | 'ngoi-nghi' | 'nghe-doc';

// Matching soft-shaded picture-book play ball (reused in An's hands, bouncing, and resting by his feet)
export const BallV4: React.FC<{
  radius?: number;
  rotation?: number;
  cx?: number;
  cy?: number;
}> = ({ radius = 36, rotation = 0, cx = 0, cy = 0 }) => {
  const clipId = `ballV4Clip_${Math.round(radius)}_${Math.round(cx)}_${Math.round(cy)}`;
  return (
    <g transform={`translate(${cx} ${cy}) rotate(${rotation})`}>
      <defs>
        <clipPath id={clipId}>
          <circle cx="0" cy="0" r={radius - 1} />
        </clipPath>
        <radialGradient id={`${clipId}_grad`} cx="32%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#FFF7E2" stopOpacity="0.38" />
          <stop offset="65%" stopColor="#EB936C" stopOpacity="0" />
          <stop offset="100%" stopColor="#9B5035" stopOpacity="0.22" />
        </radialGradient>
      </defs>
      <circle cx="0" cy="0" r={radius} fill="#EB936C" />
      <g clipPath={`url(#${clipId})`}>
        <rect
          x={-radius * 1.3}
          y={-radius * 0.36}
          width={radius * 2.6}
          height={radius * 0.72}
          transform="rotate(-24)"
          fill="#F7D57E"
        />
        <ellipse
          cx={-radius * 0.34}
          cy={-radius * 0.44}
          rx={radius * 0.32}
          ry={radius * 0.16}
          transform="rotate(-22)"
          fill="#FFFDF5"
          opacity="0.48"
        />
        <circle cx="0" cy="0" r={radius} fill={`url(#${clipId}_grad)`} />
      </g>
      <circle cx="0" cy="0" r={radius} fill="none" stroke={INK} strokeWidth="2.8" />
    </g>
  );
};

// Consistent wooden park bench placed on the RIGHT side of the schoolyard (split into back layer & front seat layer if needed)
export const BenchBackV4: React.FC<{ x: number; y: number; scale?: number }> = ({
  x,
  y,
  scale = 1,
}) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    {/* Ground shadow under bench */}
    <ellipse cx="0" cy="78" rx="185" ry="20" fill="#8C997C" opacity="0.28" />
    {/* Back posts */}
    <rect
      x="-142"
      y="-76"
      width="16"
      height="148"
      rx="7"
      fill="#A67248"
      stroke={INK}
      strokeWidth="2.8"
    />
    <rect
      x="126"
      y="-76"
      width="16"
      height="148"
      rx="7"
      fill="#A67248"
      stroke={INK}
      strokeWidth="2.8"
    />
    {/* Backrest slats (warm honey wood matching the bench icon!) */}
    <rect
      x="-164"
      y="-72"
      width="328"
      height="27"
      rx="10"
      fill="#D8A371"
      stroke={INK}
      strokeWidth="2.8"
    />
    <rect
      x="-164"
      y="-36"
      width="328"
      height="27"
      rx="10"
      fill="#CC9461"
      stroke={INK}
      strokeWidth="2.8"
    />
    {/* Subtle soft wood highlights */}
    <line
      x1="-148"
      y1="-63"
      x2="110"
      y2="-63"
      stroke="#F0CCA4"
      strokeWidth="3"
      strokeLinecap="round"
      opacity="0.55"
    />
    <line
      x1="-148"
      y1="-27"
      x2="90"
      y2="-27"
      stroke="#E8BF93"
      strokeWidth="3"
      strokeLinecap="round"
      opacity="0.45"
    />
    {/* Little gentle green leaf resting near the right corner */}
    <path
      d="M152 -74 C156 -92 174 -97 183 -92 C179 -76 167 -67 152 -74 Z"
      fill="#8EBD9E"
      stroke={INK}
      strokeWidth="2.4"
      strokeLinejoin="round"
    />
    {/* Seat surface */}
    <rect
      x="-176"
      y="4"
      width="352"
      height="26"
      rx="10"
      fill="#C48B59"
      stroke={INK}
      strokeWidth="2.8"
    />
    <line
      x1="-156"
      y1="12"
      x2="156"
      y2="12"
      stroke="#E5BA8C"
      strokeWidth="3"
      strokeLinecap="round"
      opacity="0.45"
    />
    {/* Front legs */}
    <rect
      x="-152"
      y="28"
      width="18"
      height="50"
      rx="7"
      fill="#9E6A42"
      stroke={INK}
      strokeWidth="2.8"
    />
    <rect
      x="134"
      y="28"
      width="18"
      height="50"
      rx="7"
      fill="#9E6A42"
      stroke={INK}
      strokeWidth="2.8"
    />
  </g>
);

// Unified V4 Icon Set — exact same warm selective-outline picture-book style & matching bench silhouette!
export const StoryIconV4: React.FC<{ kind: IconKindV4; size?: number }> = ({ kind, size = 64 }) => {
  switch (kind) {
    case 'khoe':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <g stroke="#E9B84F" strokeWidth="3" strokeLinecap="round">
            <line x1="32" y1="5" x2="32" y2="10" />
            <line x1="32" y1="54" x2="32" y2="59" />
            <line x1="5" y1="32" x2="10" y2="32" />
            <line x1="54" y1="32" x2="59" y2="32" />
            <line x1="13" y1="13" x2="16.5" y2="16.5" />
            <line x1="47.5" y1="47.5" x2="51" y2="51" />
            <line x1="51" y1="13" x2="47.5" y2="16.5" />
            <line x1="16.5" y1="47.5" x2="13" y2="51" />
          </g>
          <circle cx="32" cy="32" r="18" fill="#F8D87C" stroke={INK} strokeWidth="2.6" />
          <ellipse cx="22.5" cy="35" rx="3.4" ry="2.2" fill="#F2A28D" opacity="0.85" />
          <ellipse cx="41.5" cy="35" rx="3.4" ry="2.2" fill="#F2A28D" opacity="0.85" />
          <circle cx="25.5" cy="29.5" r="2.3" fill={INK} />
          <circle cx="38.5" cy="29.5" r="2.3" fill={INK} />
          <path
            d="M25.5 36.5C27.5 40.5 36.5 40.5 38.5 36.5"
            stroke={INK}
            strokeWidth="2.6"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'hoi-met':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <circle cx="30" cy="34" r="19" fill="#F2E2CC" stroke={INK} strokeWidth="2.6" />
          <ellipse cx="20.5" cy="38" rx="3.3" ry="2.1" fill="#EEA794" opacity="0.72" />
          <ellipse cx="39.5" cy="38" rx="3.3" ry="2.1" fill="#EEA794" opacity="0.72" />
          <path
            d="M20.5 32.5C22.2 35 25.5 35 27.2 32.5"
            stroke={INK}
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <path
            d="M32.8 32.5C34.5 35 37.8 35 39.5 32.5"
            stroke={INK}
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <path d="M21 28L26.5 29.2" stroke={INK} strokeWidth="2.1" strokeLinecap="round" />
          <path d="M39 28L33.5 29.2" stroke={INK} strokeWidth="2.1" strokeLinecap="round" />
          <path
            d="M26.5 42.2C28.8 40.8 31.2 40.8 33.5 42.2"
            stroke={INK}
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <path
            d="M50 18C50 18 55 24 55 27.5C55 30.3 52.8 32.5 50 32.5C47.2 32.5 45 30.3 45 27.5C45 24 50 18 50 18Z"
            fill="#C7E3EE"
            stroke={INK}
            strokeWidth="2.3"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'choi-tiep':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <path
            d="M9 48C14 35 21 31 27 33"
            stroke="#8EBD9E"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeDasharray="4 5"
          />
          <ellipse cx="37" cy="54" rx="14" ry="3.5" fill="#C9BDA4" opacity="0.65" />
          <g transform="translate(36 31) rotate(-24)">
            <circle cx="0" cy="0" r="18" fill="#EB936C" stroke={INK} strokeWidth="2.6" />
            <path d="M-16.2 -7H16.2V7H-16.2Z" fill="#F7D57E" />
            <circle cx="0" cy="0" r="18" stroke={INK} strokeWidth="2.6" />
          </g>
        </svg>
      );

    case 'ngoi-nghi':
      // Matches BenchBackV4 1:1 (two honey-wood backrest slats, rounded seat plank, green leaf on top-right)
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <ellipse cx="32" cy="54.5" rx="22" ry="3.2" fill="#C4BA9F" opacity="0.55" />
          {/* Little green leaf matching the playground bench */}
          <path
            d="M47 19C48.5 11.5 55.5 9.5 58.5 11C57.5 16.5 53 20.5 47 19Z"
            fill="#8EBD9E"
            stroke={INK}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          {/* Back posts & front legs */}
          <rect
            x="14.5"
            y="19"
            width="4.5"
            height="34"
            rx="2"
            fill="#A67248"
            stroke={INK}
            strokeWidth="2.1"
          />
          <rect
            x="45"
            y="19"
            width="4.5"
            height="34"
            rx="2"
            fill="#A67248"
            stroke={INK}
            strokeWidth="2.1"
          />
          {/* Two honey-wood backrest slats */}
          <rect
            x="10"
            y="20"
            width="44"
            height="7.5"
            rx="3.4"
            fill="#D8A371"
            stroke={INK}
            strokeWidth="2.3"
          />
          <rect
            x="10"
            y="29.5"
            width="44"
            height="7.5"
            rx="3.4"
            fill="#CC9461"
            stroke={INK}
            strokeWidth="2.3"
          />
          {/* Seat plank */}
          <rect
            x="7"
            y="39"
            width="50"
            height="8.5"
            rx="3.8"
            fill="#C48B59"
            stroke={INK}
            strokeWidth="2.4"
          />
        </svg>
      );

    case 'nghe-doc':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <path
            d="M14 25H23L35 16C36.8 14.7 39 16 39 18.2V45.8C39 48 36.8 49.3 35 48L23 39H14C11.8 39 10 37.2 10 35V29C10 26.8 11.8 25 14 25Z"
            fill="#4BB5A2"
            stroke={INK}
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <line
            x1="22"
            y1="26.5"
            x2="22"
            y2="37.5"
            stroke="#F8D87C"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M45 25C48.2 28.5 48.2 35.5 45 39"
            stroke={INK}
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <path
            d="M50.5 19.5C56 26 56 38 50.5 44.5"
            stroke="#EB936C"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
        </svg>
      );
  }
};

export const ICON_LABELS_V4: Record<IconKindV4, string> = {
  khoe: 'Khỏe',
  'hoi-met': 'Hơi mệt',
  'choi-tiep': 'Chơi tiếp',
  'ngoi-nghi': 'Ngồi nghỉ',
  'nghe-doc': 'Nghe đọc',
};

export const ICON_TINTS_V4: Record<IconKindV4, { bg: string; border: string; text: string }> = {
  khoe: { bg: '#FFF7E0', border: '#E8C56E', text: '#5A4117' },
  'hoi-met': { bg: '#F7EFE5', border: '#D7BEA2', text: '#593E31' },
  'choi-tiep': { bg: '#FDEEE4', border: '#E4A88B', text: '#693B28' },
  'ngoi-nghi': { bg: '#E9F4EC', border: '#9CC1A7', text: '#264E40' },
  'nghe-doc': { bg: '#E6F4F0', border: '#8ABBB0', text: '#1F4D45' },
};
