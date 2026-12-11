import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import * as THREE from 'three';
import type { SocialStoryAccentTone } from '../types/socialStory.types';
import styles from './ParentTip3DScene.module.css';

export interface ParentTip3DSceneProps {
  storyId: string;
  accentTone: SocialStoryAccentTone;
}

interface TipSceneRig {
  group: THREE.Group;
  hero: THREE.Object3D;
  orbiters: THREE.Object3D[];
  pulseTarget?: THREE.Object3D;
}

function disposeObjectResources(root: THREE.Object3D) {
  root.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      obj.geometry.dispose();
      if (Array.isArray(obj.material)) {
        obj.material.forEach((mat) => mat.dispose());
      } else {
        obj.material.dispose();
      }
    }
  });
}

function createStarMesh(color: number, scale = 1): THREE.Mesh {
  const shape = new THREE.Shape();
  const points = 5;
  const outerR = 0.24 * scale;
  const innerR = 0.11 * scale;
  for (let i = 0; i < points * 2; i += 1) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (i * Math.PI) / points - Math.PI / 2;
    const x = Math.cos(angle) * r;
    const y = Math.sin(angle) * r;
    if (i === 0) {
      shape.moveTo(x, y);
    } else {
      shape.lineTo(x, y);
    }
  }
  shape.closePath();

  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: 0.08 * scale,
    bevelEnabled: true,
    bevelThickness: 0.03 * scale,
    bevelSize: 0.025 * scale,
    bevelSegments: 3,
  });
  geometry.center();

  const material = new THREE.MeshStandardMaterial({
    color,
    roughness: 0.24,
    metalness: 0.18,
  });
  return new THREE.Mesh(geometry, material);
}

function buildHaircutRig(): TipSceneRig {
  const group = new THREE.Group();
  const hero = new THREE.Group();
  const orbiters: THREE.Object3D[] = [];

  // Plush mint pastel swivel seat cushion
  const cushion = new THREE.Mesh(
    new THREE.CylinderGeometry(0.68, 0.56, 0.32, 32),
    new THREE.MeshStandardMaterial({ color: 0x34d399, roughness: 0.34, metalness: 0.06 })
  );
  cushion.position.set(0, -0.35, 0);
  hero.add(cushion);

  // Soft cream chair backrest
  const backrest = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.42, 0.28, 12, 24),
    new THREE.MeshStandardMaterial({ color: 0x6ee7b7, roughness: 0.32, metalness: 0.05 })
  );
  backrest.position.set(0, 0.1, -0.38);
  backrest.rotation.z = Math.PI / 2;
  hero.add(backrest);

  // Star cape badge floating in front
  const starBadge = createStarMesh(0xfbbf24, 1.45);
  starBadge.position.set(0, 0.16, 0.26);
  hero.add(starBadge);

  // Cute friendly golden bee (representing the soft clipper sound)
  const bee = new THREE.Group();
  const beeBody = new THREE.Mesh(
    new THREE.SphereGeometry(0.22, 20, 20),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.28, metalness: 0.08 })
  );
  beeBody.scale.set(1.25, 0.92, 0.92);
  bee.add(beeBody);

  const stripe = new THREE.Mesh(
    new THREE.TorusGeometry(0.19, 0.036, 12, 24),
    new THREE.MeshStandardMaterial({ color: 0x312e81, roughness: 0.45 })
  );
  stripe.rotation.y = Math.PI / 2;
  bee.add(stripe);

  for (const side of [-1, 1]) {
    const wing = new THREE.Mesh(
      new THREE.SphereGeometry(0.12, 16, 16),
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.2,
        transparent: true,
        opacity: 0.88,
      })
    );
    wing.scale.set(0.8, 0.35, 1.2);
    wing.position.set(0, 0.18, side * 0.14);
    bee.add(wing);
  }
  bee.position.set(1.18, 0.32, 0.25);
  orbiters.push(bee);
  group.add(bee);

  // Soft pastel bubbles & sparkling stars
  const orbColors = [0x93c5fd, 0xfda4af, 0xfde047];
  orbColors.forEach((color, idx) => {
    const bubble = new THREE.Mesh(
      new THREE.SphereGeometry(0.15 + idx * 0.02, 20, 20),
      new THREE.MeshStandardMaterial({ color, roughness: 0.22, metalness: 0.1 })
    );
    const angle = ((idx + 1) / (orbColors.length + 1)) * Math.PI * 2;
    bubble.position.set(Math.cos(angle) * 1.25, Math.sin(angle) * 0.42, Math.sin(angle) * 0.35);
    orbiters.push(bubble);
    group.add(bubble);
  });

  group.add(hero);
  return { group, hero, orbiters, pulseTarget: starBadge };
}

