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
  | 'rainbow-mascot'
  | 'checkin-food'
  | 'checkin-sleep'
  | 'checkin-urination'
  | 'checkin-bowel'
  | 'checkin-mood'
  | 'checkin-history'
  | 'study-corner'
  | 'social-video-stage';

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

function buildCheckinFoodScene(root: Zdog.Anchor): BuiltZdogScene {
  // 3D spoon leaning into the bowl
  new Zdog.Shape({
    addTo: root,
    path: [
      { x: 6, y: -4, z: -2 },
      { x: 20, y: -22, z: -8 },
    ],
    stroke: 5.5,
    color: '#cbd5e1',
  });
  new Zdog.Ellipse({
    addTo: root,
    width: 11,
    height: 14,
    stroke: 3,
    fill: true,
    color: '#e2e8f0',
    translate: { x: 20, y: -23, z: -8 },
    rotate: { z: 0.65, y: 0.2 },
  });

  // Warm ceramic bowl base (3D hemisphere)
  new Zdog.Hemisphere({
    addTo: root,
    diameter: 44,
    stroke: false,
    color: '#fb923c',
    backface: '#fdba74',
    rotate: { x: -Zdog.TAU / 4 },
    translate: { y: 4 },
  });

  // Creamy bowl rim & inner food bed
  new Zdog.Ellipse({
    addTo: root,
    diameter: 44,
    stroke: 5,
    fill: true,
    color: '#fff7ed',
    rotate: { x: Zdog.TAU / 4 },
    translate: { y: 3 },
  });
  new Zdog.Ellipse({
    addTo: root,
    diameter: 34,
    stroke: 2,
    fill: true,
    color: '#fde68a',
    rotate: { x: Zdog.TAU / 4 },
    translate: { y: 2, z: 1 },
  });

  // Toppings: rosy carrot/berry & fresh green pea
  new Zdog.Shape({
    addTo: root,
    stroke: 11,
    color: '#fb7185',
    translate: { x: -7, y: -3, z: 6 },
  });
  new Zdog.Shape({
    addTo: root,
    stroke: 9,
    color: '#34d399',
    translate: { x: 8, y: -2, z: 8 },
  });
  new Zdog.Shape({
    addTo: root,
    stroke: 7,
    color: '#fbbf24',
    translate: { x: 0, y: -6, z: 2 },
  });

  // Cute warm steam puffs
  const steam = new Zdog.Anchor({ addTo: root, translate: { y: -19, z: 4 } });
  new Zdog.Shape({
    addTo: steam,
    stroke: 5.5,
    color: '#fed7aa',
    translate: { x: -8, y: 2 },
  });
  new Zdog.Shape({
    addTo: steam,
    stroke: 4.5,
    color: '#ffedd5',
    translate: { x: 0, y: -4 },
  });

  return { spinTarget: steam, initialRotateX: -0.18, initialRotateY: 0.24 };
}

function buildCheckinSleepScene(root: Zdog.Anchor): BuiltZdogScene {
  // Dreamy golden 3D crescent moon
  new Zdog.Shape({
    addTo: root,
    path: [
      { x: 4, y: -24 },
      {
        arc: [
          { x: -24, y: -20 },
          { x: -22, y: 6 },
        ],
      },
      {
        arc: [
          { x: -18, y: 26 },
          { x: 10, y: 22 },
        ],
      },
      {
        arc: [
          { x: -6, y: 14 },
          { x: -6, y: -2 },
        ],
      },
      {
        arc: [
          { x: -6, y: -16 },
          { x: 4, y: -24 },
        ],
      },
    ],
    closed: true,
    stroke: 7,
    fill: true,
    color: '#fbbf24',
    translate: { x: -3, y: -2, z: 0 },
  });

  // Soft pastel cloud anchored below
  for (const [x, y, z, s, color] of [
    [-4, 15, 10, 18, '#ffffff'],
    [10, 17, 12, 16, '#f8fafc'],
    [-14, 18, 9, 13, '#eef2ff'],
    [20, 19, 9, 12, '#e0e7ff'],
  ] as const) {
    new Zdog.Shape({
      addTo: root,
      stroke: s,
      color,
      translate: { x, y, z },
    });
  }

  // Twinkling 3D star gem
  const starRig = new Zdog.Anchor({ addTo: root, translate: { x: 16, y: -13, z: 8 } });
  new Zdog.Shape({
    addTo: starRig,
    path: [
      { x: 0, y: -9 },
      { x: 2.5, y: -2.5 },
      { x: 9, y: 0 },
      { x: 2.5, y: 2.5 },
      { x: 0, y: 9 },
      { x: -2.5, y: 2.5 },
      { x: -9, y: 0 },
      { x: -2.5, y: -2.5 },
    ],
    closed: true,
    stroke: 3,
    fill: true,
    color: '#a78bfa',
  });
  new Zdog.Shape({
    addTo: root,
    stroke: 4.5,
    color: '#fde047',
    translate: { x: 23, y: 2, z: 6 },
  });

  return { spinTarget: starRig, initialRotateX: 0.08, initialRotateY: -0.22 };
}

