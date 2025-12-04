import { PhysicsParams, Vector3Simple } from './types';

export const MAX_PARTICLES = 5000;

export const DEFAULT_PARAMS: PhysicsParams = {
  eField: { x: 0, y: 0, z: 0 },
  bField: { x: 0, y: 5, z: 0 },
  q: 1,
  m: 1,
  particleLife: 8.0,
  timeScale: 1.0,
};

// Colors
export const COLOR_E_FIELD = '#ef4444'; // Red-500
export const COLOR_B_FIELD = '#3b82f6'; // Blue-500
export const COLOR_PARTICLE_POS = '#10b981'; // Emerald-500
export const COLOR_PARTICLE_NEG = '#f59e0b'; // Amber-500
export const COLOR_TRAJECTORY = '#ffffff';

export const GRID_SIZE = 20;
export const ARROW_SPACING = 4;
