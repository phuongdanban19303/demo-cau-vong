import { useEffect, useRef } from 'react';
import Zdog from 'zdog';
import { cn } from '@/utils/cn';

export type ZdogIconName =
  | 'boy-robot-cat'
  | 'boy-superhero'
  | 'boy-rocket'
  | 'boy-dino'
  | 'girl-elsa'
  | 'girl-princess'
  | 'girl-unicorn'
  | 'girl-butterfly'
  | 'rainbow-mascot';

export interface ZdogIcon3DProps {
  name: ZdogIconName;
  size?: number;
  interactive?: boolean;
  animated?: boolean;
  className?: string;
  label?: string;
}

interface BuiltZdogScene {
  spinTarget?: Zdog.Anchor;
  initialRotateX: number;
  initialRotateY: number;
}

function buildRobotCatScene(root: Zdog.Anchor): BuiltZdogScene {
  // Spherical sky-blue head (Doraemon-inspired friendly robot cat)
  new Zdog.Shape({
    addTo: root,
    stroke: 56,
    color: '#0ea5e9',
    translate: { y: 3, z: -4 },
  });

  // White face mask disc
  new Zdog.Ellipse({
    addTo: root,
    diameter: 43,
    stroke: 10,
    fill: true,
    color: '#ffffff',
    translate: { y: 7, z: 16 },
  });

  // Left & right eyes
  for (const xOffset of [-8.5, 8.5]) {
    new Zdog.Ellipse({
      addTo: root,
      width: 9.5,
      height: 11.5,
      stroke: 2.2,
      fill: true,
      color: '#ffffff',
      translate: { x: xOffset, y: -5, z: 24 },
    });
    new Zdog.Shape({
      addTo: root,
      stroke: 4.5,
      color: '#0f172a',
      translate: { x: xOffset * 0.72, y: -4.5, z: 27 },
    });
    new Zdog.Shape({
      addTo: root,
      stroke: 1.7,
      color: '#ffffff',
      translate: { x: xOffset * 0.72 - 1, y: -5.5, z: 28.5 },
    });
  }

  // Red glossy nose
  new Zdog.Shape({
    addTo: root,
    stroke: 8.5,
    color: '#ef4444',
    translate: { y: 3, z: 29 },
  });
  new Zdog.Shape({
    addTo: root,
    stroke: 2.2,
    color: '#fecdd3',
    translate: { x: -1.6, y: 1.4, z: 32 },
  });

  // Smile arc & whiskers
  new Zdog.Ellipse({
    addTo: root,
    diameter: 20,
    quarters: 2,
    stroke: 2.4,
    closed: false,
    color: '#e11d48',
    rotate: { z: Zdog.TAU / 4 },
    translate: { y: 10, z: 24 },
  });

  for (const side of [-1, 1]) {
    for (const dy of [-2, 3]) {
      new Zdog.Shape({
        addTo: root,
        path: [
          { x: side * 11, y: 7 + dy, z: 24 },
          { x: side * 22, y: 5 + dy * 1.4, z: 20 },
        ],
        stroke: 1.8,
        color: '#334155',
      });
    }
  }

  // Red collar & golden bell
  new Zdog.Ellipse({
    addTo: root,
    width: 34,
    height: 10,
    stroke: 5.5,
    color: '#e11d48',
    translate: { y: 26, z: 6 },
    rotate: { x: Zdog.TAU * 0.18 },
  });
  new Zdog.Shape({
    addTo: root,
    stroke: 10,
    color: '#fbbf24',
    translate: { y: 28, z: 18 },
  });

  // Spinning bamboo-copter propeller on top
  const copter = new Zdog.Anchor({
    addTo: root,
    translate: { y: -27, z: 0 },
  });
  new Zdog.Cylinder({
    addTo: copter,
    diameter: 3.5,
    length: 8,
    color: '#f59e0b',
    rotate: { x: Zdog.TAU / 4 },
  });
  new Zdog.RoundedRect({
    addTo: copter,
    width: 32,
    height: 5.5,
    cornerRadius: 2.5,
    stroke: 2,
    fill: true,
    color: '#fde047',
    translate: { y: -4 },
    rotate: { x: Zdog.TAU / 4 },
  });

  return { spinTarget: copter, initialRotateX: -0.1, initialRotateY: 0.24 };
}

