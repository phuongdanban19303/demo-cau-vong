import type { ChildGender, ProblemId } from '@/types/care';
import type { HomeTopicId } from '@/types/parentJourney';
import { cn } from '@/utils/cn';

export type ParentNavIconId = 'home' | 'materials' | 'schedule' | 'settings';

export function GenderParentNavIcon({
  id,
  gender,
  active = false,
  size = 22,
}: {
  id: ParentNavIconId;
  gender?: ChildGender;
  active?: boolean;
  size?: number;
}) {
  const isBoy = gender === 'boy';
  const isGirl = gender === 'girl';

  if (!isBoy && !isGirl) {
    return null;
  }

  const primary = isBoy ? (active ? '#0284c7' : '#38bdf8') : active ? '#d96b98' : '#f4a3c4';
  const secondary = isBoy ? '#facc15' : '#b78cf7';
  const soft = isBoy ? '#dbeafe' : '#fdeef5';
  const accent = isBoy ? '#ef4444' : '#7ee4f5';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 28 28"
      className={cn('gender-nav-icon', active && 'is-active')}
      aria-hidden="true"
    >
      {id === 'home' ? (
        isBoy ? (
          <>
            {/* Hero Shield House */}
            <path
              d="M4 12.5L14 4l10 8.5v9.5a2.5 2.5 0 0 1-2.5 2.5h-15A2.5 2.5 0 0 1 4 22Z"
              fill={soft}
              stroke={primary}
              strokeWidth="2.1"
              strokeLinejoin="round"
            />
            <path
              d="M14 10l1.9 3.8 4.2.6-3 2.9.7 4.2-3.8-2-3.8 2 .7-4.2-3-2.9 4.2-.6Z"
              fill={secondary}
              stroke="#d97706"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
          </>
        ) : (
          <>
            {/* Princess Castle Home */}
            <path
              d="M5 23V12l9-7 9 7v11a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2Z"
              fill={soft}
              stroke={primary}
              strokeWidth="2.1"
              strokeLinejoin="round"
            />
            <path
              d="M9 11.5L11.5 7l2.5 2.5L16.5 7l2.5 4.5Z"
              fill="#fde047"
              stroke="#d97706"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
            <path
              d="M14 21.5c-2.8-2-4.5-3.8-4.5-5.7a2.5 2.5 0 0 1 4.5-1.4 2.5 2.5 0 0 1 4.5 1.4c0 1.9-1.7 3.7-4.5 5.7Z"
              fill={primary}
            />
          </>
        )
      ) : null}

      {id === 'materials' ? (
        isBoy ? (
          <>
            {/* Hero Star Playbook */}
            <path
              d="M4 7.5C7.5 6 11 6.5 14 8.5c3-2 6.5-2.5 10-1v13.5c-3.5-1.5-7-1-10 1-3-2-6.5-2.5-10-1Z"
              fill={soft}
              stroke={primary}
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <path d="M14 8.5V22" stroke={primary} strokeWidth="1.8" />
            <circle cx="9" cy="13.5" r="2.2" fill={secondary} />
            <circle cx="19" cy="13.5" r="2.2" fill={accent} />
          </>
        ) : (
          <>
            {/* Fairy Crystal Spellbook */}
            <path
              d="M4 7.5C7.5 6 11 6.5 14 8.5c3-2 6.5-2.5 10-1v13.5c-3.5-1.5-7-1-10 1-3-2-6.5-2.5-10-1Z"
              fill={soft}
              stroke={primary}
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <path d="M14 8.5V22" stroke={secondary} strokeWidth="1.8" />
            <polygon
              points="19,10.5 21.5,14 19,17.5 16.5,14"
              fill={accent}
              stroke="#0891b2"
              strokeWidth="1.1"
            />
            <circle cx="9" cy="14" r="2.1" fill={primary} />
          </>
        )
      ) : null}

      {id === 'schedule' ? (
        isBoy ? (
          <>
            {/* Hero Rocket Calendar */}
            <rect
              x="4"
              y="6"
              width="20"
              height="18"
              rx="4.5"
              fill={soft}
              stroke={primary}
              strokeWidth="2"
            />
            <path d="M4 11.5h20" stroke={primary} strokeWidth="1.8" />
            <path d="M9 4v3.5M19 4v3.5" stroke={primary} strokeWidth="2.2" strokeLinecap="round" />
            <rect x="8" y="14.5" width="4.5" height="4.5" rx="1.2" fill={secondary} />
            <rect x="15" y="14.5" width="4.5" height="4.5" rx="1.2" fill={accent} />
          </>
        ) : (
          <>
            {/* Princess Tiara Calendar */}
            <rect
              x="4"
              y="6"
              width="20"
              height="18"
              rx="5"
              fill={soft}
              stroke={primary}
              strokeWidth="2"
            />
            <path d="M4 11.5h20" stroke={primary} strokeWidth="1.8" />
            <path
              d="M9 4v3.5M19 4v3.5"
              stroke={secondary}
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <circle cx="10.2" cy="17" r="2.3" fill={primary} />
            <circle cx="17.8" cy="17" r="2.3" fill={accent} />
          </>
        )
      ) : null}

      {id === 'settings' ? (
        isBoy ? (
          <>
            {/* Hero Bell / Gadget Badge */}
            <circle cx="14" cy="14" r="9.5" fill={soft} stroke={primary} strokeWidth="2" />
            <circle cx="14" cy="14" r="4" fill={secondary} stroke="#d97706" strokeWidth="1.5" />
            <path
              d="M14 2.5v3M14 22.5v3M2.5 14h3M22.5 14h3"
              stroke={primary}
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </>
        ) : (
          <>
            {/* Ice Snowflake / Flower Gem */}
            <circle cx="14" cy="14" r="9.5" fill={soft} stroke={primary} strokeWidth="2" />
            <path
              d="M14 7v14M8 10.5l12 7M20 10.5l-12 7"
              stroke={secondary}
              strokeWidth="2"
              strokeLinecap="round"
            />
            <circle cx="14" cy="14" r="3" fill={accent} stroke={primary} strokeWidth="1.4" />
          </>
        )
      ) : null}
    </svg>
  );
}

