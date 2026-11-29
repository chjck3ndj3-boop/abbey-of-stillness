import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { AvatarPose } from '../../types/game';

interface PlayerAvatarProps {
  pose: AvatarPose;
  position: [number, number, number];
  onPositionChange?: (nextPos: [number, number, number]) => void;
  onPoseChange?: (nextPose: AvatarPose) => void;
  walkTarget?: [number, number, number] | null;
  onArriveTarget?: () => void;
}

export function PlayerAvatar({
  pose,
  position,
  onPositionChange,
  onPoseChange,
  walkTarget,
  onArriveTarget,
}: PlayerAvatarProps) {
  const { camera } = useThree();
  const rootRef = useRef<THREE.Group>(null);
  const pelvisRef = useRef<THREE.Group>(null);
  const torsoRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Group>(null);
  const rightLegRef = useRef<THREE.Group>(null);
  const leftShinRef = useRef<THREE.Group>(null);
  const rightShinRef = useRef<THREE.Group>(null);
  const robeSkirtRef = useRef<THREE.Mesh>(null);
  const heldKeysRef = useRef<Set<string>>(new Set());
  const wasMovingRef = useRef(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      const k = e.key.toLowerCase();
      if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
        e.preventDefault();
        heldKeysRef.current.add(k);
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      heldKeysRef.current.delete(e.key.toLowerCase());
    };
    const onBlur = () => {
      heldKeysRef.current.clear();
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, []);

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();
    const clampedDelta = Math.min(delta, 0.05);
    const speed = 3.2;

    const keys = heldKeysRef.current;
    let moveForward = 0;
    let moveRight = 0;
    if (keys.has('w') || keys.has('arrowup')) moveForward += 1;
    if (keys.has('s') || keys.has('arrowdown')) moveForward -= 1;
    if (keys.has('d') || keys.has('arrowright')) moveRight += 1;
    if (keys.has('a') || keys.has('arrowleft')) moveRight -= 1;

    if (moveForward !== 0 || moveRight !== 0) {
      const forwardVec = new THREE.Vector3();
      camera.getWorldDirection(forwardVec);
      forwardVec.y = 0;
      if (forwardVec.lengthSq() > 1e-6) {
        forwardVec.normalize();
      } else {
        forwardVec.set(0, 0, -1);
      }
      const rightVec = new THREE.Vector3().crossVectors(forwardVec, new THREE.Vector3(0, 1, 0)).normalize();
      const wishDir = new THREE.Vector3()
        .addScaledVector(forwardVec, moveForward)
        .addScaledVector(rightVec, moveRight);

      if (wishDir.lengthSq() > 1e-6) {
        wishDir.normalize();
        const step = clampedDelta * speed;
        const nextX = THREE.MathUtils.clamp(position[0] + wishDir.x * step, -9.8, 9.8);
        const nextZ = THREE.MathUtils.clamp(position[2] + wishDir.z * step, -8.8, 8.8);
        onPositionChange?.([nextX, position[1], nextZ]);
        if (rootRef.current) {
          rootRef.current.rotation.y = Math.atan2(wishDir.x, wishDir.z);
        }
        if (!wasMovingRef.current && pose !== 'walking') {
          onPoseChange?.('walking');
        }
        wasMovingRef.current = true;
      }
    } else if (wasMovingRef.current) {
      wasMovingRef.current = false;
      if (pose === 'walking') {
        onPoseChange?.('idle');
      }
    } else if (walkTarget) {
      const dxTarget = walkTarget[0] - position[0];
      const dzTarget = walkTarget[2] - position[2];
      const dist = Math.hypot(dxTarget, dzTarget);
      if (dist > 0.22) {
        const dirX = dxTarget / dist;
        const dirZ = dzTarget / dist;
        const moveDist = Math.min(clampedDelta * speed, dist);
        const nextX = THREE.MathUtils.clamp(position[0] + dirX * moveDist, -9.8, 9.8);
        const nextZ = THREE.MathUtils.clamp(position[2] + dirZ * moveDist, -8.8, 8.8);
        onPositionChange?.([nextX, position[1], nextZ]);
        if (rootRef.current) {
          rootRef.current.rotation.y = Math.atan2(dirX, dirZ);
        }
        if (pose !== 'walking') {
          onPoseChange?.('walking');
        }
      } else {
        onPositionChange?.([walkTarget[0], position[1], walkTarget[2]]);
        onArriveTarget?.();
      }
    }

        if (rootRef.current) {
      if (pose === 'kneeling') {
        const desiredYaw = Math.atan2(6.2 - position[0], -5.5 - position[2]);
        rootRef.current.rotation.y = desiredYaw;
      } else if (pose === 'confessing') {
        const desiredYaw = Math.atan2(-6.35 - position[0], 3.8 - position[2]);
        rootRef.current.rotation.y = desiredYaw;
      }
    }
    const faceTargetOnPose = true;
    void faceTargetOnPose;
    let targetPelvisY = 0.78;
    let targetTorsoPitch = 0;
    let targetLegPitch = 0;
    let targetShinPitch = 0;
    let targetArmPitch = 0;
    let targetArmInward = 0.08;

    if (pose === 'walking') {
      const swing = Math.sin(t * 7.5);
      targetPelvisY = 0.79 + Math.abs(Math.cos(t * 7.5)) * 0.025;
      targetTorsoPitch = 0.06;
      targetLegPitch = swing * 0.52;
      targetShinPitch = Math.max(0, -swing) * 0.42;
      targetArmPitch = -swing * 0.42;
    } else if (pose === 'sitting') {
      targetPelvisY = 0.52;
      targetTorsoPitch = -0.04;
      targetLegPitch = -1.42;
      targetShinPitch = 1.42;
      targetArmPitch = -0.25;
      targetArmInward = 0.16;
    } else if (pose === 'kneeling' || pose === 'confessing') {
      targetPelvisY = 0.46;
      targetTorsoPitch = pose === 'confessing' ? 0.18 : 0.08;
      targetLegPitch = -1.25;
      targetShinPitch = 1.65;
      targetArmPitch = -0.52;
      targetArmInward = 0.28;
    } else {
      targetPelvisY = 0.78 + Math.sin(t * 2.1) * 0.012;
      targetArmPitch = Math.sin(t * 1.8) * 0.04;
    }

    if (pelvisRef.current) {
      pelvisRef.current.position.y = THREE.MathUtils.lerp(pelvisRef.current.position.y, targetPelvisY, 0.18);
    }
    if (torsoRef.current) {
      torsoRef.current.rotation.x = THREE.MathUtils.lerp(torsoRef.current.rotation.x, targetTorsoPitch, 0.18);
    }
    if (leftLegRef.current && rightLegRef.current && leftShinRef.current && rightShinRef.current) {
      leftLegRef.current.rotation.x = THREE.MathUtils.lerp(leftLegRef.current.rotation.x, targetLegPitch, 0.18);
      rightLegRef.current.rotation.x = THREE.MathUtils.lerp(rightLegRef.current.rotation.x, targetLegPitch, 0.18);
      leftShinRef.current.rotation.x = THREE.MathUtils.lerp(leftShinRef.current.rotation.x, targetShinPitch, 0.18);
      rightShinRef.current.rotation.x = THREE.MathUtils.lerp(rightShinRef.current.rotation.x, targetShinPitch, 0.18);
    }
    if (leftArmRef.current && rightArmRef.current) {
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