import { useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { LightingMood } from '../../types/game';
import { PEW_ROWS_Z, SeatTarget, snapToPewSeat } from '../../utils/pewSeats';

interface ChurchSceneProps {
  onFloorTap?: (x: number, z: number) => void;
  mood?: LightingMood;
  onSelectSeat?: (seat: SeatTarget) => void;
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
    windowAccent: string;
    windowIntensity: number;
    shaftColor: string;
    shaftOpacity: number;
    vaultColor: string;
    ribColor: string;
    sanctuaryGlow: number;
  }
> = {
  morning: {
    bgColor: '#e7edf4',
    fogColor: '#e7edf4',
    ambientIntensity: 0.76,
    ambientColor: '#fff8eb',
    sunColor: '#fff1d0',
    sunIntensity: 1.75,
    sunPosition: [9, 13, 7],
    windowEmissive: '#93c5fd',
    windowAccent: '#fde68a',
    windowIntensity: 0.95,
    shaftColor: '#fff6db',
    shaftOpacity: 0.065,
    vaultColor: '#dcd3c4',
    ribColor: '#c2b7a6',
    sanctuaryGlow: 0.65,
  },
    sunset: {
    bgColor: '#3b251c',
    fogColor: '#3b251c',
    ambientIntensity: 0.66,
    ambientColor: '#ffd8a8',
    sunColor: '#ffcf70',
    sunIntensity: 2.05,
    sunPosition: [-10, 8, 5],
    windowEmissive: '#fb923c',
    windowAccent: '#ffcf70',
    windowIntensity: 1.32,
    shaftColor: '#ffcf70',
    shaftOpacity: 0.075,
    vaultColor: '#c9b89c',
    ribColor: '#a89378',
    sanctuaryGlow: 0.85,
  },
  night: {
    bgColor: '#162238',
    fogColor: '#162238',
    ambientIntensity: 0.52,
    ambientColor: '#9cb4e6',
    sunColor: '#b8cdf8',
    sunIntensity: 1.05,
    sunPosition: [8, 12, -5],
    windowEmissive: '#5878b8',
    windowAccent: '#cbd5e1',
    windowIntensity: 0.78,
    shaftColor: '#a5bdf0',
    shaftOpacity: 0.065,
    vaultColor: '#a3998b',
    ribColor: '#877d70',
    sanctuaryGlow: 1.55,
  },
};

function PewSide({
  xOffset,
  rowZ,
  rowIndex,
  side,
  onSelectSeat,
}: {
  xOffset: number;
  rowZ: number;
  rowIndex: number;
  side: 'left' | 'right';
  onSelectSeat?: (seat: SeatTarget) => void;
}) {
  const handleSeatClick = (e: { stopPropagation: () => void; point: THREE.Vector3 }) => {
    e.stopPropagation();
    onSelectSeat?.(snapToPewSeat(e.point.x, rowZ, rowIndex, side));
  };

  return (
    <group position={[xOffset, 0, 0]}>
      <mesh
        position={[0, 0.45, 0]}
        castShadow
        receiveShadow
        onClick={handleSeatClick}
        onPointerOver={() => {
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
        }}
      >
        <boxGeometry args={[3.4, 0.08, 0.48]} />
        <meshStandardMaterial color="#5c361e" roughness={0.72} />
      </mesh>
      <mesh position={[0, 0.92, 0.21]} castShadow receiveShadow onClick={handleSeatClick}>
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

function EuropeanPewRow({
  zPos,
  rowIndex,
  onSelectSeat,
}: {
  zPos: number;
  rowIndex: number;
  onSelectSeat?: (seat: SeatTarget) => void;
}) {
  return (
    <group position={[0, 0, zPos]}>
      <PewSide xOffset={-3.3} rowZ={zPos} rowIndex={rowIndex} side="left" onSelectSeat={onSelectSeat} />
      <PewSide xOffset={3.3} rowZ={zPos} rowIndex={rowIndex} side="right" onSelectSeat={onSelectSeat} />
    </group>
  );
}

function GothicWindow({
  position,
  rotationY = 0,
  emissive,
  accentColor,
  emissiveIntensity,
}: {
  position: [number, number, number];
  rotationY?: number;
  emissive: string;
  accentColor: string;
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
          color={accentColor}
          emissive={accentColor}
          emissiveIntensity={emissiveIntensity * 0.85}
          roughness={0.25}
        />
      </mesh>
      <mesh position={[0, 0.3, 0.13]}>
        <boxGeometry args={[0.07, 4.4, 0.05]} />
        <meshStandardMaterial color="#9e9587" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.65, 0.13]}>
        <boxGeometry args={[1.36, 0.06, 0.05]} />
        <meshStandardMaterial color="#9e9587" roughness={0.8} />
      </mesh>
    </group>
  );
}

function StonePillarWithArch({ z, ribColor }: { z: number; ribColor: string }) {
  return (
    <group position={[0, 0, z]}>
      <group position={[-5.6, 0, 0]}>
        <mesh position={[0, 0.2, 0]} receiveShadow>
          <boxGeometry args={[0.85, 0.4, 0.85]} />
          <meshStandardMaterial color={ribColor} roughness={0.85} />
        </mesh>
        <mesh position={[0, 3.4, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.28, 0.33, 6.2, 16]} />
          <meshStandardMaterial color="#cfc6b8" roughness={0.82} />
        </mesh>
        <mesh position={[0, 6.45, 0]}>
          <boxGeometry args={[0.82, 0.35, 0.82]} />
          <meshStandardMaterial color={ribColor} roughness={0.85} />
        </mesh>
      </group>

      <group position={[5.6, 0, 0]}>
        <mesh position={[0, 0.2, 0]} receiveShadow>
          <boxGeometry args={[0.85, 0.4, 0.85]} />
          <meshStandardMaterial color={ribColor} roughness={0.85} />
        </mesh>
        <mesh position={[0, 3.4, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.28, 0.33, 6.2, 16]} />
          <meshStandardMaterial color="#cfc6b8" roughness={0.82} />
        </mesh>
        <mesh position={[0, 6.45, 0]}>
          <boxGeometry args={[0.82, 0.35, 0.82]} />
          <meshStandardMaterial color={ribColor} roughness={0.85} />
        </mesh>
      </group>

      <mesh position={[0, 6.6, 0]}>
        <torusGeometry args={[5.6, 0.18, 8, 24, Math.PI]} />
        <meshStandardMaterial color={ribColor} roughness={0.85} />
      </mesh>
    </group>
  );
}

function SanctuaryRailSide({ xCenter }: { xCenter: number }) {
  const posts = [-1.35, -0.45, 0.45, 1.35];
  return (
    <group position={[xCenter, 0.45, -7.25]}>
      <mesh position={[0, 0.62, 0]} castShadow>
        <boxGeometry args={[3.0, 0.07, 0.18]} />
        <meshStandardMaterial color="#cfc5b4" roughness={0.65} />
      </mesh>
      <mesh position={[0, 0.05, 0]} receiveShadow>
        <boxGeometry args={[3.0, 0.1, 0.2]} />
        <meshStandardMaterial color="#bfb4a2" roughness={0.75} />
      </mesh>
      {posts.map((px) => (
        <mesh key={px} position={[px, 0.34, 0]} castShadow>
          <cylinderGeometry args={[0.045, 0.055, 0.5, 10]} />
          <meshStandardMaterial color="#dfd7c8" roughness={0.7} />
        </mesh>
      ))}
    </group>
  );
}

export function ChurchScene({
  onFloorTap, mood = 'morning', onSelectSeat }: ChurchSceneProps) {
  const cfg = MOOD_CONFIG[mood];
  const crossRef = useRef<THREE.Group>(null);
  const lampFlameRef = useRef<THREE.Mesh>(null);
  const { camera } = useThree();

  const [cutaway, setCutaway] = useState({
    hideLeftWall: false,
    hideRightWall: false,
    hideBackWall: false,
    hideFrontWall: false,
    hideCeiling: false,
  });

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (crossRef.current) {
      crossRef.current.rotation.y = Math.sin(t * 0.35) * 0.02;
    }
    if (lampFlameRef.current) {
      lampFlameRef.current.scale.setScalar(1 + Math.sin(t * 6) * 0.12);
    }

    const cx = camera.position.x;
    const cy = camera.position.y;
    const cz = camera.position.z;

    const nextLeft = cx < -6.8;
    const nextRight = cx > 6.8;
    const nextBack = cz < -12.2;
    const nextFront = cz > 11.2;
    const nextCeiling = cy > 7.4;

    if (
      nextLeft !== cutaway.hideLeftWall ||
      nextRight !== cutaway.hideRightWall ||
      nextBack !== cutaway.hideBackWall ||
      nextFront !== cutaway.hideFrontWall ||
      nextCeiling !== cutaway.hideCeiling
    ) {
      setCutaway({
        hideLeftWall: nextLeft,
        hideRightWall: nextRight,
        hideBackWall: nextBack,
        hideFrontWall: nextFront,
        hideCeiling: nextCeiling,
      });
    }
  });

  const archZ = [-6.2, -2.2, 1.8, 5.8];
  const windowZ = [-3.7, 0.7, 4.9];

  return (
    <>
      <color attach="background" args={[cfg.bgColor]} />
      <fog attach="fog" args={[cfg.fogColor, 20, 48]} />

      <ambientLight intensity={cfg.ambientIntensity} color={cfg.ambientColor} />
      <directionalLight
        position={cfg.sunPosition}
        intensity={cfg.sunIntensity}
        color={cfg.sunColor}
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <pointLight
        position={[0, 3.2, -9.8]}
        color="#ffdfa8"
        intensity={cfg.sanctuaryGlow}
        distance={9}
        decay={2}
      />

      <OrbitControls
        target={[0, 1.6, -2.5]}
        maxPolarAngle={Math.PI * 0.65}
        minDistance={3}
        maxDistance={32}
        enablePan={false}
      />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -0.5]} receiveShadow onClick={(e) => { e.stopPropagation(); const n = (e as unknown as { nativeEvent?: { touches?: { length: number } } }).nativeEvent; if ((n?.touches?.length ?? 0) >= 2) return; onFloorTap?.(e.point.x, e.point.z); }}>
        <planeGeometry args={[15.5, 26]} />
        <meshStandardMaterial color="#7d5236" roughness={0.68} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, -0.5]} receiveShadow onClick={(e) => { e.stopPropagation(); const n = (e as unknown as { nativeEvent?: { touches?: { length: number } } }).nativeEvent; if ((n?.touches?.length ?? 0) >= 2) return; onFloorTap?.(e.point.x, e.point.z); }}>
        <planeGeometry args={[1.6, 21]} />
        <meshStandardMaterial color="#6e1f26" roughness={0.85} />
      </mesh>

      {cfg.shaftOpacity > 0 &&
        windowZ.map((wz) => (
          <mesh
            key={wz}
            position={[mood === 'sunset' ? -2.2 : 2.2, 2.5, wz]}
            rotation={[0, 0, mood === 'sunset' ? -0.45 : 0.45]}
          >
            <boxGeometry args={[1.4, 5.2, 1.2]} />
            <meshBasicMaterial
              color={cfg.shaftColor}
              transparent
              opacity={cfg.shaftOpacity}
              depthWrite={false}
            />
          </mesh>
        ))}

      {!cutaway.hideLeftWall && (
        <group position={[-7.6, 0, -0.5]}>
          <mesh position={[0, 4.2, 0]} receiveShadow>
            <boxGeometry args={[0.45, 8.4, 26]} />
            <meshStandardMaterial color="#ebe3d5" roughness={0.85} />
          </mesh>
          <mesh position={[0.24, 0.25, 0]}>
            <boxGeometry args={[0.06, 0.5, 26]} />
            <meshStandardMaterial color="#b8afa0" roughness={0.8} />
          </mesh>
          {windowZ.map((wz) => (
            <GothicWindow
              key={wz}
              position={[0.28, 3.5, wz]}
              rotationY={Math.PI / 2}
              emissive={cfg.windowEmissive}
              accentColor={cfg.windowAccent}
              emissiveIntensity={cfg.windowIntensity}
            />
          ))}
        </group>
      )}

      {!cutaway.hideRightWall && (
        <group position={[7.6, 0, -0.5]}>
          <mesh position={[0, 4.2, 0]} receiveShadow>
            <boxGeometry args={[0.45, 8.4, 26]} />
            <meshStandardMaterial color="#ebe3d5" roughness={0.85} />
          </mesh>
          <mesh position={[-0.24, 0.25, 0]}>
            <boxGeometry args={[0.06, 0.5, 26]} />
            <meshStandardMaterial color="#b8afa0" roughness={0.8} />
          </mesh>
          {windowZ.map((wz) => (
            <GothicWindow
              key={wz}
              position={[-0.28, 3.5, wz]}
              rotationY={-Math.PI / 2}
              emissive={cfg.windowEmissive}
              accentColor={cfg.windowAccent}
              emissiveIntensity={cfg.windowIntensity}
            />
          ))}
        </group>
      )}

      {!cutaway.hideBackWall && (
        <group>
          <mesh position={[0, 4.2, -13.2]} receiveShadow>
            <boxGeometry args={[15.6, 8.4, 0.45]} />
            <meshStandardMaterial color="#e4dacb" roughness={0.85} />
          </mesh>
          <mesh position={[0, 3.3, -12.92]}>
            <boxGeometry args={[4.4, 5.6, 0.16]} />
            <meshStandardMaterial color="#d2c7b6" roughness={0.8} />
          </mesh>
          <group position={[0, 6.45, -12.9]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[1.38, 1.38, 0.14, 24]} />
              <meshStandardMaterial color="#b4aa9a" roughness={0.85} />
            </mesh>
            <mesh position={[0, 0, 0.03]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[1.18, 1.18, 0.14, 24]} />
              <meshStandardMaterial
                color={cfg.windowEmissive}
                emissive={cfg.windowEmissive}
                emissiveIntensity={cfg.windowIntensity * 1.2}
                roughness={0.2}
              />
            </mesh>
            {[0, Math.PI / 4, Math.PI / 2, (3 * Math.PI) / 4].map((ang) => (
              <mesh key={ang} position={[0, 0, 0.11]} rotation={[0, 0, ang]}>
                <boxGeometry args={[2.3, 0.06, 0.04]} />
                <meshStandardMaterial color="#a89e8e" roughness={0.8} />
              </mesh>
            ))}
          </group>
        </group>
      )}

      {!cutaway.hideFrontWall && (
        <group>
          <mesh position={[0, 4.2, 12.2]} receiveShadow>
            <boxGeometry args={[15.6, 8.4, 0.45]} />
            <meshStandardMaterial color="#e4dacb" roughness={0.85} />
          </mesh>
          <mesh position={[0, 1.8, 11.95]}>
            <boxGeometry args={[2.6, 3.6, 0.16]} />
            <meshStandardMaterial color="#4a2c18" roughness={0.75} />
          </mesh>
        </group>
      )}

      {!cutaway.hideCeiling && (
        <group>
          <mesh position={[0, 8.4, -0.5]} receiveShadow>
            <boxGeometry args={[15.6, 0.35, 26]} />
            <meshStandardMaterial color={cfg.vaultColor} roughness={0.88} />
          </mesh>
          {[-5.6, 0, 5.6].map((rx) => (
            <mesh key={rx} position={[rx, 8.18, -0.5]}>
              <boxGeometry args={[0.24, 0.22, 25.4]} />
              <meshStandardMaterial color={cfg.ribColor} roughness={0.85} />
            </mesh>
          ))}
        </group>
      )}

      {archZ.map((z) => (
        <StonePillarWithArch key={z} z={z} ribColor={cfg.ribColor} />
      ))}

      <mesh position={[0, 0.075, -6.8]} receiveShadow>
        <boxGeometry args={[9.8, 0.15, 0.42]} />
        <meshStandardMaterial color="#c9bfb0" roughness={0.72} />
      </mesh>
      <mesh position={[0, 0.225, -7.18]} receiveShadow>
        <boxGeometry args={[9.8, 0.15, 0.42]} />
        <meshStandardMaterial color="#d3c9ba" roughness={0.72} />
      </mesh>
      <mesh position={[0, 0.225, -9.85]} receiveShadow castShadow>
        <boxGeometry args={[9.8, 0.45, 5.1]} />
        <meshStandardMaterial color="#dfd6c7" roughness={0.68} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.455, -9.6]} receiveShadow onClick={(e) => { e.stopPropagation(); const n = (e as unknown as { nativeEvent?: { touches?: { length: number } } }).nativeEvent; if ((n?.touches?.length ?? 0) >= 2) return; onFloorTap?.(e.point.x, e.point.z); }}>
        <planeGeometry args={[4.4, 4.2]} />
        <meshStandardMaterial color="#6e1f26" roughness={0.85} />
      </mesh>

      <SanctuaryRailSide xCenter={-2.85} />
      <SanctuaryRailSide xCenter={2.85} />

      <group position={[-3.0, 0.45, -8.3]}>
        <mesh position={[0, 0.06, 0]} receiveShadow>
          <boxGeometry args={[0.95, 0.12, 0.95]} />
          <meshStandardMaterial color="#cfc5b4" roughness={0.75} />
        </mesh>
        <mesh position={[0, 0.62, 0]} castShadow>
          <boxGeometry args={[0.58, 1.0, 0.56]} />
          <meshStandardMaterial color="#5c361e" roughness={0.72} />
        </mesh>
        <mesh position={[0, 1.15, 0.03]} rotation={[0.28, 0, 0]} castShadow>
          <boxGeometry args={[0.76, 0.06, 0.56]} />
          <meshStandardMaterial color="#422614" roughness={0.68} />
        </mesh>
        <mesh position={[0, 1.2, 0.03]} rotation={[0.28, 0, 0]}>
          <boxGeometry args={[0.42, 0.04, 0.3]} />
          <meshStandardMaterial color="#faf6ee" roughness={0.5} />
        </mesh>
      </group>

      <group position={[3.0, 0.45, -8.8]} rotation={[0, -0.35, 0]}>
        <mesh position={[0, 0.25, 0]} castShadow>
          <boxGeometry args={[0.72, 0.5, 0.62]} />
          <meshStandardMaterial color="#5c361e" roughness={0.72} />
        </mesh>
        <mesh position={[0, 0.85, -0.26]} castShadow>
          <boxGeometry args={[0.72, 1.2, 0.1]} />
          <meshStandardMaterial color="#4a2b17" roughness={0.7} />
        </mesh>
      </group>

            {/* Mo rong 2 canh ngang (Transept) theo mat bang hinh chu thap */}
      <group position={[0, 0, -3.6]}>
        <mesh position={[0, 0.01, 0]} receiveShadow>
          <boxGeometry args={[21.5, 0.04, 7.2]} />
          <meshStandardMaterial color="#8d6e53" roughness={0.78} />
        </mesh>
      </group>
      {/* aos_altar_warmth_v1: Tham dan nhe va vang sang am khu ban tho */}
      <mesh position={[0, 0.02, -5.8]} receiveShadow>
        <boxGeometry args={[2.2, 0.02, 7.6]} />
        <meshStandardMaterial color="#6e472b" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.03, -9.3]} receiveShadow>
        <boxGeometry args={[4.4, 0.04, 3.2]} />
        <meshStandardMaterial color="#b8ad9c" roughness={0.76} />
      </mesh>
