interface CuteFunnel3DIconProps {
  size?: number;
  active?: boolean;
  className?: string;
}

/**
 * Cute 3D pastel clay-style funnel icon for Góc Học Tập multi-topic filter trigger.
 */
export function CuteFunnel3DIcon({ size = 22, active = false, className }: CuteFunnel3DIconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="funnel-3d-body" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={active ? '#fde68a' : '#e0f2fe'} />
          <stop offset="55%" stopColor={active ? '#f9a8d4' : '#bae6fd'} />
          <stop offset="100%" stopColor={active ? '#c084fc' : '#a5b4fc'} />
        </linearGradient>
        <linearGradient id="funnel-3d-rim" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#e0e7ff" />
        </linearGradient>
      </defs>
      <path
        d="M9 12c0-1.9 1.6-3.5 3.5-3.5h23c1.9 0 3.5 1.6 3.5 3.5 0 .9-.4 1.8-1 2.4L28 24.8v11.7c0 1.3-.7 2.4-1.9 3l-3.4 1.7c-1.5.8-3.2-.3-3.2-2V24.8L10 14.4c-.6-.6-1-1.5-1-2.4Z"
        fill="url(#funnel-3d-body)"
        stroke={active ? '#7c3aed' : '#3b82f6'}
        strokeWidth="2.3"
        strokeLinejoin="round"
      />
      <ellipse
        cx="24"
        cy="11.5"
        rx="13.5"
        ry="3.4"
        fill="url(#funnel-3d-rim)"
        stroke={active ? '#7c3aed' : '#3b82f6'}
        strokeWidth="2"
      />
      <circle cx="38" cy="10" r="3.6" fill="#fde047" stroke="#d97706" strokeWidth="1.5" />
      <circle cx="15" cy="18.5" r="1.6" fill="#ffffff" opacity="0.85" />
    </svg>
  );
}
