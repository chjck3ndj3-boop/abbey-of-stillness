# Project Context: Abbey of Stillness (3D Web App)

## Tech Stack
- React 18 + TypeScript + Vite
- Three.js via `@react-three/fiber` and `@react-three/drei`
- Tailwind CSS v4 (`@tailwindcss/vite`)

## Guidelines
- Keep 3D geometry lightweight (procedural primitives / low-poly) so it runs smoothly at 60 FPS on both desktop and mobile browsers.
- European-style sanctuary interior (~48 seats: 6 double rows x ~4 seats/row), stone pillars at `x = ±5.6`, altar sanctuary at `z = -9.6`.
- Interactive coordinates:
  - `CandleStand`: `[5.4, 0, -7.2]`
  - `ConfessionalBooth`: `[-5.9, 0, 1.8]`
  - `PlayerAvatar` movement bounds: `x ∈ [-6.2, 6.2]`, `z ∈ [-6.8, 10.5]`
- Keep personal confession/examination notes strictly local (`localStorage` / memory only); never broadcast private notes publicly.
- Use clear, welcoming English UI tailored for international audiences.