function buildBedtimeRig(): TipSceneRig {
  const group = new THREE.Group();
  const hero = new THREE.Group();
  const orbiters: THREE.Object3D[] = [];

  // Dreamy golden crescent moon
  const moon = new THREE.Mesh(
    new THREE.TorusGeometry(0.58, 0.16, 20, 48, Math.PI * 1.28),
    new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.24, metalness: 0.16 })
  );
  moon.rotation.z = Math.PI * 0.72;
  moon.position.set(-0.1, 0.18, 0.05);
  hero.add(moon);

  // Fluffy 3D cloud pillow below moon
  const cloudPuffs: Array<[number, number, number, number]> = [
    [-0.46, -0.34, 0.18, 0.28],
    [-0.12, -0.28, 0.24, 0.34],
    [0.28, -0.32, 0.2, 0.3],
    [0.56, -0.38, 0.14, 0.22],
  ];
  for (const [x, y, z, r] of cloudPuffs) {
    const puff = new THREE.Mesh(
      new THREE.SphereGeometry(r, 20, 20),
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.38, metalness: 0.02 })
    );
    puff.position.set(x, y, z);
    hero.add(puff);
  }

  // Orbiting pastel dream stars
  const starColors = [0xfde047, 0xc4b5fd, 0xf9a8d4, 0x7dd3fc];
  starColors.forEach((color, idx) => {
    const star = createStarMesh(color, idx % 2 === 0 ? 0.95 : 0.72);
    const angle = (idx / starColors.length) * Math.PI * 2;
    star.position.set(Math.cos(angle) * 1.28, Math.sin(angle) * 0.45 + 0.1, Math.sin(angle) * 0.4);
    orbiters.push(star);
    group.add(star);
  });

  group.add(hero);
  return { group, hero, orbiters, pulseTarget: moon };
}

function buildLoudNoiseRig(): TipSceneRig {
  const group = new THREE.Group();
  const hero = new THREE.Group();
  const orbiters: THREE.Object3D[] = [];

  // Soft sky-blue earmuff headband arch
  const band = new THREE.Mesh(
    new THREE.TorusGeometry(0.68, 0.1, 18, 48, Math.PI),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.28, metalness: 0.12 })
  );
  band.position.set(0, -0.05, 0);
  hero.add(band);

  // Two plush pastel earcups
  for (const side of [-1, 1]) {
    const cupOuter = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.32, 0.22, 24),
      new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.26, metalness: 0.12 })
    );
    cupOuter.rotation.z = Math.PI / 2;
    cupOuter.position.set(side * 0.68, -0.14, 0.02);
    hero.add(cupOuter);

    const cupCushion = new THREE.Mesh(
      new THREE.TorusGeometry(0.24, 0.1, 16, 28),
      new THREE.MeshStandardMaterial({ color: 0xe0f2fe, roughness: 0.36 })
    );
    cupCushion.rotation.y = Math.PI / 2;
    cupCushion.position.set(side * 0.54, -0.14, 0.02);
    hero.add(cupCushion);
  }

  // Calm breathing bubble in the center
  const breathOrb = new THREE.Mesh(
    new THREE.SphereGeometry(0.32, 24, 24),
    new THREE.MeshStandardMaterial({
      color: 0x6ee7b7,
      roughness: 0.18,
      metalness: 0.08,
      transparent: true,
      opacity: 0.88,
    })
  );
  breathOrb.position.set(0, -0.1, 0.14);
  hero.add(breathOrb);

  // Floating gentle bubbles around
  const bubbleColors = [0xbae6fd, 0xc4b5fd, 0xfde68a, 0xa7f3d0];
  bubbleColors.forEach((color, idx) => {
    const orb = new THREE.Mesh(
      new THREE.SphereGeometry(0.14, 18, 18),
      new THREE.MeshStandardMaterial({ color, roughness: 0.22, metalness: 0.08 })
    );
    const angle = (idx / bubbleColors.length) * Math.PI * 2;
    orb.position.set(Math.cos(angle) * 1.32, Math.sin(angle) * 0.42, Math.sin(angle) * 0.42);
    orbiters.push(orb);
    group.add(orb);
  });

  group.add(hero);
  return { group, hero, orbiters, pulseTarget: breathOrb };
}

