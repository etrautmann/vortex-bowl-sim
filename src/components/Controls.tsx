import type { CSSProperties, ReactNode } from 'react';
import type { BowlParams, Layer } from '../state/params';
import { CrossSection } from './CrossSection';

interface ControlsProps {
  params: BowlParams;
  onChange: (p: BowlParams) => void;
  cutawayEnabled: boolean;
  onCutawayToggle: () => void;
  cutawayY: number;
  onCutawayY: (y: number) => void;
}

const lbl: CSSProperties = {
  color: '#999', fontSize: 11, textTransform: 'uppercase', letterSpacing: 1,
};

const dividerStyle: CSSProperties = {
  ...lbl,
  borderTop: '1px solid #252535',
  paddingTop: 13,
  marginTop: 6,
  display: 'block',
};

function SliderRow({ label, min, max, step, value, onChange, unit = '' }: {
  label: string; min: number; max: number; step: number;
  value: number; onChange: (v: number) => void; unit?: string;
}) {
  return (
    <div style={{ marginBottom: 11 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 3 }}>
        <span style={lbl}>{label}</span>
        <span style={{ color: '#ccc', fontSize: 12 }}>{value.toFixed(step < 1 ? 1 : 0)}{unit}</span>
      </div>
      <input type="range" min={min} max={max} step={step} value={value}
        onChange={e => onChange(Number(e.target.value))}
        style={{ width: '100%', accentColor: '#7b68ee' }} />
    </div>
  );
}

function Btn({ children, onClick, active }: { children: ReactNode; onClick: () => void; active?: boolean }) {
  return (
    <button onClick={onClick} style={{
      background: active ? '#7b68ee' : '#2e2e48',
      color: active ? '#fff' : '#ccc',
      border: '1px solid ' + (active ? '#7b68ee' : '#444'),
      borderRadius: 4, padding: '3px 10px', cursor: 'pointer', fontSize: 12,
    }}>{children}</button>
  );
}

function Swatch({ color, onChange }: { color: string; onChange: (c: string) => void }) {
  return (
    <label style={{ position: 'relative', width: 26, height: 26, cursor: 'pointer', display: 'block', flexShrink: 0 }}>
      <div style={{
        width: 26, height: 26, background: color, borderRadius: 3,
        border: '1px solid rgba(255,255,255,0.12)', pointerEvents: 'none',
      }} />
      <input type="color" value={color} onChange={e => onChange(e.target.value)}
        style={{ position: 'absolute', inset: 0, opacity: 0, width: '100%', height: '100%', cursor: 'pointer' }} />
    </label>
  );
}

