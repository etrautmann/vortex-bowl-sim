export type Layer = { color: string; thickness: number };

export type ProfilePoint = { y: number; rOuter: number; rInner: number };

export type BowlParams = {
  layers: Layer[];
  sliceCount: number;     // number of horizontal slices (8–64)
  twistTotalDeg: number;
  blankHeight: number;
  baseRadius: number;
  coneAngleDeg: number;
};

// Dark (center) → Light (edge): ebony, wenge, walnut, mahogany, cherry, maple, ash
export const DEFAULT_LAYERS: Layer[] = [
  { color: '#1C1008', thickness: 5 },  // ebony
  { color: '#3A2416', thickness: 5 },  // wenge
  { color: '#5C3D1E', thickness: 5 },  // walnut
  { color: '#8B3A2A', thickness: 5 },  // mahogany
  { color: '#B05A2A', thickness: 5 },  // cherry
  { color: '#D4A870', thickness: 5 },  // maple
  { color: '#F0E0C0', thickness: 5 },  // ash
];

export const DEFAULT_PARAMS: BowlParams = {
  layers: DEFAULT_LAYERS,
  sliceCount: 32,
  twistTotalDeg: 360,
  blankHeight: 75,
  baseRadius: 20,
  coneAngleDeg: 45,
};
