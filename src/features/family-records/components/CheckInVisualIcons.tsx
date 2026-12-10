import type {
  BowelBristolGroup,
  MealAmount,
  MoodEmotion,
} from '@/features/family-records/types/familyRecords.types';

/**
 * Compact circular plate SVG illustrating the proportion eaten on a served plate.
 */
export function MealFractionPlate({ amount }: { amount: MealAmount }) {
  const sectorPath: Record<Exclude<MealAmount, 'zero' | 'all' | 'unknown'>, string> = {
    up_to_quarter: 'M 18 18 L 18 5 A 13 13 0 0 1 31 18 Z',
    about_half: 'M 18 18 L 18 5 A 13 13 0 0 1 18 31 Z',
    about_three_quarters: 'M 18 18 L 18 5 A 13 13 0 1 1 5 18 Z',
    nearly_all: 'M 18 18 L 18 5 A 13 13 0 1 1 10.4 7.5 Z',
  };

  return (
    <svg width="28" height="28" viewBox="0 0 36 36" aria-hidden="true" style={{ flexShrink: 0 }}>
      <defs>
        <radialGradient id={`plate-rim-${amount}`} cx="35%" cy="30%" r="72%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#f5e7d8" />
        </radialGradient>
      </defs>
      <circle
        cx="18"
        cy="18"
        r="16"
        fill={`url(#plate-rim-${amount})`}
        stroke="#e2c7ad"
        strokeWidth="1.5"
      />
      <circle cx="18" cy="18" r="13" fill="#fffaf4" stroke="#f0dcc8" strokeWidth="1" />
      {amount === 'all' ? (
        <circle cx="18" cy="18" r="12.5" fill="#f59e0b" opacity="0.88" />
      ) : amount === 'zero' ? (
        <line
          x1="10.5"
          y1="25.5"
          x2="25.5"
          y2="10.5"
          stroke="#d97706"
          strokeWidth="2.2"
          strokeLinecap="round"
          opacity="0.55"
        />
      ) : amount === 'unknown' ? (
        <text x="18" y="22.5" textAnchor="middle" fontSize="13" fontWeight="800" fill="#9a6b43">
          ?
        </text>
      ) : (
        <path d={sectorPath[amount]} fill="#f59e0b" opacity="0.88" />
      )}
    </svg>
  );
}

/**
 * Friendly, sensory-gentle pastel illustration for the 3 clinical Bristol Stool groups.
 */
export function BristolStoolIllustration({ group }: { group: BowelBristolGroup }) {
  if (group === 'hard_1_2') {
    return (
      <svg width="36" height="28" viewBox="0 0 44 32" aria-hidden="true" style={{ flexShrink: 0 }}>
        <rect x="1" y="1" width="42" height="30" rx="10" fill="#fff7ed" stroke="#fed7aa" />
        <circle cx="13" cy="14" r="4.3" fill="#c2855a" />
        <circle cx="22.5" cy="12" r="4.6" fill="#b47448" />
        <circle cx="31.5" cy="16" r="4.2" fill="#c2855a" />
        <circle cx="17.5" cy="21" r="4" fill="#a8683d" />
        <circle cx="26.5" cy="21.5" r="3.8" fill="#c2855a" />
      </svg>
    );
  }
  if (group === 'normal_3_4') {
    return (
      <svg width="36" height="28" viewBox="0 0 44 32" aria-hidden="true" style={{ flexShrink: 0 }}>
        <rect x="1" y="1" width="42" height="30" rx="10" fill="#ecfdf5" stroke="#a7f3d0" />
        <path
          d="M 10 19 C 15 11, 29 11, 34 19"
          fill="none"
          stroke="#9a6b4c"
          strokeWidth="7.5"
          strokeLinecap="round"
        />
        <path
          d="M 13 16.5 C 17 12.5, 25 12.5, 29 15"
          fill="none"
          stroke="#d6b49c"
          strokeWidth="1.6"
          strokeLinecap="round"
          opacity="0.7"
        />
      </svg>
    );
  }
  return (
    <svg width="36" height="28" viewBox="0 0 44 32" aria-hidden="true" style={{ flexShrink: 0 }}>
      <rect x="1" y="1" width="42" height="30" rx="10" fill="#eff6ff" stroke="#bfdbfe" />
      <path
        d="M 9 20 Q 15 14 22 18 T 35 17"
        fill="none"
        stroke="#b07c56"
        strokeWidth="5.5"
        strokeLinecap="round"
      />
      <circle cx="14" cy="11" r="2.2" fill="#c5946d" />
      <circle cx="30" cy="11.5" r="2.5" fill="#c5946d" />
    </svg>
  );
}

