import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { AvatarPose } from '../../types/game';
import { PEW_ROWS_Z } from '../../utils/pewSeats';

interface PlayerAvatarProps {
  pose: AvatarPose;
  position: [number, number, number];
  onPositionChange?: (pos: [number, number, number]) => void;
}

const PILLARS_Z = [-6.2, -2.2, 1.8, 5.8];

function collidesWithObstacle(x: number, z: number): boolean {
  const playerRadius = 0.34;
  if (z < -6.8 + playerRadius) return true;

  for (const pz of PILLARS_Z) {
    if (Math.abs(x - -5.6) < 0.42 + playerRadius && Math.abs(z - pz) < 0.42 + playerRadius) {
      return true;
    }
    if (Math.abs(x - 5.6) < 0.42 + playerRadius && Math.abs(z - pz) < 0.42 + playerRadius) {
      return true;
    }
  }

  if (Math.abs(x - -4.35) < 0.85 + playerRadius && Math.abs(z - 3.55) < 0.65 + playerRadius) {
    return true;
  }

  for (const rz of PEW_ROWS_Z) {
    if (Math.abs(z - rz) < 0.48 + playerRadius) {
      const inLeftPew = x > -5.05 - playerRadius && x < -1.55 + playerRadius;
      const inRightPew = x > 1.55 - playerRadius && x < 5.05 + playerRadius;
      if (inLeftPew || inRightPew) return true;
    }
  }

  return false;
}

