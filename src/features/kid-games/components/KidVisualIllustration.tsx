import type { KidVisualArtwork } from '../types/kidGame.types';

export interface KidVisualIllustrationProps {
  artwork: KidVisualArtwork;
  size?: number;
  label?: string;
}

const ARTWORK_LABELS: Record<KidVisualArtwork, string> = {
  ball: 'Quả bóng',
  car: 'Ô tô',
  apple: 'Quả táo',
  cat: 'Chú mèo',
  fish: 'Con cá',
  flower: 'Bông hoa',
  sun: 'Mặt trời',
  star: 'Ngôi sao',
  shoe: 'Chiếc giày',
  sock: 'Chiếc tất',
  banana: 'Quả chuối',
  cloud: 'Đám mây',
  bird: 'Chú chim',
  leaf: 'Chiếc lá',
  moon: 'Mặt trăng',
  'shape-circle-red': 'Hình tròn đỏ',
  'shape-square-blue': 'Hình vuông xanh',
  'shape-triangle-yellow': 'Tam giác vàng',
  'shape-heart-pink': 'Trái tim hồng',
  'shape-star-orange': 'Ngôi sao cam',
  'shape-diamond-purple': 'Hình thoi tím',
};

function renderArtworkShapes(artwork: KidVisualArtwork) {
  switch (artwork) {
    case 'ball':
      return (
        <>
          <circle cx="60" cy="60" r="38" fill="#FFFFFF" stroke="#1E293B" strokeWidth="4" />
          <path
            d="M27 42a38 38 0 0 1 66 0c-12 9-22 12-33 12s-21-3-33-12Z"
            fill="#EF4444"
            stroke="#1E293B"
            strokeWidth="3.5"
          />
          <path
            d="M24 68c11 8 22 11 36 11s25-3 36-11a38 38 0 0 1-72 0Z"
            fill="#38BDF8"
            stroke="#1E293B"
            strokeWidth="3.5"
          />
        </>
      );
    case 'car':
      return (
        <>
          <path
            d="M22 68h76v16H22z"
            fill="#38BDF8"
            stroke="#1E293B"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <path
            d="M34 68l10-22h32l12 22Z"
            fill="#0EA5E9"
            stroke="#1E293B"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <rect
            x="47"
            y="50"
            width="24"
            height="14"
            rx="3"
            fill="#E0F2FE"
            stroke="#1E293B"
            strokeWidth="3"
          />
          <circle cx="38" cy="86" r="10" fill="#334155" stroke="#1E293B" strokeWidth="3.5" />
          <circle cx="82" cy="86" r="10" fill="#334155" stroke="#1E293B" strokeWidth="3.5" />
        </>
      );
    case 'apple':
      return (
        <>
          <path
            d="M60 34c0-10 8-16 14-16"
            fill="none"
            stroke="#78350F"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <path
            d="M62 24c10-4 18 0 18 8-8 4-16 2-18-8Z"
            fill="#22C55E"
            stroke="#1E293B"
            strokeWidth="3"
          />
          <path
            d="M60 36c-18-8-34 8-32 32 2 22 16 32 26 30 4-1 8-1 12 0 10 2 24-8 26-30 2-24-14-40-32-32Z"
            fill="#EF4444"
            stroke="#1E293B"
            strokeWidth="4"
          />
          <ellipse cx="45" cy="54" rx="5" ry="9" transform="rotate(-20 45 54)" fill="#FCA5A5" />
        </>
      );
    case 'cat':
      return (
        <>
          <path
            d="M30 46l-4-22 20 12zM90 46l4-22-20 12z"
            fill="#FDBA74"
            stroke="#1E293B"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <ellipse
            cx="60"
            cy="64"
            rx="32"
            ry="28"
            fill="#FED7AA"
            stroke="#1E293B"
            strokeWidth="4"
          />
          <circle cx="48" cy="58" r="4" fill="#1E293B" />
          <circle cx="72" cy="58" r="4" fill="#1E293B" />
          <path d="M56 66l4 4 4-4z" fill="#F43F5E" stroke="#1E293B" strokeWidth="2.5" />
          <path
            d="M26 64h14M26 72h14M80 64h14M80 72h14"
            stroke="#1E293B"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </>
      );
    case 'fish':
      return (
        <>
          <path
            d="M84 60l20-18v36z"
            fill="#FB923C"
            stroke="#1E293B"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <ellipse
            cx="56"
            cy="60"
            rx="32"
            ry="22"
            fill="#38BDF8"
            stroke="#1E293B"
            strokeWidth="4"
          />
          <circle cx="38" cy="55" r="4.5" fill="#1E293B" />
          <path
            d="M56 46c8 8 8 20 0 28"
            fill="none"
            stroke="#0284C7"
            strokeWidth="4"
            strokeLinecap="round"
          />
        </>
      );
    case 'flower':
      return (
        <>
          <path d="M60 64v38" stroke="#16A34A" strokeWidth="5" strokeLinecap="round" />
          <circle cx="60" cy="34" r="14" fill="#F472B6" stroke="#1E293B" strokeWidth="3.5" />
          <circle cx="80" cy="50" r="14" fill="#F472B6" stroke="#1E293B" strokeWidth="3.5" />
          <circle cx="72" cy="70" r="14" fill="#F472B6" stroke="#1E293B" strokeWidth="3.5" />
          <circle cx="48" cy="70" r="14" fill="#F472B6" stroke="#1E293B" strokeWidth="3.5" />
          <circle cx="40" cy="50" r="14" fill="#F472B6" stroke="#1E293B" strokeWidth="3.5" />
          <circle cx="60" cy="54" r="12" fill="#FACC15" stroke="#1E293B" strokeWidth="3.5" />
        </>
      );
    case 'sun':
      return (
        <>
          <g stroke="#F59E0B" strokeWidth="5" strokeLinecap="round">
            <line x1="60" y1="14" x2="60" y2="24" />
            <line x1="60" y1="96" x2="60" y2="106" />
            <line x1="14" y1="60" x2="24" y2="60" />
            <line x1="96" y1="60" x2="106" y2="60" />
            <line x1="27" y1="27" x2="34" y2="34" />
            <line x1="86" y1="86" x2="93" y2="93" />
            <line x1="93" y1="27" x2="86" y2="34" />
            <line x1="34" y1="86" x2="27" y2="93" />
          </g>
          <circle cx="60" cy="60" r="26" fill="#FACC15" stroke="#1E293B" strokeWidth="4" />
        </>
      );
    case 'star':
    case 'shape-star-orange': {
      const fillColor = artwork === 'shape-star-orange' ? '#FB923C' : '#FACC15';
      return (
        <polygon
          points="60,20 71,44 98,48 78,66 83,93 60,80 37,93 42,66 22,48 49,44"
          fill={fillColor}
          stroke="#1E293B"
          strokeWidth="4"
          strokeLinejoin="round"
        />
      );
    }
    case 'shoe':
      return (
        <>
          <path
            d="M28 52h24l10 20h28c6 0 10 5 10 12H24V60c0-4 2-8 4-8Z"
            fill="#10B981"
            stroke="#1E293B"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <rect
            x="24"
            y="84"
            width="76"
            height="8"
            rx="4"
            fill="#FFFFFF"
            stroke="#1E293B"
            strokeWidth="3.5"
          />
        </>
      );
    case 'sock':
      return (
        <>
          <path
            d="M44 24h24v42l14 14c5 5 2 14-5 16l-8 2c-8 2-18-3-25-12l-6-10V24Z"
            fill="#38BDF8"
            stroke="#1E293B"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <rect
            x="44"
            y="34"
            width="24"
            height="8"
            fill="#FFFFFF"
            stroke="#1E293B"
            strokeWidth="2.5"
          />
        </>
      );
    case 'banana':
      return (
        <path
          d="M28 76c18 14 48 10 64-24 4-8 2-18-4-22-4 18-18 36-44 38-8 1-14 3-16 8Z"
          fill="#FACC15"
          stroke="#1E293B"
          strokeWidth="4"
          strokeLinejoin="round"
        />
      );
    case 'cloud':
      return (
        <path
          d="M34 82h52a16 16 0 0 0 2-32 22 22 0 0 0-42-6 18 18 0 0 0-12 38Z"
          fill="#BAE6FD"
          stroke="#1E293B"
          strokeWidth="4"
          strokeLinejoin="round"
        />
      );
    case 'bird':
      return (
        <>
          <ellipse
            cx="58"
            cy="64"
            rx="26"
            ry="20"
            fill="#FBBF24"
            stroke="#1E293B"
            strokeWidth="4"
          />
          <path
            d="M82 58l14 4-14 6z"
            fill="#FB7185"
            stroke="#1E293B"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <circle cx="70" cy="58" r="3.5" fill="#1E293B" />
          <path
            d="M44 62c8-10 20-8 24 0-6 8-18 8-24 0Z"
            fill="#FEF08A"
            stroke="#1E293B"
            strokeWidth="3"
          />
        </>
      );
    case 'leaf':
      return (
        <>
          <path
            d="M30 86c0-34 26-58 60-58 0 34-26 58-60 58Z"
            fill="#4ADE80"
            stroke="#1E293B"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <path d="M26 90l52-50" stroke="#166534" strokeWidth="4" strokeLinecap="round" />
        </>
      );
    case 'moon':
      return (
        <path
          d="M72 24a34 34 0 1 0 16 64 26 26 0 0 1-16-64Z"
          fill="#FDE047"
          stroke="#1E293B"
          strokeWidth="4"
          strokeLinejoin="round"
        />
      );
    case 'shape-circle-red':
      return <circle cx="60" cy="60" r="34" fill="#EF4444" stroke="#1E293B" strokeWidth="4.5" />;
    case 'shape-square-blue':
      return (
        <rect
          x="26"
          y="26"
          width="68"
          height="68"
          rx="10"
          fill="#0EA5E9"
          stroke="#1E293B"
          strokeWidth="4.5"
        />
      );
    case 'shape-triangle-yellow':
      return (
        <polygon
          points="60,22 96,92 24,92"
          fill="#FACC15"
          stroke="#1E293B"
          strokeWidth="4.5"
          strokeLinejoin="round"
        />
      );
    case 'shape-heart-pink':
      return (
        <path
          d="M60 94C30 74 22 56 22 44a18 18 0 0 1 34-8l4 6 4-6a18 18 0 0 1 34 8c0 12-8 30-38 50Z"
          fill="#F472B6"
          stroke="#1E293B"
          strokeWidth="4.5"
          strokeLinejoin="round"
        />
      );
    case 'shape-diamond-purple':
      return (
        <polygon
          points="60,20 96,60 60,100 24,60"
          fill="#A855F7"
          stroke="#1E293B"
          strokeWidth="4.5"
          strokeLinejoin="round"
        />
      );
  }
}

export function KidVisualIllustration({ artwork, size = 120, label }: KidVisualIllustrationProps) {
  const ariaLabel = label ?? ARTWORK_LABELS[artwork];

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      role="img"
      aria-label={ariaLabel}
      style={{ flexShrink: 0 }}
    >
      <rect width="120" height="120" rx="22" fill="#F8FAFC" />
      {renderArtworkShapes(artwork)}
    </svg>
  );
}
