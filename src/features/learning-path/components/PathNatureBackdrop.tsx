import styles from './LearningPathPage.module.css';

/**
 * Full, unobstructed Hope Sky banner positioned cleanly below the sticky top bar:
 * complete 5-band pastel rainbow resting on fluffy clouds, rotating warm sun,
 * drifting clouds, gliding birds, and floating hope balloons.
 */
export function PathSkyBanner() {
  return (
    <div className={styles.skyBanner} aria-hidden="true">
      {/* Full 5-band pastel rainbow */}
      <svg
        className={styles.rainbowArcSvg}
        viewBox="0 0 460 190"
        preserveAspectRatio="xMidYMax meet"
      >
        <path
          d="M46 176 A184 152 0 0 1 414 176"
          fill="none"
          stroke="#fda4af"
          strokeWidth="12"
          strokeLinecap="round"
          opacity="0.52"
        />
        <path
          d="M60 176 A170 138 0 0 1 400 176"
          fill="none"
          stroke="#fdba74"
          strokeWidth="12"
          strokeLinecap="round"
          opacity="0.52"
        />
        <path
          d="M74 176 A156 124 0 0 1 386 176"
          fill="none"
          stroke="#fde047"
          strokeWidth="12"
          strokeLinecap="round"
          opacity="0.55"
        />
        <path
          d="M88 176 A142 110 0 0 1 372 176"
          fill="none"
          stroke="#86efac"
          strokeWidth="12"
          strokeLinecap="round"
          opacity="0.52"
        />
        <path
          d="M102 176 A128 96 0 0 1 358 176"
          fill="none"
          stroke="#93c5fd"
          strokeWidth="12"
          strokeLinecap="round"
          opacity="0.54"
        />
        {/* Fluffy cloud bases holding the rainbow ends */}
        <g fill="#ffffff" opacity="0.95">
          <circle cx="52" cy="176" r="20" />
          <circle cx="76" cy="172" r="24" />
          <circle cx="102" cy="178" r="18" />
          <circle cx="358" cy="178" r="18" />
          <circle cx="384" cy="172" r="24" />
          <circle cx="408" cy="176" r="20" />
        </g>
      </svg>

      {/* Warm Rotating Sun */}
      <svg className={styles.sunSvg} viewBox="0 0 96 96">
        <g className={styles.sunRays}>
          <line
            x1="48"
            y1="6"
            x2="48"
            y2="17"
            stroke="#fbbf24"
            strokeWidth="4.2"
            strokeLinecap="round"
          />
          <line
            x1="48"
            y1="79"
            x2="48"
            y2="90"
            stroke="#fbbf24"
            strokeWidth="4.2"
            strokeLinecap="round"
          />
          <line
            x1="6"
            y1="48"
            x2="17"
            y2="48"
            stroke="#fbbf24"
            strokeWidth="4.2"
            strokeLinecap="round"
          />
          <line
            x1="79"
            y1="48"
            x2="90"
            y2="48"
            stroke="#fbbf24"
            strokeWidth="4.2"
            strokeLinecap="round"
          />
          <line
            x1="18"
            y1="18"
            x2="26"
            y2="26"
            stroke="#fcd34d"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <line
            x1="70"
            y1="70"
            x2="78"
            y2="78"
            stroke="#fcd34d"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <line
            x1="78"
            y1="18"
            x2="70"
            y2="26"
            stroke="#fcd34d"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <line
            x1="26"
            y1="70"
            x2="18"
            y2="78"
            stroke="#fcd34d"
            strokeWidth="4"
            strokeLinecap="round"
          />
        </g>
        <circle cx="48" cy="48" r="23" fill="#fef08a" />
        <circle cx="48" cy="48" r="17" fill="#fde047" />
      </svg>

      {/* Drifting Clouds */}
      <svg className={`${styles.cloudSvg} ${styles.cloudOne}`} viewBox="0 0 120 56">
        <path
          d="M24 44h70a15 15 0 0 0 2-29.8A20 20 0 0 0 58 10a16 16 0 0 0-30 6.5A14 14 0 0 0 24 44Z"
          fill="#ffffff"
          opacity="0.92"
        />
      </svg>
      <svg className={`${styles.cloudSvg} ${styles.cloudTwo}`} viewBox="0 0 104 48">
        <path
          d="M20 38h62a13 13 0 0 0 2-25.8A17 17 0 0 0 52 8a14 14 0 0 0-26 5.5A12 12 0 0 0 20 38Z"
          fill="#ffffff"
          opacity="0.82"
        />
      </svg>

      {/* Gliding Birds */}
      <svg className={`${styles.birdSvg} ${styles.birdOne}`} viewBox="0 0 44 22">
        <path
          d="M4 14 Q13 4 22 12 Q31 4 40 14"
          fill="none"
          stroke="#38bdf8"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
      </svg>
      <svg className={`${styles.birdSvg} ${styles.birdTwo}`} viewBox="0 0 36 18">
        <path
          d="M3 11 Q10 3 18 10 Q26 3 33 11"
          fill="none"
          stroke="#60a5fa"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      </svg>

      {/* Floating Hope Balloon */}
      <svg className={styles.skyBalloonSvg} viewBox="0 0 44 70">
        <path d="M22 44 Q19 56 23 68" fill="none" stroke="#94a3b8" strokeWidth="1.6" />
        <ellipse
          cx="22"
          cy="24"
          rx="14"
          ry="17"
          fill="#fbcfe8"
          stroke="#f472b6"
          strokeWidth="1.6"
        />
        <ellipse cx="17" cy="18" rx="3.5" ry="5" fill="#ffffff" opacity="0.6" />
        <path d="M19 41 L25 41 L22 45 Z" fill="#f472b6" />
      </svg>
    </div>
  );
}

