import * as THREE from 'three';

export function hexToVec3(hex: string): THREE.Vector3 {
  const r = parseInt(hex.slice(1, 3), 16) / 255;
  const g = parseInt(hex.slice(3, 5), 16) / 255;
  const b = parseInt(hex.slice(5, 7), 16) / 255;
  return new THREE.Vector3(r, g, b);
}

export function layersToVec3Array(colors: string[]): THREE.Vector3[] {
  return colors.map(h => hexToVec3(h));
}
