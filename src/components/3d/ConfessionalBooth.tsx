import { ConfessionalStatus } from '../../types/game';

interface ConfessionalBoothProps {
  status: ConfessionalStatus;
  onEnterConfessional: () => void;
}

export function ConfessionalBooth({
  status,
  onEnterConfessional,
}: ConfessionalBoothProps) {
  const lampColor =
    status === 'available' ? '#22c55e' : status === 'in_session' ? '#f59e0b' : '#94a3b8';

  const handleTrigger = (e: { stopPropagation: () => void }) => {
    e.stopPropagation();
    onEnterConfessional();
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
      position={[-6.35, 0, 3.8]}
      rotation={[0, Math.PI / 2, 0]}
      onPointerOver={handleOver}
      onPointerOut={handleOut}
    >
      <mesh position={[0, 1.15, 0]} castShadow receiveShadow onPointerDown={handleTrigger}>
        <boxGeometry args={[1.65, 2.3, 0.95]} />
        <meshStandardMaterial color="#4a2c18" roughness={0.75} />
      </mesh>
      <mesh position={[0, 2.34, 0]} castShadow onPointerDown={handleTrigger}>
        <boxGeometry args={[1.76, 0.12, 1.04]} />
        <meshStandardMaterial color="#382010" roughness={0.7} />
      </mesh>
      <mesh position={[-0.36, 1.05, 0.49]} onPointerDown={handleTrigger}>
        <boxGeometry args={[0.62, 1.9, 0.04]} />
        <meshStandardMaterial color="#5b1f29" roughness={0.85} />
      </mesh>
      <mesh position={[0.36, 1.05, 0.49]} onPointerDown={handleTrigger}>
        <boxGeometry args={[0.62, 1.9, 0.04]} />
        <meshStandardMaterial color="#5b1f29" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.16, 0.72]} castShadow receiveShadow onPointerDown={handleTrigger}>
        <boxGeometry args={[1.25, 0.32, 0.46]} />
        <meshStandardMaterial color="#5c361e" roughness={0.72} />
      </mesh>
      <mesh position={[0, 2.12, 0.52]} onPointerDown={handleTrigger}>
        <sphereGeometry args={[0.06, 12, 12]} />
        <meshStandardMaterial color={lampColor} emissive={lampColor} emissiveIntensity={1.6} />
      </mesh>
    </group>
  );
}