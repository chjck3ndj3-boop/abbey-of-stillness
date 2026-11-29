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

  const handlePress = (e: { stopPropagation: () => void }) => {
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
      onClick={handlePress}
      onPointerOver={handleOver}
      onPointerOut={handleOut}
    >
      {/* Than buong go ep sat tuong trai, lot gon giua 2 cot z=1.8 va z=5.8 */}
      <mesh position={[0, 1.15, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.65, 2.3, 0.95]} />
        <meshStandardMaterial color="#4a2c18" roughness={0.75} />
      </mesh>
      {/* Mai vien tren */}
      <mesh position={[0, 2.34, 0]} castShadow>
        <boxGeometry args={[1.76, 0.12, 1.04]} />
        <meshStandardMaterial color="#382010" roughness={0.7} />
      </mesh>
      {/* Rem vai phia truoc */}
      <mesh position={[-0.36, 1.05, 0.49]}>
        <boxGeometry args={[0.62, 1.9, 0.04]} />
        <meshStandardMaterial color="#5b1f29" roughness={0.85} />
      </mesh>
      <mesh position={[0.36, 1.05, 0.49]}>
        <boxGeometry args={[0.62, 1.9, 0.04]} />
        <meshStandardMaterial color="#5b1f29" roughness={0.85} />
      </mesh>
      {/* Be quy xet minh phia truoc */}
      <mesh position={[0, 0.16, 0.72]} castShadow receiveShadow>
        <boxGeometry args={[1.25, 0.32, 0.46]} />
        <meshStandardMaterial color="#5c361e" roughness={0.72} />
      </mesh>
      {/* Den bao trang thai */}
      <mesh position={[0, 2.12, 0.52]}>
        <sphereGeometry args={[0.06, 12, 12]} />
        <meshStandardMaterial color={lampColor} emissive={lampColor} emissiveIntensity={1.6} />
      </mesh>
    </group>
  );
}