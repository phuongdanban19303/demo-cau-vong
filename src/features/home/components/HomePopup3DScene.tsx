import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import * as THREE from 'three';
import { ZdogIcon3D, useChildGender } from '@/components/ui';
import type { ChildGender } from '@/types/care';

export type HomePopup3DVariant = 'companion' | 'topics';

export interface HomePopup3DSceneProps {
  variant: HomePopup3DVariant;
  gender?: ChildGender;
}

function disposeGroupResources(root: THREE.Object3D) {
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

function buildCompanionSceneGroup(gender?: ChildGender): {
  group: THREE.Group;
  orbiters: THREE.Mesh[];
} {
  const group = new THREE.Group();
  const orbiters: THREE.Mesh[] = [];

  // Layered pastel 3D rainbow / hero / princess arcs
  const arcConfigs =
    gender === 'boy'
      ? [
          { radius: 0.96, tube: 0.085, color: 0x0284c7 },
          { radius: 0.81, tube: 0.085, color: 0x38bdf8 },
          { radius: 0.66, tube: 0.085, color: 0xfacc15 },
          { radius: 0.51, tube: 0.085, color: 0xef4444 },
        ]
      : gender === 'girl'
        ? [
            { radius: 0.96, tube: 0.085, color: 0xf472b6 },
            { radius: 0.81, tube: 0.085, color: 0xc084fc },
            { radius: 0.66, tube: 0.085, color: 0x67e8f9 },
            { radius: 0.51, tube: 0.085, color: 0xfef08a },
          ]
        : [
            { radius: 0.96, tube: 0.085, color: 0xfb7185 },
            { radius: 0.81, tube: 0.085, color: 0xfbbf24 },
            { radius: 0.66, tube: 0.085, color: 0x34d399 },
            { radius: 0.51, tube: 0.085, color: 0x38bdf8 },
          ];

  for (const cfg of arcConfigs) {
    const geom = new THREE.TorusGeometry(cfg.radius, cfg.tube, 18, 48, Math.PI);
    const mat = new THREE.MeshStandardMaterial({
      color: cfg.color,
      roughness: 0.3,
      metalness: 0.08,
    });
    const arc = new THREE.Mesh(geom, mat);
    arc.position.y = -0.22;
    group.add(arc);
  }

  // Soft 3D clouds anchoring both sides of the rainbow
  const cloudMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.4,
    metalness: 0.02,
  });
  const cloudPuffs: Array<[number, number, number, number]> = [
    [-0.86, -0.25, 0.14, 0.24],
    [-0.64, -0.2, 0.16, 0.2],
    [-1.04, -0.29, 0.12, 0.18],
    [0.86, -0.25, 0.14, 0.24],
    [0.64, -0.2, 0.16, 0.2],
    [1.04, -0.29, 0.12, 0.18],
  ];
  for (const [x, y, z, r] of cloudPuffs) {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 20), cloudMat.clone());
    puff.position.set(x, y, z);
    group.add(puff);
  }
  cloudMat.dispose();

  // Orbiting golden & sky stars/gems
  const starColors =
    gender === 'boy'
      ? [0xfacc15, 0x38bdf8, 0xef4444, 0x0284c7]
      : gender === 'girl'
        ? [0xf472b6, 0x67e8f9, 0xc084fc, 0xfef08a]
        : [0xfbbf24, 0x38bdf8, 0xf472b6, 0x34d399];
  for (let i = 0; i < starColors.length; i += 1) {
    const gem = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.13, 0),
      new THREE.MeshStandardMaterial({
        color: starColors[i],
        roughness: 0.2,
        metalness: 0.22,
      })
    );
    const angle = (i / starColors.length) * Math.PI * 2;
    gem.position.set(Math.cos(angle) * 1.35, Math.sin(angle) * 0.45 + 0.15, Math.sin(angle) * 0.4);
    orbiters.push(gem);
    group.add(gem);
  }

  return { group, orbiters };
}

