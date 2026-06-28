import { useMemo } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { buildBowlGeometry } from '../geometry/revolve';
import { computeProfile } from '../geometry/profile';
import { computeEdges } from '../utils/stripeEdges';
import { layersToVec3Array } from '../utils/palette';
import type { BowlParams } from '../state/params';

import vertSrc from '../shaders/colorField.vert.glsl?raw';
import fragSrc from '../shaders/colorField.frag.glsl?raw';

interface BowlProps {
  params: BowlParams;
  cutawayEnabled: boolean;
  cutawayY: number;
}

const MAX_LAYERS = 32;

function padEdges(edges: number[]): Float32Array {
  const a = new Float32Array(MAX_LAYERS);
  edges.forEach((v, i) => { if (i < MAX_LAYERS) a[i] = v; });
  return a;
}

function padColors(colors: THREE.Vector3[]): THREE.Vector3[] {
  const out: THREE.Vector3[] = [];
  for (let i = 0; i < MAX_LAYERS; i++) {
    out.push(colors[i] ?? new THREE.Vector3(0.1, 0.08, 0.06));
  }
  return out;
}

export function Bowl({ params, cutawayEnabled, cutawayY }: BowlProps) {
  const geometry = useMemo(() => {
    return buildBowlGeometry(computeProfile(params));
  }, [params.baseRadius, params.coneAngleDeg, params.blankHeight]); // eslint-disable-line react-hooks/exhaustive-deps

  const material = useMemo(() => {
    const sliceThickness = params.blankHeight / Math.max(1, params.sliceCount);
    const edges = computeEdges(params.layers);
    const colors = layersToVec3Array(params.layers.map(l => l.color));

    return new THREE.ShaderMaterial({
      vertexShader: vertSrc,
      fragmentShader: fragSrc,
      side: THREE.DoubleSide,
      uniforms: {
        uSliceThickness:  { value: sliceThickness },
        uTwistPerSlice:   { value: (params.twistTotalDeg * Math.PI / 180) / Math.max(1, params.sliceCount) },
        uY0:              { value: 0 },
        uLayerCount:      { value: params.layers.length },
        uEdges:           { value: padEdges(edges) },
        uColors:          { value: padColors(colors) },
        uCutawayEnabled:  { value: false },
        uCutawayY:        { value: 35 },
        uROuterMax:       { value: params.baseRadius + params.blankHeight * Math.tan(params.coneAngleDeg * Math.PI / 180) },
        uLayerHalfWidth:  { value: edges[edges.length - 1] },
      },
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useFrame(() => {
    const u = material.uniforms;
    const n = Math.max(1, params.sliceCount);
    const sliceThickness = params.blankHeight / n;
    const edges = computeEdges(params.layers);
    const colors = layersToVec3Array(params.layers.map(l => l.color));

    u.uSliceThickness.value  = sliceThickness;
    u.uTwistPerSlice.value   = (params.twistTotalDeg * Math.PI / 180) / n;
    u.uY0.value              = 0;
    u.uLayerCount.value      = params.layers.length;
    u.uEdges.value           = padEdges(edges);
    u.uColors.value          = padColors(colors);
    u.uCutawayEnabled.value  = cutawayEnabled;
    u.uCutawayY.value        = cutawayY;
    u.uROuterMax.value       = params.baseRadius + params.blankHeight * Math.tan(params.coneAngleDeg * Math.PI / 180);
    u.uLayerHalfWidth.value  = edges[edges.length - 1];
  });

  return <mesh geometry={geometry} material={material} />;
}
