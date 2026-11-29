import { useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { LightingMood } from '../../types/game';

interface ChurchSceneProps {
  mood?: LightingMood;
}

const MOOD_CONFIG: Record<
  LightingMood,
  {
    bgColor: string;
    fogColor: string;
    ambientIntensity: number;
    ambientColor: string;
    sunColor: string;
    sunIntensity: number;
    sunPosition: [number, number, number];
    windowEmissive: string;
    windowIntensity: number;
    vaultColor: string;
  }
> = {
  morning: {
    bgColor: '#e7edf4',
    fogColor: '#e7edf4',
    ambientIntensity: 0.72,
    ambientColor: '#fff8eb',
    sunColor: '#fff1d0',
    sunIntensity: 1.65,
    sunPosition: [9, 13, 7],
    windowEmissive: '#93c5fd',
    windowIntensity: 0.9,
    vaultColor: '#d9d0c1',
  },
  sunset: {
    bgColor: '#38222a',
    fogColor: '#38222a',
    ambientIntensity: 0.58,
    ambientColor: '#ffd2a6',
    sunColor: '#ff944d',
    sunIntensity: 1.85,
    sunPosition: [-10, 8, 5],
    windowEmissive: '#fb923c',
    windowIntensity: 1.15,
    vaultColor: '#c7b5a3',
  },
  night: {
    bgColor: '#0f1522',
    fogColor: '#0f1522',
    ambientIntensity: 0.3,
    ambientColor: '#6b82b8',
    sunColor: '#7b9acc',
    sunIntensity: 0.45,
    sunPosition: [6, 11, -6],
    windowEmissive: '#2b3d66',
    windowIntensity: 0.35,
    vaultColor: '#8f877b',
  },
};

function PewSide({ xOffset }: { xOffset: number }) {
  return (
    <group position={[xOffset, 0, 0]}>
      <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.4, 0.08, 0.48]} />
        <meshStandardMaterial color="#5c361e" roughness={0.72} />
      </mesh>
      <mesh position={[0, 0.92, 0.21]} castShadow receiveShadow>
        <boxGeometry args={[3.4, 0.9, 0.07]} />
        <meshStandardMaterial color="#5c361e" roughness={0.72} />
      </mesh>
      <mesh position={[0, 1.38, 0.21]} castShadow>
        <boxGeometry args={[3.46, 0.06, 0.11]} />
        <meshStandardMaterial color="#422614" roughness={0.68} />
      </mesh>
      <mesh position={[0, 0.14, -0.36]} receiveShadow>
        <boxGeometry args={[3.35, 0.06, 0.22]} />
        <meshStandardMaterial color="#472916" roughness={0.8} />
      </mesh>
      <mesh position={[-1.55, 0.45, 0.02]} castShadow>
        <boxGeometry args={[0.12, 0.9, 0.5]} />
        <meshStandardMaterial color="#422614" roughness={0.8} />
      </mesh>
      <mesh position={[1.55, 0.45, 0.02]} castShadow>
        <boxGeometry args={[0.12, 0.9, 0.5]} />
        <meshStandardMaterial color="#422614" roughness={0.8} />
      </mesh>
    </group>
  );
}

function EuropeanPewRow({ zPos }: { zPos: number }) {
  return (
    <group position={[0, 0, zPos]}>
      <PewSide xOffset={-3.3} />
      <PewSide xOffset={3.3} />
    </group>
  );
}

function GothicWindow({
  position,
  rotationY = 0,
  emissive,
  emissiveIntensity,
}: {
  position: [number, number, number];
  rotationY?: number;
  emissive: string;
  emissiveIntensity: number;
}) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 0.35, -0.02]}>
        <boxGeometry args={[1.68, 4.9, 0.22]} />
        <meshStandardMaterial color="#b9b0a2" roughness={0.88} />
      </mesh>
      <mesh position={[0, 0, 0.03]}>
        <boxGeometry args={[1.38, 3.8, 0.18]} />
        <meshStandardMaterial
          color={emissive}
          emissive={emissive}
          emissiveIntensity={emissiveIntensity}
          roughness={0.22}
        />
      </mesh>
      <mesh position={[0, 2.25, 0.03]} rotation={[0, 0, Math.PI / 4]}>
        <boxGeometry args={[0.98, 0.98, 0.18]} />
        <meshStandardMaterial
          color={emissive}
          emissive={emissive}
          emissiveIntensity={emissiveIntensity}
          roughness={0.22}
        />
      </mesh>
      <mesh position={[0, 0.3, 0.13]}>
        <boxGeometry args={[0.07, 4.4, 0.05]} />
        <meshStandardMaterial color="#9e9587" roughness={0.8} />
      </mesh>
    </group>
  );
}