function buildCheckinBowelScene(root: Zdog.Anchor): BuiltZdogScene {
  // Plump mint-aqua 3D droplet
  new Zdog.Shape({
    addTo: root,
    stroke: 32,
    color: '#34d399',
    translate: { y: 9 },
  });
  new Zdog.Cone({
    addTo: root,
    diameter: 30,
    length: 28,
    stroke: false,
    color: '#2dd4bf',
    backface: '#10b981',
    rotate: { x: Zdog.TAU / 4 },
    translate: { y: 2 },
  });

  // Glossy white specular highlight
  new Zdog.Shape({
    addTo: root,
    path: [
      { x: -8, y: -2, z: 14 },
      { x: -10, y: 6, z: 16 },
    ],
    stroke: 4.2,
    color: '#ecfdf5',
  });

  // Calm friendly face on droplet
  for (const x of [-5.5, 5.5]) {
    new Zdog.Shape({
      addTo: root,
      stroke: 3.4,
      color: '#064e3b',
      translate: { x, y: 8, z: 17 },
    });
  }
  new Zdog.Ellipse({
    addTo: root,
    diameter: 10,
    quarters: 2,
    stroke: 2.3,
    closed: false,
    color: '#064e3b',
    rotate: { z: Zdog.TAU / 4 },
    translate: { y: 12, z: 17 },
  });

  // Floating calm bubble
  const bubble = new Zdog.Anchor({ addTo: root, translate: { x: 18, y: -15, z: 6 } });
  new Zdog.Shape({
    addTo: bubble,
    stroke: 7.5,
    color: '#99f6e4',
  });

  return { spinTarget: bubble, initialRotateX: -0.06, initialRotateY: 0.22 };
}

function buildCheckinUrinationScene(root: Zdog.Anchor): BuiltZdogScene {
  // Pastel sky-blue water droplet body
  new Zdog.Shape({
    addTo: root,
    stroke: 34,
    color: '#38bdf8',
    translate: { y: 10 },
  });
  new Zdog.Cone({
    addTo: root,
    diameter: 32,
    length: 26,
    stroke: false,
    color: '#7dd3fc',
    backface: '#38bdf8',
    rotate: { x: Zdog.TAU / 4 },
    translate: { y: 2 },
  });

  // Soft glossy highlight
  new Zdog.Shape({
    addTo: root,
    path: [
      { x: -8, y: -2, z: 14 },
      { x: -10, y: 6, z: 16 },
    ],
    stroke: 4.2,
    color: '#f0f9ff',
  });

  // Gentle smiling eyes
  for (const x of [-5.5, 5.5]) {
    new Zdog.Shape({
      addTo: root,
      stroke: 3.4,
      color: '#0c4a6e',
      translate: { x, y: 8, z: 17 },
    });
  }
  new Zdog.Ellipse({
    addTo: root,
    diameter: 10,
    quarters: 2,
    stroke: 2.3,
    closed: false,
    color: '#0c4a6e',
    rotate: { z: Zdog.TAU / 4 },
    translate: { y: 12, z: 17 },
  });

  // Floating pastel sun-drop accent
  const drop = new Zdog.Anchor({ addTo: root, translate: { x: 18, y: -15, z: 6 } });
  new Zdog.Shape({
    addTo: drop,
    stroke: 7.5,
    color: '#bae6fd',
  });

  return { spinTarget: drop, initialRotateX: -0.06, initialRotateY: 0.22 };
}

