export interface Vector3Simple {
  x: number;
  y: number;
  z: number;
}

export interface PhysicsParams {
  eField: Vector3Simple; // Electric Field
  bField: Vector3Simple; // Magnetic Field
  q: number; // Charge
  m: number; // Mass
  particleLife: number; // How long particles live
  timeScale: number;
}

export enum PresetName {
  CYCLOTRON = '回旋加速 (Cyclotron)',
  VELOCITY_SELECTOR = '速度选择器 (Velocity Selector)',
  EXB_DRIFT = 'E x B 漂移 (Drift)',
  MAGNETIC_MIRROR = '磁镜 (Magnetic Mirror)',
  HELICAL = '螺旋运动 (Helical)',
  CHAOS = '混沌场 (Chaos)'
}

export interface ParticleState {
  x: Float32Array; // Positions X
  y: Float32Array; // Positions Y
  z: Float32Array; // Positions Z
  vx: Float32Array; // Velocity X
  vy: Float32Array; // Velocity Y
  vz: Float32Array; // Velocity Z
  life: Float32Array; // Remaining life
  active: Uint8Array; // 1 if active, 0 if dead
  count: number;
}