function buildSuperheroScene(root: Zdog.Anchor): BuiltZdogScene {
  // Flowing crimson superhero cape behind shield
  new Zdog.Shape({
    addTo: root,
    path: [
      { x: -16, y: -22, z: -12 },
      { x: 16, y: -22, z: -12 },
      { x: 26, y: 26, z: -18 },
      { x: 0, y: 31, z: -14 },
      { x: -26, y: 26, z: -18 },
    ],
    closed: true,
    stroke: 6,
    fill: true,
    color: '#ef4444',
  });

  // Heroic cobalt shield rim + inner field
  new Zdog.Polygon({
    addTo: root,
    sides: 5,
    radius: 26,
    stroke: 8,
    fill: true,
    color: '#0284c7',
    translate: { y: -1, z: 4 },
    rotate: { z: Zdog.TAU / 10 },
  });
  new Zdog.Polygon({
    addTo: root,
    sides: 5,
    radius: 19,
    stroke: 4,
    fill: true,
    color: '#38bdf8',
    translate: { y: -1, z: 10 },
    rotate: { z: Zdog.TAU / 10 },
  });

  // 3D golden hero star in center
  const starGroup = new Zdog.Anchor({
    addTo: root,
    translate: { y: -1, z: 16 },
  });
  new Zdog.Shape({
    addTo: starGroup,
    path: [
      { x: 0, y: -13 },
      { x: 3.8, y: -4.2 },
      { x: 13, y: -3.2 },
      { x: 6, y: 3.2 },
      { x: 8, y: 12.2 },
      { x: 0, y: 7.4 },
      { x: -8, y: 12.2 },
      { x: -6, y: 3.2 },
      { x: -13, y: -3.2 },
      { x: -3.8, y: -4.2 },
    ],
    closed: true,
    stroke: 3.2,
    fill: true,
    color: '#facc15',
  });

  // Little lightning accent gem
  new Zdog.Shape({
    addTo: root,
    stroke: 5.5,
    color: '#fde047',
    translate: { x: 20, y: -22, z: 10 },
  });

  return { initialRotateX: 0.08, initialRotateY: -0.25 };
}

function buildRocketScene(root: Zdog.Anchor): BuiltZdogScene {
  const rocket = new Zdog.Anchor({
    addTo: root,
    rotate: { z: Zdog.TAU * 0.08 },
  });

  // Sleek white capsule body
  new Zdog.Cylinder({
    addTo: rocket,
    diameter: 24,
    length: 30,
    stroke: false,
    color: '#f8fafc',
    frontFace: '#e0f2fe',
    backface: '#cbd5e1',
    rotate: { x: Zdog.TAU / 4 },
    translate: { y: 4 },
  });

  // Red rocket nose cone
  new Zdog.Cone({
    addTo: rocket,
    diameter: 24,
    length: 20,
    stroke: false,
    color: '#ef4444',
    backface: '#b91c1c',
    rotate: { x: Zdog.TAU / 4 },
    translate: { y: -11 },
  });

  // Sky-cyan porthole window
  new Zdog.Ellipse({
    addTo: rocket,
    diameter: 12,
    stroke: 3,
    fill: true,
    color: '#38bdf8',
    translate: { y: 1, z: 12 },
  });

  // Side stabilizer fins
  for (const side of [-1, 1]) {
    new Zdog.Shape({
      addTo: rocket,
      path: [
        { x: side * 11, y: 6 },
        { x: side * 22, y: 20 },
        { x: side * 10, y: 20 },
      ],
      closed: true,
      stroke: 3.5,
      fill: true,
      color: '#0284c7',
    });
  }

  // Warm golden exhaust flame
  new Zdog.Cone({
    addTo: rocket,
    diameter: 14,
    length: 14,
    stroke: false,
    color: '#fbbf24',
    rotate: { x: -Zdog.TAU / 4 },
    translate: { y: 20 },
  });

  return { spinTarget: rocket, initialRotateX: 0.12, initialRotateY: -0.2 };
}

