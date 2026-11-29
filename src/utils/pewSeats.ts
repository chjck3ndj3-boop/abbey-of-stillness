export const PEW_ROWS_Z = [-4.2, -2.5, -0.8, 0.9, 2.6, 4.3];

export interface SeatTarget {
  x: number;
  z: number;
  rowIndex: number;
  side: 'left' | 'right';
}

export function snapToPewSeat(
  clickX: number,
  rowZ: number,
  rowIndex: number,
  side: 'left' | 'right'
): SeatTarget {
  const clampedX =
    side === 'left'
      ? Math.max(-4.75, Math.min(-1.85, clickX))
      : Math.max(1.85, Math.min(4.75, clickX));

  return {
    x: Number(clampedX.toFixed(2)),
    z: Number((rowZ - 0.02).toFixed(2)),
    rowIndex,
    side,
  };
}

export function findNearestPewSeat(
  playerX: number,
  playerZ: number,
  maxDistance = 1.45
): SeatTarget | null {
  let bestSeat: SeatTarget | null = null;
  let bestDist = maxDistance;

  PEW_ROWS_Z.forEach((rowZ, rowIndex) => {
    const dz = Math.abs(playerZ - rowZ);
    if (dz > maxDistance) return;

    const side: 'left' | 'right' = playerX <= 0 ? 'left' : 'right';
    const seat = snapToPewSeat(playerX, rowZ, rowIndex, side);
    const dist = Math.hypot(playerX - seat.x, playerZ - seat.z);

    if (dist <= bestDist) {
      bestDist = dist;
      bestSeat = seat;
    }
  });

  return bestSeat;
}