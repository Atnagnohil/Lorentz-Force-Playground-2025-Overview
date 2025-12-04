import React, { useRef, useMemo, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { InstancedMesh, Object3D } from 'three';
import { MAX_PARTICLES } from '../constants';
import { PhysicsParams } from '../types';

interface ParticleEngineProps {
  params: PhysicsParams;
  triggerLaunch: number; // Increment to trigger
  launchConfig: { position: THREE.Vector3; velocity: THREE.Vector3; count: number; spread: number };
}

// Reusable temporary objects to avoid GC
const _dummy = new Object3D();
const _color = new THREE.Color();
const _pos = new THREE.Vector3();
const _vel = new THREE.Vector3();

// RK4 Integration Helper
// Returns acceleration vector {ax, ay, az}
const getLorentzForce = (
  vx: number,
  vy: number,
  vz: number,
  Ex: number,
  Ey: number,
  Ez: number,
  Bx: number,
  By: number,
  Bz: number,
  qmRatio: number
) => {
  // F = q(E + v x B)
  // a = (q/m)(E + v x B)
  
  // Cross product v x B
  const crossX = vy * Bz - vz * By;
  const crossY = vz * Bx - vx * Bz;
  const crossZ = vx * By - vy * Bx;

  return {
    ax: qmRatio * (Ex + crossX),
    ay: qmRatio * (Ey + crossY),
    az: qmRatio * (Ez + crossZ)
  };
};

const ParticleEngine: React.FC<ParticleEngineProps> = ({ params, triggerLaunch, launchConfig }) => {
  const meshRef = useRef<InstancedMesh>(null);
  const lastTriggerRef = useRef(0);

  // Initialize Particle State Buffers (SoA - Structure of Arrays for performance)
  const data = useMemo(() => ({
    x: new Float32Array(MAX_PARTICLES),
    y: new Float32Array(MAX_PARTICLES),
    z: new Float32Array(MAX_PARTICLES),
    vx: new Float32Array(MAX_PARTICLES),
    vy: new Float32Array(MAX_PARTICLES),
    vz: new Float32Array(MAX_PARTICLES),
    life: new Float32Array(MAX_PARTICLES),
    active: new Uint8Array(MAX_PARTICLES),
    maxLife: new Float32Array(MAX_PARTICLES),
    colorR: new Float32Array(MAX_PARTICLES),
    colorG: new Float32Array(MAX_PARTICLES),
    colorB: new Float32Array(MAX_PARTICLES),
  }), []);

  // Initialize Instance Matrix
  useEffect(() => {
    if (meshRef.current) {
      for (let i = 0; i < MAX_PARTICLES; i++) {
        _dummy.position.set(0, -10000, 0); // Hide initially
        _dummy.updateMatrix();
        meshRef.current.setMatrixAt(i, _dummy.matrix);
      }
      meshRef.current.instanceMatrix.needsUpdate = true;
    }
  }, []);

  // Handle Launch Trigger
  useEffect(() => {
    if (triggerLaunch > lastTriggerRef.current) {
      lastTriggerRef.current = triggerLaunch;
      spawnParticles();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [triggerLaunch]);

  const spawnParticles = () => {
    let spawned = 0;
    const { position, velocity, count, spread } = launchConfig;
    const qm = params.q / params.m;
    const particleColor = params.q > 0 ? new THREE.Color('#10b981') : new THREE.Color('#f59e0b');

    for (let i = 0; i < MAX_PARTICLES; i++) {
      if (data.active[i] === 0) {
        data.active[i] = 1;
        data.life[i] = params.particleLife;
        data.maxLife[i] = params.particleLife;

        // Position with slight jitter to prevent z-fighting if multiple spawn
        data.x[i] = position.x + (Math.random() - 0.5) * 0.1;
        data.y[i] = position.y + (Math.random() - 0.5) * 0.1;
        data.z[i] = position.z + (Math.random() - 0.5) * 0.1;

        // Velocity with cone spread
        const spreadVec = new THREE.Vector3(
          (Math.random() - 0.5) * spread,
          (Math.random() - 0.5) * spread,
          (Math.random() - 0.5) * spread
        );
        const finalVel = velocity.clone().add(spreadVec);
        
        data.vx[i] = finalVel.x;
        data.vy[i] = finalVel.y;
        data.vz[i] = finalVel.z;

        data.colorR[i] = particleColor.r;
        data.colorG[i] = particleColor.g;
        data.colorB[i] = particleColor.b;

        spawned++;
        if (spawned >= count) break;
      }
    }
  };

  useFrame((state, delta) => {
    if (!meshRef.current) return;

    const dt = Math.min(delta, 0.1) * params.timeScale; // Cap delta to prevent explosion on tab switch
    const { eField, bField, q, m } = params;
    const qm = q / m;

    let activeCount = 0;

    for (let i = 0; i < MAX_PARTICLES; i++) {
      if (data.active[i] === 1) {
        activeCount++;
        
        // Physics: RK4 Integration
        const x = data.x[i];
        const y = data.y[i];
        const z = data.z[i];
        const vx = data.vx[i];
        const vy = data.vy[i];
        const vz = data.vz[i];

        // k1
        const k1 = getLorentzForce(vx, vy, vz, eField.x, eField.y, eField.z, bField.x, bField.y, bField.z, qm);
        
        // k2
        const k2vx = vx + k1.ax * dt * 0.5;
        const k2vy = vy + k1.ay * dt * 0.5;
        const k2vz = vz + k1.az * dt * 0.5;
        const k2 = getLorentzForce(k2vx, k2vy, k2vz, eField.x, eField.y, eField.z, bField.x, bField.y, bField.z, qm);

        // k3
        const k3vx = vx + k2.ax * dt * 0.5;
        const k3vy = vy + k2.ay * dt * 0.5;
        const k3vz = vz + k2.az * dt * 0.5;
        const k3 = getLorentzForce(k3vx, k3vy, k3vz, eField.x, eField.y, eField.z, bField.x, bField.y, bField.z, qm);

        // k4
        const k4vx = vx + k3.ax * dt;
        const k4vy = vy + k3.ay * dt;
        const k4vz = vz + k3.az * dt;
        const k4 = getLorentzForce(k4vx, k4vy, k4vz, eField.x, eField.y, eField.z, bField.x, bField.y, bField.z, qm);

        // Update velocity
        const ax = (k1.ax + 2*k2.ax + 2*k3.ax + k4.ax) / 6;
        const ay = (k1.ay + 2*k2.ay + 2*k3.ay + k4.ay) / 6;
        const az = (k1.az + 2*k2.az + 2*k3.az + k4.az) / 6;

        data.vx[i] += ax * dt;
        data.vy[i] += ay * dt;
        data.vz[i] += az * dt;

        // Update Position
        data.x[i] += data.vx[i] * dt;
        data.y[i] += data.vy[i] * dt;
        data.z[i] += data.vz[i] * dt;

        // Update Life
        data.life[i] -= dt;

        if (data.life[i] <= 0) {
          data.active[i] = 0;
          _dummy.position.set(0, -10000, 0);
          _dummy.updateMatrix();
          meshRef.current.setMatrixAt(i, _dummy.matrix);
        } else {
          // Update Mesh Instance
          _dummy.position.set(data.x[i], data.y[i], data.z[i]);
          
          // Visual: Scale down as life fades
          const scale = Math.min(1, data.life[i] / 0.5); // Fade out last 0.5s
          _dummy.scale.set(scale, scale, scale);
          
          _dummy.updateMatrix();
          meshRef.current.setMatrixAt(i, _dummy.matrix);
          
          // Update Color
          _color.setRGB(data.colorR[i], data.colorG[i], data.colorB[i]);
          meshRef.current.setColorAt(i, _color);
        }
      }
    }

    if (activeCount > 0) {
      meshRef.current.instanceMatrix.needsUpdate = true;
      if (meshRef.current.instanceColor) meshRef.current.instanceColor.needsUpdate = true;
    }
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, MAX_PARTICLES]}>
      <sphereGeometry args={[0.15, 8, 8]} />
      <meshStandardMaterial toneMapped={false} emissiveIntensity={0.8} emissive="#ffffff" vertexColors />
    </instancedMesh>
  );
};

export default ParticleEngine;
