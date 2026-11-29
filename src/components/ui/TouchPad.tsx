import { useEffect, useRef } from 'react';

interface TouchPadProps {
  onMove: (dx: number, dz: number) => void;
}

export function TouchPad({ onMove }: TouchPadProps) {
  const intervalRef = useRef<number | null>(null);
  const step = 0.22;

  const stopMoving = () => {
    if (intervalRef.current !== null) {
      window.clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  const startMoving = (dx: number, dz: number) => {
    stopMoving();
    onMove(dx, dz);
    intervalRef.current = window.setInterval(() => {
      onMove(dx, dz);
    }, 80);
  };

  useEffect(() => {
    return () => stopMoving();
  }, []);

  const btnClass =
    'rounded-lg bg-white/15 active:bg-amber-500/75 text-white text-xs flex items-center justify-center touch-none';

  return (
    <div className="grid grid-cols-3 gap-1 w-28 h-28 rounded-2xl bg-black/55 p-1.5 backdrop-blur-md select-none">
      <div />
      <button
        type="button"
        aria-label="Move forward"
        onPointerDown={() => startMoving(0, -step)}
        onPointerUp={stopMoving}
        onPointerLeave={stopMoving}
        className={btnClass}
      >
        ▲
      </button>
      <div />

      <button
        type="button"
        aria-label="Move left"
        onPointerDown={() => startMoving(-step, 0)}
        onPointerUp={stopMoving}
        onPointerLeave={stopMoving}
        className={btnClass}
      >
        ◀
      </button>
      <div className="rounded-lg bg-white/5 flex items-center justify-center text-[10px] text-white/40">
        3D
      </div>
      <button
        type="button"
        aria-label="Move right"
        onPointerDown={() => startMoving(step, 0)}
        onPointerUp={stopMoving}
        onPointerLeave={stopMoving}
        className={btnClass}
      >
        ▶
      </button>

      <div />
      <button
        type="button"
        aria-label="Move back"
        onPointerDown={() => startMoving(0, step)}
        onPointerUp={stopMoving}
        onPointerLeave={stopMoving}
        className={btnClass}
      >
        ▼
      </button>
      <div />
    </div>
  );
}