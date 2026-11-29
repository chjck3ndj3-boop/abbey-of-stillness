import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { AvatarPose } from '../../types/game';

interface PlayerAvatarProps {
  pose: AvatarPose;
  position: [number, number, number];
  onPositionChange?: (pos: [number, number, number]) => void;
}

export function PlayerAvatar({ pose, position, onPositionChange }: PlayerAvatarProps) {
  const rootRef = useRef<THREE.Group>(null);
  const pelvisRef = useRef<THREE.Group>(null);
  const torsoRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Group>(null);
  const rightLegRef = useRef<THREE.Group>(null);
  const leftShinRef = useRef<THREE.Group>(null);
  const rightShinRef = useRef<THREE.Group>(null);

  const keysPressed = useRef<Record<string, boolean>>({});

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      keysPressed.current[e.code] = true;
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      keysPressed.current[e.code] = false;
    };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  useFrame(({ clock }, delta) => {
    if (
      !rootRef.current ||
      !pelvisRef.current ||
      !torsoRef.current ||
      !leftArmRef.current ||
      !rightArmRef.current ||
      !leftLegRef.current ||
      !rightLegRef.current ||
      !leftShinRef.current ||
      !rightShinRef.current
    ) {
      return;
    }

    const t = clock.getElapsedTime();
    let moving = false;

    if (pose === 'idle' || pose === 'walking') {
      const speed = 2.8 * delta;
      let dx = 0;
      let dz = 0;
      if (keysPressed.current['KeyW'] || keysPressed.current['ArrowUp']) dz -= speed;
      if (keysPressed.current['KeyS'] || keysPressed.current['ArrowDown']) dz += speed;
      if (keysPressed.current['KeyA'] || keysPressed.current['ArrowLeft']) dx -= speed;
      if (keysPressed.current['KeyD'] || keysPressed.current['ArrowRight']) dx += speed;

      if (dx !== 0 || dz !== 0) {
        moving = true;
        const nextX = THREE.MathUtils.clamp(rootRef.current.position.x + dx, -6.2, 6.2);
        const nextZ = THREE.MathUtils.clamp(rootRef.current.position.z + dz, -6.8, 10.5);
        rootRef.current.position.x = nextX;
        rootRef.current.position.z = nextZ;
        rootRef.current.rotation.y = Math.atan2(dx, dz);
        onPositionChange?.([nextX, 0, nextZ]);
      }
    }

    let targetPelvisY = 0.78;
    let targetTorsoPitch = 0;
    let targetLegPitch = 0;
    let targetShinPitch = 0;
    let targetArmPitch = 0;
    let targetArmInward = 0;

    if (pose === 'sitting') {
      rootRef.current.rotation.y = THREE.MathUtils.lerp(rootRef.current.rotation.y, Math.PI, 0.18);
      targetPelvisY = 0.5;
      targetTorsoPitch = 0.04;
      targetLegPitch = -Math.PI / 2;
      targetShinPitch = Math.PI / 2;
      targetArmPitch = -0.35;
      targetArmInward = 0.18;
    } else if (pose === 'kneeling' || pose === 'confessing') {
      rootRef.current.rotation.y = THREE.MathUtils.lerp(rootRef.current.rotation.y, Math.PI, 0.18);
      targetPelvisY = 0.44;
      targetTorsoPitch = 0.12;
      targetLegPitch = 0;
      targetShinPitch = Math.PI / 2;
      targetArmPitch = -0.85;
      targetArmInward = 0.38;
    } else {
      const walkSwing = moving ? Math.sin(t * 9) * 0.55 : 0;
      targetPelvisY = 0.78 + (moving ? Math.abs(Math.cos(t * 9)) * 0.03 : 0);
      targetTorsoPitch = moving ? 0.05 : 0;

      leftLegRef.current.rotation.x = THREE.MathUtils.lerp(leftLegRef.current.rotation.x, walkSwing, 0.2);
      rightLegRef.current.rotation.x = THREE.MathUtils.lerp(rightLegRef.current.rotation.x, -walkSwing, 0.2);
      leftShinRef.current.rotation.x = THREE.MathUtils.lerp(
        leftShinRef.current.rotation.x,
        moving ? Math.max(0, -walkSwing) * 0.6 : 0,
        0.2
      );
      rightShinRef.current.rotation.x = THREE.MathUtils.lerp(
        rightShinRef.current.rotation.x,
        moving ? Math.max(0, walkSwing) * 0.6 : 0,
        0.2
      );

      leftArmRef.current.rotation.x = THREE.MathUtils.lerp(leftArmRef.current.rotation.x, -walkSwing * 0.8, 0.2);
      rightArmRef.current.rotation.x = THREE.MathUtils.lerp(rightArmRef.current.rotation.x, walkSwing * 0.8, 0.2);
      leftArmRef.current.rotation.z = THREE.MathUtils.lerp(leftArmRef.current.rotation.z, 0.08, 0.2);
      rightArmRef.current.rotation.z = THREE.MathUtils.lerp(rightArmRef.current.rotation.z, -0.08, 0.2);
    }

    pelvisRef.current.position.y = THREE.MathUtils.lerp(pelvisRef.current.position.y, targetPelvisY, 0.18);
    torsoRef.current.rotation.x = THREE.MathUtils.lerp(torsoRef.current.rotation.x, targetTorsoPitch, 0.18);

    if (pose === 'sitting' || pose === 'kneeling' || pose === 'confessing') {
      leftLegRef.current.rotation.x = THREE.MathUtils.lerp(leftLegRef.current.rotation.x, targetLegPitch, 0.18);
      rightLegRef.current.rotation.x = THREE.MathUtils.lerp(rightLegRef.current.rotation.x, targetLegPitch, 0.18);
      leftShinRef.current.rotation.x = THREE.MathUtils.lerp(leftShinRef.current.rotation.x, targetShinPitch, 0.18);
      rightShinRef.current.rotation.x = THREE.MathUtils.lerp(rightShinRef.current.rotation.x, targetShinPitch, 0.18);

      leftArmRef.current.rotation.x = THREE.MathUtils.lerp(leftArmRef.current.rotation.x, targetArmPitch, 0.18);
      rightArmRef.current.rotation.x = THREE.MathUtils.lerp(rightArmRef.current.rotation.x, targetArmPitch, 0.18);
      leftArmRef.current.rotation.z = THREE.MathUtils.lerp(leftArmRef.current.rotation.z, -targetArmInward, 0.18);
      rightArmRef.current.rotation.z = THREE.MathUtils.lerp(rightArmRef.current.rotation.z, targetArmInward, 0.18);
    }
  });

  return (
    <group ref={rootRef} position={position}>
      <group ref={pelvisRef} position={[0, 0.78, 0]}>
        <group ref={torsoRef}>
          <mesh position={[0, 0.28, 0]} castShadow>
            <boxGeometry args={[0.38, 0.52, 0.22]} />
            <meshStandardMaterial color="#3c5a82" roughness={0.7} />
          </mesh>

          <mesh position={[0, 0.72, 0]} castShadow>
            <sphereGeometry args={[0.17, 16, 16]} />
            <meshStandardMaterial color="#f2c6a0" roughness={0.6} />
          </mesh>
          <mesh position={[0, 0.77, -0.02]} castShadow>
            <sphereGeometry args={[0.18, 16, 16, 0, Math.PI * 2, 0, Math.PI * 0.62]} />
            <meshStandardMaterial color="#2b2118" roughness={0.8} />
          </mesh>

          <group ref={leftArmRef} position={[-0.24, 0.48, 0]}>
            <mesh position={[0, -0.22, 0]} castShadow>
              <capsuleGeometry args={[0.05, 0.34, 6, 10]} />
              <meshStandardMaterial color="#3c5a82" roughness={0.7} />
            </mesh>
            <mesh position={[0, -0.44, 0]}>
              <sphereGeometry args={[0.05, 10, 10]} />
              <meshStandardMaterial color="#f2c6a0" roughness={0.6} />
            </mesh>
          </group>

          <group ref={rightArmRef} position={[0.24, 0.48, 0]}>
            <mesh position={[0, -0.22, 0]} castShadow>
              <capsuleGeometry args={[0.05, 0.34, 6, 10]} />
              <meshStandardMaterial color="#3c5a82" roughness={0.7} />
            </mesh>
            <mesh position={[0, -0.44, 0]}>
              <sphereGeometry args={[0.05, 10, 10]} />
              <meshStandardMaterial color="#f2c6a0" roughness={0.6} />
            </mesh>
          </group>
        </group>

        <group ref={leftLegRef} position={[-0.1, 0, 0]}>
          <mesh position={[0, -0.18, 0]} castShadow>
            <capsuleGeometry args={[0.065, 0.24, 6, 10]} />
            <meshStandardMaterial color="#263242" roughness={0.75} />
          </mesh>
          <group ref={leftShinRef} position={[0, -0.36, 0]}>
            <mesh position={[0, -0.18, 0]} castShadow>
              <capsuleGeometry args={[0.058, 0.26, 6, 10]} />
              <meshStandardMaterial color="#263242" roughness={0.75} />
            </mesh>
            <mesh position={[0, -0.36, 0.04]} castShadow>
              <boxGeometry args={[0.11, 0.08, 0.2]} />
              <meshStandardMaterial color="#1f1a17" roughness={0.8} />
            </mesh>
          </group>
        </group>

        <group ref={rightLegRef} position={[0.1, 0, 0]}>
          <mesh position={[0, -0.18, 0]} castShadow>
            <capsuleGeometry args={[0.065, 0.24, 6, 10]} />
            <meshStandardMaterial color="#263242" roughness={0.75} />
          </mesh>
          <group ref={rightShinRef} position={[0, -0.36, 0]}>
            <mesh position={[0, -0.18, 0]} castShadow>
              <capsuleGeometry args={[0.058, 0.26, 6, 10]} />
              <meshStandardMaterial color="#263242" roughness={0.75} />
            </mesh>
            <mesh position={[0, -0.36, 0.04]} castShadow>
              <boxGeometry args={[0.11, 0.08, 0.2]} />
              <meshStandardMaterial color="#1f1a17" roughness={0.8} />
            </mesh>
          </group>
        </group>
      </group>
    </group>
  );
}