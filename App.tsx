import React, { useState, useCallback } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Grid, Stars } from '@react-three/drei';
import * as THREE from 'three';
import ParticleEngine from './components/ParticleEngine';
import FieldArrows from './components/FieldVisualizer';
import Launcher from './components/Launcher';
import Controls from './components/Controls';
import { PhysicsParams, PresetName } from './types';
import { DEFAULT_PARAMS } from './constants';

const App: React.FC = () => {
  const [params, setParams] = useState<PhysicsParams>(DEFAULT_PARAMS);
  const [activePreset, setActivePreset] = useState<string>('Default');
  
  // State for launching
  const [launchTrigger, setLaunchTrigger] = useState(0);
  const [launchConfig, setLaunchConfig] = useState({
    position: new THREE.Vector3(0, 0, 0),
    velocity: new THREE.Vector3(0, 0, 0),
    count: 20, // Particles per shot
    spread: 1.0
  });

  const handleShoot = useCallback((pos: THREE.Vector3, vel: THREE.Vector3) => {
    setLaunchConfig({
      position: pos,
      velocity: vel,
      count: 20, // Burst size
      spread: 0.5 // Random spread in velocity cone
    });
    setLaunchTrigger(prev => prev + 1);
  }, []);

  const loadPreset = (name: PresetName) => {
    setActivePreset(name);
    let newParams = { ...DEFAULT_PARAMS };
    
    switch (name) {
      case PresetName.CYCLOTRON:
        newParams.eField = { x: 0, y: 0, z: 0 };
        newParams.bField = { x: 0, y: 2, z: 0 };
        // User needs to shoot perpendicular to B
        break;
      case PresetName.VELOCITY_SELECTOR:
        // E along X, B along Y. v = E/B should go straight along Z
        newParams.eField = { x: 2, y: 0, z: 0 };
        newParams.bField = { x: 0, y: 1, z: 0 };
        newParams.q = 1;
        break;
      case PresetName.EXB_DRIFT:
        newParams.eField = { x: 0, y: 0, z: 1 };
        newParams.bField = { x: 0, y: 2, z: 0 };
        break;
      case PresetName.HELICAL:
        newParams.eField = { x: 0, y: 0.5, z: 0 }; // Slight push up
        newParams.bField = { x: 0, y: 3, z: 0 };
        break;
      case PresetName.MAGNETIC_MIRROR:
        // Non-uniform B field is hard to simulate with global sliders.
        // We simulate a strong B field and user shoots at angle
        newParams.eField = { x: 0, y: 0, z: 0 };
        newParams.bField = { x: 0, y: 5, z: 0 };
        break;
      case PresetName.CHAOS:
        newParams.eField = { x: Math.sin(Date.now()), y: 0, z: Math.cos(Date.now()) };
        newParams.bField = { x: 1, y: 1, z: 1 };
        break;
    }
    setParams(newParams);
  };

  return (
    <div className="w-full h-screen relative bg-gray-900">
      <Canvas
        camera={{ position: [15, 15, 15], fov: 45 }}
        gl={{ antialias: false, toneMapping: THREE.ReinhardToneMapping }}
        dpr={[1, 2]} // Optimization for high DPI screens
      >
        <color attach="background" args={['#050505']} />
        
        {/* Environment */}
        <ambientLight intensity={0.2} />
        <pointLight position={[10, 10, 10]} intensity={0.5} />
        <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
        
        {/* Grid and Helpers */}
        <Grid infiniteGrid fadeDistance={50} sectionColor="#4f4f4f" cellColor="#222" />
        <axesHelper args={[5]} />
        
        {/* Core Components */}
        <FieldArrows params={params} />
        <ParticleEngine 
          params={params} 
          triggerLaunch={launchTrigger}
          launchConfig={launchConfig}
        />
        <Launcher onShoot={handleShoot} params={params} />

        <OrbitControls makeDefault />
      </Canvas>

      {/* HUD Layer */}
      <Controls 
        params={params} 
        setParams={setParams} 
        onPresetSelect={loadPreset}
        activePreset={activePreset}
      />

      <div className="absolute bottom-4 left-4 text-white/30 text-xs font-mono select-none pointer-events-none">
        <p>洛伦兹力公式: F = q(E + v × B)</p>
        <p>解算器: RK4 积分 (Runge-Kutta 4)</p>
        <p>粒子系统: InstancedMesh (GPU 加速)</p>
      </div>
    </div>
  );
};

export default App;