import * as THREE from 'three';

export function hexToVec3(hex: string): THREE.Vector3 {
  const c = new THREE.Color(hex);
  return new THREE.Vector3(c.r, c.g, c.b);
}

export function layersToVec3Array(colors: string[]): THREE.Vector3[] {
  return colors.map(h => hexToVec3(h));
}
