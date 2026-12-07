import { describe, expect, it } from 'vitest';
import {
  AN_LIMB_LENGTHS,
  BENCH_GEOMETRY,
  TEACHER_LIMB_LENGTHS,
  dist2D,
  evaluateSceneMotion,
  solveTwoBoneIK,
} from './motionKinematics';
import { TIMELINE_V4 } from './timeline';

describe('Ca 16 V5 Natural 2D Motion Kinematics', () => {
  describe('AC-02: 2-bone IK & limb length preservation across all 660 frames', () => {
    it('preserves exact segment lengths in solveTwoBoneIK for reachable and clamped targets', () => {
      const root = { x: 10, y: 20 };
      const reachable = solveTwoBoneIK(root, { x: 42, y: 70 }, 45, 41, 1);
      expect(dist2D(reachable.root, reachable.mid)).toBeCloseTo(45, 3);
      expect(dist2D(reachable.mid, reachable.end)).toBeCloseTo(41, 3);
      expect(dist2D(reachable.end, { x: 42, y: 70 })).toBeLessThan(0.01);

      const farTarget = solveTwoBoneIK(root, { x: 400, y: 500 }, 45, 41, -1);
      expect(dist2D(farTarget.root, farTarget.mid)).toBeCloseTo(45, 3);
      expect(dist2D(farTarget.mid, farTarget.end)).toBeCloseTo(41, 3);
    });

    it('preserves An and Teacher leg/arm bone lengths within 2% across all 660 frames', () => {
      for (let f = 0; f < TIMELINE_V4.totalFrames; f++) {
        const state = evaluateSceneMotion(f);

        // An legs (standing/walking frames where thigh is not foreshortened into camera)
        if (state.an.seated < 0.05) {
          for (const leg of [state.an.legs.left, state.an.legs.right]) {
            const thighLen = dist2D(leg.hip, leg.knee);
            const shinLen = dist2D(leg.knee, leg.ankle);
            expect(Math.abs(thighLen - AN_LIMB_LENGTHS.thigh) / AN_LIMB_LENGTHS.thigh).toBeLessThan(
              0.02
            );
            expect(Math.abs(shinLen - AN_LIMB_LENGTHS.shin) / AN_LIMB_LENGTHS.shin).toBeLessThan(
              0.02
            );
          }
        }

        // An arms
        for (const arm of [state.an.arms.front, state.an.arms.back]) {
          const upper = dist2D(arm.shoulder, arm.elbow);
          const lower = dist2D(arm.elbow, arm.wrist);
          expect(
            Math.abs(upper - AN_LIMB_LENGTHS.upperArm) / AN_LIMB_LENGTHS.upperArm
          ).toBeLessThan(0.02);
          expect(Math.abs(lower - AN_LIMB_LENGTHS.forearm) / AN_LIMB_LENGTHS.forearm).toBeLessThan(
            0.02
          );
        }

        // Teacher legs (standing/walking)
        if (state.teacher.seated < 0.05) {
          for (const leg of [state.teacher.legs.left, state.teacher.legs.right]) {
            const thighLen = dist2D(leg.hip, leg.knee);
            const shinLen = dist2D(leg.knee, leg.ankle);
            expect(
              Math.abs(thighLen - TEACHER_LIMB_LENGTHS.thigh) / TEACHER_LIMB_LENGTHS.thigh
            ).toBeLessThan(0.02);
            expect(
              Math.abs(shinLen - TEACHER_LIMB_LENGTHS.shin) / TEACHER_LIMB_LENGTHS.shin
            ).toBeLessThan(0.02);
          }
        }

        // Teacher arms
        for (const arm of [state.teacher.arms.left, state.teacher.arms.right]) {
          const upper = dist2D(arm.shoulder, arm.elbow);
          const lower = dist2D(arm.elbow, arm.wrist);
          expect(
            Math.abs(upper - TEACHER_LIMB_LENGTHS.upperArm) / TEACHER_LIMB_LENGTHS.upperArm
          ).toBeLessThan(0.02);
          expect(
            Math.abs(lower - TEACHER_LIMB_LENGTHS.forearm) / TEACHER_LIMB_LENGTHS.forearm
          ).toBeLessThan(0.02);
        }
      }
    });
  });

  describe('AC-01: World-space stance foot pinning during walking', () => {
    it('keeps An stance foot planted with <= 1.5 px/frame horizontal slip in Scene 1–2 walk', () => {
      let plantedFramesChecked = 0;
      for (let f = TIMELINE_V4.walkStartFrame + 1; f <= 132; f++) {
        const prev = evaluateSceneMotion(f - 1).an;
        const curr = evaluateSceneMotion(f).an;

        if (prev.legs.left.planted && curr.legs.left.planted) {
          const slip = Math.abs(curr.legs.left.worldSole.x - prev.legs.left.worldSole.x);
          expect(slip).toBeLessThanOrEqual(1.5);
          expect(Math.abs(curr.legs.left.worldSole.y - curr.groundY)).toBeLessThanOrEqual(1.5);
          plantedFramesChecked++;
        }
        if (prev.legs.right.planted && curr.legs.right.planted) {
          const slip = Math.abs(curr.legs.right.worldSole.x - prev.legs.right.worldSole.x);
          expect(slip).toBeLessThanOrEqual(1.5);
          expect(Math.abs(curr.legs.right.worldSole.y - curr.groundY)).toBeLessThanOrEqual(1.5);
          plantedFramesChecked++;
        }
      }
      expect(plantedFramesChecked).toBeGreaterThan(40);
    });

    it('keeps An and Teacher stance feet planted in Scene 4 walk to bench with distinct step cadences', () => {
      let anPlanted = 0;
      let teacherPlanted = 0;
      for (let f = TIMELINE_V4.walkToBenchStart + 1; f <= TIMELINE_V4.walkToBenchEnd - 1; f++) {
        const prev = evaluateSceneMotion(f - 1);
        const curr = evaluateSceneMotion(f);

        for (const side of ['left', 'right'] as const) {
          if (prev.an.legs[side].planted && curr.an.legs[side].planted) {
            expect(
              Math.abs(curr.an.legs[side].worldSole.x - prev.an.legs[side].worldSole.x)
            ).toBeLessThanOrEqual(1.5);
            anPlanted++;
          }
          if (prev.teacher.legs[side].planted && curr.teacher.legs[side].planted) {
            expect(
              Math.abs(curr.teacher.legs[side].worldSole.x - prev.teacher.legs[side].worldSole.x)
            ).toBeLessThanOrEqual(1.5);
            teacherPlanted++;
          }
        }
      }
      expect(anPlanted).toBeGreaterThan(20);
      expect(teacherPlanted).toBeGreaterThan(20);
    });
  });

  describe('AC-03: Walk-to-stop continuity across Scene 1→2 cut and bench arrival', () => {
    it('has zero abrupt foot snap when An slows down and stops at f106–f138', () => {
      for (let f = 104; f <= 138; f++) {
        const prev = evaluateSceneMotion(f - 1).an;
        const curr = evaluateSceneMotion(f).an;
        expect(dist2D(prev.legs.left.worldSole, curr.legs.left.worldSole)).toBeLessThanOrEqual(14);
        expect(dist2D(prev.legs.right.worldSole, curr.legs.right.worldSole)).toBeLessThanOrEqual(
          14
        );
      }
    });

    it('has zero abrupt foot snap or instant 180-degree turn when arriving at bench f406–f418', () => {
      for (let f = 406; f <= 418; f++) {
        const prev = evaluateSceneMotion(f - 1);
        const curr = evaluateSceneMotion(f);
        expect(
          dist2D(prev.an.legs.left.worldSole, curr.an.legs.left.worldSole)
        ).toBeLessThanOrEqual(16);
        expect(
          dist2D(prev.an.legs.right.worldSole, curr.an.legs.right.worldSole)
        ).toBeLessThanOrEqual(16);
        expect(
          dist2D(prev.teacher.legs.left.worldSole, curr.teacher.legs.left.worldSole)
        ).toBeLessThanOrEqual(16);
        expect(
          dist2D(prev.teacher.legs.right.worldSole, curr.teacher.legs.right.worldSole)
        ).toBeLessThanOrEqual(16);
        // Teacher facing must turn smoothly rather than flipping +0.65 -> -0.65 in 1 frame
        expect(Math.abs(curr.teacher.facing - prev.teacher.facing)).toBeLessThanOrEqual(0.18);
      }
    });
  });

  describe('AC-04: Continuous stand-to-sit transition & bench seat alignment', () => {
    it('interpolates knees, ankles, and hips continuously with no pop around seated = 0.5', () => {
      for (let f = TIMELINE_V4.sitStart + 1; f <= TIMELINE_V4.sitEnd + 2; f++) {
        const prev = evaluateSceneMotion(f - 1);
        const curr = evaluateSceneMotion(f);

        expect(Math.abs(curr.an.pelvisWorldY - prev.an.pelvisWorldY)).toBeLessThanOrEqual(10);
        expect(Math.abs(curr.teacher.pelvisWorldY - prev.teacher.pelvisWorldY)).toBeLessThanOrEqual(
          12
        );
        expect(dist2D(prev.an.legs.left.knee, curr.an.legs.left.knee)).toBeLessThanOrEqual(10);
        expect(
          dist2D(prev.teacher.legs.left.knee, curr.teacher.legs.left.knee)
        ).toBeLessThanOrEqual(12);
      }
    });

    it('rests both An and Teacher seat underside squarely on bench seat top with true-height feet', () => {
      const seated = evaluateSceneMotion(476);
      expect(Math.abs(seated.an.seatContactWorldY - BENCH_GEOMETRY.seatTopY)).toBeLessThanOrEqual(
        8
      );
      expect(
        Math.abs(seated.teacher.seatContactWorldY - BENCH_GEOMETRY.seatTopY)
      ).toBeLessThanOrEqual(8);
      // Teacher (adult) feet rest solidly on path ground near bench feet
      expect(seated.teacher.legs.left.worldSole.y).toBeGreaterThanOrEqual(748);
      expect(seated.teacher.legs.left.worldSole.y).toBeLessThanOrEqual(760);
      // An (6-year-old) feet rest slightly higher than adult ground level due to shorter child legs
      expect(seated.an.legs.left.worldSole.y).toBeLessThan(seated.teacher.legs.left.worldSole.y);
      expect(seated.an.legs.left.worldSole.y).toBeGreaterThanOrEqual(732);
    });
  });

  describe('AC-05: Continuous ball catch, hug, floor touch & post-touch hand release', () => {
    it('keeps ball trajectory continuous across catch (f34) with elbow flexion absorption', () => {
      const before = evaluateSceneMotion(TIMELINE_V4.ballCatchFrame - 1);
      const atCatch = evaluateSceneMotion(TIMELINE_V4.ballCatchFrame);
      const after = evaluateSceneMotion(TIMELINE_V4.ballCatchFrame + 1);

      expect(dist2D(before.ball.worldCenter, atCatch.ball.worldCenter)).toBeLessThanOrEqual(14);
      expect(dist2D(atCatch.ball.worldCenter, after.ball.worldCenter)).toBeLessThanOrEqual(10);
      // An's hands meet the ball at catch frame
      const frontWristWorld = {
        x: atCatch.an.x + atCatch.an.arms.front.wrist.x * atCatch.an.scale,
        y: atCatch.an.y + atCatch.an.arms.front.wrist.y * atCatch.an.scale,
      };
      expect(dist2D(frontWristWorld, atCatch.ball.worldCenter)).toBeLessThanOrEqual(
        atCatch.ball.radius + 10
      );
    });

    it('keeps hands on ball until ball touches floor, then releases without ball jumping', () => {
      const touchFrame = TIMELINE_V4.ballTouchFloorFrame;
      for (let f = TIMELINE_V4.placeBallStart; f <= touchFrame; f++) {
        const s = evaluateSceneMotion(f);
        const frontWristWorld = {
          x: s.an.x + s.an.arms.front.wrist.x * s.an.scale,
          y: s.an.y + s.an.arms.front.wrist.y * s.an.scale,
        };
        expect(dist2D(frontWristWorld, s.ball.worldCenter)).toBeLessThanOrEqual(s.ball.radius + 8);
      }

      // At touchFrame, ball bottom reaches floor baseline (~750)
      const atTouch = evaluateSceneMotion(touchFrame);
      const afterTouch = evaluateSceneMotion(touchFrame + 1);
      const settled = evaluateSceneMotion(476);

      expect(dist2D(atTouch.ball.worldCenter, afterTouch.ball.worldCenter)).toBeLessThanOrEqual(
        1.5
      );
      expect(dist2D(atTouch.ball.worldCenter, settled.ball.worldCenter)).toBeLessThanOrEqual(1.5);

      // Hands retract smoothly AFTER touchFrame without snapping in 1 frame
      for (let f = touchFrame + 1; f <= TIMELINE_V4.placeBallEnd + 8; f++) {
        const prev = evaluateSceneMotion(f - 1).an.arms.front.wrist;
        const curr = evaluateSceneMotion(f).an.arms.front.wrist;
        expect(dist2D(prev, curr)).toBeLessThanOrEqual(14);
      }

      // By settled frame, front hand has moved away from the ball back to An's lap
      const settledWristWorld = {
        x: settled.an.x + settled.an.arms.front.wrist.x * settled.an.scale,
        y: settled.an.y + settled.an.arms.front.wrist.y * settled.an.scale,
      };
      expect(dist2D(settledWristWorld, settled.ball.worldCenter)).toBeGreaterThan(
        settled.ball.radius + 18
      );
    });
  });

  describe('AC-06: Teacher soft ask & bench-pointing gesture continuity', () => {
    it('moves Teacher hands smoothly through ask and pointBench without abrupt snaps or elbow flips', () => {
      for (let f = 88; f <= 176; f++) {
        const prev = evaluateSceneMotion(f - 1).teacher.arms.left;
        const curr = evaluateSceneMotion(f).teacher.arms.left;
        expect(dist2D(prev.wrist, curr.wrist)).toBeLessThanOrEqual(14);
        expect(dist2D(prev.elbow, curr.elbow)).toBeLessThanOrEqual(14);
        // Elbow always stays gracefully below shoulder (never chicken-wing flips upward!)
        expect(curr.elbow.y).toBeGreaterThan(curr.shoulder.y + 18);
      }
      for (let f = 314; f <= 362; f++) {
        const prev = evaluateSceneMotion(f - 1).teacher.arms.right;
        const curr = evaluateSceneMotion(f).teacher.arms.right;
        expect(dist2D(prev.wrist, curr.wrist)).toBeLessThanOrEqual(16);
        expect(dist2D(prev.elbow, curr.elbow)).toBeLessThanOrEqual(16);
        expect(curr.elbow.y).toBeGreaterThan(curr.shoulder.y + 18);
      }
    });

    it('points softly downward toward the wooden bench (not up into the sky) at f338', () => {
      const peak = evaluateSceneMotion(338).teacher;
      const rightShoulder = peak.arms.right.shoulder;
      const rightWrist = peak.arms.right.wrist;
      // Right wrist must extend rightward toward the bench AND sit below shoulder level
      expect(rightWrist.x).toBeGreaterThan(rightShoulder.x + 55);
      expect(rightWrist.y).toBeGreaterThan(rightShoulder.y + 8);
    });
  });
});