export function GenderTopicIcon({
  topicId,
  gender,
  size = 24,
}: {
  topicId: HomeTopicId;
  gender: ChildGender;
  size?: number;
}) {
  const isBoy = gender === 'boy';
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      {topicId === 'behavior' ? (
        isBoy ? (
          <>
            <circle cx="16" cy="16" r="13" fill="#dbeafe" stroke="#0284c7" strokeWidth="2" />
            <polygon
              points="16,6 19,13 26,13.5 20.5,18.2 22.2,25 16,21.2 9.8,25 11.5,18.2 6,13.5 13,13"
              fill="#facc15"
              stroke="#d97706"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
          </>
        ) : (
          <>
            <circle cx="16" cy="16" r="13" fill="#fdeef5" stroke="#d96b98" strokeWidth="2" />
            <path
              d="M8 20l2-9 6 4 6-4 2 9Z"
              fill="#fde047"
              stroke="#d97706"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <circle cx="16" cy="10" r="2.2" fill="#e582ab" />
          </>
        )
      ) : null}

      {topicId === 'communication' ? (
        isBoy ? (
          <>
            <rect
              x="4"
              y="6"
              width="24"
              height="17"
              rx="8"
              fill="#e0f2fe"
              stroke="#0284c7"
              strokeWidth="2"
            />
            <path
              d="M10 23l-2 5 6-5"
              fill="#e0f2fe"
              stroke="#0284c7"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <circle cx="11.5" cy="14.5" r="2" fill="#0284c7" />
            <circle cx="16" cy="14.5" r="2" fill="#f59e0b" />
            <circle cx="20.5" cy="14.5" r="2" fill="#ef4444" />
          </>
        ) : (
          <>
            <rect
              x="4"
              y="6"
              width="24"
              height="17"
              rx="8"
              fill="#f8f1ff"
              stroke="#a875e8"
              strokeWidth="2"
            />
            <path
              d="M10 23l-2 5 6-5"
              fill="#f8f1ff"
              stroke="#a875e8"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <path
              d="M16 19c-2.6-1.8-4.5-3.4-4.5-5.3a2.5 2.5 0 0 1 4.5-1.5 2.5 2.5 0 0 1 4.5 1.5c0 1.9-1.9 3.5-4.5 5.3Z"
              fill="#f4a3c4"
            />
          </>
        )
      ) : null}

      {topicId === 'health' ? (
        isBoy ? (
          <>
            <path
              d="M16 4l10 4v7c0 6.5-4.2 11.2-10 13-5.8-1.8-10-6.5-10-13V8Z"
              fill="#dcfce7"
              stroke="#059669"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <path
              d="M16 11v9M11.5 15.5h9"
              stroke="#ef4444"
              strokeWidth="2.8"
              strokeLinecap="round"
            />
          </>
        ) : (
          <>
            <circle cx="16" cy="16" r="13" fill="#ecfeff" stroke="#06b6d4" strokeWidth="2" />
            <path
              d="M16 23c-4.5-3.2-7.5-6-7.5-9.2a4.2 4.2 0 0 1 7.5-2.5 4.2 4.2 0 0 1 7.5 2.5c0 3.2-3 6-7.5 9.2Z"
              fill="#f4a3c4"
              stroke="#d96b98"
              strokeWidth="1.5"
            />
          </>
        )
      ) : null}
    </svg>
  );
}