/**
 * Pastel 2D/3D-shaded face badge mapped to the 4 Zones of Regulation colors.
 */
export function MoodZoneFace({ emotion }: { emotion: MoodEmotion }) {
  const palette: Record<MoodEmotion, { bg: string; stroke: string; ink: string }> = {
    happy: { bg: '#dcfce7', stroke: '#86efac', ink: '#166534' },
    calm: { bg: '#e0f7f1', stroke: '#6ee7b7', ink: '#065f46' },
    sad: { bg: '#e0f2fe', stroke: '#7dd3fc', ink: '#075985' },
    shutdown: { bg: '#e0e7ff', stroke: '#a5b4fc', ink: '#3730a3' },
    anxious: { bg: '#fef9c3', stroke: '#fde047', ink: '#854d0e' },
    upset: { bg: '#ffedd5', stroke: '#fdba74', ink: '#9a3412' },
    overloaded: { bg: '#ffe4e6', stroke: '#fda4af', ink: '#9f1239' },
    unknown: { bg: '#f3f0f8', stroke: '#d8cde6', ink: '#5b4c73' },
  };
  const { bg, stroke, ink } = palette[emotion];

  return (
    <svg width="26" height="26" viewBox="0 0 32 32" aria-hidden="true" style={{ flexShrink: 0 }}>
      <circle cx="16" cy="16" r="14" fill={bg} stroke={stroke} strokeWidth="1.8" />
      {emotion === 'unknown' ? (
        <text x="16" y="21" textAnchor="middle" fontSize="14" fontWeight="800" fill={ink}>
          ?
        </text>
      ) : (
        <>
          {emotion === 'calm' ? (
            <>
              <path
                d="M 9.5 14 Q 11.5 12 13.5 14"
                fill="none"
                stroke={ink}
                strokeWidth="1.8"
                strokeLinecap="round"
              />
              <path
                d="M 18.5 14 Q 20.5 12 22.5 14"
                fill="none"
                stroke={ink}
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </>
          ) : emotion === 'overloaded' ? (
            <>
              <path
                d="M 9.5 11.5 L 13.5 14.5 M 13.5 11.5 L 9.5 14.5"
                stroke={ink}
                strokeWidth="1.8"
                strokeLinecap="round"
              />
              <path
                d="M 18.5 11.5 L 22.5 14.5 M 22.5 11.5 L 18.5 14.5"
                stroke={ink}
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </>
          ) : (
            <>
              <circle cx="11.5" cy="13.5" r="1.7" fill={ink} />
              <circle cx="20.5" cy="13.5" r="1.7" fill={ink} />
            </>
          )}

          {emotion === 'happy' ? (
            <path
              d="M 10.5 18.5 Q 16 24 21.5 18.5"
              fill="none"
              stroke={ink}
              strokeWidth="2"
              strokeLinecap="round"
            />
          ) : emotion === 'calm' ? (
            <path
              d="M 12 19.5 Q 16 22.2 20 19.5"
              fill="none"
              stroke={ink}
              strokeWidth="1.9"
              strokeLinecap="round"
            />
          ) : emotion === 'sad' ? (
            <path
              d="M 11.5 22 Q 16 18 20.5 22"
              fill="none"
              stroke={ink}
              strokeWidth="1.9"
              strokeLinecap="round"
            />
          ) : emotion === 'anxious' ? (
            <path
              d="M 10.5 20.5 Q 13.2 18.5 16 20.5 T 21.5 20.5"
              fill="none"
              stroke={ink}
              strokeWidth="1.9"
              strokeLinecap="round"
            />
          ) : emotion === 'upset' ? (
            <path
              d="M 11.5 21.5 Q 16 18.2 20.5 21.5"
              fill="none"
              stroke={ink}
              strokeWidth="2"
              strokeLinecap="round"
            />
          ) : emotion === 'overloaded' ? (
            <ellipse cx="16" cy="21" rx="3.4" ry="2.6" fill="none" stroke={ink} strokeWidth="1.9" />
          ) : (
            <line
              x1="12"
              y1="20.5"
              x2="20"
              y2="20.5"
              stroke={ink}
              strokeWidth="2"
              strokeLinecap="round"
            />
          )}
        </>
      )}
    </svg>
  );
}