<group position={[0, 0.45, -9.3]}>
        <mesh position={[0, 0.07, 0]} receiveShadow>
          <boxGeometry args={[2.8, 0.14, 1.22]} />
          <meshStandardMaterial color="#cfc5b4" roughness={0.7} />
        </mesh>
        <mesh position={[0, 0.58, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.6, 0.9, 1.06]} />
          <meshStandardMaterial color="#f5f0e6" roughness={0.48} />
        </mesh>
        {[-0.75, 0, 0.75].map((ax) => (
          <mesh key={ax} position={[ax, 0.56, 0.54]}>
            <boxGeometry args={[0.52, 0.64, 0.03]} />
            <meshStandardMaterial color="#d8c398" roughness={0.55} />
          </mesh>
        ))}
        <mesh position={[0, 1.06, 0]}>
          <boxGeometry args={[2.72, 0.07, 1.16]} />
          <meshStandardMaterial color="#ffffff" roughness={0.55} />
        </mesh>
        <mesh position={[0, 0.96, 0.59]}>
          <boxGeometry args={[2.68, 0.12, 0.02]} />
          <meshStandardMaterial color="#d4af37" metalness={0.45} roughness={0.4} />
        </mesh>
        {[-1.08, 1.08].map((cx) => (
          <group key={cx} position={[cx, 1.1, 0]}>
            <mesh position={[0, 0.13, 0]} castShadow>
              <cylinderGeometry args={[0.04, 0.08, 0.26, 10]} />
              <meshStandardMaterial color="#d4af37" metalness={0.6} roughness={0.3} />
            </mesh>
            <mesh position={[0, 0.34, 0]}>
              <cylinderGeometry args={[0.028, 0.028, 0.18, 8]} />
              <meshStandardMaterial color="#fff9eb" roughness={0.4} />
            </mesh>
            <mesh position={[0, 0.46, 0]}>
              <coneGeometry args={[0.022, 0.07, 8]} />
              <meshStandardMaterial color="#ffd166" emissive="#ff9f1c" emissiveIntensity={2.0} />
            </mesh>
            <mesh position={[0, 0.46, 0]}>
              <sphereGeometry args={[0.11, 10, 10]} />
              <meshBasicMaterial color="#ffbe55" transparent opacity={0.28} depthWrite={false} />
            </mesh>
          </group>
        ))}
      </group>

      <group position={[0, 0.45, -11.35]}>
        <mesh position={[0, 0.18, 0]} receiveShadow>
          <boxGeometry args={[1.9, 0.36, 1.0]} />
          <meshStandardMaterial color="#cfc5b4" roughness={0.7} />
        </mesh>
        <mesh position={[0, 0.82, 0]} castShadow>
          <boxGeometry args={[0.82, 0.92, 0.66]} />
          <meshStandardMaterial color="#d4af37" metalness={0.58} roughness={0.32} />
        </mesh>
        <mesh position={[0, 1.38, 0]}>
          <coneGeometry args={[0.52, 0.28, 4]} />
          <meshStandardMaterial color="#c9a227" metalness={0.6} roughness={0.32} />
        </mesh>
        <group position={[1.15, 0.75, 0.1]}>
          <mesh position={[0, -0.35, 0]}>
            <cylinderGeometry args={[0.025, 0.07, 0.75, 8]} />
            <meshStandardMaterial color="#b89328" metalness={0.6} roughness={0.35} />
          </mesh>
                    <mesh position={[0, 0.12, 0]}>
            <sphereGeometry args={[0.24, 12, 12]} />
            <meshBasicMaterial color="#ff9e80" transparent opacity={0.22} depthWrite={false} />
          </mesh>          <mesh ref={lampFlameRef} position={[0, 0.12, 0]}>
            <sphereGeometry args={[0.075, 12, 12]} />
            <meshStandardMaterial color="#ff4d4d" emissive="#e63946" emissiveIntensity={2.1} />
          </mesh>
        </group>
      </group>

      <group ref={crossRef} position={[0, 3.65, -12.78]}>
        <mesh castShadow>
          <boxGeometry args={[0.18, 2.4, 0.14]} />
          <meshStandardMaterial color="#5c3a21" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.48, 0]} castShadow>
          <boxGeometry args={[1.48, 0.18, 0.14]} />
          <meshStandardMaterial color="#5c3a21" roughness={0.6} />
        </mesh>
      </group>

      {PEW_ROWS_Z.map((z, idx) => (
        <EuropeanPewRow key={z} zPos={z} rowIndex={idx} onSelectSeat={onSelectSeat} />
      ))}
    </>
  );
}