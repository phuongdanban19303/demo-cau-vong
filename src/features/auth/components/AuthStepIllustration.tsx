import { MotionConfig, motion } from 'framer-motion';

export type AuthIllustrationScene = 'register-1' | 'register-2' | 'register-3' | 'login';

export interface AuthStepIllustrationProps {
  scene: AuthIllustrationScene;
}

/**
 * Calm, sensory-friendly 2D pastel animated SVG illustrations
 * tailored to each registration and login screen.
 */
export function AuthStepIllustration({ scene }: AuthStepIllustrationProps) {
  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        key={scene}
        data-testid={`auth-illustration-${scene}`}
        className={`mobile-auth-illustration mobile-auth-illustration--${scene}`}
        initial={{ opacity: 0, scale: 0.94, y: 6 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
        aria-hidden="true"
      >
        {scene === 'register-1' ? (
          <svg viewBox="0 0 260 116" className="mobile-auth-svg" fill="none">
            {/* Soft sky halo */}
            <ellipse cx="130" cy="64" rx="108" ry="46" fill="#E0F2FE" opacity="0.72" />
            <ellipse cx="130" cy="70" rx="76" ry="34" fill="#FEF3C7" opacity="0.6" />

            {/* Pastel rainbow arc */}
            <motion.path
              d="M58 84 A72 64 0 0 1 202 84"
              stroke="#FDA4AF"
              strokeWidth="8"
              strokeLinecap="round"
              initial={{ pathLength: 0.2, opacity: 0.5 }}
              animate={{ pathLength: 1, opacity: 0.95 }}
              transition={{ duration: 0.9, ease: 'easeOut' }}
            />
            <motion.path
              d="M68 84 A62 54 0 0 1 192 84"
              stroke="#FDE047"
              strokeWidth="7"
              strokeLinecap="round"
              initial={{ pathLength: 0.2, opacity: 0.5 }}
              animate={{ pathLength: 1, opacity: 0.95 }}
              transition={{ duration: 1.05, ease: 'easeOut' }}
            />
            <motion.path
              d="M78 84 A52 44 0 0 1 182 84"
              stroke="#7DD3FC"
              strokeWidth="7"
              strokeLinecap="round"
              initial={{ pathLength: 0.2, opacity: 0.5 }}
              animate={{ pathLength: 1, opacity: 0.95 }}
              transition={{ duration: 1.2, ease: 'easeOut' }}
            />

            {/* Floating phone card */}
            <motion.g
              animate={{ y: [0, -4, 0] }}
              transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
            >
              <rect
                x="105"
                y="26"
                width="50"
                height="74"
                rx="12"
                fill="#FFFFFF"
                stroke="#0284C7"
                strokeWidth="2.5"
              />
              <rect x="112" y="34" width="36" height="44" rx="7" fill="#E0F2FE" />
              <circle cx="130" cy="89" r="3.5" fill="#BAE6FD" />
              {/* Smiling heart inside phone */}
              <path
                d="M130 66c-6-4.5-10-8.5-10-13a5.5 5.5 0 0 1 10-3 5.5 5.5 0 0 1 10 3c0 4.5-4 8.5-10 13Z"
                fill="#FB7185"
              />
            </motion.g>

            {/* Left floating cloud */}
            <motion.g
              animate={{ x: [0, 4, 0], y: [0, -2, 0] }}
              transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
            >
              <path
                d="M42 86h34a9 9 0 0 0 1-18 11 11 0 0 0-21-2 8 8 0 0 0-14 7 8 8 0 0 0 0 13Z"
                fill="#FFFFFF"
                stroke="#BAE6FD"
                strokeWidth="2"
              />
              <circle cx="55" cy="76" r="1.5" fill="#0369A1" />
              <circle cx="64" cy="76" r="1.5" fill="#0369A1" />
              <path
                d="M57 80c1.5 1.4 3.5 1.4 5 0"
                stroke="#0369A1"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            </motion.g>

            {/* Right twinkling star */}
            <motion.g
              animate={{ rotate: [-6, 6, -6], scale: [1, 1.08, 1] }}
              transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
              style={{ transformOrigin: '200px 44px' }}
            >
              <path
                d="M200 31l3.6 7.5 8.2 1.2-5.9 5.7 1.4 8.2L200 49.7l-7.3 3.9 1.4-8.2-5.9-5.7 8.2-1.2Z"
                fill="#FDE047"
                stroke="#F59E0B"
                strokeWidth="2"
                strokeLinejoin="round"
              />
            </motion.g>
          </svg>
        ) : null}

        {scene === 'register-2' ? (
          <svg viewBox="0 0 260 116" className="mobile-auth-svg" fill="none">
            <ellipse cx="130" cy="64" rx="108" ry="46" fill="#FFEDD5" opacity="0.72" />
            <ellipse cx="130" cy="68" rx="74" ry="34" fill="#DCFCE7" opacity="0.58" />

            {/* Warm parent figures */}
            <motion.g
              animate={{ y: [0, -3, 0] }}
              transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
            >
              {/* Parent 1 */}
              <circle cx="96" cy="46" r="14" fill="#FDE68A" stroke="#D97706" strokeWidth="2.2" />
              <path
                d="M76 86c0-11 9-19 20-19s20 8 20 19"
                fill="#BAE6FD"
                stroke="#0284C7"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
              <circle cx="91.5" cy="45" r="1.6" fill="#78350F" />
              <circle cx="100.5" cy="45" r="1.6" fill="#78350F" />
              <path
                d="M93 50c1.8 1.5 4.2 1.5 6 0"
                stroke="#78350F"
                strokeWidth="1.6"
                strokeLinecap="round"
              />

              {/* Parent 2 */}
              <circle cx="164" cy="48" r="14" fill="#FECDD3" stroke="#E11D48" strokeWidth="2.2" />
              <path
                d="M144 86c0-11 9-19 20-19s20 8 20 19"
                fill="#A7F3D0"
                stroke="#059669"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
              <circle cx="159.5" cy="47" r="1.6" fill="#881337" />
              <circle cx="168.5" cy="47" r="1.6" fill="#881337" />
              <path
                d="M161 52c1.8 1.5 4.2 1.5 6 0"
                stroke="#881337"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            </motion.g>

            {/* Floating letter/heart between parents */}
            <motion.g
              animate={{ y: [0, -6, 0], rotate: [-3, 3, -3] }}
              transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
              style={{ transformOrigin: '130px 44px' }}
            >
              <rect
                x="114"
                y="32"
                width="32"
                height="24"
                rx="6"
                fill="#FFFFFF"
                stroke="#F97316"
                strokeWidth="2"
              />
              <path
                d="M115 35l15 11 15-11"
                stroke="#F97316"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <circle cx="130" cy="24" r="3" fill="#FB7185" />
            </motion.g>

            {/* Gentle floating sparkles */}
            <motion.circle
              cx="56"
              cy="42"
              r="4.5"
              fill="#FDE047"
              animate={{ scale: [0.85, 1.18, 0.85], opacity: [0.6, 1, 0.6] }}
              transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
            />
            <motion.circle
              cx="204"
              cy="40"
              r="4"
              fill="#7DD3FC"
              animate={{ scale: [1, 0.8, 1], opacity: [0.9, 0.55, 0.9] }}
              transition={{ duration: 3.1, repeat: Infinity, ease: 'easeInOut' }}
            />
          </svg>
        ) : null}

        {scene === 'register-3' ? (
          <svg viewBox="0 0 260 116" className="mobile-auth-svg" fill="none">
            <ellipse cx="130" cy="64" rx="108" ry="46" fill="#DCFCE7" opacity="0.72" />
            <ellipse cx="130" cy="68" rx="76" ry="34" fill="#E0F2FE" opacity="0.65" />

            {/* Floating pastel balloons */}
            <motion.g
              animate={{ y: [0, -6, 0], x: [0, 2, 0] }}
              transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
            >
              <ellipse
                cx="64"
                cy="40"
                rx="12"
                ry="15"
                fill="#FBCFE8"
                stroke="#EC4899"
                strokeWidth="2"
              />
              <path
                d="M64 55c-2 10 2 18 0 28"
                stroke="#F472B6"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            </motion.g>
            <motion.g
              animate={{ y: [0, -5, 0], x: [0, -2, 0] }}
              transition={{ duration: 4.0, repeat: Infinity, ease: 'easeInOut' }}
            >
              <ellipse
                cx="196"
                cy="42"
                rx="12"
                ry="15"
                fill="#BAE6FD"
                stroke="#0284C7"
                strokeWidth="2"
              />
              <path
                d="M196 57c2 10-2 18 0 26"
                stroke="#38BDF8"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            </motion.g>

            {/* Cute smiling child character */}
            <motion.g
              animate={{ y: [0, -4, 0], rotate: [-2, 2, -2] }}
              transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
              style={{ transformOrigin: '130px 64px' }}
            >
              <circle cx="130" cy="52" r="20" fill="#FEF3C7" stroke="#F59E0B" strokeWidth="2.4" />
              {/* Rainbow crown */}
              <path
                d="M117 34a14 11 0 0 1 26 0"
                stroke="#FB7185"
                strokeWidth="4"
                strokeLinecap="round"
              />
              <path
                d="M121 34a10 8 0 0 1 18 0"
                stroke="#38BDF8"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
              {/* Rosy cheeks & smile */}
              <circle cx="122" cy="50" r="2" fill="#78350F" />
              <circle cx="138" cy="50" r="2" fill="#78350F" />
              <circle cx="117" cy="55" r="2.8" fill="#FDA4AF" opacity="0.75" />
              <circle cx="143" cy="55" r="2.8" fill="#FDA4AF" opacity="0.75" />
              <path
                d="M124 57c3 3 9 3 12 0"
                stroke="#78350F"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
              {/* Pastel shirt */}
              <path
                d="M108 90c2-11 11-18 22-18s20 7 22 18"
                fill="#A7F3D0"
                stroke="#059669"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
            </motion.g>

            {/* Star */}
            <motion.path
              d="M170 25l2.5 5 5.5.8-4 3.9.9 5.5-4.9-2.6-4.9 2.6.9-5.5-4-3.9 5.5-.8Z"
              fill="#FDE047"
              stroke="#F59E0B"
              strokeWidth="1.6"
              animate={{ scale: [0.9, 1.15, 0.9] }}
              transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
              style={{ transformOrigin: '170px 32px' }}
            />
          </svg>
        ) : null}

        {scene === 'login' ? (
          <svg viewBox="0 0 260 112" className="mobile-auth-svg" fill="none">
            <ellipse cx="130" cy="62" rx="108" ry="44" fill="#E0F2FE" opacity="0.72" />
            <ellipse cx="130" cy="68" rx="74" ry="32" fill="#FEF3C7" opacity="0.6" />

            {/* Smiling sun */}
            <motion.g
              animate={{ rotate: [0, 8, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
              style={{ transformOrigin: '192px 34px' }}
            >
              <circle cx="192" cy="34" r="12" fill="#FDE047" stroke="#F59E0B" strokeWidth="2" />
              <path
                d="M192 16v4M192 48v4M174 34h4M206 34h4"
                stroke="#F59E0B"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </motion.g>

            {/* Cozy home */}
            <motion.g
              animate={{ y: [0, -3, 0] }}
              transition={{ duration: 3.8, repeat: Infinity, ease: 'easeInOut' }}
            >
              <path
                d="M92 52l38-28 38 28v38H92V52Z"
                fill="#FFFFFF"
                stroke="#0284C7"
                strokeWidth="2.4"
                strokeLinejoin="round"
              />
              <path
                d="M84 54l46-33 46 33"
                stroke="#FB7185"
                strokeWidth="5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <rect
                x="120"
                y="62"
                width="20"
                height="28"
                rx="10"
                fill="#BAE6FD"
                stroke="#0284C7"
                strokeWidth="2"
              />
              <circle cx="134" cy="77" r="2" fill="#0369A1" />
            </motion.g>

            {/* Floating cloud */}
            <motion.path
              d="M44 52h28a7 7 0 0 0 1-14 9 9 0 0 0-17-1 6.5 6.5 0 0 0-12 5 6.5 6.5 0 0 0 0 10Z"
              fill="#FFFFFF"
              stroke="#BAE6FD"
              strokeWidth="2"
              animate={{ x: [0, 5, 0] }}
              transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
            />
          </svg>
        ) : null}
      </motion.div>
    </MotionConfig>
  );
}
