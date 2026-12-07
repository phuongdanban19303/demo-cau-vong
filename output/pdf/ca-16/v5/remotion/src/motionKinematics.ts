import { TIMELINE_V4 } from './timeline';

export interface Vec2 {
  x: number;
  y: number;
}

export interface TwoBoneResult {
  root: Vec2;
  mid: Vec2;
  end: Vec2;
}

export interface LegJoints {
  hip: Vec2;
  knee: Vec2;
  ankle: Vec2;
  /** Foot pitch in degrees (+ = heel lifted / push-off, - = toe lifted / heel-strike) */
  footAngle: number;
  /** Exact world-space sole contact point for slip/contact verification */
  worldSole: Vec2;
  /** True when the foot is in grounded stance phase */
  planted: boolean;
}

export interface ArmJoints {
  shoulder: Vec2;
  elbow: Vec2;
  wrist: Vec2;
  /** Hand orientation angle in degrees */
  handAngle: number;
  /** 0 = soft grip / closed, 1 = open palm / fingers relaxed open */
  handOpen: number;
}

export interface CharacterLegsState {
  left: LegJoints;
  right: LegJoints;
}

export interface AnMotionState {
  x: number;
  y: number;
  groundY: number;
  scale: number;
  facing: number;
  seated: number;
  bodyDrop: number;
  torsoLean: number;
  pelvisWorldY: number;
  seatContactWorldY: number;
  shoulderDrop: number;
  headTilt: number;
  eyeX: number;
  eyeY: number;
  eyelidTired: number;
  blink: boolean;
  browMood: 'happy' | 'polite' | 'think' | 'tired' | 'calm';
  mouthMood: 'happy' | 'polite' | 'think' | 'tired' | 'calm';
  showSweat: number;
  cowlickSpring: number;
  legs: CharacterLegsState;
  arms: {
    front: ArmJoints;
    back: ArmJoints;
  };
  /** True while An is holding/lowering the ball so ball renders between back arm & front arm */
  holdingBall: boolean;
}

export interface TeacherMotionState {
  x: number;
  y: number;
  groundY: number;
  scale: number;
  facing: number;
  seated: number;
  bodyDrop: number;
  torsoRotate: number;
  pelvisWorldY: number;
  seatContactWorldY: number;
  headTilt: number;
  eyeX: number;
  eyeY: number;
  blink: boolean;
  bunSway: number;
  legs: CharacterLegsState;
  arms: {
    left: ArmJoints;
    right: ArmJoints;
  };
}

export interface BallMotionState {
  worldCenter: Vec2;
  groundShadowX: number;
  groundShadowY: number;
  shadowScale: number;
  radius: number;
  rotation: number;
  /** 'freeBefore' = incoming bounce, 'held' = held/lowered by An, 'resting' = settled on ground */
  phase: 'freeBefore' | 'held' | 'resting';
}

export interface SceneMotionState {
  frame: number;
  an: AnMotionState;
  teacher: TeacherMotionState;
  ball: BallMotionState;
}

export const BENCH_GEOMETRY = {
  x: 1475,
  y: 678,
  scale: 1.06,
  /** Top surface of the wooden seat plank: 678 + 4 * 1.06 */
  seatTopY: 678 + 4 * 1.06,
  /** Bottom edge of the wooden seat plank: 678 + 30 * 1.06 */
  seatBottomY: 678 + 30 * 1.06,
  /** Bottom of bench front legs: 678 + 78 * 1.06 */
  feetBottomY: 678 + 78 * 1.06,
} as const;

export const AN_LIMB_LENGTHS = {
  hipBaseY: -94,
  pelvisBottomOffset: 20, // hipBaseY + 20 = -74
  thigh: 42,
  shin: 41.2,
  footHeight: 11,
  upperArm: 41,
  forearm: 39,
} as const;

export const TEACHER_LIMB_LENGTHS = {
  hipBaseY: -176,
  pelvisBottomOffset: 14, // hipBaseY + 14 = -162
  thigh: 82,
  shin: 81.2,
  footHeight: 13,
  upperArm: 55,
  forearm: 53,
} as const;

export const BALL_REST_WORLD: Vec2 = { x: 1434, y: 716 };
export const BALL_RADIUS = 34;
export const BALL_FLOOR_Y = BALL_REST_WORLD.y + BALL_RADIUS; // 750

export function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function lerpVec2(a: Vec2, b: Vec2, t: number): Vec2 {
  return { x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t) };
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  if (edge1 === edge0) return x < edge0 ? 0 : 1;
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

export function smootherstep(edge0: number, edge1: number, x: number): number {
  if (edge1 === edge0) return x < edge0 ? 0 : 1;
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * t * (t * (t * 6 - 15) + 10);
}

export function easeOutCubic(t: number): number {
  const u = clamp(t, 0, 1);
  return 1 - (1 - u) * (1 - u) * (1 - u);
}

export function easeInOutSine(t: number): number {
  const u = clamp(t, 0, 1);
  return 0.5 - 0.5 * Math.cos(Math.PI * u);
}

export function dist2D(a: Vec2, b: Vec2): number {
  return Math.hypot(b.x - a.x, b.y - a.y);
}

export function rotateAround(p: Vec2, pivot: Vec2, deg: number): Vec2 {
  const rad = (deg * Math.PI) / 180;
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  const dx = p.x - pivot.x;
  const dy = p.y - pivot.y;
  return {
    x: pivot.x + dx * c - dy * s,
    y: pivot.y + dx * s + dy * c,
  };
}

/**
 * Analytic 2-bone inverse kinematics solver that guarantees exact bone lengths.
 * `bendDir`: +1 bends clockwise relative to root->target vector, -1 bends counter-clockwise.
 */
export function solveTwoBoneIK(
  root: Vec2,
  target: Vec2,
  upperLen: number,
  lowerLen: number,
  bendDir: 1 | -1
): TwoBoneResult {
  const dx = target.x - root.x;
  const dy = target.y - root.y;
  const rawDist = Math.hypot(dx, dy);
  const minDist = Math.abs(upperLen - lowerLen) + 0.5;
  const maxDist = upperLen + lowerLen - 0.25;
  const d = clamp(rawDist < 0.001 ? minDist : rawDist, minDist, maxDist);

  const dirX = rawDist < 0.001 ? 0 : dx / rawDist;
  const dirY = rawDist < 0.001 ? 1 : dy / rawDist;

  // Law of cosines for angle at root
  const cosA = clamp(
    (upperLen * upperLen + d * d - lowerLen * lowerLen) / (2 * upperLen * d),
    -1,
    1
  );
  const sinA = Math.sqrt(Math.max(0, 1 - cosA * cosA));

  // Perpendicular unit vector rotated by bendDir
  const perpX = -dirY * bendDir;
  const perpY = dirX * bendDir;

  const mid: Vec2 = {
    x: root.x + (dirX * cosA + perpX * sinA) * upperLen,
    y: root.y + (dirY * cosA + perpY * sinA) * upperLen,
  };

  const end: Vec2 = {
    x: root.x + dirX * d,
    y: root.y + dirY * d,
  };

  return { root, mid, end };
}

/**
 * Analytic 2-bone IK choosing the bend direction closest to a desired pole point
 * so elbows never cross awkwardly over the torso or flip mid-gesture.
 */
export function solveTwoBoneIKWithPole(
  root: Vec2,
  target: Vec2,
  upperLen: number,
  lowerLen: number,
  pole: Vec2
): TwoBoneResult {
  const optPos = solveTwoBoneIK(root, target, upperLen, lowerLen, 1);
  const optNeg = solveTwoBoneIK(root, target, upperLen, lowerLen, -1);
  return dist2D(optPos.mid, pole) <= dist2D(optNeg.mid, pole) ? optPos : optNeg;
}

