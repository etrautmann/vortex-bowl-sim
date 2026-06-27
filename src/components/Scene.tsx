import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { Bowl } from './Bowl';
import type { BowlParams } from '../state/params';

interface SceneProps {
  params: BowlParams;
  cutawayEnabled: boolean;
  cutawayY: number;
}

export function Scene({ params, cutawayEnabled, cutawayY }: SceneProps) {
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
