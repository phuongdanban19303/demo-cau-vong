import { useId } from 'react';
import type { PathNodeGlyph } from '../types/learningPath.types';

interface PathGlyph3DProps {
  glyph: PathNodeGlyph | 'milestone-star';
  size?: number;
  className?: string;
}

/**
 * Soft 3D clay-style pastel SVG glyphs for the Learning Path tree nodes and clusters.
 */
export function PathGlyph3D({ glyph, size = 34, className }: PathGlyph3DProps) {
  const uid = useId().replace(/:/g, '');
  const props = {
    width: size,
    height: size,
    viewBox: '0 0 48 48',
    className,
    'aria-hidden': true as const,
  };

  switch (glyph) {
    case 'eye-heart':
      return (
        <svg {...props}>
          <defs>
            <linearGradient id={`${uid}-g1`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fff1f2" />
              <stop offset="100%" stopColor="#fda4af" />
            </linearGradient>
          </defs>
          <path
            d="M24 39s-13-8.4-13-17.2C11 16 15.2 12 20 12c2.6 0 4 1.3 4 1.3s1.4-1.3 4-1.3c4.8 0 9 4 9 9.8C37 30.6 24 39 24 39Z"
            fill={`url(#${uid}-g1)`}
            stroke="#e11d48"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          <ellipse cx="18.5" cy="18.5" rx="3" ry="2" fill="#ffffff" opacity="0.7" />
        </svg>
      );

    case 'ear-wave':
      return (
        <svg {...props}>
          <defs>
            <linearGradient id={`${uid}-g1`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#e0f2fe" />
              <stop offset="100%" stopColor="#7dd3fc" />
            </linearGradient>
          </defs>
          <circle
            cx="21"
            cy="24"
            r="13"
            fill={`url(#${uid}-g1)`}
            stroke="#0284c7"
            strokeWidth="2.1"
          />
          <path
            d="M18.5 19.5a4.8 4.8 0 0 1 8.8 2.4c0 2.6-2.8 3.6-2.8 6a2.1 2.1 0 0 1-4.1.2"
            fill="none"
            stroke="#0369a1"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            d="M37 17.5c2.6 3.5 2.6 9.5 0 13"
            fill="none"
            stroke="#38bdf8"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <path
            d="M41.5 14c3.2 5.4 3.2 14.6 0 20"
            fill="none"
            stroke="#7dd3fc"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'speech-star':
      return (
        <svg {...props}>
          <defs>
            <linearGradient id={`${uid}-g1`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fef9c3" />
              <stop offset="100%" stopColor="#fcd34d" />
            </linearGradient>
          </defs>
          <path
            d="M10 15c0-4.4 3.6-8 8-8h14c4.4 0 8 3.6 8 8v11c0 4.4-3.6 8-8 8H20l-7.5 5c-1 .7-2.5 0-2.5-1.3V15Z"
            fill={`url(#${uid}-g1)`}
            stroke="#d97706"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          <path
            d="M25 14.5l1.9 3.8 4.2.6-3 3 .7 4.2-3.8-2-3.8 2 .7-4.2-3-3 4.2-.6 1.9-3.8Z"
            fill="#ffffff"
            stroke="#f59e0b"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'puzzle-pair':
      return (
        <svg {...props}>
          <defs>
            <linearGradient id={`${uid}-g1`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ede9fe" />
              <stop offset="100%" stopColor="#c4b5fd" />
            </linearGradient>
          </defs>
          <path
            d="M14 14h6a3.5 3.5 0 0 1 7 0h6a3 3 0 0 1 3 3v6a3.5 3.5 0 0 1 0 7v6a3 3 0 0 1-3 3H14a3 3 0 0 1-3-3v-6a3.5 3.5 0 0 0 0-7v-6a3 3 0 0 1 3-3Z"
            fill={`url(#${uid}-g1)`}
            stroke="#7c3aed"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          <circle cx="20.5" cy="24" r="2.2" fill="#5b21b6" />
          <circle cx="27.5" cy="24" r="2.2" fill="#5b21b6" />
          <path
            d="M20.5 29c1.8 1.6 5.2 1.6 7 0"
            fill="none"
            stroke="#5b21b6"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'flex-leaf':
      return (
        <svg {...props}>
          <defs>
            <linearGradient id={`${uid}-g1`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#dcfce7" />
              <stop offset="100%" stopColor="#6ee7b7" />
            </linearGradient>
          </defs>
          <path
            d="M13 35C13 20 23 11 37 11c0 14-9 24-24 24Z"
            fill={`url(#${uid}-g1)`}
            stroke="#059669"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          <path
            d="M12 36c6-6 13-12 20-18"
            fill="none"
            stroke="#047857"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'sensory-cloud':
      return (
        <svg {...props}>
          <defs>
            <linearGradient id={`${uid}-g1`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#f0f9ff" />
              <stop offset="100%" stopColor="#bae6fd" />
            </linearGradient>
          </defs>
          <path
            d="M15 34h19a8 8 0 0 0 1.4-15.9A10 10 0 0 0 16.2 17a7.5 7.5 0 0 0-1.2 17Z"
            fill={`url(#${uid}-g1)`}
            stroke="#0284c7"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          <circle cx="20" cy="26" r="1.8" fill="#0369a1" />
          <circle cx="28" cy="26" r="1.8" fill="#0369a1" />
          <path
            d="M21.5 29.5c1.4 1.2 3.6 1.2 5 0"
            fill="none"
            stroke="#0369a1"
            strokeWidth="1.9"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'bowl-smile':
      return (
        <svg {...props}>
          <defs>
            <linearGradient id={`${uid}-g1`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fef3c7" />
              <stop offset="100%" stopColor="#fbbf24" />
            </linearGradient>
          </defs>
          <path
            d="M10 22h28a14 14 0 0 1-28 0Z"
            fill={`url(#${uid}-g1)`}
            stroke="#d97706"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          <path
            d="M18 16c0-2.2 1.2-3.5 1.2-5M24 15c0-2.2 1.2-3.5 1.2-5M30 16c0-2.2 1.2-3.5 1.2-5"
            fill="none"
            stroke="#f59e0b"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          <path
            d="M20 27.5c2 1.7 6 1.7 8 0"
            fill="none"
            stroke="#92400e"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'moon-calm':
      return (
        <svg {...props}>
          <defs>
            <linearGradient id={`${uid}-g1`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#f5f3ff" />
              <stop offset="100%" stopColor="#c4b5fd" />
            </linearGradient>
          </defs>
          <path
            d="M32 30.5A12.5 12.5 0 0 1 17.5 12a13.5 13.5 0 1 0 18.5 18.5c-1.3.4-2.6.2-4 0Z"
            fill={`url(#${uid}-g1)`}
            stroke="#7c3aed"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          <circle cx="33" cy="15" r="2.2" fill="#fcd34d" />
          <circle cx="37.5" cy="21" r="1.4" fill="#fde68a" />
        </svg>
      );

    case 'sound-feather':
      return (
        <svg {...props}>
          <defs>
            <linearGradient id={`${uid}-g1`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ffedd5" />
              <stop offset="100%" stopColor="#fdba74" />
            </linearGradient>
          </defs>
          <path
            d="M15 35c2-11 10-21 21-23-2 11-10 21-21 23Z"
            fill={`url(#${uid}-g1)`}
            stroke="#ea580c"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          <path
            d="M13 37l17-17"
            fill="none"
            stroke="#c2410c"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'shield-hug':
      return (
        <svg {...props}>
          <defs>
            <linearGradient id={`${uid}-g1`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ffe4e6" />
              <stop offset="100%" stopColor="#fda4af" />
            </linearGradient>
          </defs>
          <path
            d="M24 9l13 5.2v10.2c0 8.2-5.5 13.6-13 16.6-7.5-3-13-8.4-13-16.6V14.2L24 9Z"
            fill={`url(#${uid}-g1)`}
            stroke="#e11d48"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          <path
            d="M19 24.5l3.5 3.5 6.8-7"
            fill="none"
            stroke="#be123c"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'milestone-star':
      return (
        <svg {...props}>
          <defs>
            <linearGradient id={`${uid}-g1`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fef9c3" />
              <stop offset="55%" stopColor="#fde047" />
              <stop offset="100%" stopColor="#f59e0b" />
            </linearGradient>
          </defs>
          <path
            d="M24 7.5l4.9 9.9 10.9 1.6-7.9 7.7 1.9 10.9L24 32.4l-9.8 5.2 1.9-10.9-7.9-7.7 10.9-1.6L24 7.5Z"
            fill={`url(#${uid}-g1)`}
            stroke="#d97706"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          <ellipse cx="21" cy="18" rx="3" ry="1.8" fill="#ffffff" opacity="0.7" />
        </svg>
      );
  }
}