interface WalkPlan {
  startFrame: number;
  endFrame: number;
  startX: number;
  endX: number;
  startGroundY: number;
  endGroundY: number;
  stepCount: number;
  stepLift: number;
  stanceHalf: number;
  initialSwing: 'left' | 'right';
}

interface WalkFootSample {
  worldX: number;
  worldY: number;
  footAngle: number;
  planted: boolean;
}

interface WalkSample {
  pelvisWorldX: number;
  groundY: number;
  pelvisBob: number;
  strideSway: number;
  left: WalkFootSample;
  right: WalkFootSample;
}

interface PrecomputedStep {
  startF: number;
  endF: number;
  swingSide: 'left' | 'right';
  swingFromX: number;
  swingToX: number;
  stanceX: number;
  fromGroundY: number;
  toGroundY: number;
  stanceGroundY: number;
}

const walkPlanCache = new Map<string, PrecomputedStep[]>();

function buildSteps(plan: WalkPlan): PrecomputedStep[] {
  const key = JSON.stringify(plan);
  const cached = walkPlanCache.get(key);
  if (cached) return cached;

  const {
    startFrame,
    endFrame,
    startX,
    endX,
    startGroundY,
    endGroundY,
    stepCount,
    stanceHalf,
    initialSwing,
  } = plan;
  const totalFrames = endFrame - startFrame;
  const dir = endX >= startX ? 1 : -1;

  // Frame allocation: gentle start, steady mid-stride, longer & softer closing step
  const durWeights: number[] = [];
  for (let i = 0; i < stepCount; i++) {
    if (i === 0) durWeights.push(1.05);
    else if (i === stepCount - 1) durWeights.push(1.45);
    else if (i === stepCount - 2) durWeights.push(1.18);
    else durWeights.push(1.0);
  }
  const durSum = durWeights.reduce((a, b) => a + b, 0);

  // Target center progress along [0..1] after each step (with penultimate close to end so closing step is shorter)
  const steps: PrecomputedStep[] = [];
  let curF = startFrame;
  let leftX = startX - stanceHalf;
  let rightX = startX + stanceHalf;
  let leftGroundY = startGroundY;
  let rightGroundY = startGroundY;

  // Compute monotone center milestones for each step
  const progressMilestones: number[] = [];
  for (let i = 0; i < stepCount; i++) {
    const rawU = (i + 1) / stepCount;
    // Ease out near the end so final two steps naturally shorten and decelerate softly
    const eased = 1 - Math.pow(1 - rawU, 1.55);
    progressMilestones.push(eased);
  }

  for (let i = 0; i < stepCount; i++) {
    const segDur = (durWeights[i] / durSum) * totalFrames;
    const nextF = i === stepCount - 1 ? endFrame : curF + segDur;
    const swingSide: 'left' | 'right' =
      i % 2 === 0 ? initialSwing : initialSwing === 'left' ? 'right' : 'left';

    const u = progressMilestones[i];
    const targetGroundY = lerp(startGroundY, endGroundY, u);

    let targetFootX: number;
    if (i === stepCount - 1) {
      // Closing step brings swing foot neatly to balanced standing stance
      targetFootX = swingSide === 'left' ? endX - stanceHalf : endX + stanceHalf;
    } else if (i === stepCount - 2) {
      // Penultimate step plants the stance foot right at its final standing spot
      targetFootX = swingSide === 'left' ? endX - stanceHalf : endX + stanceHalf;
    } else {
      const centerAtStep = lerp(startX, endX, u);
      const leadOffset = dir * stanceHalf * 1.15;
      targetFootX = centerAtStep + leadOffset;
    }

    const swingFromX = swingSide === 'left' ? leftX : rightX;
    const stanceX = swingSide === 'left' ? rightX : leftX;
    const fromGroundY = swingSide === 'left' ? leftGroundY : rightGroundY;
    const stanceGroundY = swingSide === 'left' ? rightGroundY : leftGroundY;

    steps.push({
      startF: curF,
      endF: nextF,
      swingSide,
      swingFromX,
      swingToX: targetFootX,
      stanceX,
      fromGroundY,
      toGroundY: targetGroundY,
      stanceGroundY,
    });

    if (swingSide === 'left') {
      leftX = targetFootX;
      leftGroundY = targetGroundY;
    } else {
      rightX = targetFootX;
      rightGroundY = targetGroundY;
    }
    curF = nextF;
  }

  walkPlanCache.set(key, steps);
  return steps;
}

export function evaluateWalkPlan(plan: WalkPlan, frame: number): WalkSample {
  if (frame <= plan.startFrame) {
    return {
      pelvisWorldX: plan.startX,
      groundY: plan.startGroundY,
      pelvisBob: 0,
      strideSway: 0,
      left: {
        worldX: plan.startX - plan.stanceHalf,
        worldY: plan.startGroundY,
        footAngle: 0,
        planted: true,
      },
      right: {
        worldX: plan.startX + plan.stanceHalf,
        worldY: plan.startGroundY,
        footAngle: 0,
        planted: true,
      },
    };
  }

  if (frame >= plan.endFrame) {
    return {
      pelvisWorldX: plan.endX,
      groundY: plan.endGroundY,
      pelvisBob: 0,
      strideSway: 0,
      left: {
        worldX: plan.endX - plan.stanceHalf,
        worldY: plan.endGroundY,
        footAngle: 0,
        planted: true,
      },
      right: {
        worldX: plan.endX + plan.stanceHalf,
        worldY: plan.endGroundY,
        footAngle: 0,
        planted: true,
      },
    };
  }

  const steps = buildSteps(plan);
  let step = steps[steps.length - 1];
  let stepIndex = steps.length - 1;
  for (let i = 0; i < steps.length; i++) {
    if (frame >= steps[i].startF && frame <= steps[i].endF) {
      step = steps[i];
      stepIndex = i;
      break;
    }
  }

  const localT = clamp((frame - step.startF) / Math.max(0.001, step.endF - step.startF), 0, 1);
  const isClosingStep = stepIndex === steps.length - 1;
  const dir = plan.endX >= plan.startX ? 1 : -1;

  // Sub-phases of swing foot:
  // [0..0.10]: grounded double-support push-off preparation
  // [0.10..0.90]: airborne swing arc (only window where swing foot moves horizontally!)
  // [0.90..1.0]: grounded heel-strike settle flat onto ground
  const swingMoveT = smoothstep(0.08, 0.92, localT);
  const swingX = lerp(step.swingFromX, step.swingToX, swingMoveT);
  const baseGroundY = lerp(step.fromGroundY, step.toGroundY, swingMoveT);

  const liftScale = isClosingStep ? 0.65 : 1.0;
  const airT = clamp((localT - 0.08) / 0.84, 0, 1);
  const isAirborne = localT > 0.08 && localT < 0.92;
  const lift = isAirborne ? Math.sin(airT * Math.PI) * plan.stepLift * liftScale : 0;
  const swingY = baseGroundY - lift;
  const swingPlanted = !isAirborne;

  // Foot pitch: heel lifts on push-off (+), levels at passing, slight heel-strike (-) on landing
  let swingAngle = 0;
  if (localT < 0.25) {
    swingAngle = dir * 13 * Math.sin((localT / 0.25) * (Math.PI / 2)) * liftScale;
  } else if (localT < 0.72) {
    const u = (localT - 0.25) / 0.47;
    swingAngle = dir * lerp(13, -9, smoothstep(0, 1, u)) * liftScale;
  } else {
    const u = (localT - 0.72) / 0.28;
    swingAngle = dir * lerp(-9, 0, smoothstep(0, 1, u)) * liftScale;
  }

  const stanceSample: WalkFootSample = {
    worldX: step.stanceX,
    worldY: step.stanceGroundY,
    footAngle: 0,
    planted: true,
  };
  const swingSample: WalkFootSample = {
    worldX: swingX,
    worldY: swingY,
    footAngle: swingAngle,
    planted: swingPlanted,
  };

  const left = step.swingSide === 'left' ? swingSample : stanceSample;
  const right = step.swingSide === 'right' ? swingSample : stanceSample;

  // Pelvis stays smoothly balanced between both feet (C1 continuous across step handoffs)
  const pelvisWorldX = (left.worldX + right.worldX) * 0.5;
  const groundY = (step.stanceGroundY + baseGroundY) * 0.5;
  // Biomechanically accurate pelvis bob: drops slightly when feet are wide apart (contact) so stance foot stays firmly planted without IK stretch, rises softly at passing!
  const footSpread = Math.abs(left.worldX - right.worldX);
  const spreadDrop = clamp((footSpread - 18) * 0.22, 0, 11.5);
  const bobAmp = isClosingStep ? 1.5 : 2.6;
  const pelvisBob = -Math.sin(localT * Math.PI) * bobAmp + spreadDrop;
  // Subtle alternating sway for shoulder/arm ride
  const swaySign = step.swingSide === 'right' ? 1 : -1;
  const strideSway = swaySign * Math.sin(localT * Math.PI) * (isClosingStep ? 0.5 : 1.0);

  return {
    pelvisWorldX,
    groundY,
    pelvisBob,
    strideSway,
    left,
    right,
  };
}

