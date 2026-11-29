import { useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { PrayerCandle } from '../../types/game';

interface CandleStandProps {
  candles: PrayerCandle[];
  onSelectCandle: (candle: PrayerCandle) => void;
  onLightSlot: (slotIndex: number) => void;
}

const SLOT_POSITIONS: [number, number][] = [
  [-0.45, -0.15],
  [-0.15, -0.15],
  [0.15, -0.15],
  [0.45, -0.15],
  [-0.45, 0.15],
  [-0.15, 0.15],
  [0.15, 0.15],
  [0.45, 0.15],
];

function FlameMesh({ active }: { active: boolean }) {
  const flameRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    if (!flameRef.current || !active) return;
    const t = clock.getElapsedTime();
    flameRef.current.scale.y = 1 + Math.sin(t * 11) * 0.18;
    flameRef.current.rotation.z = Math.cos(t * 8) * 0.08;
  });

  if (!active) return null;

  return (
    <mesh ref={flameRef} position={[0, 0.22, 0]}>
      <coneGeometry args={[0.035, 0.11, 8]} />
      <meshStandardMaterial color="#ffd166" emissive="#ff9f1c" emissiveIntensity={2.35} />
    </mesh>
  );
}

export function CandleStand({ candles, onSelectCandle, onLightSlot }: CandleStandProps) {
  const handleStandClick = (e: { stopPropagation: () => void }) => {
    e.stopPropagation();
    const usedSlots = new Set(candles.map((c) => c.slotIndex));
    const freeIdx = SLOT_POSITIONS.findIndex((_, i) => !usedSlots.has(i));
    if (freeIdx >= 0) {
      onLightSlot(freeIdx);
    } else if (candles.length > 0) {
      onSelectCandle(candles[0]);
    }
  };

  const handleOver = (e: { stopPropagation: () => void }) => {
    e.stopPropagation();
    document.body.style.cursor = 'pointer';
  };

  const handleOut = () => {
    document.body.style.cursor = 'auto';
  };

  return (
    <group
      position={[6.8, 0, -4.8]}
      onClick={handleStandClick}
      onPointerOver={handleOver}
      onPointerOut={handleOut}
    >
      <pointLight position={[0, 1.35, 0]} color="#ffae42" intensity={1.05} distance={4.8} decay={2} />
      {/* Vien trang tri chan buc nen */}
      <mesh position={[0, 0.04, 0]} receiveShadow>
        <boxGeometry args={[1.65, 0.08, 1.15]} />
        <meshStandardMaterial color="#3b2618" roughness={0.65} />
      </mesh>
      <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.3, 0.9, 0.7]} />
        <meshStandardMaterial color="#4a3525" roughness={0.75} />
      </mesh>

      {SLOT_POSITIONS.map(([sx, sz], idx) => {
        const activeCandle = candles.find((c) => c.slotIndex === idx);
        return (
          <group
            key={idx}
            position={[sx, 0.9, sz]}
            onClick={(e) => {
              e.stopPropagation();
              if (activeCandle) {
                onSelectCandle(activeCandle);
              } else {
                onLightSlot(idx);
              }
            }}
          >
            <mesh position={[0, 0.09, 0]} castShadow>
              <cylinderGeometry args={[0.045, 0.045, 0.18, 10]} />
              <meshStandardMaterial color="#fff8e7" roughness={0.4} />
            </mesh>
            <FlameMesh active={Boolean(activeCandle)} />
          </group>
        );
      })}
    </group>
  );
}