function buildDinoScene(root: Zdog.Anchor): BuiltZdogScene {
  // Cute friendly emerald dino head
  new Zdog.Shape({
    addTo: root,
    stroke: 40,
    color: '#10b981',
    translate: { x: -2, y: 4 },
  });
  new Zdog.Shape({
    addTo: root,
    stroke: 26,
    color: '#34d399',
    translate: { x: 12, y: 7, z: 8 },
  });

  // Sunny yellow spikes
  for (const [x, y] of [
    [-16, -15],
    [-22, -3],
    [-21, 10],
  ] as const) {
    new Zdog.Cone({
      addTo: root,
      diameter: 9,
      length: 10,
      color: '#fbbf24',
      translate: { x, y, z: -4 },
      rotate: { z: Zdog.TAU * 0.35 },
    });
  }

  // Friendly eye & rosy cheek
  new Zdog.Shape({
    addTo: root,
    stroke: 7,
    color: '#ffffff',
    translate: { x: 3, y: -4, z: 18 },
  });
  new Zdog.Shape({
    addTo: root,
    stroke: 3.8,
    color: '#0f172a',
    translate: { x: 4, y: -4, z: 20 },
  });
  new Zdog.Shape({
    addTo: root,
    stroke: 5.5,
    color: '#fda4af',
    translate: { x: 9, y: 8, z: 18 },
  });

  return { initialRotateX: -0.06, initialRotateY: 0.22 };
}

function buildElsaScene(root: Zdog.Anchor): BuiltZdogScene {
  // Ice-blue princess gown collar & shoulders
  new Zdog.Hemisphere({
    addTo: root,
    diameter: 42,
    stroke: false,
    color: '#38bdf8',
    backface: '#0284c7',
    rotate: { x: Zdog.TAU / 4 },
    translate: { y: 24, z: -2 },
  });

  // Platinum-blonde hair halo + side braid
  new Zdog.Shape({
    addTo: root,
    stroke: 44,
    color: '#fef08a',
    translate: { y: -2, z: -8 },
  });
  for (const [x, y, z] of [
    [-19, 12, 4],
    [-21, 21, 7],
    [-18, 29, 10],
  ] as const) {
    new Zdog.Shape({
      addTo: root,
      stroke: 11,
      color: '#fde047',
      translate: { x, y, z },
    });
  }

  // Chibi princess face
  new Zdog.Shape({
    addTo: root,
    stroke: 36,
    color: '#fde8d7',
    translate: { y: 1, z: 6 },
  });

  // Sparkling eyes & rosy cheeks
  for (const xOffset of [-7, 7]) {
    new Zdog.Shape({
      addTo: root,
      stroke: 4.5,
      color: '#0f172a',
      translate: { x: xOffset, y: 0, z: 23 },
    });
    new Zdog.Shape({
      addTo: root,
      stroke: 1.6,
      color: '#ffffff',
      translate: { x: xOffset - 0.9, y: -1, z: 24.5 },
    });
    new Zdog.Shape({
      addTo: root,
      stroke: 4.8,
      color: '#fda4af',
      translate: { x: xOffset * 1.35, y: 6, z: 21 },
    });
  }

  // Sweet smile
  new Zdog.Ellipse({
    addTo: root,
    diameter: 9,
    quarters: 2,
    stroke: 2,
    closed: false,
    color: '#e11d48',
    rotate: { z: Zdog.TAU / 4 },
    translate: { y: 7, z: 22 },
  });

  // Ice Queen sparkling diamond tiara
  const tiara = new Zdog.Anchor({
    addTo: root,
    translate: { y: -19, z: 8 },
  });
  new Zdog.Shape({
    addTo: tiara,
    path: [
      { x: -13, y: 3 },
      { x: -7, y: -7 },
      { x: 0, y: -13 },
      { x: 7, y: -7 },
      { x: 13, y: 3 },
    ],
    closed: true,
    stroke: 3,
    fill: true,
    color: '#67e8f9',
  });
  new Zdog.Shape({
    addTo: tiara,
    stroke: 5.5,
    color: '#06b6d4',
    translate: { y: -4, z: 3 },
  });

  // Orbiting 3D ice snowflake crystal
  const crystal = new Zdog.Anchor({
    addTo: root,
    translate: { x: 24, y: -18, z: 12 },
  });
  for (let i = 0; i < 3; i += 1) {
    new Zdog.Shape({
      addTo: crystal,
      path: [{ y: -7 }, { y: 7 }],
      stroke: 2.2,
      color: '#a5f3fc',
      rotate: { z: (i * Zdog.TAU) / 6 },
    });
  }

  return { spinTarget: crystal, initialRotateX: -0.06, initialRotateY: -0.2 };
}