function buildWaitTurnRig(): TipSceneRig {
  const group = new THREE.Group();
  const hero = new THREE.Group();
  const orbiters: THREE.Object3D[] = [];

  // 3 playful pastel 1-2-3 stepping blocks
  const blockConfigs = [
    { x: -0.64, y: -0.32, h: 0.42, color: 0xfdba74 },
    { x: 0, y: -0.18, h: 0.68, color: 0x34d399 },
    { x: 0.64, y: -0.04, h: 0.94, color: 0x818cf8 },
  ];
  for (const cfg of blockConfigs) {
    const block = new THREE.Mesh(
      new THREE.BoxGeometry(0.46, cfg.h, 0.46),
      new THREE.MeshStandardMaterial({ color: cfg.color, roughness: 0.3, metalness: 0.08 })
    );
    block.position.set(cfg.x, cfg.y, 0);
    hero.add(block);
  }

  // Joyful golden celebration star perched above step 3
  const topStar = createStarMesh(0xfbbf24, 1.3);
  topStar.position.set(0.64, 0.68, 0.08);
  hero.add(topStar);

  // Orbiting pastel play spheres
  const tokenColors = [0xfb7185, 0x38bdf8, 0xfde047];
  tokenColors.forEach((color, idx) => {
    const sphere = new THREE.Mesh(
      new THREE.SphereGeometry(0.16, 20, 20),
      new THREE.MeshStandardMaterial({ color, roughness: 0.24, metalness: 0.12 })
    );
    const angle = (idx / tokenColors.length) * Math.PI * 2;
    sphere.position.set(
      Math.cos(angle) * 1.32,
      Math.sin(angle) * 0.38 + 0.1,
      Math.sin(angle) * 0.4
    );
    orbiters.push(sphere);
    group.add(sphere);
  });

  group.add(hero);
  return { group, hero, orbiters, pulseTarget: topStar };
}

function buildRigForStory(storyId: string): TipSceneRig {
  switch (storyId) {
    case 'haircut':
      return buildHaircutRig();
    case 'bedtime':
      return buildBedtimeRig();
    case 'loud-noise':
      return buildLoudNoiseRig();
    case 'wait-turn':
    default:
      return buildWaitTurnRig();
  }
}

