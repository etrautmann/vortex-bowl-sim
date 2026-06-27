import type { Layer } from '../state/params';

// Cumulative abs-d boundaries: edges[0]=0, edges[i] = sum of thicknesses[0..i-1]
export function computeEdges(layers: Layer[]): number[] {
  const edges: number[] = [0];
  for (const layer of layers) {
    edges.push(edges[edges.length - 1] + layer.thickness);
  }
  return edges;
}

// Total laminate half-width
export function laminateHalfWidth(layers: Layer[]): number {
  return layers.reduce((s, l) => s + l.thickness, 0);
}

// Layer index for a given absD, or -1 if outside
export function layerIndexAt(absD: number, edges: number[]): number {
  for (let i = 0; i < edges.length - 1; i++) {
    if (absD >= edges[i] && absD < edges[i + 1]) return i;
  }
  return -1;
}