function buildPrincessScene(root: Zdog.Anchor): BuiltZdogScene {
  // Pastel pink heart medallion
  new Zdog.Shape({
    addTo: root,
    path: [
      { x: 0, y: 24 },
      {
        bezier: [
          { x: -24, y: 12 },
          { x: -24, y: -10 },
          { x: -10, y: -12 },
        ],
      },
      {
        bezier: [
          { x: -2, y: -12 },
          { x: 0, y: -4 },
          { x: 0, y: -4 },
        ],
      },
      {
        bezier: [
          { x: 0, y: -4 },
          { x: 2, y: -12 },
          { x: 10, y: -12 },
        ],
      },
      {
        bezier: [
          { x: 24, y: -10 },
          { x: 24, y: 12 },
          { x: 0, y: 24 },
        ],
      },
    ],
    closed: true,
    stroke: 6,
    fill: true,
    color: '#f4a3c4',
    translate: { y: 6, z: -2 },
  });

  // Golden royal princess crown on top
  const crown = new Zdog.Anchor({
    addTo: root,
    translate: { y: -14, z: 8 },
  });
  new Zdog.Shape({
    addTo: crown,
    path: [
      { x: -18, y: 8 },
      { x: -20, y: -8 },
      { x: -9, y: 0 },
      { x: 0, y: -13 },
      { x: 9, y: 0 },
      { x: 20, y: -8 },
      { x: 18, y: 8 },
    ],
    closed: true,
    stroke: 3.5,
    fill: true,
    color: '#fbbf24',
  });
  // Gems on crown tips
  new Zdog.Shape({ addTo: crown, stroke: 5, color: '#e582ab', translate: { x: 0, y: -14, z: 3 } });
  new Zdog.Shape({
    addTo: crown,
    stroke: 4,
    color: '#c084fc',
    translate: { x: -20, y: -9, z: 3 },
  });
  new Zdog.Shape({ addTo: crown, stroke: 4, color: '#38bdf8', translate: { x: 20, y: -9, z: 3 } });

  return { initialRotateX: 0.08, initialRotateY: 0.22 };
}

function buildUnicornScene(root: Zdog.Anchor): BuiltZdogScene {
  // White rounded head & snout
  new Zdog.Shape({
    addTo: root,
    stroke: 38,
    color: '#ffffff',
    translate: { x: -2, y: 5 },
  });
  new Zdog.Shape({
    addTo: root,
    stroke: 24,
    color: '#fdf2f8',
    translate: { x: 10, y: 9, z: 8 },
  });

  // Golden spiral horn
  new Zdog.Cone({
    addTo: root,
    diameter: 9,
    length: 22,
    color: '#facc15',
    rotate: { x: Zdog.TAU / 4, z: -0.28 },
    translate: { x: 2, y: -14, z: 8 },
  });

  // Pastel lavender & pink mane puffs
  for (const [x, y, color] of [
    [-16, -12, '#c8a2f8'],
    [-22, -2, '#f4a3c4'],
    [-20, 9, '#7ee4f5'],
  ] as const) {
    new Zdog.Shape({
      addTo: root,
      stroke: 13,
      color,
      translate: { x, y, z: -4 },
    });
  }

  // Eye & rosy cheek
  new Zdog.Shape({ addTo: root, stroke: 4, color: '#312e81', translate: { x: 4, y: 0, z: 18 } });
  new Zdog.Shape({ addTo: root, stroke: 5, color: '#f9a8d4', translate: { x: 9, y: 9, z: 17 } });

  return { initialRotateX: -0.06, initialRotateY: 0.22 };
}

function buildButterflyScene(root: Zdog.Anchor): BuiltZdogScene {
  const butterfly = new Zdog.Anchor({ addTo: root });
  for (const side of [-1, 1]) {
    // Upper rose-pink wing
    new Zdog.Ellipse({
      addTo: butterfly,
      width: 22,
      height: 26,
      stroke: 4,
      fill: true,
      color: '#f4a3c4',
      translate: { x: side * 14, y: -7, z: -2 },
      rotate: { y: side * 0.28, z: side * -0.25 },
    });
    // Lower pastel aqua wing
    new Zdog.Ellipse({
      addTo: butterfly,
      width: 17,
      height: 19,
      stroke: 3.5,
      fill: true,
      color: '#a78bfa',
      translate: { x: side * 11, y: 12, z: -2 },
      rotate: { y: side * 0.28, z: side * 0.2 },
    });
    // Sparkle dot on upper wing
    new Zdog.Shape({
      addTo: butterfly,
      stroke: 5,
      color: '#fef08a',
      translate: { x: side * 16, y: -8, z: 3 },
    });
  }
  // Lavender body
  new Zdog.Cylinder({
    addTo: butterfly,
    diameter: 7,
    length: 28,
    color: '#7c3aed',
    rotate: { x: Zdog.TAU / 4 },
    translate: { y: 2, z: 4 },
  });

  return { spinTarget: butterfly, initialRotateX: 0.14, initialRotateY: 0.18 };
}

