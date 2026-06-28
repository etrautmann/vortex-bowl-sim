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

// Dark (center) → Light (edge): ebony, wenge, walnut, bloodwood, padauk, cherry, maple, light maple
export const DEFAULT_LAYERS: Layer[] = [
  { color: '#160A05', thickness: 5 },  // ebony
  { color: '#2A1408', thickness: 5 },  // wenge
  { color: '#4A2A12', thickness: 5 },  // walnut
  { color: '#761814', thickness: 5 },  // bloodwood
  { color: '#96401E', thickness: 5 },  // padauk
  { color: '#A85A28', thickness: 5 },  // cherry
  { color: '#C07838', thickness: 5 },  // maple
  { color: '#E8C878', thickness: 5 },  // light maple
];

export const DEFAULT_PARAMS: BowlParams = {
  layers: DEFAULT_LAYERS,
  sliceCount: 32,
  twistTotalDeg: 360,
  blankHeight: 75,
  baseRadius: 20,
  coneAngleDeg: 45,
};