/**
 * Evaluate a standalone mid-stride pose for An (used in static practice illustrations like WalkHome).
 */
export function evaluateAnStaticStride(
  x: number,
  groundY: number,
  scale: number,
  strideHalf = 22,
  swingLift = 7
): { legs: CharacterLegsState; bodyDrop: number } {
  const hipBaseY = AN_LIMB_LENGTHS.hipBaseY;
  const bodyDrop = 2.5;
  const leftHip: Vec2 = { x: -13, y: hipBaseY + bodyDrop };
  const rightHip: Vec2 = { x: 13, y: hipBaseY + bodyDrop };

  // Right foot planted firmly forward as stance foot; left foot trailing with gentle lifted heel
  const rightSoleWorld: Vec2 = { x: x + strideHalf * scale, y: groundY };
  const leftSoleWorld: Vec2 = { x: x - strideHalf * scale, y: groundY - swingLift * scale };

  const leftAnkleTarget: Vec2 = {
    x: (leftSoleWorld.x - x) / scale,
    y: (leftSoleWorld.y - groundY) / scale - AN_LIMB_LENGTHS.footHeight,
  };
  const rightAnkleTarget: Vec2 = {
    x: (rightSoleWorld.x - x) / scale,
    y: (rightSoleWorld.y - groundY) / scale - AN_LIMB_LENGTHS.footHeight,
  };

  // Knee bends forward (+x direction -> bendDir = -1 when going downward +y)
  const leftIK = solveTwoBoneIK(
    leftHip,
    leftAnkleTarget,
    AN_LIMB_LENGTHS.thigh,
    AN_LIMB_LENGTHS.shin,
    -1
  );
  const rightIK = solveTwoBoneIK(
    rightHip,
    rightAnkleTarget,
    AN_LIMB_LENGTHS.thigh,
    AN_LIMB_LENGTHS.shin,
    -1
  );

  return {
    bodyDrop,
    legs: {
      left: {
        hip: leftIK.root,
        knee: leftIK.mid,
        ankle: leftIK.end,
        footAngle: 12,
        worldSole: leftSoleWorld,
        planted: false,
      },
      right: {
        hip: rightIK.root,
        knee: rightIK.mid,
        ankle: rightIK.end,
        footAngle: 0,
        worldSole: rightSoleWorld,
        planted: true,
      },
    },
  };
}

// === SCENE WALK PLANS FOR CA 16 V5 ===
const AN_SCENE1_WALK: WalkPlan = {
  startFrame: TIMELINE_V4.walkStartFrame, // 38
  endFrame: 134, // Gentle stop facing Cô right after Scene 2 cut (f106)
  startX: 350,
  endX: 772,
  startGroundY: 738,
  endGroundY: 738,
  stepCount: 8,
  stepLift: 13,
  stanceHalf: 13,
  initialSwing: 'right',
};

const AN_SCENE4_WALK: WalkPlan = {
  startFrame: 354, // Starts right as Cô finishes inviting hand drop
  endFrame: TIMELINE_V4.walkToBenchEnd, // 414
  startX: 772,
  endX: 1374,
  startGroundY: 738,
  endGroundY: 746,
  stepCount: 10, // Quicker, smaller child steps
  stepLift: 12.5,
  stanceHalf: 13,
  initialSwing: 'right',
};

const TEACHER_SCENE4_WALK: WalkPlan = {
  startFrame: TIMELINE_V4.walkToBenchStart, // 358
  endFrame: TIMELINE_V4.walkToBenchEnd, // 414
  startX: 1165,
  endX: 1558,
  startGroundY: 742,
  endGroundY: 754,
  stepCount: 6, // Relaxed longer adult steps
  stepLift: 14,
  stanceHalf: 18,
  initialSwing: 'right',
};

function computePendulumDrop(
  walkSample: WalkSample,
  charX: number,
  scale: number,
  hipSpread: number,
  hipBaseY: number,
  baseBodyDrop: number,
  thighLen: number,
  shinLen: number,
  footHeight: number,
  seated: number
): number {
  if (seated >= 0.05) return 0;
  const leftAnkleX = (walkSample.left.worldX - charX) / scale;
  const rightAnkleX = (walkSample.right.worldX - charX) / scale;
  const maxFootDx = Math.max(Math.abs(leftAnkleX + hipSpread), Math.abs(rightAnkleX - hipSpread));
  const safeReach = thighLen + shinLen - 1.2;
  const neededDy = Math.sqrt(Math.max(100, safeReach * safeReach - maxFootDx * maxFootDx));
  const currentDy = -footHeight - (hipBaseY + baseBodyDrop);
  return Math.max(0, currentDy - neededDy);
}

