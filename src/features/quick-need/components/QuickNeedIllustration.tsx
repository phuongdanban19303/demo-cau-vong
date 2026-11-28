import type { QuickNeedCardId } from '../types/quickNeed.types';

/**
 * High-contrast, distinct vector illustrations for each quick-need card so children
 * can tell cards apart visually on screen or in printed paper form.
 */
export function QuickNeedIllustration({
  cardId,
  size = 64,
}: {
  cardId: QuickNeedCardId;
  size?: number;
}) {
  switch (cardId) {
    case 'rest':
      return (
        <svg width={size} height={size} viewBox="0 0 80 80" aria-hidden="true">
          <rect x="6" y="6" width="68" height="68" rx="18" fill="#E0F2FE" />
          <path
            d="M22 46c0-8 7-14 18-14s18 6 18 14v8H22v-8Z"
            fill="#38BDF8"
            stroke="#0369A1"
            strokeWidth="3"
          />
          <rect
            x="26"
            y="24"
            width="20"
            height="10"
            rx="5"
            fill="#FFFFFF"
            stroke="#0369A1"
            strokeWidth="2.5"
          />
          <circle cx="57" cy="24" r="5" fill="#FDE047" />
        </svg>
      );
    case 'stop':
      return (
        <svg width={size} height={size} viewBox="0 0 80 80" aria-hidden="true">
          <rect x="6" y="6" width="68" height="68" rx="18" fill="#FEF3C7" />
          <polygon
            points="30,16 50,16 64,30 64,50 50,64 30,64 16,50 16,30"
            fill="#F59E0B"
            stroke="#92400E"
            strokeWidth="3"
          />
          <rect x="28" y="36" width="24" height="8" rx="4" fill="#FFFFFF" />
        </svg>
      );
    case 'help':
      return (
        <svg width={size} height={size} viewBox="0 0 80 80" aria-hidden="true">
          <rect x="6" y="6" width="68" height="68" rx="18" fill="#D1FAE5" />
          <path
            d="M20 44c0-10 8-18 18-18h4c10 0 18 8 18 18 0 6-4 12-10 14H30c-6-2-10-8-10-14Z"
            fill="#34D399"
            stroke="#047857"
            strokeWidth="3"
          />
          <path d="M40 31v18M31 40h18" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" />
        </svg>
      );
    case 'pain':
      return (
        <svg width={size} height={size} viewBox="0 0 80 80" aria-hidden="true">
          <rect x="6" y="6" width="68" height="68" rx="18" fill="#FEE2E2" />
          <rect
            x="20"
            y="30"
            width="40"
            height="20"
            rx="10"
            transform="rotate(-25 40 40)"
            fill="#F87171"
            stroke="#B91C1C"
            strokeWidth="3"
          />
          <circle cx="38" cy="39" r="2.2" fill="#FFFFFF" />
          <circle cx="44" cy="42" r="2.2" fill="#FFFFFF" />
        </svg>
      );
    case 'too-loud':
      return (
        <svg width={size} height={size} viewBox="0 0 80 80" aria-hidden="true">
          <rect x="6" y="6" width="68" height="68" rx="18" fill="#EDE9FE" />
          <path
            d="M22 46v-8a18 18 0 0 1 36 0v8"
            fill="none"
            stroke="#6D28D9"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <rect
            x="16"
            y="42"
            width="11"
            height="18"
            rx="5"
            fill="#A78BFA"
            stroke="#5B21B6"
            strokeWidth="2.5"
          />
          <rect
            x="53"
            y="42"
            width="11"
            height="18"
            rx="5"
            fill="#A78BFA"
            stroke="#5B21B6"
            strokeWidth="2.5"
          />
          <path
            d="M33 44l14 14M47 44L33 58"
            stroke="#5B21B6"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </svg>
      );
  }
}