function GroundAnimalSvg({ variant, className }: { variant: number; className: string }) {
  switch (variant % 6) {
    case 0:
      /* Pastel Bunny */
      return (
        <svg className={className} viewBox="0 0 68 68">
          <ellipse
            cx="26"
            cy="19"
            rx="5"
            ry="13"
            fill="#ffffff"
            stroke="#cbd5e1"
            strokeWidth="1.7"
          />
          <ellipse cx="26" cy="19" rx="2.4" ry="8" fill="#fbcfe8" />
          <ellipse
            cx="40"
            cy="19"
            rx="5"
            ry="13"
            fill="#ffffff"
            stroke="#cbd5e1"
            strokeWidth="1.7"
          />
          <ellipse cx="40" cy="19" rx="2.4" ry="8" fill="#fbcfe8" />
          <ellipse
            cx="33"
            cy="49"
            rx="16"
            ry="13"
            fill="#ffffff"
            stroke="#cbd5e1"
            strokeWidth="1.7"
          />
          <circle cx="33" cy="34" r="12" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.7" />
          <circle cx="29" cy="33" r="1.8" fill="#334155" />
          <circle cx="37" cy="33" r="1.8" fill="#334155" />
          <ellipse cx="33" cy="36.5" rx="2.2" ry="1.4" fill="#f472b6" />
          <circle cx="49" cy="51" r="4.5" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
        </svg>
      );
    case 1:
      /* Happy Yellow Chick */
      return (
        <svg className={className} viewBox="0 0 68 68">
          <ellipse
            cx="34"
            cy="42"
            rx="16"
            ry="15"
            fill="#fef08a"
            stroke="#f59e0b"
            strokeWidth="1.8"
          />
          <path
            d="M29 26 Q34 18 37 25"
            fill="none"
            stroke="#f59e0b"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <circle cx="28" cy="38" r="2" fill="#451a03" />
          <circle cx="40" cy="38" r="2" fill="#451a03" />
          <ellipse cx="24" cy="42" rx="3" ry="1.8" fill="#fda4af" opacity="0.7" />
          <ellipse cx="44" cy="42" rx="3" ry="1.8" fill="#fda4af" opacity="0.7" />
          <path d="M31.5 41 L36.5 41 L34 45 Z" fill="#fb923c" />
          <ellipse cx="20" cy="44" rx="4.5" ry="7" fill="#fde047" />
          <ellipse cx="48" cy="44" rx="4.5" ry="7" fill="#fde047" />
          <line
            x1="28"
            y1="56"
            x2="28"
            y2="62"
            stroke="#f59e0b"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <line
            x1="40"
            y1="56"
            x2="40"
            y2="62"
            stroke="#f59e0b"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </svg>
      );
    case 2:
      /* Smiling Green Turtle */
      return (
        <svg className={className} viewBox="0 0 76 60">
          <path d="M16 40 A20 18 0 0 1 56 40 Z" fill="#6ee7b7" stroke="#059669" strokeWidth="2" />
          <path d="M24 40 A12 10 0 0 1 48 40" fill="none" stroke="#10b981" strokeWidth="2" />
          <circle cx="60" cy="34" r="8.5" fill="#bbf7d0" stroke="#059669" strokeWidth="1.8" />
          <circle cx="63" cy="32" r="1.8" fill="#064e3b" />
          <path
            d="M61 36.5 Q63.5 38 65.5 36.5"
            fill="none"
            stroke="#064e3b"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <ellipse
            cx="23"
            cy="44"
            rx="5"
            ry="3.5"
            fill="#bbf7d0"
            stroke="#059669"
            strokeWidth="1.5"
          />
          <ellipse
            cx="47"
            cy="44"
            rx="5"
            ry="3.5"
            fill="#bbf7d0"
            stroke="#059669"
            strokeWidth="1.5"
          />
        </svg>
      );
    case 3:
      /* Fluffy White Sheep */
      return (
        <svg className={className} viewBox="0 0 72 64">
          <g fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.6">
            <circle cx="24" cy="34" r="11" />
            <circle cx="36" cy="28" r="12" />
            <circle cx="48" cy="34" r="11" />
            <circle cx="36" cy="40" r="12" />
          </g>
          <ellipse
            cx="54"
            cy="38"
            rx="9"
            ry="8"
            fill="#fde68a"
            stroke="#d97706"
            strokeWidth="1.5"
          />
          <circle cx="57" cy="36.5" r="1.6" fill="#451a03" />
          <line
            x1="28"
            y1="50"
            x2="28"
            y2="58"
            stroke="#94a3b8"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <line
            x1="42"
            y1="50"
            x2="42"
            y2="58"
            stroke="#94a3b8"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </svg>
      );
    case 4:
      /* Gentle Honey Bear */
      return (
        <svg className={className} viewBox="0 0 68 68">
          <circle cx="22" cy="22" r="6.5" fill="#fcd34d" stroke="#d97706" strokeWidth="1.6" />
          <circle cx="46" cy="22" r="6.5" fill="#fcd34d" stroke="#d97706" strokeWidth="1.6" />
          <ellipse
            cx="34"
            cy="49"
            rx="16"
            ry="13"
            fill="#fde68a"
            stroke="#d97706"
            strokeWidth="1.6"
          />
          <circle cx="34" cy="33" r="13" fill="#fde68a" stroke="#d97706" strokeWidth="1.6" />
          <ellipse cx="34" cy="37" rx="6" ry="4.5" fill="#fffbeb" />
          <circle cx="29" cy="31" r="1.8" fill="#451a03" />
          <circle cx="39" cy="31" r="1.8" fill="#451a03" />
          <ellipse cx="34" cy="35.5" rx="2.4" ry="1.6" fill="#78350f" />
        </svg>
      );
    default:
      /* Cute Pastel Kitty */
      return (
        <svg className={className} viewBox="0 0 68 68">
          <path
            d="M21 28 L23 15 L32 24 Z"
            fill="#fed7aa"
            stroke="#ea580c"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path
            d="M47 28 L45 15 L36 24 Z"
            fill="#fed7aa"
            stroke="#ea580c"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <ellipse
            cx="34"
            cy="50"
            rx="15"
            ry="12"
            fill="#ffedd5"
            stroke="#ea580c"
            strokeWidth="1.6"
          />
          <circle cx="34" cy="34" r="12.5" fill="#ffedd5" stroke="#ea580c" strokeWidth="1.6" />
          <circle cx="29" cy="33" r="1.8" fill="#431407" />
          <circle cx="39" cy="33" r="1.8" fill="#431407" />
          <path
            d="M32 36.5 Q34 38.5 36 36.5"
            fill="none"
            stroke="#ea580c"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      );
  }
}

