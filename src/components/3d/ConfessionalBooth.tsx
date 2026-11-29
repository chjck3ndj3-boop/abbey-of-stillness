import { useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { ConfessionalStatus } from '../../types/game';

interface ConfessionalBoothProps {
  status: ConfessionalStatus;
  onEnterConfessional: () => void;
}

const STATUS_LIGHT: Record<ConfessionalStatus, { color: string; intensity: number }> = {
  available: { color: '#7bd389', intensity: 1.4 },
  in_session: { color: '#f4a261', intensity: 1.8 },
  reflection: { color: '#90be6d', intensity: 1.2 },
};

export function ConfessionalBooth({ status, onEnterConfessional }: ConfessionalBoothProps) {
  const lampRef = useRef<THREE.Mesh>(null);
  const lightInfo = STATUS_LIGHT[status];

  useFrame(({ clock }) => {
    if (!lampRef.current) return;
    const pulse = 1 + Math.sin(clock.getElapsedTime() * 2.5) * 0.12;
    lampRef.current.scale.setScalar(pulse);
  });

  return (
    <group
      position={[-5.9, 0, 1.8]}
      rotation={[0, Math.PI / 2, 0]}
      onClick={(e) => {
        e.stopPropagation();
        onEnterConfessional();
      }}
    >
      <mesh position={[0, 0.06, 0.35]} receiveShadow castShadow>
        <boxGeometry args={[1.6, 0.12, 1.1]} />
        <meshStandardMaterial color="#5c3b24" roughness={0.75} />
      </mesh>
      <mesh position={[-0.72, 1.05, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.12, 2.1, 1.2]} />
        <meshStandardMaterial color="#4a2e1b" roughness={0.8} />
      </mesh>
      <mesh position={[0.72, 1.05, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.12, 2.1, 1.2]} />
        <meshStandardMaterial color="#4a2e1b" roughness={0.8} />
      </mesh>
      <mesh position={[0, 1.05, -0.54]} castShadow receiveShadow>
        <boxGeometry args={[1.56, 2.1, 0.12]} />
        <meshStandardMaterial color="#4a2e1b" roughness={0.8} />
      </mesh>
      <mesh position={[0, 2.14, -0.05]} castShadow>
        <boxGeometry args={[1.7, 0.12, 1.35]} />
        <meshStandardMaterial color="#3b2314" roughness={0.75} />
      </mesh>
      <mesh position={[0, 1.1, 0.02]}>
        <boxGeometry args={[0.55, 0.7, 0.06]} />
        <meshStandardMaterial color="#7a5233" roughness={0.65} />
      </mesh>
      <mesh ref={lampRef} position={[0, 2.28, 0.1]}>
        <sphereGeometry args={[0.08, 12, 12]} />
        <meshStandardMaterial
          color={lightInfo.color}
          emissive={lightInfo.color}
          emissiveIntensity={lightInfo.intensity}
        />
      </mesh>
    </group>
  );
}
