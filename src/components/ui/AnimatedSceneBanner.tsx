import { MotionConfig, motion } from 'framer-motion';
import type { ChildGender } from '@/types/care';
import { useChildGender } from './ChildGenderContext';
import { ZdogIcon3D, type ZdogIconName } from './ZdogIcon3D';

export type AnimatedSceneName =
  | 'library'
  | 'today'
  | 'schedule'
  | 'child-schedule'
  | 'progress'
  | 'settings'
  | 'profile'
  | 'wizard'
  | 'child-home';

export interface AnimatedSceneBannerProps {
  scene: AnimatedSceneName;
  compact?: boolean;
  className?: string;
  gender?: ChildGender;
}

function getParentGenderSceneIcon(
  scene: Exclude<AnimatedSceneName, 'child-home'>,
  gender: ChildGender
): ZdogIconName {
  if (gender === 'boy') {
    switch (scene) {
      case 'library':
        return 'boy-rocket';
      case 'today':
      case 'wizard':
        return 'boy-superhero';
      case 'schedule':
      case 'child-schedule':
        return 'boy-dino';
      case 'progress':
        return 'boy-superhero';
      case 'settings':
      case 'profile':
        return 'boy-robot-cat';
    }
  }
  switch (scene) {
    case 'library':
      return 'girl-princess';
    case 'today':
    case 'wizard':
      return 'girl-elsa';
    case 'schedule':
    case 'child-schedule':
      return 'girl-unicorn';
    case 'progress':
      return 'girl-butterfly';
    case 'settings':
    case 'profile':
      return 'girl-elsa';
  }
}

/**
 * Calm, sensory-friendly animated 2D/3D pastel scenes used across inner screens
 * so every tab feels lively, gender-tailored, and warm while respecting prefers-reduced-motion.
 */