export function GenderCategoryBadgeIcon({
  name,
  gender,
  size = 18,
  className,
}: {
  name: ProblemId;
  gender: ChildGender;
  size?: number;
  className?: string;
}) {
  const isBoy = gender === 'boy';
  const bg = isBoy ? '#e0f2fe' : '#fdeef5';
  const stroke = isBoy ? '#0284c7' : '#d96b98';
  const accent = isBoy ? '#facc15' : '#b78cf7';
  const secondary = isBoy ? '#ef4444' : '#7ee4f5';

  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="10.5" fill={bg} stroke={stroke} strokeWidth="1.6" />
      {name === 'communication' ? (
        <path
          d="M7 9.5c0-1.4 1.3-2.5 3-2.5h4c1.7 0 3 1.1 3 2.5v3c0 1.4-1.3 2.5-3 2.5h-2l-2.8 2v-2C7.9 14.7 7 13.7 7 12.5Z"
          fill={isBoy ? '#38bdf8' : '#f4a3c4'}
          stroke={stroke}
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
      ) : null}
      {name === 'repetitive' ? (
        <>
          <rect
            x="6.5"
            y="11"
            width="5"
            height="5"
            rx="1.4"
            fill={accent}
            stroke={stroke}
            strokeWidth="1"
          />
          <rect
            x="12.5"
            y="11"
            width="5"
            height="5"
            rx="1.4"
            fill={secondary}
            stroke={stroke}
            strokeWidth="1"
          />
          <rect
            x="9.5"
            y="6.2"
            width="5"
            height="5"
            rx="1.4"
            fill="#ffffff"
            stroke={stroke}
            strokeWidth="1"
          />
        </>
      ) : null}
      {name === 'sensory' ? (
        <>
          <path
            d="M7 13a5 5 0 0 1 10 0"
            fill="none"
            stroke={stroke}
            strokeWidth="2"
            strokeLinecap="round"
          />
          <rect x="5.8" y="12" width="3" height="5" rx="1.5" fill={accent} />
          <rect x="15.2" y="12" width="3" height="5" rx="1.5" fill={accent} />
        </>
      ) : null}
      {name === 'feeding-gi' ? (
        <>
          <circle cx="12" cy="12.5" r="5" fill="#ffffff" stroke={stroke} strokeWidth="1.3" />
          <circle cx="10.5" cy="12" r="1.4" fill={secondary} />
          <circle cx="13.5" cy="12" r="1.4" fill={accent} />
        </>
      ) : null}
      {name === 'emotion-sleep' ? (
        <path
          d="M14.5 7.2a5 5 0 1 0 3.5 8.5 4.2 4.2 0 0 1-3.5-8.5Z"
          fill={accent}
          stroke={stroke}
          strokeWidth="1.2"
        />
      ) : null}
      {name === 'loud-force' ? (
        <>
          <polygon
            points="7,10 10.5,10 14,7.5 14,16.5 10.5,14 7,14"
            fill={secondary}
            stroke={stroke}
            strokeWidth="1.1"
          />
          <path
            d="M16.2 9.5a3.5 3.5 0 0 1 0 5"
            fill="none"
            stroke={stroke}
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </>
      ) : null}
      {name === 'self-injury' ? (
        <path
          d="M12 6.5l5 2v3.8c0 3.2-2 5.4-5 6.4-3-1-5-3.2-5-6.4V8.5Z"
          fill={isBoy ? '#fbbf24' : '#f4a3c4'}
          stroke={stroke}
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
      ) : null}
    </svg>
  );
}