function StonePillarWithArch({ z }: { z: number }) {
  return (
    <group position={[0, 0, z]}>
      <group position={[-5.6, 0, 0]}>
        <mesh position={[0, 0.2, 0]} receiveShadow>
          <boxGeometry args={[0.85, 0.4, 0.85]} />
          <meshStandardMaterial color="#b8afa0" roughness={0.85} />
        </mesh>
        <mesh position={[0, 3.4, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.28, 0.33, 6.2, 16]} />
          <meshStandardMaterial color="#cfc6b8" roughness={0.82} />
        </mesh>
        <mesh position={[0, 6.45, 0]}>
          <boxGeometry args={[0.82, 0.35, 0.82]} />
          <meshStandardMaterial color="#b8afa0" roughness={0.85} />
        </mesh>
      </group>

      <group position={[5.6, 0, 0]}>
        <mesh position={[0, 0.2, 0]} receiveShadow>
          <boxGeometry args={[0.85, 0.4, 0.85]} />
          <meshStandardMaterial color="#b8afa0" roughness={0.85} />
        </mesh>
        <mesh position={[0, 3.4, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.28, 0.33, 6.2, 16]} />
          <meshStandardMaterial color="#cfc6b8" roughness={0.82} />
        </mesh>
        <mesh position={[0, 6.45, 0]}>
          <boxGeometry args={[0.82, 0.35, 0.82]} />
          <meshStandardMaterial color="#b8afa0" roughness={0.85} />
        </mesh>
      </group>

      <mesh position={[0, 6.6, 0]} rotation={[0, 0, 0]}>
        <torusGeometry args={[5.6, 0.18, 8, 24, Math.PI]} />
        <meshStandardMaterial color="#c2b8a8" roughness={0.85} />
      </mesh>
    </group>
  );
}

