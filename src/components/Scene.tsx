import { useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { Bowl } from './Bowl';
import type { BowlParams } from '../state/params';

interface SceneProps {
  params: BowlParams;
  cutawayEnabled: boolean;
  cutawayY: number;
  captureRef: React.MutableRefObject<(() => string) | null>;
}

function CaptureHelper({ captureRef }: { captureRef: React.MutableRefObject<(() => string) | null> }) {
  const { gl, scene } = useThree();

  useEffect(() => {
    captureRef.current = () => {
      const SIZE = 128;

      // Top-down camera looking straight down at the bowl center
      const cam = new THREE.PerspectiveCamera(45, 1, 1, 2000);
      cam.position.set(0, 400, 0.01);
      cam.lookAt(new THREE.Vector3(0, 37.5, 0));
      cam.up.set(1, 0, 0);

      const rt = new THREE.WebGLRenderTarget(SIZE, SIZE);
      const prevClear = new THREE.Color();
      gl.getClearColor(prevClear);
      const prevAlpha = gl.getClearAlpha();

      gl.setClearColor('#1a1a2e', 1);
      gl.setRenderTarget(rt);
      gl.clear();
      gl.render(scene, cam);
      gl.setRenderTarget(null);
      gl.setClearColor(prevClear, prevAlpha);

      // Read pixels from render target (WebGL is bottom-to-top; flip on copy)
      const pixels = new Uint8Array(SIZE * SIZE * 4);
      gl.readRenderTargetPixels(rt, 0, 0, SIZE, SIZE, pixels);
      rt.dispose();

      const canvas = document.createElement('canvas');
      canvas.width = SIZE;
      canvas.height = SIZE;
      const ctx = canvas.getContext('2d')!;
      const imageData = ctx.createImageData(SIZE, SIZE);
      for (let y = 0; y < SIZE; y++) {
        const srcRow = (SIZE - 1 - y) * SIZE;
        const dstRow = y * SIZE;
        for (let x = 0; x < SIZE; x++) {
          imageData.data.set(
            pixels.subarray((srcRow + x) * 4, (srcRow + x) * 4 + 4),
            (dstRow + x) * 4,
          );
        }
      }
      ctx.putImageData(imageData, 0, 0);
      return canvas.toDataURL('image/jpeg', 0.85);
    };
    return () => { captureRef.current = null; };
  }, [gl, scene, captureRef]);

  return null;
}

export function Scene({ params, cutawayEnabled, cutawayY, captureRef }: SceneProps) {
  return (
    <Canvas
      gl={{ antialias: true }}
      camera={{ position: [120, 80, 200], fov: 40, near: 1, far: 2000 }}
      style={{ width: '100%', height: '100%', background: '#1a1a2e' }}
    >
      <ambientLight intensity={0.4} />
      <directionalLight position={[100, 200, 150]} intensity={1.2} />
      <directionalLight position={[-80, 100, -100]} intensity={0.5} />
      <pointLight position={[0, 150, 0]} intensity={0.3} />

      <Bowl params={params} cutawayEnabled={cutawayEnabled} cutawayY={cutawayY} />

      <CaptureHelper captureRef={captureRef} />

      <OrbitControls
        enableDamping
        dampingFactor={0.08}
        minDistance={80}
        maxDistance={600}
        target={[0, 35, 0]}
      />
    </Canvas>
  );
}
