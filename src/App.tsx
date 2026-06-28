import { useRef, useState } from 'react';
import { Scene } from './components/Scene';
import { Controls } from './components/Controls';
import { PresetGallery } from './components/PresetGallery';
import { DEFAULT_PARAMS } from './state/params';
import type { BowlParams } from './state/params';
import { usePresets } from './hooks/usePresets';
import type { Preset } from './types/preset';

export default function App() {
  const [params, setParams] = useState<BowlParams>(DEFAULT_PARAMS);
  const [cutawayEnabled, setCutawayEnabled] = useState(false);
  const [cutawayY, setCutawayY] = useState(35);
  const captureRef = useRef<(() => string) | null>(null);
  const { presets, add, remove, exportAll, importAll } = usePresets();

  const handleSave = () => {
    const thumbnail = captureRef.current?.() ?? '';
    add({
      id: Date.now().toString(),
      params: JSON.parse(JSON.stringify(params)),
      thumbnail,
      savedAt: Date.now(),
    });
  };

  const handleLoad = (preset: Preset) => {
    setParams(JSON.parse(JSON.stringify(preset.params)));
  };

  return (
    <div style={{ display: 'flex', width: '100vw', height: '100vh', overflow: 'hidden' }}>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        <div style={{ flex: 1, minHeight: 0 }}>
          <Scene
            params={params}
            cutawayEnabled={cutawayEnabled}
            cutawayY={cutawayY}
            captureRef={captureRef}
          />
        </div>
        <PresetGallery
          presets={presets}
          onLoad={handleLoad}
          onDelete={remove}
          onSave={handleSave}
          onExport={() => exportAll(presets)}
          onImport={importAll}
        />
      </div>
      <Controls
        params={params}
        onChange={setParams}
        cutawayEnabled={cutawayEnabled}
        onCutawayToggle={() => setCutawayEnabled(e => !e)}
        cutawayY={cutawayY}
        onCutawayY={setCutawayY}
      />
    </div>
  );
}