function solveLegsStandingOrSitting(params: {
  charX: number;
  groundY: number;
  scale: number;
  facing: number;
  seated: number;
  bodyDrop: number;
  hipBaseY: number;
  hipSpread: number;
  thighLen: number;
  shinLen: number;
  footHeight: number;
  walkSample: WalkSample;
  seatedLeftKnee: Vec2;
  seatedRightKnee: Vec2;
  seatedLeftAnkle: Vec2;
  seatedRightAnkle: Vec2;
}): CharacterLegsState {
  const {
    charX,
    groundY,
    scale,
    facing,
    seated,
    bodyDrop,
    hipBaseY,
    hipSpread,
    thighLen,
    shinLen,
    footHeight,
    walkSample,
    seatedLeftKnee,
    seatedRightKnee,
    seatedLeftAnkle,
    seatedRightAnkle,
  } = params;

  // Standing / walking ankle targets from world-space pinned foot coordinates
  const leftWalkAnkle: Vec2 = {
    x: (walkSample.left.worldX - charX) / scale,
    y: (walkSample.left.worldY - groundY) / scale - footHeight,
  };
  const rightWalkAnkle: Vec2 = {
    x: (walkSample.right.worldX - charX) / scale,
    y: (walkSample.right.worldY - groundY) / scale - footHeight,
  };

  const hipY = hipBaseY + bodyDrop;
  const leftHip: Vec2 = { x: -hipSpread, y: hipY };
  const rightHip: Vec2 = { x: hipSpread, y: hipY };

  // Bend knees forward in the facing direction: when going downward (+y), bendDir = -1 bends knee toward +x (right), +1 bends toward -x (left)
  const kneeBendDir: 1 | -1 = facing >= 0 ? -1 : 1;

  const leftStandIK = solveTwoBoneIK(leftHip, leftWalkAnkle, thighLen, shinLen, kneeBendDir);
  const rightStandIK = solveTwoBoneIK(rightHip, rightWalkAnkle, thighLen, shinLen, kneeBendDir);

  if (seated <= 0.001) {
    return {
      left: {
        hip: leftStandIK.root,
        knee: leftStandIK.mid,
        ankle: leftStandIK.end,
        footAngle: walkSample.left.footAngle,
        worldSole: {
          x: charX + leftStandIK.end.x * scale,
          y: groundY + (leftStandIK.end.y + footHeight) * scale,
        },
        planted: walkSample.left.planted,
      },
      right: {
        hip: rightStandIK.root,
        knee: rightStandIK.mid,
        ankle: rightStandIK.end,
        footAngle: walkSample.right.footAngle,
        worldSole: {
          x: charX + rightStandIK.end.x * scale,
          y: groundY + (rightStandIK.end.y + footHeight) * scale,
        },
        planted: walkSample.right.planted,
      },
    };
  }

  // Smooth continuous stand -> sit transition (ZERO binary swap at seated = 0.5!)
  const sitT = smoothstep(0, 1, seated);
  const leftKnee = lerpVec2(leftStandIK.mid, seatedLeftKnee, sitT);
  const rightKnee = lerpVec2(rightStandIK.mid, seatedRightKnee, sitT);
  const leftAnkle = lerpVec2(leftStandIK.end, seatedLeftAnkle, sitT);
  const rightAnkle = lerpVec2(rightStandIK.end, seatedRightAnkle, sitT);

  return {
    left: {
      hip: leftHip,
      knee: leftKnee,
      ankle: leftAnkle,
      footAngle: lerp(walkSample.left.footAngle, 0, sitT),
      worldSole: {
        x: charX + leftAnkle.x * scale,
        y: groundY + (leftAnkle.y + footHeight) * scale,
      },
      planted: true,
    },
    right: {
      hip: rightHip,
      knee: rightKnee,
      ankle: rightAnkle,
      footAngle: lerp(walkSample.right.footAngle, 0, sitT),
      worldSole: {
        x: charX + rightAnkle.x * scale,
        y: groundY + (rightAnkle.y + footHeight) * scale,
      },
      planted: true,
    },
  };
}

/**
 * Single Source of Truth for Ca 16 V5 frame kinematics (used by VideoV4, BookStillsV5, and TDD tests).
 */