function Fallback3DSvg({ storyId }: { storyId: string }) {
  switch (storyId) {
    case 'haircut':
      return (
        <svg viewBox="0 0 220 120" className={styles.fallbackSvg}>
          <defs>
            <linearGradient id="tip-mint-seat" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#6ee7b7" />
              <stop offset="100%" stopColor="#10b981" />
            </linearGradient>
            <linearGradient id="tip-gold-star" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="100%" stopColor="#f59e0b" />
            </linearGradient>
          </defs>
          <ellipse cx="110" cy="96" rx="54" ry="12" fill="#059669" opacity="0.16" />
          <rect x="66" y="42" width="88" height="46" rx="22" fill="url(#tip-mint-seat)" />
          <path
            d="M110 22 L117 38 L134 40 L121 51 L125 68 L110 59 L95 68 L99 51 L86 40 L103 38 Z"
            fill="url(#tip-gold-star)"
            stroke="#ffffff"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <circle cx="164" cy="40" r="12" fill="#facc15" stroke="#ffffff" strokeWidth="2.5" />
          <line x1="164" y1="28" x2="164" y2="52" stroke="#312e81" strokeWidth="3" />
          <circle cx="52" cy="48" r="9" fill="#93c5fd" />
          <circle cx="176" cy="76" r="7" fill="#fda4af" />
        </svg>
      );
    case 'bedtime':
      return (
        <svg viewBox="0 0 220 120" className={styles.fallbackSvg}>
          <defs>
            <linearGradient id="tip-moon" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="100%" stopColor="#f59e0b" />
            </linearGradient>
          </defs>
          <path
            d="M116 20 A32 32 0 1 0 144 66 A24 24 0 1 1 116 20 Z"
            fill="url(#tip-moon)"
            stroke="#ffffff"
            strokeWidth="2.5"
          />
          <circle cx="80" cy="84" r="18" fill="#ffffff" />
          <circle cx="104" cy="78" r="22" fill="#ffffff" />
          <circle cx="132" cy="83" r="19" fill="#ffffff" />
          <circle cx="152" cy="87" r="13" fill="#ffffff" />
          <circle cx="56" cy="38" r="7" fill="#c4b5fd" />
          <circle cx="166" cy="36" r="8" fill="#fde047" />
          <circle cx="174" cy="64" r="6" fill="#f9a8d4" />
        </svg>
      );
    case 'loud-noise':
      return (
        <svg viewBox="0 0 220 120" className={styles.fallbackSvg}>
          <defs>
            <linearGradient id="tip-sky-ear" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#7dd3fc" />
              <stop offset="100%" stopColor="#0284c7" />
            </linearGradient>
          </defs>
          <path
            d="M66 66 A44 44 0 0 1 154 66"
            fill="none"
            stroke="url(#tip-sky-ear)"
            strokeWidth="11"
            strokeLinecap="round"
          />
          <rect x="52" y="56" width="22" height="36" rx="11" fill="#0ea5e9" />
          <rect x="146" y="56" width="22" height="36" rx="11" fill="#0ea5e9" />
          <circle cx="110" cy="68" r="20" fill="#6ee7b7" stroke="#ffffff" strokeWidth="3" />
          <circle cx="48" cy="34" r="7" fill="#c4b5fd" />
          <circle cx="174" cy="34" r="8" fill="#fde68a" />
        </svg>
      );
    case 'wait-turn':
    default:
      return (
        <svg viewBox="0 0 220 120" className={styles.fallbackSvg}>
          <rect x="54" y="66" width="32" height="32" rx="9" fill="#fdba74" />
          <rect x="94" y="50" width="32" height="48" rx="9" fill="#34d399" />
          <rect x="134" y="34" width="32" height="64" rx="9" fill="#818cf8" />
          <circle cx="150" cy="20" r="11" fill="#fbbf24" stroke="#ffffff" strokeWidth="2.5" />
          <circle cx="46" cy="44" r="7" fill="#fb7185" />
          <circle cx="182" cy="52" r="7" fill="#38bdf8" />
        </svg>
      );
  }
}

