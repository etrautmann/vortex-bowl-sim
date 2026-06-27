import { useState } from 'react';
import { Scene } from './components/Scene';
import { Controls } from './components/Controls';
import { DEFAULT_PARAMS } from './state/params';
import type { BowlParams } from './state/params';

export default function App() {
  const [params, setParams] = useState<BowlParams>(DEFAULT_PARAMS);
  const [cutawayEnabled, setCutawayEnabled] = useState(false);
  const [cutawayY, setCutawayY] = useState(35);

  return (
    <div style={{ display: 'flex', width: '100vw', height: '100vh', overflow: 'hidden' }}>
      <div style={{ flex: 1 }}>
        <Scene
          params={params}
          cutawayEnabled={cutawayEnabled}
          cutawayY={cutawayY}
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
