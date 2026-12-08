import type { ChildGender } from '@/types/care';
import { cn } from '@/utils/cn';
import type { CategoryIconName } from './CategoryIcon';
import { useChildGender } from './ChildGenderContext';

export type StickerName =
  | CategoryIconName
  | 'receptive-language'
  | 'expressive-speech'
  | 'visual-cognition'
  | 'morning'
  | 'noon'
  | 'afternoon'
  | 'evening'
  | 'star'
  | 'rainbow';

export interface PlayfulStickerProps {
  name: StickerName;
  size?: number;
  className?: string;
  gender?: ChildGender;
}

export function PlayfulSticker({ name, size = 36, className, gender }: PlayfulStickerProps) {
  const activeGender = useChildGender(gender);
  const stickerClass = cn('playful-sticker-3d', className);

  switch (name) {
    case 'morning':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 48 48"
          className={stickerClass}
          aria-hidden="true"
        >
          <defs>
            <radialGradient id="ps-sun-3d" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#FEF9C3" />
              <stop offset="55%" stopColor="#FDE047" />
              <stop offset="100%" stopColor="#F59E0B" />
            </radialGradient>
          </defs>
          <circle
            cx="24"
            cy="24"
            r="12"
            fill="url(#ps-sun-3d)"
            stroke="#D97706"
            strokeWidth="2.3"
          />
          <path
            d="M24 4v5M24 39v5M4 24h5M39 24h5M10 10l3.5 3.5M34.5 34.5L38 38M38 10l-3.5 3.5M13.5 34.5L10 38"
            stroke="#F59E0B"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          {activeGender === 'boy' ? (
            <path
              d="M14 21h20l-2 4.5H16Z"
              fill="#0284C7"
              stroke="#0369A1"
              strokeWidth="1.2"
              opacity="0.88"
            />
          ) : null}
          {activeGender === 'girl' ? (
            <path
              d="M16 12l4-4 4 3 4-3 4 4Z"
              fill="#F7A8CB"
              stroke="#D96B98"
              strokeWidth="1.3"
              strokeLinejoin="round"
            />
          ) : null}
          <circle cx="20" cy="23" r="1.6" fill={activeGender === 'boy' ? '#FFFFFF' : '#78350F'} />
          <circle cx="28" cy="23" r="1.6" fill={activeGender === 'boy' ? '#FFFFFF' : '#78350F'} />
          <path
            d="M20 27.5c1.5 1.8 6.5 1.8 8 0"
            fill="none"
            stroke="#78350F"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'noon':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 48 48"
          className={className}
          aria-hidden="true"
        >
          <circle cx="24" cy="24" r="13" fill="#FDBA74" stroke="#EA580C" strokeWidth="2.4" />
          <path
            d="M24 3v5M24 40v5M3 24h5M40 24h5"
            stroke="#EA580C"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <circle cx="19.5" cy="23" r="1.5" fill="#7C2D12" />
          <circle cx="28.5" cy="23" r="1.5" fill="#7C2D12" />
          <path
            d="M19.5 27.5c1.6 1.8 7.4 1.8 9 0"
            fill="none"
            stroke="#7C2D12"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'afternoon':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 48 48"
          className={className}
          aria-hidden="true"
        >
          <circle cx="31" cy="17" r="9" fill="#FCD34D" stroke="#F59E0B" strokeWidth="2" />
          <path
            d="M14 35h20a7 7 0 0 0 1-13.9A10 10 0 0 0 16 20a8 8 0 0 0-2 15Z"
            fill="#E0F2FE"
            stroke="#38BDF8"
            strokeWidth="2.2"
          />
          <circle cx="20" cy="27" r="1.4" fill="#0369A1" />
          <circle cx="27" cy="27" r="1.4" fill="#0369A1" />
          <path
            d="M21 30.5c1.2 1.2 3.8 1.2 5 0"
            fill="none"
            stroke="#0369A1"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'evening':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 48 48"
          className={className}
          aria-hidden="true"
        >
          <path
            d="M31 11a14 14 0 1 0 9 23A12 12 0 0 1 31 11Z"
            fill="#C7D2FE"
            stroke="#6366F1"
            strokeWidth="2.2"
          />
          <circle cx="35" cy="15" r="2.2" fill="#FDE047" />
          <circle cx="39" cy="23" r="1.6" fill="#FDE047" />
          <circle cx="20" cy="25" r="1.4" fill="#312E81" />
          <path
            d="M20 29c1.2 1.2 3.2 1.2 4.5 0"
            fill="none"
            stroke="#312E81"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'communication':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 48 48"
          className={className}
          aria-hidden="true"
        >
          <circle cx="24" cy="24" r="19" fill="#CCFBF1" stroke="#14B8A6" strokeWidth="2.2" />
          <circle cx="18" cy="21" r="2.2" fill="#0F766E" />
          <circle cx="30" cy="21" r="2.2" fill="#0F766E" />
          <circle cx="14.5" cy="25.5" r="2.5" fill="#FDA4AF" opacity="0.7" />
          <circle cx="33.5" cy="25.5" r="2.5" fill="#FDA4AF" opacity="0.7" />
          <path
            d="M18 28c2.2 2.8 9.8 2.8 12 0"
            fill="none"
            stroke="#0F766E"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'repetitive':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 48 48"
          className={className}
          aria-hidden="true"
        >
          <rect
            x="8"
            y="23"
            width="15"
            height="15"
            rx="4"
            fill="#DDD6FE"
            stroke="#7C3AED"
            strokeWidth="2"
          />
          <rect
            x="25"
            y="23"
            width="15"
            height="15"
            rx="4"
            fill="#FDE68A"
            stroke="#D97706"
            strokeWidth="2"
          />
          <rect
            x="16.5"
            y="10"
            width="15"
            height="15"
            rx="4"
            fill="#A7F3D0"
            stroke="#059669"
            strokeWidth="2"
          />
          <circle cx="21.5" cy="17" r="1.4" fill="#065F46" />
          <circle cx="26.5" cy="17" r="1.4" fill="#065F46" />
        </svg>
      );
    case 'sensory':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 48 48"
          className={className}
          aria-hidden="true"
        >
          <path
            d="M12 25a12 12 0 0 1 24 0"
            fill="none"
            stroke="#F59E0B"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <rect
            x="8"
            y="22"
            width="7"
            height="13"
            rx="3.5"
            fill="#FDE68A"
            stroke="#D97706"
            strokeWidth="2"
          />
          <rect
            x="33"
            y="22"
            width="7"
            height="13"
            rx="3.5"
            fill="#FDE68A"
            stroke="#D97706"
            strokeWidth="2"
          />
          <circle cx="24" cy="28" r="7" fill="#FEF3C7" />
          <path
            d="M21 28c1.5 1.8 4.5 1.8 6 0"
            fill="none"
            stroke="#B45309"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'feeding-gi':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 48 48"
          className={className}
          aria-hidden="true"
        >
          <circle cx="24" cy="26" r="16" fill="#DCFCE7" stroke="#16A34A" strokeWidth="2.2" />
          <circle cx="19" cy="23" r="4.5" fill="#FB7185" />
          <circle cx="29" cy="23" r="4.5" fill="#FACC15" />
          <path
            d="M19 31c2 2.2 8 2.2 10 0"
            fill="none"
            stroke="#166534"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'emotion-sleep':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 48 48"
          className={className}
          aria-hidden="true"
        >
          <circle cx="24" cy="25" r="16" fill="#E0E7FF" stroke="#4F46E5" strokeWidth="2.2" />
          <circle cx="15" cy="13" r="4.5" fill="#C7D2FE" stroke="#4F46E5" strokeWidth="2" />
          <circle cx="33" cy="13" r="4.5" fill="#C7D2FE" stroke="#4F46E5" strokeWidth="2" />
          <path
            d="M17 24c1.2 1.2 2.8 1.2 4 0M27 24c1.2 1.2 2.8 1.2 4 0"
            fill="none"
            stroke="#312E81"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M20 30c2 1.8 6 1.8 8 0"
            fill="none"
            stroke="#312E81"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'loud-force':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 48 48"
          className={className}
          aria-hidden="true"
        >
          <rect
            x="8"
            y="16"
            width="12"
            height="16"
            rx="4"
            fill="#A7F3D0"
            stroke="#059669"
            strokeWidth="2.2"
          />
          <path
            d="M20 18l10-6v24l-10-6Z"
            fill="#6EE7B7"
            stroke="#059669"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path
            d="M35 18c3 3.5 3 8.5 0 12"
            fill="none"
            stroke="#0284C7"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            d="M39 14c4.5 5.5 4.5 14.5 0 20"
            fill="none"
            stroke="#38BDF8"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'self-injury':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 48 48"
          className={className}
          aria-hidden="true"
        >
          <path
            d="M24 8l13 5v10c0 9-5.5 15-13 18-7.5-3-13-9-13-18V13Z"
            fill="#EDE9FE"
            stroke="#7C3AED"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path
            d="M24 29.5s-6.5-4.3-6.5-8.5a3.7 3.7 0 0 1 6.5-2.3A3.7 3.7 0 0 1 30.5 21c0 4.2-6.5 8.5-6.5 8.5Z"
            fill="#FDA4AF"
            stroke="#E11D48"
            strokeWidth="1.8"
          />
        </svg>
      );
    case 'receptive-language':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 48 48"
          className={stickerClass}
          aria-hidden="true"
        >
          <circle cx="22" cy="24" r="14" fill="#E0F2FE" stroke="#0284C7" strokeWidth="2.2" />
          <path
            d="M19 20a5.2 5.2 0 0 1 9.8 2.5c0 3-3.2 4-3.2 6.8a2.3 2.3 0 0 1-4.5.3"
            fill="none"
            stroke="#0369A1"
            strokeWidth="2.3"
            strokeLinecap="round"
          />
          <path
            d="M38 17c2.4 3.5 2.4 10.5 0 14"
            fill="none"
            stroke="#38BDF8"
            strokeWidth="2.3"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'expressive-speech':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 48 48"
          className={stickerClass}
          aria-hidden="true"
        >
          <path
            d="M10 15c0-4.4 3.6-8 8-8h14c4.4 0 8 3.6 8 8v12c0 4.4-3.6 8-8 8H20l-7.5 5.2c-1 .7-2.5 0-2.5-1.3V15Z"
            fill="#FCE7F3"
            stroke="#DB2777"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <circle cx="19" cy="21" r="2" fill="#9D174D" />
          <circle cx="25" cy="21" r="2" fill="#9D174D" />
          <circle cx="31" cy="21" r="2" fill="#9D174D" />
        </svg>
      );
    case 'visual-cognition':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 48 48"
          className={stickerClass}
          aria-hidden="true"
        >
          <rect
            x="7"
            y="10"
            width="16"
            height="24"
            rx="5"
            fill="#CCFBF1"
            stroke="#0D9488"
            strokeWidth="2.1"
          />
          <rect
            x="25"
            y="14"
            width="16"
            height="24"
            rx="5"
            fill="#E0F2FE"
            stroke="#0284C7"
            strokeWidth="2.1"
          />
          <circle cx="15" cy="22" r="4" fill="#FDE047" stroke="#CA8A04" strokeWidth="1.5" />
          <circle cx="33" cy="26" r="4" fill="#FDE047" stroke="#CA8A04" strokeWidth="1.5" />
        </svg>
      );
    case 'star':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 48 48"
          className={stickerClass}
          aria-hidden="true"
        >
          <defs>
            <radialGradient id="ps-star-3d" cx="35%" cy="28%" r="72%">
              <stop offset="0%" stopColor={activeGender === 'girl' ? '#FFF6FA' : '#FEF9C3'} />
              <stop offset="55%" stopColor={activeGender === 'girl' ? '#FAC9DE' : '#FDE047'} />
              <stop offset="100%" stopColor={activeGender === 'girl' ? '#E27CA7' : '#D97706'} />
            </radialGradient>
          </defs>
          {activeGender === 'boy' ? (
            <circle cx="24" cy="24" r="20" fill="#DBEAFE" stroke="#0284C7" strokeWidth="2" />
          ) : null}
          {activeGender === 'girl' ? (
            <circle cx="24" cy="24" r="20" fill="#FDEEF5" stroke="#E88CB3" strokeWidth="2" />
          ) : null}
          <path
            d="M24 7l5.2 10.4 11.4 1.6-8.2 8 1.9 11.3L24 33l-10.3 5.3 1.9-11.3-8.2-8 11.4-1.6Z"
            fill="url(#ps-star-3d)"
            stroke={activeGender === 'girl' ? '#C75B88' : '#B45309'}
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          <circle
            cx="20.5"
            cy="23"
            r="1.4"
            fill={activeGender === 'girl' ? '#9B3D66' : '#78350F'}
          />
          <circle
            cx="27.5"
            cy="23"
            r="1.4"
            fill={activeGender === 'girl' ? '#9B3D66' : '#78350F'}
          />
          <path
            d="M21 26.5c1.5 1.5 4.5 1.5 6 0"
            fill="none"
            stroke={activeGender === 'girl' ? '#9B3D66' : '#78350F'}
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'rainbow':
    default:
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 48 48"
          className={stickerClass}
          aria-hidden="true"
        >
          <path
            d="M8 31a16 16 0 0 1 32 0"
            fill="none"
            stroke={
              activeGender === 'boy' ? '#0284C7' : activeGender === 'girl' ? '#E88CB3' : '#FB7185'
            }
            strokeWidth="4.2"
            strokeLinecap="round"
          />
          <path
            d="M13 31a11 11 0 0 1 22 0"
            fill="none"
            stroke={
              activeGender === 'boy' ? '#38BDF8' : activeGender === 'girl' ? '#C084FC' : '#FACC15'
            }
            strokeWidth="4.2"
            strokeLinecap="round"
          />
          <path
            d="M18 31a6 6 0 0 1 12 0"
            fill="none"
            stroke={
              activeGender === 'boy' ? '#FACC15' : activeGender === 'girl' ? '#67E8F9' : '#38BDF8'
            }
            strokeWidth="4.2"
            strokeLinecap="round"
          />
          <path
            d="M10 34h28a4 4 0 0 0 0-8 5 5 0 0 0-9-2 6 6 0 0 0-10 0 5 5 0 0 0-9 2 4 4 0 0 0 0 8Z"
            fill="#FFFFFF"
            stroke="#94A3B8"
            strokeWidth="1.8"
          />
        </svg>
      );
  }
}