export function ParentTip3DScene({ storyId, accentTone }: ParentTip3DSceneProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerTargetRef = useRef({ x: 0, y: 0 });

  const [webglReady, setWebglReady] = useState(() => {
    if (typeof window === 'undefined' || typeof WebGLRenderingContext === 'undefined') {
      return false;
    }
    return !navigator.userAgent.toLowerCase().includes('jsdom');
  });

  useEffect(() => {
    if (!webglReady) {
      return;
    }
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) {
      return;
    }

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      const hasContext =
        Boolean(canvas.getContext('webgl2', { alpha: true, antialias: true })) ||
        Boolean(canvas.getContext('webgl', { alpha: true, antialias: true }));
      if (!hasContext) {
        setWebglReady(false);
        return;
      }
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: 'low-power',
      });
    } catch {
      setWebglReady(false);
      return;
    }

    const scene = new THREE.Scene();
    const width = Math.max(container.clientWidth, 280);
    const height = Math.max(container.clientHeight, 126);
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 30);
    camera.position.set(0, 0.02, 4.15);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);

    const ambient = new THREE.AmbientLight(0xffffff, 1.38);
    const keyLight = new THREE.DirectionalLight(0xfffbeb, 1.45);
    keyLight.position.set(2.8, 3.4, 4.2);
    const rimLight = new THREE.DirectionalLight(0xc4b5fd, 0.9);
    rimLight.position.set(-2.8, -1.2, 2.6);
    scene.add(ambient, keyLight, rimLight);

    const rig = buildRigForStory(storyId);
    rig.group.position.y = 0.1;
    scene.add(rig.group);

    const reducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    const startTime = performance.now();

    const renderFrame = (nowMs: number) => {
      const t = (nowMs - startTime) * 0.001;
      const targetX = pointerTargetRef.current.x;
      const targetY = pointerTargetRef.current.y;

      rig.group.rotation.y += (targetX * 0.42 - rig.group.rotation.y) * 0.08;
      rig.group.rotation.x += (targetY * 0.22 - rig.group.rotation.x) * 0.08;

      if (!reducedMotion) {
        rig.hero.position.y = Math.sin(t * 1.65) * 0.07;
        rig.hero.rotation.y = Math.sin(t * 0.85) * 0.22;
        if (rig.pulseTarget) {
          const s = 1 + Math.sin(t * 2.1) * 0.06;
          rig.pulseTarget.scale.set(s, s, s);
        }
        rig.orbiters.forEach((orb, idx) => {
          const baseAngle = (idx / rig.orbiters.length) * Math.PI * 2;
          const angle = baseAngle + t * 0.85;
          orb.position.set(
            Math.cos(angle) * 1.28,
            Math.sin(angle * 1.3) * 0.36 + 0.12,
            Math.sin(angle) * 0.42
          );
          orb.rotation.y = t * 1.3 + idx;
        });
      }

      renderer?.render(scene, camera);
      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    renderFrame(startTime);

    let resizeObserver: ResizeObserver | null = null;
    if (typeof window.ResizeObserver === 'function') {
      resizeObserver = new window.ResizeObserver((entries) => {
        const entry = entries[0];
        if (!entry || !renderer) {
          return;
        }
        const nextW = Math.max(entry.contentRect.width, 240);
        const nextH = Math.max(entry.contentRect.height, 110);
        camera.aspect = nextW / nextH;
        camera.updateProjectionMatrix();
        renderer.setSize(nextW, nextH, false);
        renderer.render(scene, camera);
      });
      resizeObserver.observe(container);
    }

    return () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
      }
      resizeObserver?.disconnect();
      disposeObjectResources(rig.group);
      renderer?.dispose();
    };
  }, [storyId, webglReady]);

  return (
    <div
      ref={containerRef}
      data-testid={`parent-tip-3d-${storyId}`}
      className={`${styles.stage} ${styles[`tone_${accentTone}`]}`}
      aria-hidden="true"
      onPointerMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) {
          return;
        }
        pointerTargetRef.current = {
          x: ((e.clientX - rect.left) / rect.width - 0.5) * 2,
          y: ((e.clientY - rect.top) / rect.height - 0.5) * 2,
        };
      }}
      onPointerLeave={() => {
        pointerTargetRef.current = { x: 0, y: 0 };
      }}
    >
      <div className={styles.stageGlow} />
      {webglReady ? (
        <canvas ref={canvasRef} className={styles.canvas} />
      ) : (
        <motion.div
          className={styles.fallbackWrap}
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: 'spring', stiffness: 300, damping: 22 }}
        >
          <Fallback3DSvg storyId={storyId} />
        </motion.div>
      )}
    </div>
  );
}