function FlyingFriendSvg({ variant, className }: { variant: number; className: string }) {
  if (variant % 3 === 0) {
    /* Cute Bumblebee */
    return (
      <svg className={className} viewBox="0 0 46 38">
        <ellipse
          cx="19"
          cy="11"
          rx="6.5"
          ry="5"
          fill="#e0f2fe"
          stroke="#7dd3fc"
          strokeWidth="1.4"
        />
        <ellipse
          cx="27"
          cy="11"
          rx="6.5"
          ry="5"
          fill="#e0f2fe"
          stroke="#7dd3fc"
          strokeWidth="1.4"
        />
        <ellipse cx="23" cy="23" rx="12" ry="9" fill="#fde047" stroke="#d97706" strokeWidth="1.7" />
        <line x1="20" y1="14.5" x2="20" y2="31.5" stroke="#78350f" strokeWidth="2.8" />
        <line x1="26.5" y1="14.8" x2="26.5" y2="31.2" stroke="#78350f" strokeWidth="2.8" />
        <circle cx="15.5" cy="21.5" r="1.5" fill="#451a03" />
      </svg>
    );
  }

  if (variant % 3 === 1) {
    /* Pastel Pinwheel of Hope */
    return (
      <svg className={className} viewBox="0 0 48 64">
        <line
          x1="24"
          y1="28"
          x2="24"
          y2="60"
          stroke="#a7f3d0"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <g className={styles.pinwheelBlades}>
          <path d="M24 24 L24 8 A10 10 0 0 1 35 19 Z" fill="#fda4af" />
          <path d="M24 24 L40 24 A10 10 0 0 1 29 35 Z" fill="#fde047" />
          <path d="M24 24 L24 40 A10 10 0 0 1 13 29 Z" fill="#86efac" />
          <path d="M24 24 L8 24 A10 10 0 0 1 19 13 Z" fill="#93c5fd" />
          <circle cx="24" cy="24" r="3.8" fill="#ffffff" stroke="#94a3b8" strokeWidth="1.5" />
        </g>
      </svg>
    );
  }

  /* Fluttering Pastel Butterfly */
  return (
    <svg className={className} viewBox="0 0 44 38">
      <ellipse
        cx="14"
        cy="14"
        rx="9"
        ry="6.5"
        transform="rotate(-24 14 14)"
        fill="#fbcfe8"
        stroke="#f472b6"
        strokeWidth="1.3"
      />
      <ellipse
        cx="30"
        cy="14"
        rx="9"
        ry="6.5"
        transform="rotate(24 30 14)"
        fill="#fbcfe8"
        stroke="#f472b6"
        strokeWidth="1.3"
      />
      <ellipse
        cx="15"
        cy="25"
        rx="6.5"
        ry="5"
        transform="rotate(20 15 25)"
        fill="#fde68a"
        stroke="#f59e0b"
        strokeWidth="1.2"
      />
      <ellipse
        cx="29"
        cy="25"
        rx="6.5"
        ry="5"
        transform="rotate(-20 29 25)"
        fill="#fde68a"
        stroke="#f59e0b"
        strokeWidth="1.2"
      />
      <rect x="20.4" y="10" width="3.2" height="17" rx="1.6" fill="#64748b" />
    </svg>
  );
}

