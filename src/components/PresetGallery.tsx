import type { Preset } from '../types/preset';

interface Props {
  presets: Preset[];
  onLoad: (preset: Preset) => void;
  onDelete: (id: string) => void;
  onSave: () => void;
  onExport: () => void;
  onImport: (file: File) => void;
}

export function PresetGallery({ presets, onLoad, onDelete, onSave, onExport, onImport }: Props) {
  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: 8,
      padding: '0 12px',
      background: '#0d0d1a',
      borderTop: '1px solid #252535',
      height: 84,
      flexShrink: 0,
      overflowX: 'auto',
      fontFamily: 'system-ui, sans-serif',
    }}>
      <button
        onClick={onSave}
        title="Save current state as preset"
        style={{
          flexShrink: 0,
          width: 64, height: 64,
          background: '#1a1a2e', color: '#666',
          border: '1px dashed #444', borderRadius: 8,
          cursor: 'pointer', fontSize: 26, lineHeight: 1,
        }}
      >+</button>

      {presets.map(p => (
        <div key={p.id} style={{ position: 'relative', flexShrink: 0 }}>
          <img
            src={p.thumbnail}
            onClick={() => onLoad(p)}
            title={`Saved ${new Date(p.savedAt).toLocaleString()}\nClick to restore`}
            style={{
              display: 'block',
              width: 64, height: 64, borderRadius: 8,
              objectFit: 'cover',
              border: '1px solid #3a3a5a',
              cursor: 'pointer',
            }}
          />
          <button
            onClick={() => onDelete(p.id)}
            title="Delete preset"
            style={{
              position: 'absolute', top: -5, right: -5,
              width: 17, height: 17, padding: 0,
              borderRadius: '50%',
              background: '#252535', color: '#888',
              border: '1px solid #444',
              cursor: 'pointer', fontSize: 9, lineHeight: '17px',
            }}
          >✕</button>
        </div>
      ))}

      {presets.length > 0 && (
        <button
          onClick={onExport}
          title="Export all presets as JSON"
          style={{
            flexShrink: 0, marginLeft: 4,
            background: 'transparent', color: '#555',
            border: '1px solid #2e2e48', borderRadius: 6,
            padding: '4px 10px', cursor: 'pointer', fontSize: 11,
            fontFamily: 'system-ui, sans-serif',
          }}
        >Export</button>
      )}

      <label
        title="Import presets from JSON"
        style={{
          flexShrink: 0, marginLeft: presets.length > 0 ? 0 : 4,
          background: 'transparent', color: '#555',
          border: '1px solid #2e2e48', borderRadius: 6,
          padding: '4px 10px', cursor: 'pointer', fontSize: 11,
          fontFamily: 'system-ui, sans-serif',
          whiteSpace: 'nowrap',
        }}
      >
        Import
        <input
          type="file"
          accept=".json,application/json"
          style={{ display: 'none' }}
          onChange={e => {
            const file = e.target.files?.[0];
            if (file) { onImport(file); e.target.value = ''; }
          }}
        />
      </label>
    </div>
  );
}