function buildCheckinMoodScene(root: Zdog.Anchor): BuiltZdogScene {
  // Soft petal aura behind smiling orb
  const halo = new Zdog.Anchor({ addTo: root, translate: { z: -6 } });
  for (let i = 0; i < 6; i += 1) {
    const angle = (i / 6) * Zdog.TAU;
    new Zdog.Shape({
      addTo: halo,
      stroke: 12,
      color: i % 2 === 0 ? '#fde68a' : '#fbcfe8',
      translate: {
        x: Math.cos(angle) * 20,
        y: Math.sin(angle) * 20,
      },
    });
  }

  // Warm rosy-peach 3D orb
  new Zdog.Shape({
    addTo: root,
    stroke: 42,
    color: '#fb7185',
    translate: { y: 1 },
  });
  new Zdog.Shape({
    addTo: root,
    stroke: 10,
    color: '#fecdd3',
    translate: { x: -8, y: -10, z: 16 },
  });

  // Happy closed-arc eyes + rosy cheeks + big smile
  for (const x of [-7.5, 7.5]) {
    new Zdog.Ellipse({
      addTo: root,
      diameter: 6.5,
      quarters: 2,
      stroke: 2.5,
      closed: false,
      color: '#4c0519',
      rotate: { z: -Zdog.TAU / 4 },
      translate: { x, y: -2, z: 21 },
    });
    new Zdog.Shape({
      addTo: root,
      stroke: 5.5,
      color: '#fda4af',
      translate: { x: x * 1.45, y: 4, z: 20 },
    });
  }
  new Zdog.Ellipse({
    addTo: root,
    diameter: 14,
    quarters: 2,
    stroke: 2.8,
    closed: false,
    color: '#4c0519',
    rotate: { z: Zdog.TAU / 4 },
    translate: { y: 5, z: 21 },
  });

  return { spinTarget: halo, initialRotateX: 0.06, initialRotateY: 0.2 };
}

function buildCheckinHistoryScene(root: Zdog.Anchor): BuiltZdogScene {
  // Pastel 3D calendar/journal card
  new Zdog.RoundedRect({
    addTo: root,
    width: 40,
    height: 40,
    cornerRadius: 9,
    stroke: 7,
    fill: true,
    color: '#f5f3ff',
    translate: { y: 3, z: -2 },
  });
  new Zdog.RoundedRect({
    addTo: root,
    width: 40,
    height: 11,
    cornerRadius: 5,
    stroke: 4,
    fill: true,
    color: '#8b5cf6',
    translate: { y: -12, z: 3 },
  });
  for (const x of [-11, 11]) {
    new Zdog.Cylinder({
      addTo: root,
      diameter: 5,
      length: 10,
      color: '#fbbf24',
      rotate: { x: Zdog.TAU / 4 },
      translate: { x, y: -20, z: 4 },
    });
  }
  // Mini colored checklist bars
  for (const [y, w, color] of [
    [1, 22, '#fb923c'],
    [9, 16, '#34d399'],
    [17, 20, '#f472b6'],
  ] as const) {
    new Zdog.Shape({
      addTo: root,
      path: [
        { x: -11, y, z: 5 },
        { x: -11 + w, y, z: 5 },
      ],
      stroke: 4,
      color,
    });
  }
  // Floating golden sparkle
  const gem = new Zdog.Anchor({ addTo: root, translate: { x: 20, y: -18, z: 10 } });
  new Zdog.Shape({
    addTo: gem,
    stroke: 9,
    color: '#fde047',
  });

  return { spinTarget: gem, initialRotateX: 0.1, initialRotateY: -0.24 };
}

function buildStudyCornerScene(root: Zdog.Anchor): BuiltZdogScene {
  // Soft pastel lavender book cover base
  new Zdog.RoundedRect({
    addTo: root,
    width: 48,
    height: 36,
    cornerRadius: 7,
    stroke: 6,
    fill: true,
    color: '#a78bfa',
    translate: { y: 7, z: -6 },
  });

  // Left and right creamy-white tilted book pages
  new Zdog.RoundedRect({
    addTo: root,
    width: 21,
    height: 31,
    cornerRadius: 4,
    stroke: 4,
    fill: true,
    color: '#fffdf8',
    translate: { x: -11, y: 5, z: 2 },
    rotate: { y: 0.24 },
  });
  new Zdog.RoundedRect({
    addTo: root,
    width: 21,
    height: 31,
    cornerRadius: 4,
    stroke: 4,
    fill: true,
    color: '#f8faff',
    translate: { x: 11, y: 5, z: 2 },
    rotate: { y: -0.24 },
  });

  // Pastel sky & mint text lines on open pages
  for (const [x, y, w, color] of [
    [-16, -2, 10, '#93c5fd'],
    [-16, 5, 8, '#c4b5fd'],
    [-16, 12, 11, '#86efac'],
    [6, -2, 10, '#f9a8d4'],
    [6, 5, 9, '#7dd3fc'],
    [6, 12, 7, '#fcd34d'],
  ] as const) {
    new Zdog.Shape({
      addTo: root,
      path: [
        { x, y, z: 6 },
        { x: x + w, y, z: 6 },
      ],
      stroke: 2.6,
      color,
    });
  }

  // Pastel coral bookmark ribbon peeking below
  new Zdog.Shape({
    addTo: root,
    path: [
      { x: 0, y: 12, z: 7 },
      { x: 0, y: 26, z: 9 },
    ],
    stroke: 5.2,
    color: '#fb7185',
  });

  // Floating 3D golden star above the open book
  const starRig = new Zdog.Anchor({ addTo: root, translate: { y: -20, z: 10 } });
  new Zdog.Shape({
    addTo: starRig,
    path: [
      { x: 0, y: -10 },
      { x: 2.8, y: -3 },
      { x: 10, y: -2.2 },
      { x: 4.5, y: 2.4 },
      { x: 6, y: 9.2 },
      { x: 0, y: 5.5 },
      { x: -6, y: 9.2 },
      { x: -4.5, y: 2.4 },
      { x: -10, y: -2.2 },
      { x: -2.8, y: -3 },
    ],
    closed: true,
    stroke: 3,
    fill: true,
    color: '#fde047',
  });
  new Zdog.Shape({
    addTo: root,
    stroke: 5.5,
    color: '#7dd3fc',
    translate: { x: -21, y: -15, z: 8 },
  });
  new Zdog.Shape({
    addTo: root,
    stroke: 4.8,
    color: '#f9a8d4',
    translate: { x: 21, y: -14, z: 8 },
  });

  return { spinTarget: starRig, initialRotateX: -0.14, initialRotateY: 0.22 };
}