export function ChurchScene({ mood = 'morning' }: ChurchSceneProps) {
  const cfg = MOOD_CONFIG[mood];
  const crossRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (crossRef.current) {
      crossRef.current.rotation.y = Math.sin(clock.getElapsedTime() * 0.35) * 0.02;
    }
  });

  const pewRowsZ = [-4.2, -2.5, -0.8, 0.9, 2.6, 4.3];
  const archZ = [-6.2, -2.2, 1.8, 5.8];

  return (
    <>
      <color attach="background" args={[cfg.bgColor]} />
      <fog attach="fog" args={[cfg.fogColor, 18, 44]} />

      <ambientLight intensity={cfg.ambientIntensity} color={cfg.ambientColor} />
      <directionalLight
        position={cfg.sunPosition}
        intensity={cfg.sunIntensity}
        color={cfg.sunColor}
        castShadow
        shadow-mapSize={[1024, 1024]}
      />

      <OrbitControls
        target={[0, 1.8, -2.5]}
        maxPolarAngle={Math.PI / 2 - 0.04}
        minDistance={3.5}
        maxDistance={22}
        enablePan={false}
      />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -0.5]} receiveShadow>
        <planeGeometry args={[15.5, 26]} />
        <meshStandardMaterial color="#7d5236" roughness={0.68} />
      </mesh>

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, -0.5]} receiveShadow>
        <planeGeometry args={[1.6, 21]} />
        <meshStandardMaterial color="#6e1f26" roughness={0.85} />
      </mesh>

      <mesh position={[-7.6, 4.2, -0.5]} receiveShadow>
        <boxGeometry args={[0.45, 8.4, 26]} />
        <meshStandardMaterial color="#ebe3d5" roughness={0.85} />
      </mesh>
      <mesh position={[7.6, 4.2, -0.5]} receiveShadow>
        <boxGeometry args={[0.45, 8.4, 26]} />
        <meshStandardMaterial color="#ebe3d5" roughness={0.85} />
      </mesh>
      <mesh position={[0, 4.2, -13.2]} receiveShadow>
        <boxGeometry args={[15.6, 8.4, 0.45]} />
        <meshStandardMaterial color="#e4dacb" roughness={0.85} />
      </mesh>
      <mesh position={[0, 4.2, 12.2]} receiveShadow>
        <boxGeometry args={[15.6, 8.4, 0.45]} />
        <meshStandardMaterial color="#e4dacb" roughness={0.85} />
      </mesh>
      <mesh position={[0, 1.8, 11.95]}>
        <boxGeometry args={[2.6, 3.6, 0.16]} />
        <meshStandardMaterial color="#4a2c18" roughness={0.75} />
      </mesh>

      <mesh position={[0, 8.4, -0.5]} receiveShadow>
        <boxGeometry args={[15.6, 0.35, 26]} />
        <meshStandardMaterial color={cfg.vaultColor} roughness={0.88} />
      </mesh>

      {archZ.map((z) => (
        <StonePillarWithArch key={z} z={z} />
      ))}

      <GothicWindow
        position={[-7.32, 3.5, -4.2]}
        rotationY={Math.PI / 2}
        emissive={cfg.windowEmissive}
        emissiveIntensity={cfg.windowIntensity}
      />
      <GothicWindow
        position={[-7.32, 3.5, 0.2]}
        rotationY={Math.PI / 2}
        emissive={cfg.windowEmissive}
        emissiveIntensity={cfg.windowIntensity}
      />
      <GothicWindow
        position={[-7.32, 3.5, 4.4]}
        rotationY={Math.PI / 2}
        emissive={cfg.windowEmissive}
        emissiveIntensity={cfg.windowIntensity}
      />
      <GothicWindow
        position={[7.32, 3.5, -4.2]}
        rotationY={-Math.PI / 2}
        emissive={cfg.windowEmissive}
        emissiveIntensity={cfg.windowIntensity}
      />
      <GothicWindow
        position={[7.32, 3.5, 0.2]}
        rotationY={-Math.PI / 2}
        emissive={cfg.windowEmissive}
        emissiveIntensity={cfg.windowIntensity}
      />
      <GothicWindow
        position={[7.32, 3.5, 4.4]}
        rotationY={-Math.PI / 2}
        emissive={cfg.windowEmissive}
        emissiveIntensity={cfg.windowIntensity}
      />

      <group position={[0, 6.3, -12.92]}>
        <mesh>
          <cylinderGeometry args={[1.25, 1.25, 0.14, 24]} />
          <meshStandardMaterial
            color={cfg.windowEmissive}
            emissive={cfg.windowEmissive}
            emissiveIntensity={cfg.windowIntensity * 1.15}
            roughness={0.2}
          />
        </mesh>
      </group>

      <mesh position={[0, 0.09, -7.1]} receiveShadow>
        <boxGeometry args={[9.6, 0.18, 0.45]} />
        <meshStandardMaterial color="#cfc5b4" roughness={0.72} />
      </mesh>
      <mesh position={[0, 0.27, -9.6]} receiveShadow castShadow>
        <boxGeometry args={[9.6, 0.36, 4.8]} />
        <meshStandardMaterial color="#dcd3c4" roughness={0.7} />
      </mesh>

      <group position={[0, 0.45, -9.4]}>
        <mesh position={[0, 0.52, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.6, 1.04, 1.08]} />
          <meshStandardMaterial color="#f5f0e6" roughness={0.5} />
        </mesh>
        <mesh position={[0, 1.05, 0]}>
          <boxGeometry args={[2.66, 0.05, 1.14]} />
          <meshStandardMaterial color="#ffffff" roughness={0.6} />
        </mesh>
        <mesh position={[-1.05, 1.2, 0]} castShadow>
          <cylinderGeometry args={[0.04, 0.08, 0.26, 10]} />
          <meshStandardMaterial color="#d4af37" metalness={0.6} roughness={0.3} />
        </mesh>
        <mesh position={[1.05, 1.2, 0]} castShadow>
          <cylinderGeometry args={[0.04, 0.08, 0.26, 10]} />
          <meshStandardMaterial color="#d4af37" metalness={0.6} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.46, -1.15]} castShadow>
          <boxGeometry args={[0.78, 0.92, 0.64]} />
          <meshStandardMaterial color="#d4af37" metalness={0.55} roughness={0.35} />
        </mesh>
      </group>

      <group ref={crossRef} position={[0, 3.6, -12.85]}>
        <mesh castShadow>
          <boxGeometry args={[0.16, 2.3, 0.14]} />
          <meshStandardMaterial color="#5c3a21" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.45, 0]} castShadow>
          <boxGeometry args={[1.4, 0.16, 0.14]} />
          <meshStandardMaterial color="#5c3a21" roughness={0.6} />
        </mesh>
      </group>

      {pewRowsZ.map((z) => (
        <EuropeanPewRow key={z} zPos={z} />
      ))}
    </>
  );
}