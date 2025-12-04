import React, { useRef, useState, useMemo } from 'react';
import { useThree, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { PhysicsParams } from '../types';

interface LauncherProps {
  onShoot: (pos: THREE.Vector3, vel: THREE.Vector3) => void;
  params: PhysicsParams;
}

const Launcher: React.FC<LauncherProps> = ({ onShoot, params }) => {
  const { camera, raycaster, scene } = useThree();
  const [isDragging, setIsDragging] = useState(false);
  const [startPoint, setStartPoint] = useState<THREE.Vector3 | null>(null);
  const [currentPoint, setCurrentPoint] = useState<THREE.Vector3 | null>(null);
  
  const planeRef = useRef<THREE.Mesh>(null);
  const lineGeometryRef = useRef<THREE.BufferGeometry>(null);

  // Helper plane for raycasting (invisible)
  const planeGeo = useMemo(() => new THREE.PlaneGeometry(100, 100), []);

  const handlePointerDown = (e: any) => {
    // Only trigger if clicking on the specific floor plane or empty space, 
    // usually handled by raycasting against a floor mesh
    e.stopPropagation();
    if (e.button !== 0) return; // Only left click

    const point = e.point.clone();
    // Lift point slightly above floor
    point.y = 1; 
    setStartPoint(point);
    setCurrentPoint(point);
    setIsDragging(true);
  };

  const handlePointerMove = (e: any) => {
    if (!isDragging || !startPoint) return;
    const point = e.point.clone();
    point.y = 1;
    setCurrentPoint(point);
  };

  const handlePointerUp = (e: any) => {
    if (!isDragging || !startPoint || !currentPoint) return;
    
    // Calculate velocity based on drag distance
    // Pull back = shoot forward
    const dragVector = startPoint.clone().sub(currentPoint);
    
    // Multiplier for power
    const velocity = dragVector.multiplyScalar(3.0); 
    
    // Clamp max velocity if needed, but let's keep it fun
    
    onShoot(startPoint, velocity);

    setIsDragging(false);
    setStartPoint(null);
    setCurrentPoint(null);
  };

  // Trajectory Prediction
  useFrame(() => {
    if (isDragging && startPoint && currentPoint && lineGeometryRef.current) {
      const dragVector = startPoint.clone().sub(currentPoint);
      const velocity = dragVector.multiplyScalar(3.0);
      
      const points = [];
      let simPos = startPoint.clone();
      let simVel = velocity.clone();
      
      const dt = 0.05;
      const steps = 40;
      const qm = params.q / params.m;

      for(let i=0; i<steps; i++) {
        points.push(simPos.clone());
        
        // Simple Euler for preview is fast enough
        // F = q(E + v x B)
        const vCrossB = simVel.clone().cross(new THREE.Vector3(params.bField.x, params.bField.y, params.bField.z));
        const E = new THREE.Vector3(params.eField.x, params.eField.y, params.eField.z);
        const acc = E.add(vCrossB).multiplyScalar(qm);
        
        simVel.add(acc.multiplyScalar(dt));
        simPos.add(simVel.clone().multiplyScalar(dt));
      }

      lineGeometryRef.current.setFromPoints(points);
    }
  });

  return (
    <group>
      {/* Invisible interaction plane */}
      <mesh 
        rotation={[-Math.PI / 2, 0, 0]} 
        position={[0, 0.1, 0]} 
        visible={false}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp} // Safety cancel
      >
        <planeGeometry args={[100, 100]} />
        <meshBasicMaterial color="red" />
      </mesh>

      {/* Visuals for Dragging */}
      {isDragging && startPoint && currentPoint && (
        <>
          {/* The "Slingshot" line */}
          <line>
            <bufferGeometry>
              <float32BufferAttribute attach="attributes-position" count={2} array={new Float32Array([
                startPoint.x, startPoint.y, startPoint.z,
                currentPoint.x, currentPoint.y, currentPoint.z
              ])} itemSize={3} />
            </bufferGeometry>
            <lineBasicMaterial color="white" opacity={0.5} transparent />
          </line>

          {/* The Predicted Trajectory */}
          <line>
            <bufferGeometry ref={lineGeometryRef} />
            <lineBasicMaterial color="#ffff00" linewidth={2} />
          </line>
          
          {/* Start Marker */}
          <mesh position={startPoint} rotation={[-Math.PI/2, 0, 0]}>
            <ringGeometry args={[0.3, 0.4, 32]} />
            <meshBasicMaterial color="#10b981" />
          </mesh>

          {/* Current Drag Marker */}
          <mesh position={currentPoint}>
            <sphereGeometry args={[0.2]} />
            <meshBasicMaterial color="#ef4444" />
          </mesh>
        </>
      )}
    </group>
  );
};

export default Launcher;