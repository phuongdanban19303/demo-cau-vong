import type { StudyGroup } from '../types/studyLesson.types';

export type StudyIconVariant = StudyGroup | 'overview-needs' | 'overview-age' | 'child-age';

interface StudyIcon3DProps {
  variant: StudyIconVariant;
  size?: number;
  className?: string;
}

/**
 * Multi-layered 3D clay-style pastel SVG icons for Góc Học Tập categories and overview cards.
 */
export function StudyIcon3D({ variant, size = 34, className }: StudyIcon3DProps) {
  const props = {
    width: size,
    height: size,
    viewBox: '0 0 48 48',
    className,
    'aria-hidden': true as const,
  };

  switch (variant) {
    case 'communication':
      return (
        <svg {...props}>
          <defs>
            <linearGradient id="si-comm-bg" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#f3e8ff" />
              <stop offset="100%" stopColor="#c4b5fd" />
            </linearGradient>
          </defs>
          <path
            d="M10 15c0-4.4 3.6-8 8-8h14c4.4 0 8 3.6 8 8v12c0 4.4-3.6 8-8 8H20l-7.5 5.2c-1 .7-2.5 0-2.5-1.3V15Z"
            fill="url(#si-comm-bg)"
            stroke="#8b5cf6"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          <path
            d="M25 27.5s-5.8-3.8-5.8-7.5a3.3 3.3 0 0 1 5.8-2.1 3.3 3.3 0 0 1 5.8 2.1c0 3.7-5.8 7.5-5.8 7.5Z"
            fill="#fda4af"
            stroke="#e11d48"
            strokeWidth="1.6"
          />
        </svg>
      );

    case 'participation':
      return (
        <svg {...props}>
          <defs>
            <linearGradient id="si-part-bg" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fef9c3" />
              <stop offset="100%" stopColor="#fcd34d" />
            </linearGradient>
          </defs>
          <path
            d="M15 14h6a3.5 3.5 0 0 1 7 0h6a3 3 0 0 1 3 3v6a3.5 3.5 0 0 1 0 7v6a3 3 0 0 1-3 3H15a3 3 0 0 1-3-3v-6a3.5 3.5 0 0 0 0-7v-6a3 3 0 0 1 3-3Z"
            fill="url(#si-part-bg)"
            stroke="#d97706"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          <circle cx="21" cy="24" r="2.2" fill="#92400e" />
          <circle cx="28" cy="24" r="2.2" fill="#92400e" />
          <path
            d="M21 28.5c1.8 1.6 5.2 1.6 7 0"
            fill="none"
            stroke="#92400e"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'understanding':
      return (
        <svg {...props}>
          <defs>
            <linearGradient id="si-under-bg" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#e0f2fe" />
              <stop offset="100%" stopColor="#7dd3fc" />
            </linearGradient>
          </defs>
          <circle
            cx="22"
            cy="24"
            r="14"
            fill="url(#si-under-bg)"
            stroke="#0284c7"
            strokeWidth="2.1"
          />
          <path
            d="M19 20a5.2 5.2 0 0 1 9.8 2.5c0 3-3.2 4-3.2 6.8a2.3 2.3 0 0 1-4.5.3"
            fill="none"
            stroke="#0369a1"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            d="M38 17c2.6 3.6 2.6 10.4 0 14"
            fill="none"
            stroke="#38bdf8"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            d="M42 13c3.5 5.6 3.5 16.4 0 22"
            fill="none"
            stroke="#7dd3fc"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'expression':
      return (
        <svg {...props}>
          <defs>
            <linearGradient id="si-expr-bg" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ffe4e6" />
              <stop offset="100%" stopColor="#f9a8d4" />
            </linearGradient>
          </defs>
          <path
            d="M8 15c5.5-2.5 11.5-1.5 16 2.5 4.5-4 10.5-5 16-2.5v19c-5.5-2.5-11.5-1.5-16 2.5-4.5-4-10.5-5-16-2.5V15Z"
            fill="url(#si-expr-bg)"
            stroke="#db2777"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          <path d="M24 17.5v19" stroke="#db2777" strokeWidth="1.9" />
          <path
            d="M13 21h6M13 26h5M29 21h6M29 26h5"
            stroke="#9d174d"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'conversation':
      return (
        <svg {...props}>
          <defs>
            <linearGradient id="si-conv-bg1" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#dcfce7" />
              <stop offset="100%" stopColor="#6ee7b7" />
            </linearGradient>
          </defs>
          <rect
            x="8"
            y="10"
            width="23"
            height="17"
            rx="7"
            fill="url(#si-conv-bg1)"
            stroke="#059669"
            strokeWidth="2.1"
          />
          <rect
            x="17"
            y="22"
            width="23"
            height="16"
            rx="7"
            fill="#ccfbf1"
            stroke="#0d9488"
            strokeWidth="2.1"
          />
          <circle cx="24" cy="30" r="1.6" fill="#0f766e" />
          <circle cx="29" cy="30" r="1.6" fill="#0f766e" />
          <circle cx="34" cy="30" r="1.6" fill="#0f766e" />
        </svg>
      );

    case 'everyday':
      return (
        <svg {...props}>
          <defs>
            <linearGradient id="si-home-bg" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ffedd5" />
              <stop offset="100%" stopColor="#fdba74" />
            </linearGradient>
          </defs>
          <path
            d="M11 22l13-11 13 11v14a3 3 0 0 1-3 3H14a3 3 0 0 1-3-3V22Z"
            fill="url(#si-home-bg)"
            stroke="#ea580c"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          <path
            d="M7 23l17-14 17 14"
            fill="none"
            stroke="#f97316"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <rect
            x="20"
            y="26"
            width="8"
            height="13"
            rx="3"
            fill="#fff7ed"
            stroke="#ea580c"
            strokeWidth="1.9"
          />
        </svg>
      );

    case 'overview-needs':
      return (
        <svg {...props}>
          <circle cx="24" cy="24" r="18" fill="#e0f2fe" stroke="#38bdf8" strokeWidth="2.1" />
          <path
            d="M24 11l3.3 6.7 7.4 1.1-5.3 5.2 1.2 7.3L24 27.8l-6.6 3.5 1.2-7.3-5.3-5.2 7.4-1.1Z"
            fill="#fde047"
            stroke="#d97706"
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'overview-age':
      return (
        <svg {...props}>
          <rect
            x="8"
            y="10"
            width="32"
            height="28"
            rx="9"
            fill="#f3e8ff"
            stroke="#8b5cf6"
            strokeWidth="2.1"
          />
          <path
            d="M15 18c2.5-1 5.5-.5 9 1.8 3.5-2.3 6.5-2.8 9-1.8v11c-2.5-1-5.5-.5-9 1.8-3.5-2.3-6.5-2.8-9-1.8V18Z"
            fill="#ffffff"
            stroke="#7c3aed"
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
          <path d="M24 19.8v11" stroke="#a78bfa" strokeWidth="1.8" />
        </svg>
      );

    case 'child-age':
    default:
      return (
        <svg {...props}>
          <circle cx="24" cy="24" r="18" fill="#fef3c7" stroke="#f59e0b" strokeWidth="2.1" />
          <circle cx="19" cy="22" r="2" fill="#78350f" />
          <circle cx="29" cy="22" r="2" fill="#78350f" />
          <circle cx="15" cy="26" r="2.3" fill="#fda4af" opacity="0.8" />
          <circle cx="33" cy="26" r="2.3" fill="#fda4af" opacity="0.8" />
          <path
            d="M19 28c2 2.2 8 2.2 10 0"
            fill="none"
            stroke="#78350f"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
        </svg>
      );
  }
}