export function PlayerAvatar({ pose, position, onPositionChange }: PlayerAvatarProps) {
  const rootRef = useRef<THREE.Group>(null);
  const pelvisRef = useRef<THREE.Group>(null);
  const torsoRef = useRef<THREE.Group>(null);
  const robeSkirtRef = useRef<THREE.Mesh>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Group>(null);
  const rightLegRef = useRef<THREE.Group>(null);
  const leftShinRef = useRef<THREE.Group>(null);
  const rightShinRef = useRef<THREE.Group>(null);

  const keysPressed = useRef<Record<string, boolean>>({});
  const posRef = useRef<[number, number, number]>(position);

  useEffect(() => {
    posRef.current = position;
    if (rootRef.current) {
      rootRef.current.position.set(position[0], position[1], position[2]);
    }
  }, [position]);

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
      !robeSkirtRef.current ||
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
      const speed = 2.6 * Math.min(delta, 0.05);
      let moveX = 0;
      let moveZ = 0;
      if (keysPressed.current['KeyW'] || keysPressed.current['ArrowUp']) moveZ -= speed;
      if (keysPressed.current['KeyS'] || keysPressed.current['ArrowDown']) moveZ += speed;
      if (keysPressed.current['KeyA'] || keysPressed.current['ArrowLeft']) moveX -= speed;
      if (keysPressed.current['KeyD'] || keysPressed.current['ArrowRight']) moveX += speed;

      if (moveX !== 0 || moveZ !== 0) {
        const curX = rootRef.current.position.x;
        const curZ = rootRef.current.position.z;

        const candX = THREE.MathUtils.clamp(curX + moveX, -6.4, 6.4);
        const nextX = collidesWithObstacle(candX, curZ) ? curX : candX;

        const candZ = THREE.MathUtils.clamp(curZ + moveZ, -6.5, 10.8);
        const nextZ = collidesWithObstacle(nextX, candZ) ? curZ : candZ;

        if (nextX !== curX || nextZ !== curZ) {
          moving = true;
          rootRef.current.position.x = nextX;
          rootRef.current.position.z = nextZ;
          rootRef.current.rotation.y = Math.atan2(nextX - curX, nextZ - curZ);
          posRef.current = [nextX, 0, nextZ];
          onPositionChange?.([nextX, 0, nextZ]);
        }
      }
    }

    let targetPelvisY = 0.78;
    let targetTorsoPitch = 0.05;
    let targetLegPitch = 0;
    let targetShinPitch = 0;
    let targetArmPitch = -0.35;
    let targetArmInward = 0.25;
    let targetSkirtScaleY = 1;
    let targetSkirtPitch = 0;

    if (pose === 'sitting') {
      rootRef.current.rotation.y = THREE.MathUtils.lerp(rootRef.current.rotation.y, Math.PI, 0.18);
      targetPelvisY = 0.5;
      targetTorsoPitch = 0.06;
      targetLegPitch = -Math.PI / 2;
      targetShinPitch = Math.PI / 2;
      targetArmPitch = -0.4;
      targetArmInward = 0.22;
      targetSkirtScaleY = 0.55;
      targetSkirtPitch = -0.45;
    } else if (pose === 'kneeling' || pose === 'confessing') {
      rootRef.current.rotation.y = THREE.MathUtils.lerp(rootRef.current.rotation.y, Math.PI, 0.18);
      targetPelvisY = 0.44;
      targetTorsoPitch = 0.16;
      targetLegPitch = 0;
      targetShinPitch = Math.PI / 2;
      targetArmPitch = -0.88;
      targetArmInward = 0.38;
      targetSkirtScaleY = 0.62;
      targetSkirtPitch = 0.15;
    } else {
      const walkSwing = moving ? Math.sin(t * 8.5) * 0.48 : 0;
      targetPelvisY = 0.78 + (moving ? Math.abs(Math.cos(t * 8.5)) * 0.025 : 0);
      targetTorsoPitch = moving ? 0.08 : 0.04;
      targetSkirtScaleY = 1;
      targetSkirtPitch = moving ? Math.sin(t * 8.5) * 0.04 : 0;

      leftLegRef.current.rotation.x = THREE.MathUtils.lerp(leftLegRef.current.rotation.x, walkSwing, 0.2);
      rightLegRef.current.rotation.x = THREE.MathUtils.lerp(rightLegRef.current.rotation.x, -walkSwing, 0.2);
      leftShinRef.current.rotation.x = THREE.MathUtils.lerp(
        leftShinRef.current.rotation.x,
        moving ? Math.max(0, -walkSwing) * 0.55 : 0,
        0.2
      );
      rightShinRef.current.rotation.x = THREE.MathUtils.lerp(
        rightShinRef.current.rotation.x,
        moving ? Math.max(0, walkSwing) * 0.55 : 0,
        0.2
      );

      leftArmRef.current.rotation.x = THREE.MathUtils.lerp(
        leftArmRef.current.rotation.x,
        -0.38 - walkSwing * 0.25,
        0.2
      );
      rightArmRef.current.rotation.x = THREE.MathUtils.lerp(
        rightArmRef.current.rotation.x,
        -0.38 + walkSwing * 0.25,
        0.2
      );
      leftArmRef.current.rotation.z = THREE.MathUtils.lerp(leftArmRef.current.rotation.z, -0.26, 0.2);
      rightArmRef.current.rotation.z = THREE.MathUtils.lerp(rightArmRef.current.rotation.z, 0.26, 0.2);
    }

    pelvisRef.current.position.y = THREE.MathUtils.lerp(pelvisRef.current.position.y, targetPelvisY, 0.18);
    torsoRef.current.rotation.x = THREE.MathUtils.lerp(torsoRef.current.rotation.x, targetTorsoPitch, 0.18);
    robeSkirtRef.current.scale.y = THREE.MathUtils.lerp(robeSkirtRef.current.scale.y, targetSkirtScaleY, 0.18);
    robeSkirtRef.current.rotation.x = THREE.MathUtils.lerp(robeSkirtRef.current.rotation.x, targetSkirtPitch, 0.18);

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

  const cloakColor = '#6b4226';
  const cloakShade = '#56341d';
  const innerTunic = '#a89f91';

  return (
    <group ref={rootRef} position={position}>
      <group ref={pelvisRef} position={[0, 0.78, 0]}>
        <group ref={torsoRef}>
          <mesh position={[0, 0.28, 0]} castShadow>
            <cylinderGeometry args={[0.17, 0.23, 0.54, 14]} />
            <meshStandardMaterial color={cloakColor} roughness={0.85} />
          </mesh>
          <mesh position={[0, 0.48, 0]} castShadow>
            <cylinderGeometry args={[0.19, 0.29, 0.2, 14]} />
            <meshStandardMaterial color={cloakShade} roughness={0.88} />
          </mesh>
          <mesh position={[0, 0.03, 0]}>
            <cylinderGeometry args={[0.235, 0.235, 0.06, 14]} />
            <meshStandardMaterial color="#8c7a65" roughness={0.9} />
          </mesh>
          <group position={[0, 0.71, 0.02]}>
            <mesh position={[0, -0.01, 0.03]} castShadow>
              <sphereGeometry args={[0.145, 16, 16]} />
              <meshStandardMaterial color="#e8be9a" roughness={0.65} />
            </mesh>
            <mesh position={[0, 0.02, -0.02]} rotation={[0.18, 0, 0]} castShadow>
              <sphereGeometry args={[0.195, 16, 16, 0, Math.PI * 2, 0, Math.PI * 0.72]} />
              <meshStandardMaterial color={cloakShade} roughness={0.88} />
            </mesh>
          </group>

          <group ref={leftArmRef} position={[-0.24, 0.45, 0]}>
            <mesh position={[0, -0.2, 0]} castShadow>
              <cylinderGeometry args={[0.065, 0.095, 0.36, 10]} />
              <meshStandardMaterial color={cloakColor} roughness={0.85} />
            </mesh>
            <mesh position={[0, -0.41, 0]}>
              <sphereGeometry args={[0.048, 10, 10]} />
              <meshStandardMaterial color="#e8be9a" roughness={0.65} />
            </mesh>
          </group>

          <group ref={rightArmRef} position={[0.24, 0.45, 0]}>
            <mesh position={[0, -0.2, 0]} castShadow>
              <cylinderGeometry args={[0.065, 0.095, 0.36, 10]} />
              <meshStandardMaterial color={cloakColor} roughness={0.85} />
            </mesh>
            <mesh position={[0, -0.41, 0]}>
              <sphereGeometry args={[0.048, 10, 10]} />
              <meshStandardMaterial color="#e8be9a" roughness={0.65} />
            </mesh>
          </group>
        </group>

        <mesh ref={robeSkirtRef} position={[0, -0.34, 0]} castShadow>
          <cylinderGeometry args={[0.23, 0.31, 0.68, 14, 1, true]} />
          <meshStandardMaterial color={cloakColor} roughness={0.86} side={THREE.DoubleSide} />
        </mesh>

        <group ref={leftLegRef} position={[-0.1, 0, 0]}>
          <mesh position={[0, -0.18, 0]}>
            <capsuleGeometry args={[0.058, 0.24, 6, 10]} />
            <meshStandardMaterial color={innerTunic} roughness={0.8} />
          </mesh>
          <group ref={leftShinRef} position={[0, -0.36, 0]}>
            <mesh position={[0, -0.18, 0]}>
              <capsuleGeometry args={[0.052, 0.26, 6, 10]} />
              <meshStandardMaterial color={innerTunic} roughness={0.8} />
            </mesh>
            <mesh position={[0, -0.37, 0.04]} castShadow>
              <boxGeometry args={[0.11, 0.04, 0.21]} />
              <meshStandardMaterial color="#5c361e" roughness={0.85} />
            </mesh>
          </group>
        </group>

        <group ref={rightLegRef} position={[0.1, 0, 0]}>
          <mesh position={[0, -0.18, 0]}>
            <capsuleGeometry args={[0.058, 0.24, 6, 10]} />
            <meshStandardMaterial color={innerTunic} roughness={0.8} />
          </mesh>
          <group ref={rightShinRef} position={[0, -0.36, 0]}>
            <mesh position={[0, -0.18, 0]}>
              <capsuleGeometry args={[0.052, 0.26, 6, 10]} />
              <meshStandardMaterial color={innerTunic} roughness={0.8} />
            </mesh>
            <mesh position={[0, -0.37, 0.04]} castShadow>
              <boxGeometry args={[0.11, 0.04, 0.21]} />
              <meshStandardMaterial color="#5c361e" roughness={0.85} />
            </mesh>
          </group>
        </group>
      </group>
    </group>
  );
}