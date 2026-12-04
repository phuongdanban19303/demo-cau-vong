import { useEffect, useState } from 'react';
import { MotionConfig, motion } from 'framer-motion';

export type AuthIllustrationScene = 'register-1' | 'register-2' | 'register-3' | 'login';

export interface AuthStepIllustrationProps {
  scene: AuthIllustrationScene;
  activityPulse?: number;
  filledFieldsCount?: number;
}

/**
 * Calm, sensory-friendly 2D pastel animated SVG illustrations
 * tailored to each registration and login screen.
 */
export function AuthStepIllustration({
  scene,
  activityPulse = 0,
  filledFieldsCount = 0,
}: AuthStepIllustrationProps) {
  const [isWriting, setIsWriting] = useState(false);

  useEffect(() => {
    if (scene !== 'register-3' || activityPulse <= 0) {
      return;
    }

    const startTimer = window.setTimeout(() => {
      setIsWriting(true);
    }, 0);

    const stopTimer = window.setTimeout(() => {
      setIsWriting(false);
    }, 2000);

    return () => {
      window.clearTimeout(startTimer);
      window.clearTimeout(stopTimer);
    };
  }, [scene, activityPulse]);

  const noteLinesCount = Math.min(4, Math.max(1, filledFieldsCount + (activityPulse > 0 ? 1 : 0)));

  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        key={scene}
        data-testid={`auth-illustration-${scene}`}
        data-write-pulse={scene === 'register-3' ? activityPulse : undefined}
        data-writing={scene === 'register-3' ? String(isWriting) : undefined}
        className={`mobile-auth-illustration mobile-auth-illustration--${scene} ${
          scene === 'register-3' && isWriting ? 'is-writing' : ''
        }`.trim()}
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
          <svg
            viewBox="0 0 136 136"
            className="mobile-auth-svg mobile-auth-svg--mascot"
            fill="none"
          >
            <defs>
              <radialGradient id="reg3-skyGlow" cx="50%" cy="46%" r="50%">
                <stop offset="0%" stopColor="#E0F2FE" stopOpacity="0.95" />
                <stop offset="68%" stopColor="#FEF3C7" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
              </radialGradient>
              <linearGradient id="reg3-cloudGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="72%" stopColor="#F0F9FF" />
                <stop offset="100%" stopColor="#BAE6FD" />
              </linearGradient>
              <linearGradient id="reg3-boardGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#7DD3FC" />
                <stop offset="100%" stopColor="#0284C7" />
              </linearGradient>
              <linearGradient id="reg3-pencilBody" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#FDE047" />
                <stop offset="55%" stopColor="#FACC15" />
                <stop offset="100%" stopColor="#EAB308" />
              </linearGradient>
            </defs>

            {/* Soft pastel halo & ground shadow */}
            <circle cx="68" cy="64" r="56" fill="url(#reg3-skyGlow)" />
            <ellipse cx="68" cy="121" rx="38" ry="7.5" fill="#CBD5E1" opacity="0.55" />

            {/* Rainbow Cloud Buddy: gentle continuous breathing idle, calm slow tilt when writing */}
            <motion.g
              animate={
                isWriting
                  ? { y: [0, -2.5, 0], rotate: [-1.4, 1.4, -1.4] }
                  : { y: [0, -3.5, 0], rotate: [-0.6, 0.6, -0.6] }
              }
              transition={
                isWriting
                  ? { duration: 2.3, repeat: Infinity, ease: 'easeInOut' }
                  : { duration: 4.8, repeat: Infinity, ease: 'easeInOut' }
              }
              style={{ transformOrigin: '68px 74px' }}
            >
              {/* Soft 3D pastel rainbow arch */}
              <path
                d="M22 80 A46 46 0 0 1 114 80"
                stroke="#FB7185"
                strokeWidth="9.5"
                strokeLinecap="round"
              />
              <path
                d="M30 80 A38 38 0 0 1 106 80"
                stroke="#FB923C"
                strokeWidth="8.5"
                strokeLinecap="round"
              />
              <path
                d="M38 80 A30 30 0 0 1 98 80"
                stroke="#FDE047"
                strokeWidth="8.5"
                strokeLinecap="round"
              />
              <path
                d="M46 80 A22 22 0 0 1 90 80"
                stroke="#4ADE80"
                strokeWidth="8"
                strokeLinecap="round"
              />
              <path
                d="M53.5 80 A14.5 14.5 0 0 1 82.5 80"
                stroke="#38BDF8"
                strokeWidth="7.5"
                strokeLinecap="round"
              />
              {/* Glossy upper rim highlight for subtle 3D clay sheen */}
              <path
                d="M33 50 A43 43 0 0 1 99 45"
                stroke="#FFFFFF"
                strokeOpacity="0.48"
                strokeWidth="2.6"
                strokeLinecap="round"
              />

              {/* Soft inner sky-cream face medallion so kawaii expression reads clearly */}
              <ellipse cx="68" cy="59" rx="22" ry="14" fill="#FFFBEB" opacity="0.92" />
              <circle cx="59.5" cy="57.5" r="3.4" fill="#1E293B" />
              <circle cx="58.4" cy="56.3" r="1.2" fill="#FFFFFF" />
              <circle cx="76.5" cy="57.5" r="3.4" fill="#1E293B" />
              <circle cx="75.4" cy="56.3" r="1.2" fill="#FFFFFF" />
              <ellipse cx="53" cy="61.5" rx="3.4" ry="2.2" fill="#FDA4AF" opacity="0.75" />
              <ellipse cx="83" cy="61.5" rx="3.4" ry="2.2" fill="#FDA4AF" opacity="0.75" />
              <path
                d="M63.5 62.2c2.2 2.2 6.8 2.2 9 0"
                stroke="#1E293B"
                strokeWidth="2"
                strokeLinecap="round"
              />

              {/* Fluffy 3D clouds anchoring the rainbow */}
              <g>
                <circle
                  cx="23"
                  cy="83"
                  r="10.5"
                  fill="url(#reg3-cloudGrad)"
                  stroke="#BAE6FD"
                  strokeWidth="1.4"
                />
                <circle
                  cx="34"
                  cy="79"
                  r="11.5"
                  fill="url(#reg3-cloudGrad)"
                  stroke="#BAE6FD"
                  strokeWidth="1.4"
                />
                <circle
                  cx="42"
                  cy="85"
                  r="9.5"
                  fill="url(#reg3-cloudGrad)"
                  stroke="#BAE6FD"
                  strokeWidth="1.4"
                />
                <ellipse cx="33" cy="86" rx="18" ry="8" fill="#FFFFFF" />

                <circle
                  cx="94"
                  cy="85"
                  r="9.5"
                  fill="url(#reg3-cloudGrad)"
                  stroke="#BAE6FD"
                  strokeWidth="1.4"
                />
                <circle
                  cx="102"
                  cy="79"
                  r="11.5"
                  fill="url(#reg3-cloudGrad)"
                  stroke="#BAE6FD"
                  strokeWidth="1.4"
                />
                <circle
                  cx="113"
                  cy="83"
                  r="10.5"
                  fill="url(#reg3-cloudGrad)"
                  stroke="#BAE6FD"
                  strokeWidth="1.4"
                />
                <ellipse cx="103" cy="86" rx="18" ry="8" fill="#FFFFFF" />
              </g>

              {/* Soft shadow lip under clipboard */}
              <rect x="49" y="79" width="38" height="41" rx="8" fill="#0369A1" opacity="0.22" />

              {/* 3D Sky-blue Notebook / Clipboard */}
              <rect
                x="49"
                y="75"
                width="38"
                height="41"
                rx="8"
                fill="url(#reg3-boardGrad)"
                stroke="#0284C7"
                strokeWidth="1.4"
              />
              <rect x="53.5" y="79.5" width="29" height="32" rx="4.5" fill="#FFFDF7" />
              {/* Rainbow binder clip */}
              <rect
                x="60.5"
                y="71.5"
                width="15"
                height="6"
                rx="3"
                fill="#FB923C"
                stroke="#EA580C"
                strokeWidth="1"
              />
              <circle cx="68" cy="74.5" r="1.4" fill="#FFFBEB" />

              {/* Smooth progressive ink strokes on notepad (never remounted on keystroke) */}
              {[0, 1, 2, 3].slice(0, noteLinesCount).map((lineIdx) => {
                const y = 86 + lineIdx * 5.6;
                const width = lineIdx % 2 === 0 ? 19 : 14;
                return (
                  <motion.line
                    key={lineIdx}
                    x1="58"
                    y1={y}
                    x2={58 + width}
                    y2={y}
                    stroke="#64748B"
                    strokeWidth="2.1"
                    strokeLinecap="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.9, ease: 'easeInOut' }}
                  />
                );
              })}

              {/* Left cloud paw gently holding the board */}
              <circle cx="47.5" cy="94" r="6" fill="#FFFFFF" stroke="#7DD3FC" strokeWidth="1.6" />

              {/* Right cloud paw + 3D golden pencil: glides slowly & fluidly while writing */}
              <motion.g
                animate={
                  isWriting
                    ? {
                        x: [0, -5, 1.5, -4, 0],
                        y: [0, 1.8, -0.8, 2.2, 0],
                        rotate: [0, 7, -5, 6, 0],
                      }
                    : {
                        x: 0,
                        y: [0, 1.2, 0],
                        rotate: [0, 2.2, 0],
                      }
                }
                transition={
                  isWriting
                    ? { duration: 1.85, repeat: Infinity, ease: 'easeInOut' }
                    : { duration: 3.8, repeat: Infinity, ease: 'easeInOut' }
                }
                style={{ transformOrigin: '88px 94px' }}
              >
                <g transform="translate(76 74) rotate(24)">
                  <rect
                    x="0"
                    y="0"
                    width="7.5"
                    height="25"
                    rx="2.2"
                    fill="url(#reg3-pencilBody)"
                    stroke="#CA8A04"
                    strokeWidth="1.1"
                  />
                  <rect x="0" y="-4" width="7.5" height="5" rx="2" fill="#FB7185" />
                  <rect x="0" y="-0.5" width="7.5" height="2.2" fill="#E2E8F0" />
                  <polygon points="0,25 7.5,25 3.75,31.5" fill="#FEF3C7" />
                  <polygon points="2.2,29 5.3,29 3.75,31.8" fill="#1E293B" />
                </g>
                <circle cx="88" cy="94" r="6" fill="#FFFFFF" stroke="#7DD3FC" strokeWidth="1.6" />
              </motion.g>

              {/* Soft floating pastel stars when writing */}
              <motion.g
                animate={
                  isWriting
                    ? { opacity: [0.25, 0.95, 0.25], y: [0, -7, 0], scale: [0.85, 1.08, 0.85] }
                    : { opacity: 0, scale: 0.7 }
                }
                transition={{ duration: 2.1, repeat: Infinity, ease: 'easeInOut' }}
                style={{ transformOrigin: '108px 50px' }}
              >
                <path
                  d="M108 44l1.5 3.4 3.6.5-2.6 2.5.6 3.6-3.1-1.7-3.1 1.7.6-3.6-2.6-2.5 3.6-.5Z"
                  fill="#FDE047"
                  stroke="#F59E0B"
                  strokeWidth="0.9"
                />
              </motion.g>
              <motion.circle
                cx="26"
                cy="48"
                r="3"
                fill="#7DD3FC"
                animate={
                  isWriting
                    ? { opacity: [0.3, 0.9, 0.3], scale: [0.85, 1.15, 0.85] }
                    : { opacity: [0.45, 0.75, 0.45] }
                }
                transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
              />
            </motion.g>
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