function buildRainbowMascotScene(root: Zdog.Anchor): BuiltZdogScene {
  const arcs = [
    { diameter: 54, color: '#fb7185' },
    { diameter: 42, color: '#fbbf24' },
    { diameter: 30, color: '#34d399' },
    { diameter: 18, color: '#38bdf8' },
  ];
  for (const arc of arcs) {
    new Zdog.Ellipse({
      addTo: root,
      diameter: arc.diameter,
      quarters: 2,
      stroke: 6,
      closed: false,
      color: arc.color,
      translate: { y: 10 },
      rotate: { z: -Zdog.TAU / 4 },
    });
  }
  // Fluffy cloud puffs
  for (const [x, y, s] of [
    [-22, 14, 14],
    [-14, 12, 16],
    [22, 14, 14],
    [14, 12, 16],
  ] as const) {
    new Zdog.Shape({
      addTo: root,
      stroke: s,
      color: '#ffffff',
      translate: { x, y, z: 5 },
    });
  }
  // Smiling golden star on top
  new Zdog.Shape({
    addTo: root,
    stroke: 12,
    color: '#fde047',
    translate: { y: -22, z: 8 },
  });

  return { initialRotateX: 0.08, initialRotateY: 0.22 };
}

function buildSceneForIcon(name: ZdogIconName, root: Zdog.Anchor): BuiltZdogScene {
  switch (name) {
    case 'boy-robot-cat':
      return buildRobotCatScene(root);
    case 'boy-superhero':
      return buildSuperheroScene(root);
    case 'boy-rocket':
      return buildRocketScene(root);
    case 'boy-dino':
      return buildDinoScene(root);
    case 'girl-elsa':
      return buildElsaScene(root);
    case 'girl-princess':
      return buildPrincessScene(root);
    case 'girl-unicorn':
      return buildUnicornScene(root);
    case 'girl-butterfly':
      return buildButterflyScene(root);
    case 'rainbow-mascot':
      return buildRainbowMascotScene(root);
  }
}

export function ZdogIcon3D({
  name,
  size = 56,
  interactive = false,
  animated = true,
  className,
  label,
}: ZdogIcon3DProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    const svgEl = svgRef.current;
    if (!svgEl) {
      return;
    }

    const illo = new Zdog.Illustration({
      element: svgEl,
      zoom: size / 84,
      dragRotate: interactive,
    });

    const rig = new Zdog.Anchor({ addTo: illo });
    const built = buildSceneForIcon(name, rig);
    rig.rotate.x = built.initialRotateX;
    rig.rotate.y = built.initialRotateY;
    illo.updateRenderGraph();

    const reducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const isJsdom =
      typeof navigator !== 'undefined' && navigator.userAgent.toLowerCase().includes('jsdom');

    let rafId = 0;
    let startMs = 0;

    if (
      animated &&
      !reducedMotion &&
      !isJsdom &&
      typeof window.requestAnimationFrame === 'function'
    ) {
      const tick = (nowMs: number) => {
        if (!startMs) {
          startMs = nowMs;
        }
        const t = (nowMs - startMs) * 0.001;
        rig.rotate.y = built.initialRotateY + Math.sin(t * 1.35) * 0.22;
        rig.rotate.x = built.initialRotateX + Math.cos(t * 1.1) * 0.08;
        if (built.spinTarget) {
          built.spinTarget.rotate.y = t * 1.4;
        }
        illo.updateRenderGraph();
        rafId = window.requestAnimationFrame(tick);
      };
      rafId = window.requestAnimationFrame(tick);
    }

    return () => {
      if (rafId && typeof window.cancelAnimationFrame === 'function') {
        window.cancelAnimationFrame(rafId);
      }
      svgEl.replaceChildren();
    };
  }, [name, size, interactive, animated]);

  return (
    <svg
      ref={svgRef}
      width={size}
      height={size}
      viewBox="-42 -42 84 84"
      data-zdog-icon={name}
      className={cn('zdog-icon-3d', interactive && 'zdog-icon-3d--interactive', className)}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    />
  );
}
