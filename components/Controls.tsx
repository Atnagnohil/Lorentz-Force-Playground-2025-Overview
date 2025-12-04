import React from 'react';
import { PhysicsParams, PresetName } from '../types';
import { Sliders, Zap, Anchor, Wind, RotateCcw, MousePointer2 } from 'lucide-react';

interface ControlsProps {
  params: PhysicsParams;
  setParams: React.Dispatch<React.SetStateAction<PhysicsParams>>;
  onPresetSelect: (name: PresetName) => void;
  activePreset: string;
}

const ControlGroup = ({ title, children, icon: Icon }: any) => (
  <div className="mb-4 border-l-2 border-white/10 pl-3">
    <div className="flex items-center gap-2 mb-2 text-xs font-bold text-white/60 uppercase tracking-wider">
      {Icon && <Icon size={12} />}
      {title}
    </div>
    {children}
  </div>
);

const Slider = ({ label, value, min, max, step, onChange }: any) => (
  <div className="flex items-center justify-between mb-2 text-sm">
    <span className="w-12 text-white/50">{label}</span>
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(parseFloat(e.target.value))}
      className="flex-1 mx-3 h-1 bg-white/20 rounded-lg appearance-none cursor-pointer hover:bg-white/40 accent-blue-500"
    />
    <span className="w-10 text-right font-mono text-xs">{value.toFixed(1)}</span>
  </div>
);

const Controls: React.FC<ControlsProps> = ({ params, setParams, onPresetSelect, activePreset }) => {
  const updateField = (type: 'eField' | 'bField', axis: 'x' | 'y' | 'z', val: number) => {
    setParams(prev => ({
      ...prev,
      [type]: { ...prev[type], [axis]: val }
    }));
  };

  return (
    <div className="absolute top-4 right-4 w-80 max-h-[90vh] overflow-y-auto bg-black/80 backdrop-blur-md border border-white/10 rounded-xl p-4 shadow-2xl text-white select-none z-10 transition-all duration-300">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-lg font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
          洛伦兹力实验室
        </h1>
        <div className="text-[10px] px-2 py-1 bg-white/10 rounded text-white/50">r172</div>
      </div>

      <div className="mb-6 grid grid-cols-2 gap-2">
        {Object.values(PresetName).map((preset) => (
          <button
            key={preset}
            onClick={() => onPresetSelect(preset)}
            className={`px-3 py-2 text-xs rounded transition-colors text-left truncate ${
              activePreset === preset 
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/50' 
                : 'bg-white/5 hover:bg-white/10 text-white/70'
            }`}
          >
            {preset}
          </button>
        ))}
      </div>

      <ControlGroup title="电场 (Electric Field)" icon={Zap}>
        <Slider label="Ex" value={params.eField.x} min={-10} max={10} step={0.1} onChange={(v: number) => updateField('eField', 'x', v)} />
        <Slider label="Ey" value={params.eField.y} min={-10} max={10} step={0.1} onChange={(v: number) => updateField('eField', 'y', v)} />
        <Slider label="Ez" value={params.eField.z} min={-10} max={10} step={0.1} onChange={(v: number) => updateField('eField', 'z', v)} />
      </ControlGroup>

      <ControlGroup title="磁场 (Magnetic Field)" icon={Anchor}>
        <Slider label="Bx" value={params.bField.x} min={-10} max={10} step={0.1} onChange={(v: number) => updateField('bField', 'x', v)} />
        <Slider label="By" value={params.bField.y} min={-10} max={10} step={0.1} onChange={(v: number) => updateField('bField', 'y', v)} />
        <Slider label="Bz" value={params.bField.z} min={-10} max={10} step={0.1} onChange={(v: number) => updateField('bField', 'z', v)} />
      </ControlGroup>

      <ControlGroup title="粒子属性 (Particle)" icon={Wind}>
        <Slider label="电荷 Q" value={params.q} min={-5} max={5} step={0.5} onChange={(v: number) => setParams(p => ({...p, q: v}))} />
        <Slider label="质量 M" value={params.m} min={0.1} max={5} step={0.1} onChange={(v: number) => setParams(p => ({...p, m: v}))} />
        <Slider label="寿命" value={params.particleLife} min={1} max={20} step={1} onChange={(v: number) => setParams(p => ({...p, particleLife: v}))} />
        <Slider label="速度" value={params.timeScale} min={0} max={3} step={0.1} onChange={(v: number) => setParams(p => ({...p, timeScale: v}))} />
      </ControlGroup>

      <div className="mt-4 p-3 bg-blue-500/10 border border-blue-500/20 rounded-lg text-xs text-blue-200 flex gap-2">
        <MousePointer2 size={16} />
        <p>在网格上拖拽鼠标来发射粒子（类似愤怒的小鸟）。</p>
      </div>
    </div>
  );
};

export default Controls;