function buildTopicsSceneGroup(gender?: ChildGender): {
  group: THREE.Group;
  core: THREE.Mesh;
  ring: THREE.Mesh;
  orbiters: THREE.Mesh[];
} {
  const group = new THREE.Group();
  const orbiters: THREE.Mesh[] = [];

  // Central faceted discovery prism
  const core = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.62, 0),
    new THREE.MeshStandardMaterial({
      color: gender === 'boy' ? 0x0ea5e9 : gender === 'girl' ? 0xec4899 : 0x818cf8,
      roughness: 0.22,
      metalness: 0.22,
    })
  );
  group.add(core);

  // Soft outer pastel wireframe aura
  const aura = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.84, 1),
    new THREE.MeshStandardMaterial({
      color: gender === 'boy' ? 0x7dd3fc : gender === 'girl' ? 0xf9a8d4 : 0xc4b5fd,
      wireframe: true,
      transparent: true,
      opacity: 0.42,
    })
  );
  group.add(aura);

  // Tilted orbital ring
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(1.12, 0.032, 14, 56),
    new THREE.MeshStandardMaterial({
      color: gender === 'boy' ? 0xfacc15 : gender === 'girl' ? 0x67e8f9 : 0x5eead4,
      roughness: 0.28,
      metalness: 0.14,
    })
  );
  ring.rotation.x = Math.PI * 0.36;
  ring.rotation.y = Math.PI * 0.12;
  group.add(ring);

  // 3 orbiting topic spheres (Behavior, Communication, Health)
  const topicColors =
    gender === 'boy'
      ? [0xf59e0b, 0x0284c7, 0xef4444]
      : gender === 'girl'
        ? [0xf472b6, 0x38bdf8, 0xc084fc]
        : [0xf59e0b, 0x14b8a6, 0xf43f5e];
  for (let i = 0; i < topicColors.length; i += 1) {
    const orb = new THREE.Mesh(
      new THREE.SphereGeometry(0.16, 20, 20),
      new THREE.MeshStandardMaterial({
        color: topicColors[i],
        roughness: 0.22,
        metalness: 0.18,
      })
    );
    const angle = (i / topicColors.length) * Math.PI * 2;
    orb.position.set(Math.cos(angle) * 1.12, Math.sin(angle) * 0.35, Math.sin(angle) * 0.85);
    orbiters.push(orb);
    group.add(orb);
  }

  return { group, core, ring, orbiters };
}