// Proportional thickness bar with draggable dividers
function LayerThicknessBar({ layers, onChange }: { layers: Layer[]; onChange: (ls: Layer[]) => void }) {
  const W = 268;
  const H = 32;
  const MIN_MM = 0.5;
  const total = layers.reduce((s, l) => s + l.thickness, 0);
  if (total <= 0 || layers.length === 0) return null;

  const handleMouseDown = (divIdx: number, e: React.MouseEvent) => {
    e.preventDefault();
    const startX = e.clientX;
    const startLeft = layers[divIdx].thickness;
    const startRight = layers[divIdx + 1].thickness;
    const mmPerPx = total / W;

    const onMove = (ev: MouseEvent) => {
      const raw = (ev.clientX - startX) * mmPerPx;
      // Clamp so neither side goes below MIN_MM
      const delta = Math.max(MIN_MM - startLeft, Math.min(startRight - MIN_MM, raw));
      onChange(layers.map((l, i) => {
        if (i === divIdx)     return { ...l, thickness: Math.round((startLeft  + delta) * 10) / 10 };
        if (i === divIdx + 1) return { ...l, thickness: Math.round((startRight - delta) * 10) / 10 };
        return l;
      }));
    };
    const onUp = () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  };

  // Compute segment positions
  let cum = 0;
  const segments = layers.map(l => {
    const x = (cum / total) * W;
    const w = (l.thickness / total) * W;
    cum += l.thickness;
    return { x, w, color: l.color };
  });

  // Divider x-positions (between adjacent segments)
  const dividers = segments.slice(0, -1).map((s, i) => s.x + s.w);

  return (
    <div style={{ position: 'relative', width: W, height: H, marginBottom: 10, flexShrink: 0, userSelect: 'none' }}>
      {/* Colored segments */}
      <div style={{ position: 'absolute', inset: 0, borderRadius: 4, overflow: 'hidden' }}>
        {segments.map((s, i) => (
          <div key={i} style={{
            position: 'absolute', top: 0, left: s.x, width: s.w, height: H,
            background: s.color,
          }} />
        ))}
      </div>

      {/* Draggable dividers */}
      {dividers.map((px, i) => (
        <div key={i}
          onMouseDown={e => handleMouseDown(i, e)}
          style={{
            position: 'absolute', top: 0,
            left: px - 5, width: 10, height: H,
            cursor: 'ew-resize', zIndex: 2,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}
        >
          <div style={{
            width: 2, height: H,
            background: 'rgba(0,0,0,0.55)',
            pointerEvents: 'none',
          }} />
        </div>
      ))}
    </div>
  );
}

function LayerRow({ layer, index, total, onChange, onRemove, onMove }: {
  layer: Layer; index: number; total: number;
  onChange: (l: Layer) => void; onRemove: () => void; onMove: (dir: -1 | 1) => void;
}) {
  return (
    <div style={{
      display: 'flex', gap: 5, alignItems: 'center',
      padding: '5px 0', borderBottom: '1px solid #1e1e2e',
    }}>
      <Swatch color={layer.color} onChange={c => onChange({ ...layer, color: c })} />
      <div style={{ marginLeft: 'auto', display: 'flex', gap: 2 }}>
        <Btn onClick={() => onMove(-1)}>↑</Btn>
        <Btn onClick={() => onMove(1)}>↓</Btn>
        <Btn onClick={onRemove}>✕</Btn>
      </div>
    </div>
  );
}

export function Controls({
  params, onChange,
  cutawayEnabled, onCutawayToggle,
  cutawayY, onCutawayY,
}: ControlsProps) {
  const updateLayer = (i: number, l: Layer) => {
    const layers = [...params.layers]; layers[i] = l;
    onChange({ ...params, layers });
  };
  const addLayer = () =>
    onChange({ ...params, layers: [...params.layers, { color: '#888888', thickness: 5 }] });
  const removeLayer = (i: number) =>
    onChange({ ...params, layers: params.layers.filter((_, idx) => idx !== i) });
  const moveLayer = (i: number, dir: -1 | 1) => {
    const layers = [...params.layers];
    const j = i + dir;
    if (j < 0 || j >= layers.length) return;
    [layers[i], layers[j]] = [layers[j], layers[i]];
    onChange({ ...params, layers });
  };

  const totalH = params.layers.reduce((s, l) => s + l.thickness, 0);

  return (
    <div style={{
      width: 300,
      background: '#12121e',
      borderLeft: '1px solid #252535',
      padding: '18px 16px',
      overflowY: 'auto',
      display: 'flex',
      flexDirection: 'column',
      fontFamily: 'system-ui, sans-serif',
    }}>
      <h2 style={{ color: '#eee', margin: '0 0 13px', fontSize: 16, fontWeight: 600 }}>
        Vortex Bowl
      </h2>

      <CrossSection layers={params.layers} width={268} height={46} />

      <span style={dividerStyle}>Shape</span>
      <SliderRow label="Base radius" min={5} max={60} step={1}
        value={params.baseRadius} unit=" mm"
        onChange={v => onChange({ ...params, baseRadius: v })} />
      <SliderRow label="Wall angle" min={5} max={65} step={1}
        value={params.coneAngleDeg} unit="°"
        onChange={v => onChange({ ...params, coneAngleDeg: v })} />
      <SliderRow label="Height" min={20} max={150} step={1}
        value={params.blankHeight} unit=" mm"
        onChange={v => onChange({ ...params, blankHeight: v })} />

      <span style={dividerStyle}>Twist</span>
      <SliderRow label="Total twist" min={0} max={720} step={5}
        value={params.twistTotalDeg} unit="°"
        onChange={v => onChange({ ...params, twistTotalDeg: v })} />
      <SliderRow label="Slices" min={8} max={64} step={1}
        value={params.sliceCount}
        onChange={v => onChange({ ...params, sliceCount: v })} />

      <span style={dividerStyle}>Cutaway</span>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
        <span style={lbl}>Show cross-section</span>
        <Btn onClick={onCutawayToggle} active={cutawayEnabled}>
          {cutawayEnabled ? 'On' : 'Off'}
        </Btn>
      </div>
      {cutawayEnabled && (
        <SliderRow label="Cut height" min={0} max={params.blankHeight} step={1}
          value={cutawayY} unit=" mm" onChange={onCutawayY} />
      )}

      <div style={{ ...dividerStyle, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span>Layers (center → outward)</span>
        <Btn onClick={() => onChange({ ...params, layers: [...params.layers].reverse() })}>
          Reverse
        </Btn>
      </div>

      {/* Proportional thickness bar */}
      <LayerThicknessBar
        layers={params.layers}
        onChange={layers => onChange({ ...params, layers })}
      />
      <div style={{ color: '#555', fontSize: 10, marginBottom: 8, textAlign: 'right' }}>
        drag dividers · H = {totalH.toFixed(1)} mm half-width
      </div>

      {/* Layer color + order rows */}
      {params.layers.map((layer, i) => (
        <LayerRow key={i} layer={layer} index={i} total={params.layers.length}
          onChange={l => updateLayer(i, l)}
          onRemove={() => removeLayer(i)}
          onMove={dir => moveLayer(i, dir)} />
      ))}

      <button onClick={addLayer} style={{
        marginTop: 10, width: '100%',
        background: '#1e1e30', color: '#777',
        border: '1px dashed #444', borderRadius: 4,
        padding: '6px', cursor: 'pointer', fontSize: 13,
      }}>
        + Add layer
      </button>
    </div>
  );
}
