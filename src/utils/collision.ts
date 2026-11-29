import { PEW_ROWS_Z } from './pewSeats';

const PILLARS_Z = [-6.2, -2.2, 1.8, 5.8];

export function collidesWithObstacle(x: number, z: number): boolean {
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

  // Khu xét mình bên trái (x = -6.35, z = 3.8)
  if (Math.abs(x - -6.35) < 0.55 + playerRadius && Math.abs(z - 3.8) < 0.85 + playerRadius) {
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

export function stepWithCollision(
  curX: number,
  curZ: number,
  dx: number,
  dz: number
): [number, number] {
  const candX = Math.max(-6.4, Math.min(6.4, curX + dx));
  const nextX = collidesWithObstacle(candX, curZ) ? curX : candX;

  const candZ = Math.max(-6.5, Math.min(10.8, curZ + dz));
  const nextZ = collidesWithObstacle(nextX, candZ) ? curZ : candZ;

  return [nextX, nextZ];
}