function buildSocialVideoStageScene(root: Zdog.Anchor): BuiltZdogScene {
  // Back 3D extruded lavender frame depth
  new Zdog.RoundedRect({
    addTo: root,
    width: 54,
    height: 38,
    cornerRadius: 11,
    stroke: 8,
    fill: true,
    color: '#7c5ce6',
    translate: { y: 4, z: -6 },
  });

  // Front glossy pastel violet screen bezel
  new Zdog.RoundedRect({
    addTo: root,
    width: 54,
    height: 38,
    cornerRadius: 11,
    stroke: 5.5,
    fill: true,
    color: '#a78bfa',
    translate: { y: 3, z: 0 },
  });

  // Inner soft cream-sky theater screen
  new Zdog.RoundedRect({
    addTo: root,
    width: 44,
    height: 28,
    cornerRadius: 7,
    stroke: 2.5,
    fill: true,
    color: '#f5f3ff',
    translate: { y: 3, z: 5 },
  });

  // Raised 3D glossy circular play medallion
  new Zdog.Ellipse({
    addTo: root,
    diameter: 20,
    stroke: 4,
    fill: true,
    color: '#6d4de0',
    translate: { y: 3, z: 10 },
  });

  // Crisp white Play triangle floating in front
  new Zdog.Shape({
    addTo: root,
    path: [
      { x: -3.2, y: -5.2 },
      { x: 5.6, y: 0 },
      { x: -3.2, y: 5.2 },
    ],
    closed: true,
    stroke: 2.6,
    fill: true,
    color: '#ffffff',
    translate: { x: 0.6, y: 3, z: 15 },
  });

  // Soft pastel mint & peach cinema pearls on sides
  new Zdog.Shape({
    addTo: root,
    stroke: 9.5,
    color: '#6ee7b7',
    translate: { x: -25, y: -15, z: 8 },
  });
  new Zdog.Shape({
    addTo: root,
    stroke: 8,
    color: '#fdba74',
    translate: { x: -26, y: 18, z: 7 },
  });
  new Zdog.Shape({
    addTo: root,
    stroke: 7.5,
    color: '#93c5fd',
    translate: { x: 26, y: 16, z: 7 },
  });

  // Spinning golden 3D interactive star perched above top-right
  const starRig = new Zdog.Anchor({ addTo: root, translate: { x: 22, y: -19, z: 12 } });
  new Zdog.Shape({
    addTo: starRig,
    path: [
      { x: 0, y: -10.5 },
      { x: 3, y: -3.2 },
      { x: 10.5, y: -2.4 },
      { x: 4.8, y: 2.6 },
      { x: 6.4, y: 9.8 },
      { x: 0, y: 5.8 },
      { x: -6.4, y: 9.8 },
      { x: -4.8, y: 2.6 },
      { x: -10.5, y: -2.4 },
      { x: -3, y: -3.2 },
    ],
    closed: true,
    stroke: 3,
    fill: true,
    color: '#fbbf24',
  });

  return { spinTarget: starRig, initialRotateX: -0.1, initialRotateY: -0.22 };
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
    case 'checkin-food':
      return buildCheckinFoodScene(root);
    case 'checkin-sleep':
      return buildCheckinSleepScene(root);
    case 'checkin-urination':
      return buildCheckinUrinationScene(root);
    case 'checkin-bowel':
      return buildCheckinBowelScene(root);
    case 'checkin-mood':
      return buildCheckinMoodScene(root);
    case 'checkin-history':
      return buildCheckinHistoryScene(root);
    case 'study-corner':
      return buildStudyCornerScene(root);
    case 'social-video-stage':
      return buildSocialVideoStageScene(root);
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
