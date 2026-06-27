import { useEffect, useRef } from 'react';
import type { Layer } from '../state/params';
import { computeEdges, layerIndexAt } from '../utils/stripeEdges';

interface CrossSectionProps {
  layers: Layer[];
  width?: number;
  height?: number;
}

export function CrossSection({ layers, width = 300, height = 60 }: CrossSectionProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const edges = computeEdges(layers);
    const H = edges[edges.length - 1];
    if (H <= 0) return;

    const pixelsPerMm = (width / 2) / H;
    ctx.clearRect(0, 0, width, height);

    for (let px = 0; px < width; px++) {
      const absD = Math.abs((px - width / 2) / pixelsPerMm);
      const idx = layerIndexAt(absD, edges);
      // Outside the laminate: show outermost layer (matches shader fallback)
      ctx.fillStyle = idx >= 0 ? layers[idx].color : (layers[layers.length - 1]?.color ?? '#1a1a1a');
      ctx.fillRect(px, 0, 1, height);
    }

    // Center line
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(width / 2, 0);
    ctx.lineTo(width / 2, height);
    ctx.stroke();
    ctx.setLineDash([]);
  }, [layers, width, height]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      <span style={{ color: '#aaa', fontSize: 11, textTransform: 'uppercase', letterSpacing: 1 }}>
        Stripe cross-section
      </span>
      <canvas
        ref={canvasRef}
        width={width}
        height={height}
        style={{ borderRadius: 4, border: '1px solid #333' }}
      />
    </div>
  );
}
