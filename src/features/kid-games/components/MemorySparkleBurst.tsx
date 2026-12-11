import { motion, useReducedMotion } from 'framer-motion';

interface SparkleParticle {
  id: string;
  x: number;
  y: number;
  size: number;
  color: string;
  delay: number;
  rotate: number;
}

const SPARKLE_PARTICLES: readonly SparkleParticle[] = [
  { id: 'sp-1', x: -54, y: -46, size: 18, color: '#fde047', delay: 0, rotate: 45 },
  { id: 'sp-2', x: 52, y: -48, size: 15, color: '#f9a8d4', delay: 0.04, rotate: -35 },
  { id: 'sp-3', x: -62, y: 10, size: 14, color: '#93c5fd', delay: 0.06, rotate: 60 },
  { id: 'sp-4', x: 60, y: 14, size: 17, color: '#fde047', delay: 0.03, rotate: -55 },
  { id: 'sp-5', x: -34, y: 54, size: 13, color: '#c4b5fd', delay: 0.08, rotate: 30 },
  { id: 'sp-6', x: 36, y: 52, size: 15, color: '#86efac', delay: 0.05, rotate: -40 },
  { id: 'sp-7', x: 0, y: -62, size: 20, color: '#fef08a', delay: 0.02, rotate: 20 },
  { id: 'sp-8', x: 0, y: 58, size: 14, color: '#fbcfe8', delay: 0.07, rotate: -25 },
];

export interface MemorySparkleBurstProps {
  active: boolean;
}

export function MemorySparkleBurst({ active }: MemorySparkleBurstProps) {
  const prefersReducedMotion = useReducedMotion();

  if (!active || prefersReducedMotion) {
    return null;
  }

  return (
    <span className="memory-sparkle-burst" aria-hidden="true">
      {SPARKLE_PARTICLES.map((particle) => (
        <motion.svg
          key={particle.id}
          viewBox="0 0 24 24"
          width={particle.size}
          height={particle.size}
          className="memory-sparkle-burst__star"
          initial={{ opacity: 0, scale: 0.25, x: 0, y: 0, rotate: 0 }}
          animate={{
            opacity: [0, 1, 0.9, 0],
            scale: [0.3, 1.15, 0.85, 0.2],
            x: particle.x,
            y: particle.y,
            rotate: particle.rotate,
          }}
          transition={{
            duration: 0.82,
            delay: particle.delay,
            ease: 'easeOut',
          }}
        >
          <path
            d="M12 1.5L14.6 9.4L22.5 12L14.6 14.6L12 22.5L9.4 14.6L1.5 12L9.4 9.4L12 1.5Z"
            fill={particle.color}
          />
        </motion.svg>
      ))}
    </span>
  );
}