export function evaluateSceneMotion(f: number): SceneMotionState {
  const T = TIMELINE_V4;
  const anScale = 0.96;
  const teacherScale = 0.95;

  // =========================================================================
  // 1. AN LOCOMOTION, SEATING, POSTURE & EXPRESSIONS
  // =========================================================================
  let anWalkSample: WalkSample;
  if (f < AN_SCENE1_WALK.startFrame) {
    anWalkSample = evaluateWalkPlan(AN_SCENE1_WALK, AN_SCENE1_WALK.startFrame);
  } else if (f <= 350) {
    anWalkSample = evaluateWalkPlan(AN_SCENE1_WALK, f);
  } else {
    anWalkSample = evaluateWalkPlan(AN_SCENE4_WALK, f);
  }

  const anX = anWalkSample.pelvisWorldX;
  const anGroundY = anWalkSample.groundY;

  // Seated progress (smooth continuous 0 -> 1 over f414..f430)
  const anSeated = smootherstep(T.sitStart, T.sitEnd, f);

  // Facing: faces left (-0.65) to receive incoming ball from left, then turns smoothly right (+1) upon catching!
  let anFacing = 1.0;
  if (f < T.ballCatchFrame) {
    anFacing = -0.65;
  } else if (f < T.ballCatchFrame + 12) {
    anFacing = lerp(-0.65, 1.0, smootherstep(T.ballCatchFrame, T.ballCatchFrame + 12, f));
  } else if (f >= T.sitStart) {
    // Slightly soft 3/4 right while seated beside Cô
    anFacing = lerp(1.0, 0.45, smootherstep(T.sitStart, T.sitEnd, f));
  }

  // Emotional arc: shoulder drop, head tilt, eyes, eyelids, sweat, moods
  let anShoulderDrop = 0;
  let anHeadTilt = 0;
  let anEyeX = 2.5;
  let anEyeY = 0;
  let anEyelidTired = 0;
  let anBrow: AnMotionState['browMood'] = 'happy';
  let anMouth: AnMotionState['mouthMood'] = 'happy';
  let anSweat = 0;

  // Catch recoil & weight absorption around f34..f42
  const catchAbsorb =
    f >= T.ballCatchFrame && f <= T.ballCatchFrame + 10
      ? Math.sin(((f - T.ballCatchFrame) / 10) * Math.PI)
      : 0;

  if (f < T.ballCatchFrame) {
    anBrow = 'happy';
    anMouth = 'happy';
    anEyeX = -3.4;
    anEyeY = 1.0;
    anHeadTilt = -2;
  } else if (f < T.askCutFrame) {
    anShoulderDrop = lerp(0, 0.22, smoothstep(T.walkStartFrame, T.askCutFrame, f));
    anBrow = 'calm';
    anMouth = 'calm';
    anEyeX = lerp(-2.5, 3.2, smoothstep(T.ballCatchFrame, T.ballCatchFrame + 12, f));
    anEyeY = -0.5;
  } else if (f < T.anCutFrame) {
    anShoulderDrop = 0.2;
    anBrow = 'polite';
    anMouth = 'polite';
    anEyeX = 3.5;
    anEyeY = -2;
    anHeadTilt = -2.5;
  } else if (f < T.replyCutFrame) {
    if (f < T.anPauseStart) {
      const p0 = smoothstep(T.anCutFrame, T.anCutFrame + 8, f);
      anShoulderDrop = lerp(0.2, 0.1, p0);
      anHeadTilt = lerp(-2.5, -2.0, p0);
      anEyeX = 3.5;
      anEyeY = -1.5;
      anBrow = 'polite';
      anMouth = 'polite';
    } else if (f < T.anTiredStart) {
      const p = smootherstep(T.anPauseStart, T.anPauseStart + 13, f);
      anShoulderDrop = lerp(0.1, 0.88, p);
      anHeadTilt = lerp(-2, 10.5, p);
      anEyeX = lerp(3.5, 1.0, p);
      anEyeY = lerp(-1.5, 6.2, p);
      anEyelidTired = lerp(0, 0.45, p);
      anBrow = 'think';
      anMouth = 'think';
    } else {
      const lift = smootherstep(T.anTiredStart, T.anTiredStart + 12, f);
      anShoulderDrop = lerp(0.88, 0.92, lift);
      anHeadTilt = lerp(10.5, 3.5, lift);
      anEyeX = lerp(1.0, 3.4, lift);
      anEyeY = lerp(6.2, 0.5, lift);
      anEyelidTired = lerp(0.45, 0.68, lift);
      anSweat = smoothstep(T.anTiredStart + 4, T.anTiredStart + 18, f) * 0.72;
      anBrow = 'tired';
      anMouth = 'tired';
    }
  } else if (f < AN_SCENE4_WALK.startFrame) {
    const p = smoothstep(T.replyCutFrame, AN_SCENE4_WALK.startFrame, f);
    anShoulderDrop = lerp(0.86, 0.42, p);
    anEyelidTired = lerp(0.62, 0.3, p);
    anSweat = lerp(0.55, 0, smoothstep(T.replyCutFrame, T.replyCutFrame + 16, f));
    anEyeX = 4.0;
    anEyeY = -0.8;
    anHeadTilt = lerp(3.0, 0, p);
    anBrow = 'calm';
    anMouth = 'calm';
  } else if (f < T.sitStart) {
    anShoulderDrop = lerp(0.42, 0.3, smoothstep(AN_SCENE4_WALK.startFrame, T.sitStart, f));
    anEyelidTired = lerp(0.3, 0.12, smoothstep(AN_SCENE4_WALK.startFrame, T.sitStart, f));
    anEyeX = 3.4;
    anEyeY = 0;
    anBrow = 'calm';
    anMouth = 'calm';
  } else if (f < T.placeBallRetractEnd) {
    anShoulderDrop = lerp(0.3, 0.16, smoothstep(T.sitStart, T.sitEnd, f));
    anBrow = 'calm';
    anMouth = 'calm';
    const placeLook =
      smoothstep(T.placeBallStart, T.ballTouchFloorFrame, f) *
      (1 - smoothstep(T.ballTouchFloorFrame + 2, T.placeBallRetractEnd, f));
    anEyeX = lerp(2.5, 3.8, placeLook);
    anEyeY = placeLook * 5.0;
    anHeadTilt = placeLook * 9.5;
  } else {
    anShoulderDrop = 0.14;
    const lookViewer = smootherstep(T.closingAudioStart, T.closingAudioStart + 18, f);
    anEyeX = lerp(2.6, 0.4, lookViewer);
    anEyeY = 0;
    anBrow = 'calm';
    anMouth = 'polite';
  }

  const anBlink =
    (f >= 82 && f <= 85) ||
    (f >= 213 && f <= 216) ||
    (f >= 340 && f <= 343) ||
    (f >= 515 && f <= 518) ||
    (f >= 610 && f <= 613);

  // Place-ball forward torso lean ramps smoothly up to ballTouchFloorFrame, holds briefly while releasing, then returns upright!
  const placeLeanUp = smootherstep(T.placeBallStart, T.ballTouchFloorFrame, f);
  const placeLeanDown = smootherstep(T.ballTouchFloorFrame + 2, T.placeBallRetractEnd, f);
  const placeLeanWeight = clamp(placeLeanUp - placeLeanDown, 0, 1);

  const breathAn = Math.sin(f / 15) * 0.85;
  // Exact seat alignment: An pelvis bottom rests squarely on BENCH_GEOMETRY.seatTopY (~682.2 -> ~686.5)
  // Standing pelvis bottom at anGroundY=746: 746 + (-94 + 20) * 0.96 = 674.96
  // Target seatContactWorldY = 686.5 -> seatedBodyDrop = (686.5 - 674.96) / 0.96 = +12.02
  const anSeatedDrop = 12.0;
  const anWalkActive =
    (f >= AN_SCENE1_WALK.startFrame && f <= AN_SCENE1_WALK.endFrame) ||
    (f >= AN_SCENE4_WALK.startFrame && f <= AN_SCENE4_WALK.endFrame);
  const anBaseBodyDrop =
    anSeated * anSeatedDrop +
    (1 - anSeated) * anWalkSample.pelvisBob +
    catchAbsorb * 3.0 +
    anShoulderDrop * 1.4 +
    breathAn * (anWalkActive ? 0.2 : 0.65);
  const anBodyDrop =
    anBaseBodyDrop +
    computePendulumDrop(
      anWalkSample,
      anX,
      anScale,
      13.5,
      AN_LIMB_LENGTHS.hipBaseY,
      anBaseBodyDrop,
      AN_LIMB_LENGTHS.thigh,
      AN_LIMB_LENGTHS.shin,
      AN_LIMB_LENGTHS.footHeight,
      anSeated
    );

  // Slight forward lean when tired, walking gently, or leaning comfortably (~33 deg) to set ball on floor cleanly without touching Cô
  const anTorsoLean =
    anShoulderDrop * 3.0 + placeLeanWeight * 33 + (anWalkActive ? 2.0 : 0) - catchAbsorb * 2.0;

  const anHipY = AN_LIMB_LENGTHS.hipBaseY + anBodyDrop;
  const anPelvisWorldY = anGroundY + anHipY * anScale;
  const anSeatContactWorldY = anGroundY + (anHipY + AN_LIMB_LENGTHS.pelvisBottomOffset) * anScale;

  // Solve An legs (continuous stand -> walk -> sit)
  const anLegs = solveLegsStandingOrSitting({
    charX: anX,
    groundY: anGroundY,
    scale: anScale,
    facing: anFacing,
    seated: anSeated,
    bodyDrop: anBodyDrop,
    hipBaseY: AN_LIMB_LENGTHS.hipBaseY,
    hipSpread: 13.5,
    thighLen: AN_LIMB_LENGTHS.thigh,
    shinLen: AN_LIMB_LENGTHS.shin,
    footHeight: AN_LIMB_LENGTHS.footHeight,
    walkSample: anWalkSample,
    seatedLeftKnee: { x: -23, y: -53 },
    seatedRightKnee: { x: 21, y: -53 },
    seatedLeftAnkle: { x: -24, y: -14 },
    seatedRightAnkle: { x: 22, y: -14 },
  });

  // =========================================================================
  // 2. BALL WORLD TRAJECTORY (100% Continuous across catch, hug, lower & rest)
  // =========================================================================
  const anHipPivot: Vec2 = { x: 0, y: anHipY };
  // An's shoulders in rig-local coords (after bodyDrop & torsoLean)
  const anFrontShoulderBase: Vec2 = {
    x: -26 + placeLeanWeight * 6,
    y:
      -156 +
      anBodyDrop +
      anShoulderDrop * 4.5 +
      placeLeanWeight * 7 +
      anWalkSample.strideSway * 1.4,
  };
  const anBackShoulderBase: Vec2 = {
    x: 24,
    y:
      -156 +
      anBodyDrop +
      anShoulderDrop * 4.5 +
      placeLeanWeight * 5 -
      anWalkSample.strideSway * 1.4,
  };
  const anFrontShoulder = rotateAround(anFrontShoulderBase, anHipPivot, anTorsoLean);
  const anBackShoulder = rotateAround(anBackShoulderBase, anHipPivot, anTorsoLean);

  // Compute the hugged ball world position attached smoothly to An's chest
  const hugLocalCenterBase: Vec2 = {
    x: (anFacing >= 0 ? 18 : -18) + anShoulderDrop * 1.5,
    y: -135 + anBodyDrop + anShoulderDrop * 5.5 + anWalkSample.strideSway * 1.2,
  };
  const hugLocalCenter = rotateAround(hugLocalCenterBase, anHipPivot, anTorsoLean);
  const hugWorldCenter: Vec2 = {
    x: anX + hugLocalCenter.x * anScale,
    y: anGroundY + hugLocalCenter.y * anScale,
  };

  // Exact world catch meeting point (slightly in front-left of An at f34)
  const catchMeetWorld: Vec2 = { x: 318, y: 602 };

  let ballWorldCenter: Vec2;
  let ballRotation = -18;
  let ballPhase: BallMotionState['phase'] = 'held';
  let ballShadowY = anGroundY + 2;

  if (f < T.ballCatchFrame) {
    ballPhase = 'freeBefore';
    const t = clamp(f / T.ballCatchFrame, 0, 1);
    const incX = lerp(82, catchMeetWorld.x, easeOutCubic(t));
    // Two gentle playful bounces ending right into An's waiting hands at f34
    let bounceY: number;
    if (f < 18) {
      const u = f / 18;
      bounceY = Math.sin(u * Math.PI) * 126;
      ballWorldCenter = {
        x: incX,
        y: lerp(704, 696, u) - bounceY,
      };
    } else {
      const u = (f - 18) / (T.ballCatchFrame - 18);
      // Rises from bounce at f18 smoothly into catchMeetWorld.y at f34
      const arc = Math.sin(u * Math.PI) * 44;
      ballWorldCenter = {
        x: incX,
        y: lerp(696, catchMeetWorld.y, smoothstep(0, 1, u)) - arc,
      };
    }
    ballRotation = t * 390;
    ballShadowY = 738;
  } else if (f < T.ballCatchFrame + 10) {
    // Catch absorption + smooth pull from catchMeetWorld into An's chest (ZERO snap!)
    ballPhase = 'held';
    const t = smootherstep(T.ballCatchFrame, T.ballCatchFrame + 10, f);
    // Tiny absorption give rightward/downward right after contact
    const recoilX = Math.sin(t * Math.PI) * 5;
    const recoilY = Math.sin(t * Math.PI) * 7;
    ballWorldCenter = {
      x: lerp(catchMeetWorld.x, hugWorldCenter.x, t) + recoilX,
      y: lerp(catchMeetWorld.y, hugWorldCenter.y, t) + recoilY,
    };
    ballRotation = lerp(390, 342, t);
  } else if (f < T.placeBallStart) {
    ballPhase = 'held';
    ballWorldCenter = hugWorldCenter;
    ballRotation = -18 + anWalkSample.strideSway * 2.5;
  } else if (f < T.ballTouchFloorFrame) {
    // Smooth lowering arc from An's chest directly onto exact resting point BALL_REST_WORLD
    ballPhase = 'held';
    const t = smootherstep(T.placeBallStart, T.ballTouchFloorFrame, f);
    // Gentle outward curve so ball clears An's knees cleanly
    const outwardArc = Math.sin(t * Math.PI) * 10;
    ballWorldCenter = {
      x: lerp(hugWorldCenter.x, BALL_REST_WORLD.x, t) + outwardArc,
      y: lerp(hugWorldCenter.y, BALL_REST_WORLD.y, t),
    };
    ballRotation = lerp(-18, 24, t);
  } else {
    // Ball has touched the floor and rests motionless beside An's sneakers!
    ballPhase = 'resting';
    ballWorldCenter = { ...BALL_REST_WORLD };
    ballRotation = 24;
    ballShadowY = BALL_FLOOR_Y;
  }

  const ballHeightAboveFloor = Math.max(0, ballShadowY - (ballWorldCenter.y + BALL_RADIUS));
  const ballShadowScale = clamp(1 - ballHeightAboveFloor / 260, 0.45, 1);

  // =========================================================================
  // 3. AN ARTICULATED ARMS (2-Bone IK: catch -> absorb -> hug -> place -> release -> rest)
  // =========================================================================
  const ballLocalCenter: Vec2 = {
    x: (ballWorldCenter.x - anX) / anScale,
    y: (ballWorldCenter.y - anGroundY) / anScale,
  };

  // Resting seated hand targets on An's thighs/knees (local coords)
  const anFrontRestWrist: Vec2 = { x: -20, y: -68 };
  const anBackRestWrist: Vec2 = { x: 20, y: -68 };

  let anFrontWristTarget: Vec2;
  let anBackWristTarget: Vec2;
  let anFrontHandOpen = 0;
  let anBackHandOpen = 0;
  let anHoldingBall = false;

  if (f < T.ballCatchFrame) {
    // Preparing hands slightly bent forward-left to welcome incoming ball
    const ready = smoothstep(10, T.ballCatchFrame, f);
    const meetLocal: Vec2 = {
      x: (catchMeetWorld.x - anX) / anScale,
      y: (catchMeetWorld.y - anGroundY) / anScale,
    };
    anFrontWristTarget = {
      x: lerp(-46, meetLocal.x - 10, ready),
      y: lerp(-128, meetLocal.y + 8, ready),
    };
    anBackWristTarget = {
      x: lerp(-14, meetLocal.x + 14, ready),
      y: lerp(-132, meetLocal.y + 4, ready),
    };
    anFrontHandOpen = 0.85;
    anBackHandOpen = 0.85;
    anHoldingBall = false;
  } else if (f <= T.ballTouchFloorFrame) {
    // Hands stay firmly locked on the ball from exact catch frame (f34) through floor touch (f446)!
    anHoldingBall = true;
    const catchBlend = smootherstep(T.ballCatchFrame, T.ballCatchFrame + 8, f);
    const placeBlend = smootherstep(T.placeBallStart, T.ballTouchFloorFrame, f);

    // Front hand wraps warmly on front-left rim of ball; during lowering slides softly to upper-left grip
    const frontOffX = lerp(lerp(-10, -4, catchBlend), -14, placeBlend);
    const frontOffY = lerp(lerp(8, 6, catchBlend), -14, placeBlend);
    // Back hand supports right-lower rim of ball softly tucked behind ball (zero sticking-out elbow!)
    const backOffX = lerp(lerp(12, 24, catchBlend), 10, placeBlend);
    const backOffY = lerp(lerp(6, 18, catchBlend), -14, placeBlend);

    anFrontWristTarget = {
      x: ballLocalCenter.x + frontOffX,
      y: ballLocalCenter.y + frontOffY,
    };
    anBackWristTarget = {
      x: ballLocalCenter.x + backOffX,
      y: ballLocalCenter.y + backOffY,
    };
    anFrontHandOpen = lerp(0.85, 0.2, catchBlend);
    anBackHandOpen = lerp(0.85, 0.2, catchBlend);
  } else if (f <= T.placeBallRetractEnd) {
    // Ball is ALREADY touching the floor! First hands open slightly (f446..f450), then retract smoothly to lap (f450..f460)!
    anHoldingBall = false;
    const openT = smootherstep(T.ballTouchFloorFrame, T.placeBallEnd, f);
    const retractT = smootherstep(T.placeBallEnd - 2, T.placeBallRetractEnd, f);

    const touchFront: Vec2 = { x: ballLocalCenter.x - 14, y: ballLocalCenter.y - 14 };
    const releaseFront: Vec2 = { x: ballLocalCenter.x - 22, y: ballLocalCenter.y - 24 };
    const touchBack: Vec2 = { x: ballLocalCenter.x + 12, y: ballLocalCenter.y - 16 };
    const releaseBack: Vec2 = { x: ballLocalCenter.x + 18, y: ballLocalCenter.y - 26 };

    const afterOpenFront = lerpVec2(touchFront, releaseFront, openT);
    const afterOpenBack = lerpVec2(touchBack, releaseBack, openT);

    anFrontWristTarget = lerpVec2(afterOpenFront, anFrontRestWrist, retractT);
    anBackWristTarget = lerpVec2(afterOpenBack, anBackRestWrist, retractT);
    anFrontHandOpen = lerp(0.2, 0.85, openT) * (1 - retractT * 0.65);
    anBackHandOpen = lerp(0.2, 0.85, openT) * (1 - retractT * 0.65);
  } else {
    anHoldingBall = false;
    anFrontWristTarget = anFrontRestWrist;
    anBackWristTarget = anBackRestWrist;
    anFrontHandOpen = 0.25;
    anBackHandOpen = 0.25;
  }

  // Pole-vector IK keeps An's elbows naturally downward without ever sticking out sideways or flipping!
  const frontArmPole: Vec2 = { x: anFrontShoulder.x - 36, y: anFrontShoulder.y + 115 };
  const backArmPole: Vec2 = { x: anBackShoulder.x + 12, y: anBackShoulder.y + 125 };

  const anFrontArmIK = solveTwoBoneIKWithPole(
    anFrontShoulder,
    anFrontWristTarget,
    AN_LIMB_LENGTHS.upperArm,
    AN_LIMB_LENGTHS.forearm,
    frontArmPole
  );
  const anBackArmIK = solveTwoBoneIKWithPole(
    anBackShoulder,
    anBackWristTarget,
    AN_LIMB_LENGTHS.upperArm,
    AN_LIMB_LENGTHS.forearm,
    backArmPole
  );

  const frontArmAngle =
    (Math.atan2(anFrontArmIK.end.y - anFrontArmIK.mid.y, anFrontArmIK.end.x - anFrontArmIK.mid.x) *
      180) /
    Math.PI;
  const backArmAngle =
    (Math.atan2(anBackArmIK.end.y - anBackArmIK.mid.y, anBackArmIK.end.x - anBackArmIK.mid.x) *
      180) /
    Math.PI;

  const anCowlickSpring = anWalkActive
    ? anWalkSample.strideSway * 5.5
    : Math.sin((f / 15) * 1.2) * 2.2 - anShoulderDrop * 5.5;

  // =========================================================================
  // 4. TEACHER LOCOMOTION, SEATING, FACING & SOFT SEQUENTIAL GESTURES
  // =========================================================================
  const tWalkSample =
    f < TEACHER_SCENE4_WALK.startFrame
      ? evaluateWalkPlan(TEACHER_SCENE4_WALK, TEACHER_SCENE4_WALK.startFrame)
      : evaluateWalkPlan(TEACHER_SCENE4_WALK, f);

  const tX = tWalkSample.pelvisWorldX;
  const tGroundY = tWalkSample.groundY;
  const tSeated = smootherstep(T.sitStart, T.sitEnd, f);
  const tWalkActive = f >= TEACHER_SCENE4_WALK.startFrame && f <= TEACHER_SCENE4_WALK.endFrame;

  // Smooth continuous Teacher facing (ZERO 180-degree snap at f414!)
  let tFacing = -0.25;
  let tLean = 0;
  let tHeadTilt = 0;
  let tEyeX = -3;
  let tEyeY = 0.8;

  if (f < T.teacherTurnStart) {
    tFacing = -0.25;
    tEyeX = -3.0;
    tEyeY = 0.6;
  } else if (f < T.askCutFrame) {
    const turn = smootherstep(T.teacherTurnStart, T.askCutFrame, f);
    tFacing = lerp(-0.25, -1.0, turn);
    tLean = turn * 0.55;
    tEyeX = -3.3;
    tEyeY = lerp(0.6, 2.0, turn);
  } else if (f < T.anCutFrame) {
    const leanIn = smootherstep(T.askCutFrame, T.askCutFrame + 14, f);
    tFacing = -1.0;
    tLean = lerp(0.55, 0.9, leanIn);
    tHeadTilt = lerp(0, -3.0, leanIn);
    tEyeX = -3.5;
    tEyeY = 2.4;
  } else if (f < T.replyCutFrame) {
    const relax = smootherstep(T.anCutFrame, T.anCutFrame + 14, f);
    tFacing = -1.0;
    tLean = lerp(0.9, 0.65, relax);
    tHeadTilt = lerp(-3.0, -1.0, relax);
    tEyeX = -3.5;
    tEyeY = 2.4;
  } else if (f < T.walkToBenchStart) {
    // Looks warmly at An -> nods -> eyes lead right toward bench -> body opens slightly toward bench
    const openToBench = smootherstep(T.teacherPointStart - 4, T.teacherPointStart + 16, f);
    const turnToWalk = smootherstep(T.teacherReplyEnd - 12, T.walkToBenchStart, f);
    tFacing = lerp(lerp(-1.0, -0.35, openToBench), 0.35, turnToWalk);
    tLean = lerp(0.65, 0.25, smoothstep(T.replyCutFrame, T.teacherPointStart + 10, f));
    const nod =
      f >= T.replyCutFrame && f <= T.teacherPointStart
        ? Math.sin(((f - T.replyCutFrame) / (T.teacherPointStart - T.replyCutFrame)) * Math.PI) * 5
        : 0;
    tHeadTilt = nod + openToBench * 2.5;
    // Gaze leads toward bench before hand reaches peak, then checks An briefly
    const gazeBench =
      smootherstep(T.teacherPointStart - 4, T.teacherPointStart + 8, f) *
      (1 - smootherstep(T.teacherReplyEnd - 10, T.walkToBenchStart, f) * 0.2);
    tEyeX = lerp(-3.2, 3.0, gazeBench);
    tEyeY = lerp(2.0, 1.4, gazeBench);
  } else if (f < T.sitStart) {
    // Walks rightward facing ahead, then smoothly pivots toward front-left as she slows in front of the bench!
    const pivotBeforeSit = smootherstep(T.walkToBenchEnd - 14, T.walkToBenchEnd + 4, f);
    const startTurn = smootherstep(T.walkToBenchStart, T.walkToBenchStart + 10, f);
    const walkFacing = lerp(0.35, 0.65, startTurn);
    tFacing = lerp(walkFacing, -0.35, pivotBeforeSit);
    tLean = lerp(0.2, 0.12, startTurn);
    tEyeX = lerp(2.6, -2.0, pivotBeforeSit);
    tEyeY = 1.2;
  } else {
    // Settles smoothly into warm 3/4 left facing An on the bench
    const sitFinish = smootherstep(T.sitStart, T.sitEnd, f);
    tFacing = lerp(-0.35, -0.62, sitFinish);
    tLean = lerp(0.12, 0.05, sitFinish);
    tEyeX = lerp(-2.0, -3.0, sitFinish);
    tEyeY = 1.5;
  }

  const tBlink =
    (f >= 60 && f <= 63) ||
    (f >= 145 && f <= 148) ||
    (f >= 352 && f <= 355) ||
    (f >= 492 && f <= 495) ||
    (f >= 592 && f <= 595);

  const breathT = Math.sin(f / 18) * 0.75;
  // Exact seat alignment for Teacher:
  // Standing pelvis bottom at tGroundY=754: 754 + (-176 + 14) * 0.95 = 600.1
  // Target seatContactWorldY = 688.0 -> seatedBodyDrop = (688.0 - 600.1) / 0.95 = 92.5
  const teacherSeatedDrop = 92.5;
  const tBaseBodyDrop =
    tSeated * teacherSeatedDrop +
    (1 - tSeated) * tWalkSample.pelvisBob +
    breathT * (tWalkActive ? 0.2 : 0.6);
  const tBodyDrop =
    tBaseBodyDrop +
    computePendulumDrop(
      tWalkSample,
      tX,
      teacherScale,
      18,
      TEACHER_LIMB_LENGTHS.hipBaseY,
      tBaseBodyDrop,
      TEACHER_LIMB_LENGTHS.thigh,
      TEACHER_LIMB_LENGTHS.shin,
      TEACHER_LIMB_LENGTHS.footHeight,
      tSeated
    );

  const tTorsoRotate = tFacing < 0 ? -tLean * 10 : tLean * 7;
  const tHipY = TEACHER_LIMB_LENGTHS.hipBaseY + tBodyDrop;
  const tPelvisWorldY = tGroundY + tHipY * teacherScale;
  const tSeatContactWorldY =
    tGroundY + (tHipY + TEACHER_LIMB_LENGTHS.pelvisBottomOffset) * teacherScale;

  const tLegs = solveLegsStandingOrSitting({
    charX: tX,
    groundY: tGroundY,
    scale: teacherScale,
    facing: tFacing,
    seated: tSeated,
    bodyDrop: tBodyDrop,
    hipBaseY: TEACHER_LIMB_LENGTHS.hipBaseY,
    hipSpread: 18,
    thighLen: TEACHER_LIMB_LENGTHS.thigh,
    shinLen: TEACHER_LIMB_LENGTHS.shin,
    footHeight: TEACHER_LIMB_LENGTHS.footHeight,
    walkSample: tWalkSample,
    seatedLeftKnee: { x: -26, y: -64 },
    seatedRightKnee: { x: 13, y: -63 },
    seatedLeftAnkle: { x: -24, y: -13 },
    seatedRightAnkle: { x: 16, y: -13 },
  });

  // Teacher Articulated Arms (Shoulder -> Elbow -> Wrist with lead-and-follow!)
  const tHipPivot: Vec2 = { x: 0, y: tHipY };
  const tLeftShoulderBase: Vec2 = { x: -38, y: -286 + tBodyDrop };
  const tRightShoulderBase: Vec2 = { x: 38, y: -286 + tBodyDrop };
  const tLeftShoulder = rotateAround(tLeftShoulderBase, tHipPivot, tTorsoRotate);
  const tRightShoulder = rotateAround(tRightShoulderBase, tHipPivot, tTorsoRotate);

  // Base relaxed / walking arm swing targets (gracefully almost straight, gentle soft curve by her sides)
  const walkSwing = tWalkActive ? tWalkSample.strideSway * 14 : 0;
  const relaxedLeftWrist: Vec2 = {
    x: tLeftShoulder.x - 4 - walkSwing,
    y: tLeftShoulder.y + 106.8 - Math.abs(walkSwing) * 0.25,
  };
  const relaxedRightWrist: Vec2 = {
    x: tRightShoulder.x + 4 + walkSwing,
    y: tRightShoulder.y + 106.8 - Math.abs(walkSwing) * 0.25,
  };

  // Seated lap resting targets (hands softly resting on left & right thighs with elbows outside cardigan)
  const lapLeftWrist: Vec2 = { x: -24, y: tHipY - 12 };
  const lapRightWrist: Vec2 = { x: 20, y: tHipY - 12 };

  // Continuous "ask" gesture weight (smooth raise f94..f114, hold, smooth lower f158..f176)
  const askRaise = smootherstep(94, 114, f);
  const askLower = smootherstep(158, 176, f);
  const askWeight = clamp(askRaise - askLower, 0, 1);
  // Subtle follow-through wave on wrist during ask
  const askWristLag = clamp(smootherstep(97, 117, f) - smootherstep(160, 178, f), 0, 1);

  const askLeftWrist: Vec2 = {
    x: tLeftShoulder.x - 62,
    y: tLeftShoulder.y + 46 + Math.sin(f / 14) * 2,
  };

  // Continuous "pointBench" gesture (f316..f358):
  // Sequential shoulder -> elbow -> wrist lead-and-follow, gentle downward-right open palm toward bench, brief readable hold (f332..f344), controlled lower (f344..f358)!
  const pointShoulderUp = smootherstep(316, 330, f);
  const pointWristUp = smootherstep(320, 334, f);
  const pointShoulderDown = smootherstep(344, 357, f);
  const pointWristDown = smootherstep(346, 358, f);
  const pointArcWeight = clamp(pointShoulderUp - pointShoulderDown, 0, 1);
  const pointWristWeight = clamp(pointWristUp - pointWristDown, 0, 1);

  // Soft open inviting palm aimed DOWNWARD-RIGHT directly toward the wooden bench seat (below shoulder level!)
  const pointRightWrist: Vec2 = {
    x: tRightShoulder.x + 78,
    y: tRightShoulder.y + 42 + Math.sin(f / 12) * 1.5,
  };
  // Gentle intermediate curve so hand lifts along a soft arc instead of straight line
  const pointMidLift = Math.sin(pointArcWeight * Math.PI) * -6;

  // Blend left wrist: relaxed -> ask -> lap
  const leftBeforeLap = lerpVec2(relaxedLeftWrist, askLeftWrist, askWeight);
  const tLeftWristTarget = lerpVec2(leftBeforeLap, lapLeftWrist, tSeated);

  // Blend right wrist: relaxed -> pointBench -> lap
  const rightBeforeLap: Vec2 = {
    x: lerp(relaxedRightWrist.x, pointRightWrist.x, pointWristWeight),
    y: lerp(relaxedRightWrist.y, pointRightWrist.y, pointArcWeight) + pointMidLift,
  };
  const tRightWristTarget = lerpVec2(rightBeforeLap, lapRightWrist, tSeated);

  // Consistent anatomically-correct bend directions:
  // - Standing / asking (left arm) & pointing (right arm): elbow ALWAYS hangs smoothly downward (left=-1, right=+1) -> ZERO flip!
  // - Seated lap rest: elbows curve gently outward outside cardigan (left=+1, right=-1), transitioning cleanly while arm is relaxed at f414!
  const tLeftBendDir: 1 | -1 = tSeated > 0.02 ? 1 : -1;
  const tRightBendDir: 1 | -1 = tSeated > 0.02 ? -1 : 1;

  const tLeftArmIK = solveTwoBoneIK(
    tLeftShoulder,
    tLeftWristTarget,
    TEACHER_LIMB_LENGTHS.upperArm,
    TEACHER_LIMB_LENGTHS.forearm,
    tLeftBendDir
  );
  const tRightArmIK = solveTwoBoneIK(
    tRightShoulder,
    tRightWristTarget,
    TEACHER_LIMB_LENGTHS.upperArm,
    TEACHER_LIMB_LENGTHS.forearm,
    tRightBendDir
  );

  // Wrist orientation trails softly behind forearm
  const leftForearmAngle =
    (Math.atan2(tLeftArmIK.end.y - tLeftArmIK.mid.y, tLeftArmIK.end.x - tLeftArmIK.mid.x) * 180) /
    Math.PI;
  const rightForearmAngle =
    (Math.atan2(tRightArmIK.end.y - tRightArmIK.mid.y, tRightArmIK.end.x - tRightArmIK.mid.x) *
      180) /
    Math.PI;
  // Soft wrist relaxation lag when pointing/asking
  const leftHandAngle = leftForearmAngle - askWristLag * 12;
  const rightHandAngle = rightForearmAngle - pointWristWeight * 8;

  const tBunSway =
    Math.sin((f / 18) * 1.1) * 1.8 + (tWalkActive ? tWalkSample.strideSway * 3.5 : 0);

  return {
    frame: f,
    an: {
      x: anX,
      y: anGroundY,
      groundY: anGroundY,
      scale: anScale,
      facing: anFacing,
      seated: anSeated,
      bodyDrop: anBodyDrop,
      torsoLean: anTorsoLean,
      pelvisWorldY: anPelvisWorldY,
      seatContactWorldY: anSeatContactWorldY,
      shoulderDrop: anShoulderDrop,
      headTilt: anHeadTilt,
      eyeX: anEyeX,
      eyeY: anEyeY,
      eyelidTired: anEyelidTired,
      blink: anBlink,
      browMood: anBrow,
      mouthMood: anMouth,
      showSweat: anSweat,
      cowlickSpring: anCowlickSpring,
      legs: anLegs,
      arms: {
        front: {
          shoulder: anFrontArmIK.root,
          elbow: anFrontArmIK.mid,
          wrist: anFrontArmIK.end,
          handAngle: frontArmAngle,
          handOpen: anFrontHandOpen,
        },
        back: {
          shoulder: anBackArmIK.root,
          elbow: anBackArmIK.mid,
          wrist: anBackArmIK.end,
          handAngle: backArmAngle,
          handOpen: anBackHandOpen,
        },
      },
      holdingBall: anHoldingBall,
    },
    teacher: {
      x: tX,
      y: tGroundY,
      groundY: tGroundY,
      scale: teacherScale,
      facing: tFacing,
      seated: tSeated,
      bodyDrop: tBodyDrop,
      torsoRotate: tTorsoRotate,
      pelvisWorldY: tPelvisWorldY,
      seatContactWorldY: tSeatContactWorldY,
      headTilt: tHeadTilt,
      eyeX: tEyeX,
      eyeY: tEyeY,
      blink: tBlink,
      bunSway: tBunSway,
      legs: tLegs,
      arms: {
        left: {
          shoulder: tLeftArmIK.root,
          elbow: tLeftArmIK.mid,
          wrist: tLeftArmIK.end,
          handAngle: leftHandAngle,
          handOpen: clamp(askWristLag * 0.9 + 0.15, 0, 1),
        },
        right: {
          shoulder: tRightArmIK.root,
          elbow: tRightArmIK.mid,
          wrist: tRightArmIK.end,
          handAngle: rightHandAngle,
          handOpen: clamp(pointWristWeight * 0.95 + 0.15, 0, 1),
        },
      },
    },
    ball: {
      worldCenter: ballWorldCenter,
      groundShadowX: ballWorldCenter.x,
      groundShadowY: ballShadowY,
      shadowScale: ballShadowScale,
      radius: BALL_RADIUS,
      rotation: ballRotation,
      phase: ballPhase,
    },
  };
}
