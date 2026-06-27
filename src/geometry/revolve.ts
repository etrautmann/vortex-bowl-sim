import * as THREE from 'three';
import { interpolateProfile } from './profile';
import type { ProfilePoint } from '../state/params';

// Builds a bowl mesh by revolving the profile.
// Vertices store world position; we use a custom shader so no UVs needed.
// The mesh has: outer wall, inner wall, rim cap, base cap.
export function buildBowlGeometry(
  profile: ProfilePoint[],
  radialSegments = 128,
  heightSegments = 96
): THREE.BufferGeometry {
  const positions: number[] = [];
  const normals: number[] = [];
  const indices: number[] = [];

  const yMin = profile[0].y;
  const yMax = profile[profile.length - 1].y;

  // Helper: add a quad strip between two rings of vertices
  // ringA and ringB are flat arrays [x,y,z, x,y,z, ...]
  function addRing(
    y: number,
    radius: number,
    normalOutward: boolean,
    segments: number
  ): number {
    const base = positions.length / 3;
    for (let i = 0; i <= segments; i++) {
      const theta = (i / segments) * Math.PI * 2;
      const x = radius * Math.cos(theta);
      const z = radius * Math.sin(theta);
      positions.push(x, y, z);
      const nx = normalOutward ? Math.cos(theta) : -Math.cos(theta);
      const nz = normalOutward ? Math.sin(theta) : -Math.sin(theta);
      normals.push(nx, 0, nz);
    }
    return base;
  }

  function connectRings(baseA: number, baseB: number, segments: number) {
    for (let i = 0; i < segments; i++) {
      const a0 = baseA + i, a1 = baseA + i + 1;
      const b0 = baseB + i, b1 = baseB + i + 1;
      indices.push(a0, b0, a1);
      indices.push(a1, b0, b1);
    }
  }

  // --- Outer wall ---
  let prevOuterBase = -1;
  for (let j = 0; j <= heightSegments; j++) {
    const y = yMin + (j / heightSegments) * (yMax - yMin);
    const { rOuter } = interpolateProfile(profile, y);
    const base = addRing(y, rOuter, true, radialSegments);
    if (prevOuterBase >= 0) connectRings(prevOuterBase, base, radialSegments);
    prevOuterBase = base;
  }

  // --- Inner wall (normals point inward) ---
  let prevInnerBase = -1;
  for (let j = 0; j <= heightSegments; j++) {
    const y = yMin + (j / heightSegments) * (yMax - yMin);
    const { rInner } = interpolateProfile(profile, y);
    // clamp inner radius so it can't exceed outer
    const { rOuter } = interpolateProfile(profile, y);
    const r = Math.min(rInner, rOuter - 0.5);
    const base = addRing(y, r, false, radialSegments);
    if (prevInnerBase >= 0) connectRings(base, prevInnerBase, radialSegments);
    prevInnerBase = base;
  }

  // --- Rim cap (flat annulus at yMax) ---
  const rimY = yMax;
  const { rOuter: rimOuter, rInner: rimInner } = interpolateProfile(profile, rimY);
  const rimOuterBase = positions.length / 3;
  for (let i = 0; i <= radialSegments; i++) {
    const theta = (i / radialSegments) * Math.PI * 2;
    positions.push(rimOuter * Math.cos(theta), rimY, rimOuter * Math.sin(theta));
    normals.push(0, 1, 0);
  }
  const rimInnerBase = positions.length / 3;
  for (let i = 0; i <= radialSegments; i++) {
    const theta = (i / radialSegments) * Math.PI * 2;
    positions.push(rimInner * Math.cos(theta), rimY, rimInner * Math.sin(theta));
    normals.push(0, 1, 0);
  }
  connectRings(rimInnerBase, rimOuterBase, radialSegments);

  // --- Base cap (flat disk at yMin) ---
  const baseY = yMin;
  const { rOuter: baseR } = interpolateProfile(profile, baseY);
  const baseCenterIdx = positions.length / 3;
  positions.push(0, baseY, 0);
  normals.push(0, -1, 0);
  const baseRingBase = positions.length / 3;
  for (let i = 0; i <= radialSegments; i++) {
    const theta = (i / radialSegments) * Math.PI * 2;
    positions.push(baseR * Math.cos(theta), baseY, baseR * Math.sin(theta));
    normals.push(0, -1, 0);
  }
  for (let i = 0; i < radialSegments; i++) {
    indices.push(baseCenterIdx, baseRingBase + i + 1, baseRingBase + i);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geo.setIndex(indices);
  return geo;
}
