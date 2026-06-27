import type { BowlParams, ProfilePoint } from '../state/params';

const WALL_THICKNESS = 8;    // radial wall thickness (mm)
const BOTTOM_THICKNESS = 8;  // solid base height before inner cavity opens (mm)
const STEPS = 32;

// Generates a conical bowl profile from shape params.
// Outer wall: straight cone at coneAngleDeg from vertical.
// Inner wall: parallel cone offset inward by WALL_THICKNESS, opening after BOTTOM_THICKNESS.
export function computeProfile(params: Pick<BowlParams, 'baseRadius' | 'coneAngleDeg' | 'blankHeight'>): ProfilePoint[] {
  const { baseRadius, coneAngleDeg, blankHeight } = params;
  const tanAngle = Math.tan(coneAngleDeg * Math.PI / 180);
  const points: ProfilePoint[] = [];

  for (let i = 0; i <= STEPS; i++) {
    const y = (i / STEPS) * blankHeight;
    const rOuter = Math.max(1, baseRadius + y * tanAngle);
    const rInner = y <= BOTTOM_THICKNESS ? 0 : Math.max(0, rOuter - WALL_THICKNESS);
    points.push({ y, rOuter, rInner });
  }
  return points;
}

// Linear interpolation of profile at a given y (kept for any CPU-side sampling)
export function interpolateProfile(
  profile: ProfilePoint[],
  y: number
): { rOuter: number; rInner: number } {
  if (y <= profile[0].y) return { rOuter: profile[0].rOuter, rInner: profile[0].rInner };
  const last = profile[profile.length - 1];
  if (y >= last.y) return { rOuter: last.rOuter, rInner: last.rInner };

  for (let i = 1; i < profile.length; i++) {
    if (y <= profile[i].y) {
      const a = profile[i - 1];
      const b = profile[i];
      const t = (y - a.y) / (b.y - a.y);
      return {
        rOuter: a.rOuter + t * (b.rOuter - a.rOuter),
        rInner: a.rInner + t * (b.rInner - a.rInner),
      };
    }
  }
  return { rOuter: last.rOuter, rInner: last.rInner };
}