export function AnimatedSceneBanner({
  scene,
  compact = false,
  className = '',
  gender,
}: AnimatedSceneBannerProps) {
  const activeGender = useChildGender(gender);

  if (scene !== 'child-home' && activeGender) {
    const iconName = getParentGenderSceneIcon(scene, activeGender);
    return (
      <MotionConfig reducedMotion="user">
        <div
          data-testid={`animated-scene-${scene}`}
          className={`animated-scene animated-scene--${scene} animated-scene--${activeGender} ${
            compact ? 'animated-scene--compact' : ''
          } ${className}`.trim()}
          aria-hidden="true"
        >
          <span className={`parent-scene-3d-badge parent-scene-3d-badge--${activeGender}`}>
            <ZdogIcon3D name={iconName} size={compact ? 54 : 74} />
          </span>
        </div>
      </MotionConfig>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <div
        data-testid={`animated-scene-${scene}`}
        className={`animated-scene animated-scene--${scene} ${
          activeGender ? `animated-scene--${activeGender}` : ''
        } ${compact ? 'animated-scene--compact' : ''} ${className}`.trim()}
        aria-hidden="true"
      >
        {scene === 'library' ? (
          <svg viewBox="0 0 120 84" className="animated-scene__svg" fill="none">
            <ellipse cx="60" cy="46" rx="50" ry="30" fill="#E0F2FE" opacity="0.8" />
            <motion.g
              animate={{ y: [0, -3, 0] }}
              transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
            >
              <path
                d="M26 30c12-4 24-2 34 4 10-6 22-8 34-4v34c-12-4-24-2-34 4-10-6-22-8-34-4V30Z"
                fill="#FFFFFF"
                stroke="#0284C7"
                strokeWidth="2.2"
                strokeLinejoin="round"
              />
              <path d="M60 34v34" stroke="#7DD3FC" strokeWidth="2" />
              <path
                d="M34 41h18M34 49h15M68 41h18M68 49h15"
                stroke="#BAE6FD"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
            </motion.g>
            <motion.g
              animate={{ y: [0, -4, 0], scale: [0.95, 1.07, 0.95] }}
              transition={{ duration: 2.9, repeat: Infinity, ease: 'easeInOut' }}
              style={{ transformOrigin: '60px 18px' }}
            >
              <path
                d="M60 8l2.6 5.2 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8Z"
                fill="#FDE047"
                stroke="#F59E0B"
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
            </motion.g>
          </svg>
        ) : null}

        {scene === 'today' ? (
          <svg viewBox="0 0 120 84" className="animated-scene__svg" fill="none">
            <ellipse cx="60" cy="46" rx="50" ry="30" fill="#FEF3C7" opacity="0.72" />
            <motion.path
              d="M24 58 A36 32 0 0 1 96 58"
              stroke="#FDA4AF"
              strokeWidth="6"
              strokeLinecap="round"
              initial={{ pathLength: 0.35 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.9, ease: 'easeOut' }}
            />
            <motion.path
              d="M32 58 A28 24 0 0 1 88 58"
              stroke="#7DD3FC"
              strokeWidth="5.5"
              strokeLinecap="round"
              initial={{ pathLength: 0.35 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 1.05, ease: 'easeOut' }}
            />
            <motion.g
              animate={{ y: [0, -3, 0], rotate: [-4, 4, -4] }}
              transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
              style={{ transformOrigin: '60px 48px' }}
            >
              <circle cx="60" cy="48" r="13" fill="#FDE047" stroke="#F59E0B" strokeWidth="2.2" />
              <circle cx="55.5" cy="46.5" r="1.5" fill="#78350F" />
              <circle cx="64.5" cy="46.5" r="1.5" fill="#78350F" />
              <path
                d="M56 51.5c2 1.8 6 1.8 8 0"
                stroke="#78350F"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </motion.g>
            <motion.path
              d="M22 64h26a7 7 0 0 0 1-14 9 9 0 0 0-17-1 6 6 0 0 0-10 5 6 6 0 0 0 0 10Z"
              fill="#FFFFFF"
              stroke="#BAE6FD"
              strokeWidth="1.8"
              animate={{ x: [0, 4, 0] }}
              transition={{ duration: 4.4, repeat: Infinity, ease: 'easeInOut' }}
            />
          </svg>
        ) : null}

        {scene === 'schedule' || scene === 'child-schedule' ? (
          <svg viewBox="0 0 120 84" className="animated-scene__svg" fill="none">
            <ellipse
              cx="60"
              cy="45"
              rx="48"
              ry="30"
              fill={scene === 'child-schedule' ? '#DCFCE7' : '#E0F2FE'}
              opacity="0.78"
            />
            <motion.g
              animate={{ y: [0, -3, 0] }}
              transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
            >
              <rect
                x="28"
                y="22"
                width="54"
                height="46"
                rx="11"
                fill="#FFFFFF"
                stroke="#0284C7"
                strokeWidth="2.2"
              />
              <path d="M28 34h54" stroke="#BAE6FD" strokeWidth="2" />
              <rect x="37" y="16" width="6" height="10" rx="3" fill="#0EA5E9" />
              <rect x="67" y="16" width="6" height="10" rx="3" fill="#0EA5E9" />
              <rect x="36" y="41" width="11" height="9" rx="3" fill="#FDE68A" />
              <rect x="51" y="41" width="11" height="9" rx="3" fill="#BAE6FD" />
              <rect x="66" y="41" width="9" height="9" rx="3" fill="#A7F3D0" />
              <rect x="36" y="54" width="24" height="7" rx="3.5" fill="#E0F2FE" />
            </motion.g>
            <motion.g
              animate={{ rotate: [-6, 6, -6], scale: [0.95, 1.08, 0.95] }}
              transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
              style={{ transformOrigin: '90px 26px' }}
            >
              <circle cx="90" cy="26" r="10" fill="#FDE047" stroke="#F59E0B" strokeWidth="2" />
              <path d="M90 21v5l3 2" stroke="#78350F" strokeWidth="1.8" strokeLinecap="round" />
            </motion.g>
          </svg>
        ) : null}

        {scene === 'progress' ? (
          <svg viewBox="0 0 120 84" className="animated-scene__svg" fill="none">
            <ellipse cx="60" cy="46" rx="48" ry="30" fill="#DCFCE7" opacity="0.75" />
            <motion.rect
              x="28"
              y="52"
              width="14"
              height="18"
              rx="4"
              fill="#BAE6FD"
              stroke="#0284C7"
              strokeWidth="1.8"
              initial={{ scaleY: 0.4 }}
              animate={{ scaleY: 1 }}
              transition={{ duration: 0.55, ease: 'easeOut' }}
              style={{ transformOrigin: '35px 70px' }}
            />
            <motion.rect
              x="49"
              y="40"
              width="14"
              height="30"
              rx="4"
              fill="#FDE68A"
              stroke="#D97706"
              strokeWidth="1.8"
              initial={{ scaleY: 0.4 }}
              animate={{ scaleY: 1 }}
              transition={{ duration: 0.7, ease: 'easeOut' }}
              style={{ transformOrigin: '56px 70px' }}
            />
            <motion.rect
              x="70"
              y="26"
              width="14"
              height="44"
              rx="4"
              fill="#A7F3D0"
              stroke="#059669"
              strokeWidth="1.8"
              initial={{ scaleY: 0.4 }}
              animate={{ scaleY: 1 }}
              transition={{ duration: 0.85, ease: 'easeOut' }}
              style={{ transformOrigin: '77px 70px' }}
            />
            <motion.path
              d="M93 16l2.4 4.8 5.3.8-3.8 3.7.9 5.3-4.8-2.5-4.8 2.5.9-5.3-3.8-3.7 5.3-.8Z"
              fill="#FDE047"
              stroke="#F59E0B"
              strokeWidth="1.6"
              animate={{ y: [0, -3, 0], scale: [0.95, 1.08, 0.95] }}
              transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
              style={{ transformOrigin: '93px 23px' }}
            />
          </svg>
        ) : null}

        {scene === 'settings' ? (
          <svg viewBox="0 0 120 84" className="animated-scene__svg" fill="none">
            <ellipse cx="60" cy="45" rx="48" ry="30" fill="#F0F9FF" opacity="0.85" />
            <motion.g
              animate={{ y: [0, -3, 0] }}
              transition={{ duration: 3.8, repeat: Infinity, ease: 'easeInOut' }}
            >
              <path
                d="M36 44l24-18 24 18v24H36V44Z"
                fill="#FFFFFF"
                stroke="#0284C7"
                strokeWidth="2.2"
                strokeLinejoin="round"
              />
              <path
                d="M30 45l30-22 30 22"
                stroke="#38BDF8"
                strokeWidth="4.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M60 59c-4.5-3.4-7.5-6.5-7.5-9.8a4.1 4.1 0 0 1 7.5-2.2 4.1 4.1 0 0 1 7.5 2.2c0 3.3-3 6.4-7.5 9.8Z"
                fill="#FB7185"
              />
            </motion.g>
            <motion.circle
              cx="92"
              cy="24"
              r="5"
              fill="#FDE047"
              animate={{ scale: [0.85, 1.15, 0.85] }}
              transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
            />
          </svg>
        ) : null}

        {scene === 'profile' || scene === 'wizard' ? (
          <svg viewBox="0 0 120 84" className="animated-scene__svg" fill="none">
            <ellipse
              cx="60"
              cy="45"
              rx="48"
              ry="30"
              fill={scene === 'profile' ? '#E0F2FE' : '#FEF3C7'}
              opacity="0.8"
            />
            <motion.g
              animate={{ y: [0, -3, 0], rotate: [-2, 2, -2] }}
              transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
              style={{ transformOrigin: '60px 44px' }}
            >
              <circle cx="60" cy="40" r="17" fill="#FEF3C7" stroke="#F59E0B" strokeWidth="2.2" />
              <path
                d="M48 25a13 10 0 0 1 24 0"
                stroke="#FB7185"
                strokeWidth="3.6"
                strokeLinecap="round"
              />
              <path
                d="M52 25a9 7 0 0 1 16 0"
                stroke="#38BDF8"
                strokeWidth="3.2"
                strokeLinecap="round"
              />
              <circle cx="53.5" cy="38.5" r="1.8" fill="#78350F" />
              <circle cx="66.5" cy="38.5" r="1.8" fill="#78350F" />
              <path
                d="M55 44.5c2.5 2.4 7.5 2.4 10 0"
                stroke="#78350F"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <path
                d="M42 70c2-9 9-14 18-14s16 5 18 14"
                fill="#BAE6FD"
                stroke="#0284C7"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </motion.g>
            <motion.circle
              cx="26"
              cy="30"
              r="4"
              fill="#A7F3D0"
              animate={{ y: [0, -4, 0] }}
              transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
            />
            <motion.circle
              cx="94"
              cy="28"
              r="4.5"
              fill="#FBCFE8"
              animate={{ y: [0, -4, 0] }}
              transition={{ duration: 3.3, repeat: Infinity, ease: 'easeInOut' }}
            />
          </svg>
        ) : null}

        {scene === 'child-home' ? (
          activeGender === 'boy' ? (
            <div className="child-home-3d-trio" data-testid="child-home-3d-boy">
              <ZdogIcon3D name="boy-superhero" size={76} interactive />
              <ZdogIcon3D name="boy-robot-cat" size={92} interactive />
              <ZdogIcon3D name="boy-rocket" size={76} interactive />
            </div>
          ) : activeGender === 'girl' ? (
            <div className="child-home-3d-trio" data-testid="child-home-3d-girl">
              <ZdogIcon3D name="girl-princess" size={76} interactive />
              <ZdogIcon3D name="girl-elsa" size={92} interactive />
              <ZdogIcon3D name="girl-unicorn" size={76} interactive />
            </div>
          ) : (
            <svg viewBox="0 0 220 88" className="animated-scene__svg" fill="none">
              <ellipse cx="110" cy="50" rx="94" ry="32" fill="#E0F2FE" opacity="0.72" />
              <motion.path
                d="M46 66 A64 52 0 0 1 174 66"
                stroke="#FDA4AF"
                strokeWidth="7"
                strokeLinecap="round"
                initial={{ pathLength: 0.25 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.9, ease: 'easeOut' }}
              />
              <motion.path
                d="M56 66 A54 42 0 0 1 164 66"
                stroke="#FDE047"
                strokeWidth="6.5"
                strokeLinecap="round"
                initial={{ pathLength: 0.25 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 1.05, ease: 'easeOut' }}
              />
              <motion.path
                d="M66 66 A44 32 0 0 1 154 66"
                stroke="#7DD3FC"
                strokeWidth="6.5"
                strokeLinecap="round"
                initial={{ pathLength: 0.25 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 1.2, ease: 'easeOut' }}
              />
              <motion.g
                animate={{ y: [0, -4, 0] }}
                transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
              >
                <circle cx="110" cy="48" r="15" fill="#FFFFFF" stroke="#0284C7" strokeWidth="2.2" />
                <circle cx="105" cy="46.5" r="1.8" fill="#0369A1" />
                <circle cx="115" cy="46.5" r="1.8" fill="#0369A1" />
                <path
                  d="M106 52c2 2 6 2 8 0"
                  stroke="#0369A1"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </motion.g>
              <motion.path
                d="M174 22l2.6 5.2 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8Z"
                fill="#FDE047"
                stroke="#F59E0B"
                strokeWidth="1.6"
                animate={{ rotate: [-6, 6, -6], scale: [0.95, 1.08, 0.95] }}
                transition={{ duration: 3.1, repeat: Infinity, ease: 'easeInOut' }}
                style={{ transformOrigin: '174px 29px' }}
              />
            </svg>
          )
        ) : null}
      </div>
    </MotionConfig>
  );
}
