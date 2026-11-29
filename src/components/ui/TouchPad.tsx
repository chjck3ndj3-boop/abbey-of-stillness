interface TouchPadProps {
  onMove: (dx: number, dz: number) => void;
}

export function TouchPad({ onMove }: TouchPadProps) {
  const step = 0.45;

  return (
    <div className="grid grid-cols-3 gap-1 w-28 h-28 rounded-2xl bg-black/55 p-1.5 backdrop-blur-md select-none touch-manipulation">
      <div />
      <button
        type="button"
        aria-label="Move forward"
        onClick={() => onMove(0, -step)}
        className="rounded-lg bg-white/15 active:bg-amber-500/70 text-white text-xs flex items-center justify-center"
      >
        ▲
      </button>
      <div />

      <button
        type="button"
        aria-label="Move left"
        onClick={() => onMove(-step, 0)}
        className="rounded-lg bg-white/15 active:bg-amber-500/70 text-white text-xs flex items-center justify-center"
      >
        ◀
      </button>
      <div className="rounded-lg bg-white/5 flex items-center justify-center text-[10px] text-white/40">
        3D
      </div>
      <button
        type="button"
        aria-label="Move right"
        onClick={() => onMove(step, 0)}
        className="rounded-lg bg-white/15 active:bg-amber-500/70 text-white text-xs flex items-center justify-center"
      >
        ▶
      </button>

      <div />
      <button
        type="button"
        aria-label="Move back"
        onClick={() => onMove(0, step)}
        className="rounded-lg bg-white/15 active:bg-amber-500/70 text-white text-xs flex items-center justify-center"
      >
        ▼
      </button>
      <div />
    </div>
  );
}