export function HomePopup3DScene({ variant, gender }: HomePopup3DSceneProps) {
  const activeGender = useChildGender(gender);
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
    const height = Math.max(container.clientHeight, 132);
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 30);
    camera.position.set(0, 0.1, 4.1);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);

    const ambient = new THREE.AmbientLight(0xffffff, 1.35);
    const keyLight = new THREE.DirectionalLight(0xfffbeb, 1.45);
    keyLight.position.set(2.5, 3.2, 4);
    const fillLight = new THREE.DirectionalLight(0xbae6fd, 0.9);
    fillLight.position.set(-2.5, -1.5, 2.5);
    scene.add(ambient, keyLight, fillLight);

    const companionRig = variant === 'companion' ? buildCompanionSceneGroup(activeGender) : null;
    const topicsRig = variant === 'topics' ? buildTopicsSceneGroup(activeGender) : null;
    const activeGroup = companionRig?.group ?? topicsRig?.group;
    if (activeGroup) {
      scene.add(activeGroup);
    }

    const reducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    const startTime = performance.now();

    const renderFrame = (nowMs: number) => {
      const t = (nowMs - startTime) * 0.001;
      const targetX = pointerTargetRef.current.x;
      const targetY = pointerTargetRef.current.y;

      if (companionRig) {
        companionRig.group.rotation.y += (targetX * 0.35 - companionRig.group.rotation.y) * 0.08;
        companionRig.group.rotation.x += (targetY * 0.2 - companionRig.group.rotation.x) * 0.08;
        companionRig.group.position.y = reducedMotion ? 0 : Math.sin(t * 1.6) * 0.08;

        companionRig.orbiters.forEach((orb, idx) => {
          const baseAngle = (idx / companionRig.orbiters.length) * Math.PI * 2;
          const angle = reducedMotion ? baseAngle : baseAngle + t * 0.85;
          orb.position.set(
            Math.cos(angle) * 1.34,
            Math.sin(angle * 1.3) * 0.42 + 0.12,
            Math.sin(angle) * 0.45
          );
          if (!reducedMotion) {
            orb.rotation.y = t * 1.6 + idx;
            orb.rotation.x = t * 1.1;
          }
        });
      }

      if (topicsRig) {
        topicsRig.group.rotation.y += (targetX * 0.4 - topicsRig.group.rotation.y) * 0.08;
        topicsRig.group.rotation.x += (targetY * 0.22 - topicsRig.group.rotation.x) * 0.08;
        topicsRig.group.position.y = reducedMotion ? 0 : Math.sin(t * 1.5) * 0.07;

        if (!reducedMotion) {
          topicsRig.core.rotation.y = t * 0.75;
          topicsRig.core.rotation.x = Math.sin(t * 0.8) * 0.25;
          topicsRig.ring.rotation.z = t * 0.45;
        }

        topicsRig.orbiters.forEach((orb, idx) => {
          const baseAngle = (idx / topicsRig.orbiters.length) * Math.PI * 2;
          const angle = reducedMotion ? baseAngle : baseAngle + t * 0.95;
          orb.position.set(Math.cos(angle) * 1.12, Math.sin(angle) * 0.35, Math.sin(angle) * 0.85);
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
        const nextH = Math.max(entry.contentRect.height, 120);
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
      if (activeGroup) {
        disposeGroupResources(activeGroup);
      }
      renderer?.dispose();
    };
  }, [variant, webglReady, activeGender]);

  return (
    <div
      ref={containerRef}
      data-testid={`home-popup-3d-${variant}`}
      className={`home-popup-3d-stage home-popup-3d-stage--${variant}`}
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
      {webglReady ? (
        <canvas ref={canvasRef} className="home-popup-3d-canvas" />
      ) : (
        <motion.div
          className="home-popup-3d-fallback"
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 300, damping: 20 }}
        >
          {activeGender === 'boy' ? (
            <ZdogIcon3D
              name={variant === 'companion' ? 'boy-robot-cat' : 'boy-superhero'}
              size={96}
              interactive
            />
          ) : activeGender === 'girl' ? (
            <ZdogIcon3D
              name={variant === 'companion' ? 'girl-elsa' : 'girl-princess'}
              size={96}
              interactive
            />
          ) : variant === 'companion' ? (
            <svg viewBox="0 0 180 96" className="home-popup-3d-fallback-svg">
              <path
                d="M28 76 A62 62 0 0 1 152 76"
                fill="none"
                stroke="#fb7185"
                strokeWidth="10"
                strokeLinecap="round"
              />
              <path
                d="M40 76 A50 50 0 0 1 140 76"
                fill="none"
                stroke="#fbbf24"
                strokeWidth="10"
                strokeLinecap="round"
              />
              <path
                d="M52 76 A38 38 0 0 1 128 76"
                fill="none"
                stroke="#34d399"
                strokeWidth="10"
                strokeLinecap="round"
              />
              <path
                d="M64 76 A26 26 0 0 1 116 76"
                fill="none"
                stroke="#38bdf8"
                strokeWidth="10"
                strokeLinecap="round"
              />
              <circle cx="34" cy="76" r="14" fill="#ffffff" />
              <circle cx="146" cy="76" r="14" fill="#ffffff" />
              <circle cx="90" cy="18" r="6" fill="#fbbf24" />
            </svg>
          ) : (
            <svg viewBox="0 0 180 96" className="home-popup-3d-fallback-svg">
              <ellipse
                cx="90"
                cy="48"
                rx="56"
                ry="18"
                fill="none"
                stroke="#5eead4"
                strokeWidth="4"
                transform="rotate(-14 90 48)"
              />
              <polygon
                points="90,14 116,42 104,78 76,78 64,42"
                fill="#818cf8"
                stroke="#c4b5fd"
                strokeWidth="3"
              />
              <circle cx="38" cy="54" r="8" fill="#f59e0b" />
              <circle cx="142" cy="40" r="8" fill="#14b8a6" />
              <circle cx="118" cy="74" r="7" fill="#f43f5e" />
            </svg>
          )}
        </motion.div>
      )}
    </div>
  );
}
