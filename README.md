# CICA World — Interactive 3D Research Campus

An immersive, browser-based 3D world: a futuristic university research campus
inspired by Latin American academic architecture. Walk around in third person,
explore glowing portals, and open info panels for each section — no install
required.

Built with **Vite + React + TypeScript + Three.js + React Three Fiber + Drei +
Rapier + Zustand**.

## Quick start

```bash
bun install      # or: npm install
bun dev          # or: npm run dev   -> http://localhost:5173
bun run build    # or: npm run build -> type-check + production build
bun run preview  # serve the production build
```

> This repo was scaffolded and tested with **bun**, but every command has an
> npm equivalent (`bun add X` → `npm install X`, `bun dev` → `npm run dev`).

## Experience

- **Third-person character controller** with a physics-driven capsule (Rapier).
- **WASD / Arrow keys** to move, **Shift** to run, **Space** to jump, **E** to interact.
- **Mobile joystick** + on-screen **ENTER** button (auto-detected touch devices).
- **Smooth orbit-follow camera** — drag to look around, scroll to zoom.
- **Collision system** for buildings, trees, benches, lamps and the world edge.
- **Stylized low-poly / anime-inspired** environment and character.
- **Interactive zones** with floating billboard cards and spinning portals.
- **Five portals / sections**: CICA AI, Researchers, Publications, Projects, Events.
- **Loading screen** with real asset progress (`drei`'s `useProgress`).
- **Responsive UI** and **performance tuning** for desktop + mobile.

## Project structure

```
src/
├─ App.tsx                     # Canvas, Physics, Suspense, perf helpers, overlays
├─ main.tsx                    # React root
├─ components/
│  ├─ World.tsx                # Campus: ground, plaza, buildings, props, portals, lights
│  ├─ Player.tsx               # Rapier character controller + low-poly "Cica" character
│  ├─ CameraController.tsx     # Smooth third-person orbit-follow camera
│  ├─ InteractivePanel.tsx     # Portal + floating card + proximity logic per section
│  ├─ UI.tsx                   # HUD, section chips, interact prompt, modal
│  ├─ LoadingScreen.tsx        # Progress + "Enter" gate
│  ├─ Joystick.tsx             # Touch analog joystick
│  └─ props/
│     ├─ Foliage.tsx           # Tree, Bench, Lamp, Planter (collidable)
│     └─ Buildings.tsx         # ResearchLab + AIHub
├─ store/
│  └─ gameStore.ts             # Zustand game state (loading, sections, mobile, etc.)
├─ systems/
│  ├─ input.ts                 # Allocation-free keyboard + joystick input layer
│  └─ playerRef.ts             # Shared player position/facing for camera & proximity
└─ data/
   └─ sections.ts              # Single source of truth for all sections/portals
```

## How it fits together

- **Input** (`systems/input.ts`) is a single mutable object read every frame by
  the physics loop — no React re-renders for movement. Keyboard and the mobile
  joystick both write into it.
- **Player** reads input + the camera's yaw to move camera-relative, drives a
  dynamic Rapier body, and publishes its world position to
  `systems/playerRef.ts`.
- **CameraController** and **InteractivePanel** read that shared position each
  frame (camera follow + proximity detection) without prop drilling.
- **Zustand** (`store/gameStore.ts`) holds discrete UI state (loading progress,
  nearby/active section, mobile flag) — the things that actually need to
  trigger React renders.

## Adding a new section / portal

Everything is data-driven. Add one entry to `src/data/sections.ts`:

```ts
{
  id: 'alumni',
  label: 'Alumni',
  tagline: 'Where our graduates go',
  color: '#06d6a0',
  position: [0, 0, 20],
  rotationY: Math.PI,
  content: {
    heading: 'Alumni Network',
    body: '…',
    bullets: ['…'],
  },
}
```

You automatically get: a portal, a floating card, an in-world sign, a HUD chip,
proximity detection and a modal. No other files need editing. (Add the new id to
the `SectionId` union for type safety.)

## Swapping in real 3D models

The character and props are built from primitives so the project ships with
**zero external assets and no copyrighted logos**. To use a glTF model instead,
replace `CicaCharacter` in `Player.tsx` with a `useGLTF` model, or drop `.glb`
files into `public/` and load them with `drei`'s `useGLTF` — the loading screen
will track them automatically.

## Performance notes

- DPR is capped (`[1, 2]` desktop, `[1, 1.5]` mobile) and `AdaptiveDpr` lowers
  it under load.
- Shadows are enabled on desktop only and **baked** (`BakeShadows`) since the
  scene is mostly static.
- `Preload all` warms the GPU before the player enters.
- Vendor libs (three / rapier / drei) are split into separate cacheable chunks
  (`vite.config.ts`).
- Physics is **paused** until the player presses "Enter the campus".