interface ClusterNatureSceneryProps {
  clusterIndex: number;
}

/**
 * Rich, dense animated nature scenery rendered inside EVERY cluster section so
 * the full length of the learning path (all 10+ stages) is continuously alive
 * with rolling hills, trees, mushrooms, flowers, animals, butterflies, bees,
 * pinwheels, and soft sparkles.
 */
export function ClusterNatureScenery({ clusterIndex }: ClusterNatureSceneryProps) {
  const isEven = clusterIndex % 2 === 0;

  return (
    <div className={styles.clusterScenery} aria-hidden="true">
      {/* Two layered rolling meadow hills spanning full viewport width */}
      <svg className={styles.clusterHillBack} viewBox="0 0 480 150" preserveAspectRatio="none">
        <path
          d={
            isEven
              ? 'M0 84 Q120 24 250 76 T480 54 L480 150 L0 150 Z'
              : 'M0 56 Q140 108 280 52 T480 86 L480 150 L0 150 Z'
          }
          fill="#bbf7d0"
          opacity="0.44"
        />
      </svg>
      <svg className={styles.clusterHillFront} viewBox="0 0 480 110" preserveAspectRatio="none">
        <path
          d={
            isEven
              ? 'M0 54 Q150 96 310 42 T480 68 L480 110 L0 110 Z'
              : 'M0 72 Q130 28 290 70 T480 48 L480 110 L0 110 Z'
          }
          fill="#a7f3d0"
          opacity="0.34"
        />
      </svg>

      {/* Soft Floating Mini Cloud */}
      <svg
        className={`${styles.clusterCloud} ${isEven ? styles.sideLeft : styles.sideRight}`}
        viewBox="0 0 92 42"
      >
        <path
          d="M18 34h54a11 11 0 0 0 2-21.8A14 14 0 0 0 46 8a12 12 0 0 0-22 4.8A10 10 0 0 0 18 34Z"
          fill="#ffffff"
          opacity="0.72"
        />
      </svg>

      {/* Fruit / Blossom Tree on Left or Right */}
      <svg
        className={`${styles.sceneryTreeBig} ${isEven ? styles.posTreeLeft : styles.posTreeRight}`}
        viewBox="0 0 76 96"
      >
        <rect x="33" y="54" width="10" height="36" rx="5" fill="#d6b48c" />
        <circle cx="38" cy="36" r="24" fill="#86efac" opacity="0.92" />
        <circle cx="22" cy="44" r="15" fill="#6ee7b7" opacity="0.88" />
        <circle cx="54" cy="44" r="15" fill="#a7f3d0" opacity="0.92" />
        {/* Little pastel blossoms / fruits */}
        <circle cx="29" cy="30" r="3.6" fill="#fda4af" />
        <circle cx="46" cy="35" r="3.4" fill="#fde047" />
        <circle cx="36" cy="45" r="3.2" fill="#fda4af" />
      </svg>

      {/* Pine Tree + Cute Mushroom Patch on the opposite side */}
      <svg
        className={`${styles.sceneryPine} ${isEven ? styles.posPineRight : styles.posPineLeft}`}
        viewBox="0 0 64 84"
      >
        <rect x="28" y="60" width="8" height="20" rx="4" fill="#c49a6c" />
        <polygon points="32,10 14,38 50,38" fill="#6ee7b7" />
        <polygon points="32,26 10,54 54,54" fill="#34d399" opacity="0.82" />
        <polygon points="32,42 8,66 56,66" fill="#86efac" />
      </svg>

      {/* Cute Spotted Mushroom Cluster */}
      <svg
        className={`${styles.sceneryMushroom} ${isEven ? styles.posMushLeft : styles.posMushRight}`}
        viewBox="0 0 54 46"
      >
        <rect
          x="16"
          y="24"
          width="10"
          height="16"
          rx="4"
          fill="#fef3c7"
          stroke="#f59e0b"
          strokeWidth="1.4"
        />
        <path d="M8 26 C8 12, 34 12, 34 26 Z" fill="#fda4af" stroke="#e11d48" strokeWidth="1.4" />
        <circle cx="17" cy="19" r="2.2" fill="#ffffff" />
        <circle cx="25" cy="21" r="1.8" fill="#ffffff" />
        <rect
          x="36"
          y="30"
          width="7"
          height="10"
          rx="3"
          fill="#fef3c7"
          stroke="#f59e0b"
          strokeWidth="1.2"
        />
        <path d="M31 31 C31 22, 48 22, 48 31 Z" fill="#fcd34d" stroke="#d97706" strokeWidth="1.2" />
      </svg>

      {/* Ground Animal #1 (bottom corner) */}
      <GroundAnimalSvg
        variant={clusterIndex}
        className={`${styles.sceneryAnimal} ${isEven ? styles.posAnimalRight : styles.posAnimalLeft}`}
      />

      {/* Flying Friend / Pinwheel (mid-height opposite side) */}
      <FlyingFriendSvg
        variant={clusterIndex}
        className={`${styles.sceneryFlyer} ${isEven ? styles.posFlyerLeft : styles.posFlyerRight}`}
      />

      {/* Swaying Flower Cluster #1 */}
      <svg
        className={`${styles.sceneryFlower} ${isEven ? styles.posFlowerLeft : styles.posFlowerRight}`}
        viewBox="0 0 56 54"
      >
        <path
          d="M18 52 Q16 38 18 26"
          fill="none"
          stroke="#10b981"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <circle cx="18" cy="17" r="4.5" fill="#fda4af" />
        <circle cx="24" cy="22" r="4.5" fill="#fda4af" />
        <circle cx="18" cy="27" r="4.5" fill="#fda4af" />
        <circle cx="12" cy="22" r="4.5" fill="#fda4af" />
        <circle cx="18" cy="22" r="3.6" fill="#fef08a" />

        <path
          d="M38 52 Q40 40 38 30"
          fill="none"
          stroke="#34d399"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <circle cx="38" cy="22" r="4" fill="#c4b5fd" />
        <circle cx="43" cy="26" r="4" fill="#c4b5fd" />
        <circle cx="38" cy="30" r="4" fill="#c4b5fd" />
        <circle cx="33" cy="26" r="4" fill="#c4b5fd" />
        <circle cx="38" cy="26" r="3.2" fill="#fde047" />
      </svg>

      {/* Grass Tuft Accent */}
      <svg
        className={`${styles.sceneryGrass} ${isEven ? styles.posGrassRight : styles.posGrassLeft}`}
        viewBox="0 0 46 28"
      >
        <path
          d="M8 26 Q10 12 16 6 M22 26 Q23 10 24 4 M36 26 Q34 14 29 8"
          fill="none"
          stroke="#34d399"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </svg>

      {/* Soft Rising Hope Sparkles */}
      <span className={`${styles.hopeSparkle} ${styles.sparkleA}`} />
      <span className={`${styles.hopeSparkle} ${styles.sparkleB}`} />
      <span className={`${styles.hopeSparkle} ${styles.sparkleC}`} />
    </div>
  );
}

/**
 * Rich lush meadow footer anchored flush to the bottom edge so there is never
 * any empty white area beneath the tree.
 */
export function PathMeadowFooter() {
  return (
    <div className={styles.meadowFooterScenery} aria-hidden="true">
      <svg className={styles.meadowFooterSvg} viewBox="0 0 480 120" preserveAspectRatio="none">
        <path d="M0 46 Q120 8 250 48 T480 34 L480 120 L0 120 Z" fill="#a7f3d0" opacity="0.7" />
        <path d="M0 74 Q160 36 320 74 T480 62 L480 120 L0 120 Z" fill="#6ee7b7" opacity="0.58" />
        <circle cx="72" cy="78" r="5" fill="#fda4af" />
        <circle cx="72" cy="78" r="2.2" fill="#fef08a" />
        <circle cx="182" cy="88" r="4.5" fill="#fde047" />
        <circle cx="318" cy="84" r="5" fill="#c4b5fd" />
        <circle cx="318" cy="84" r="2.2" fill="#fef08a" />
        <circle cx="412" cy="76" r="4.8" fill="#fda4af" />
        <circle cx="412" cy="76" r="2.2" fill="#fef08a" />
      </svg>
    </div>
  );
}
