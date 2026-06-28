import { useState, useCallback } from 'react';
import type { Preset } from '../types/preset';

const KEY = 'dizzy-bowl-presets';

function load(): Preset[] {
  try { return JSON.parse(localStorage.getItem(KEY) ?? '[]'); }
  catch { return []; }
}

function persist(presets: Preset[]) {
  localStorage.setItem(KEY, JSON.stringify(presets));
}

export function usePresets() {
  const [presets, setPresets] = useState<Preset[]>(load);

  const add = useCallback((preset: Preset) => {
    setPresets(prev => { const next = [...prev, preset]; persist(next); return next; });
  }, []);

  const remove = useCallback((id: string) => {
    setPresets(prev => { const next = prev.filter(p => p.id !== id); persist(next); return next; });
  }, []);

  const exportAll = useCallback((all: Preset[]) => {
    const blob = new Blob([JSON.stringify(all, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    Object.assign(document.createElement('a'), { href: url, download: 'bowl-presets.json' }).click();
    URL.revokeObjectURL(url);
  }, []);

  const importAll = useCallback((file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const imported: Preset[] = JSON.parse(e.target?.result as string);
        if (!Array.isArray(imported)) throw new Error('not an array');
        setPresets(prev => {
          const existingIds = new Set(prev.map(p => p.id));
          const newOnes = imported.filter(p => p.id && p.params && !existingIds.has(p.id));
          const next = [...prev, ...newOnes];
          persist(next);
          return next;
        });
      } catch {
        alert('Could not parse preset file.');
      }
    };
    reader.readAsText(file);
  }, []);

  return { presets, add, remove, exportAll, importAll };
}
