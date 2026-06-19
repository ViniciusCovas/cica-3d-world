import { useMemo } from 'react'
import { CuboidCollider, RigidBody } from '@react-three/rapier'
import { Bench, Lamp, Planter, Tree } from './props/Foliage'
import { AIHub, ResearchLab } from './props/Buildings'
import { AnahuacMonument } from './props/AnahuacMonument'
import { InteractivePanel } from './InteractivePanel'
import { SECTIONS } from '../data/sections'
import { THEME } from '../data/theme'

const GROUND_SIZE = 140
const PLAZA_RADIUS = 18

/** Deterministic linear-congruential RNG so the scatter is stable per build. */
function makeRng(seed: number): () => number {
  let state = seed
  return () => {
    state = (state * 9301 + 49297) % 233280
    return state / 233280
  }
}

/**
 * The futuristic university research campus. Ground + plaza + buildings +
 * foliage + lights + interactive portals. Everything static is wrapped in
 * fixed Rapier bodies so the player collides correctly.
 */
export function World() {
  // Deterministic scatter of trees/lamps around the plaza (computed once).
  const scatter = useMemo(() => {
    const items: {
      kind: 'tree' | 'lamp'
      pos: [number, number, number]
      rot: number
      scale: number
    }[] = []
    const rand = makeRng(1337)
    for (let i = 0; i < 54; i++) {
      const a = rand() * Math.PI * 2
      const r = PLAZA_RADIUS + 5 + rand() * 42
      const x = Math.cos(a) * r
      const z = Math.sin(a) * r
      items.push({
        kind: rand() > 0.8 ? 'lamp' : 'tree',
        pos: [x, 0, z],
        rot: rand() * Math.PI * 2,
        scale: 0.85 + rand() * 0.6,
      })
    }
    return items
  }, [])

  return (
    <>
      {/* --- Flat, shadow-free lighting (fast 2.5D / Tibia look) --------- */}
      {/* Bright ambient + hemisphere give even, toon-ish fill with no shadow
          maps to recompute, so framerate stays high on every device. */}
      <ambientLight intensity={0.9} />
      <hemisphereLight args={['#ffe9c7', '#5a6b4a', 0.9]} />
      {/* Single non-shadow key just to add gentle directional shading. */}
      <directionalLight position={[24, 30, 14]} intensity={1.2} color="#fff0d6" />

      {/* --- Ground ------------------------------------------------------- */}
      <RigidBody type="fixed" colliders={false} friction={1}>
        <CuboidCollider
          args={[GROUND_SIZE / 2, 0.1, GROUND_SIZE / 2]}
          position={[0, -0.1, 0]}
        />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
          <planeGeometry args={[GROUND_SIZE, GROUND_SIZE]} />
          <meshStandardMaterial color={THEME.grass} roughness={1} />
        </mesh>
      </RigidBody>

      {/* Central paved plaza disc (warm limestone, Anáhuac campus feel). */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
        <circleGeometry args={[PLAZA_RADIUS, 64]} />
        <meshStandardMaterial color={THEME.plaza} roughness={0.95} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <ringGeometry args={[PLAZA_RADIUS - 0.5, PLAZA_RADIUS, 64]} />
        <meshStandardMaterial color={THEME.plazaEdge} />
      </mesh>
      {/* Brand-orange inlay ring around the monument. */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <ringGeometry args={[6.2, 6.7, 64]} />
        <meshBasicMaterial color={THEME.orange} toneMapped={false} transparent opacity={0.55} />
      </mesh>

      {/* Central Anáhuac "A" monument. */}
      <AnahuacMonument position={[0, 0, 0]} scale={1.15} />

      {/* --- Buildings ---------------------------------------------------- */}
      <ResearchLab position={[-34, 0, -22]} rotation={Math.PI / 8} />
      <AIHub position={[34, 0, -24]} rotation={-Math.PI / 10} />

      {/* Secondary academic blocks framing a larger campus. */}
      <RigidBody type="fixed" colliders="cuboid">
        <mesh position={[-42, 2, 24]}>
          <boxGeometry args={[10, 4, 10]} />
          <meshStandardMaterial color={THEME.concrete} flatShading />
        </mesh>
        <mesh position={[44, 2.5, 22]}>
          <boxGeometry args={[9, 5, 9]} />
          <meshStandardMaterial color={THEME.concreteDark} flatShading />
        </mesh>
        <mesh position={[0, 3, -52]}>
          <boxGeometry args={[18, 6, 8]} />
          <meshStandardMaterial color={THEME.concrete} flatShading />
        </mesh>
        <mesh position={[-50, 3.5, -4]}>
          <boxGeometry args={[8, 7, 14]} />
          <meshStandardMaterial color={THEME.concreteDark} flatShading />
        </mesh>
        <mesh position={[50, 3.5, -2]}>
          <boxGeometry args={[8, 7, 14]} />
          <meshStandardMaterial color={THEME.concrete} flatShading />
        </mesh>
      </RigidBody>

      {/* Brand-orange accent bands on the big north hall. */}
      <mesh position={[0, 5.4, -47.9]}>
        <boxGeometry args={[18.05, 0.5, 0.2]} />
        <meshStandardMaterial
          color={THEME.orange}
          emissive={THEME.orange}
          emissiveIntensity={0.25}
        />
      </mesh>

      {/* --- Plaza furniture --------------------------------------------- */}
      <Bench position={[-6, 0, 6]} rotation={Math.PI / 4} />
      <Bench position={[6, 0, 6]} rotation={-Math.PI / 4} />
      <Bench position={[-6, 0, -6]} rotation={(Math.PI * 3) / 4} />
      <Bench position={[6, 0, -6]} rotation={(-Math.PI * 3) / 4} />
      <Planter position={[-10, 0, 0]} />
      <Planter position={[10, 0, 0]} rotation={Math.PI} />

      {/* Ring of lamps around the plaza edge. */}
      {Array.from({ length: 8 }).map((_, i) => {
        const a = (i / 8) * Math.PI * 2
        return (
          <Lamp
            key={i}
            position={[
              Math.cos(a) * (PLAZA_RADIUS - 1.5),
              0,
              Math.sin(a) * (PLAZA_RADIUS - 1.5),
            ]}
          />
        )
      })}

      {/* --- Scattered foliage ------------------------------------------- */}
      {scatter.map((it, i) =>
        it.kind === 'tree' ? (
          <Tree key={i} position={it.pos} rotation={it.rot} scale={it.scale} />
        ) : (
          <Lamp key={i} position={it.pos} rotation={it.rot} scale={it.scale} />
        ),
      )}

      {/* --- Interactive portals (data-driven) --------------------------- */}
      {SECTIONS.map((section) => (
        <InteractivePanel key={section.id} section={section} />
      ))}

      {/* Invisible perimeter walls so the player can't wander off-map. */}
      <PerimeterWalls />
    </>
  )
}

/** Four invisible static walls around the playable area. */
function PerimeterWalls() {
  const half = GROUND_SIZE / 2
  const h = 4
  const t = 1
  return (
    <RigidBody type="fixed" colliders={false}>
      <CuboidCollider args={[half, h, t]} position={[0, h, -half]} />
      <CuboidCollider args={[half, h, t]} position={[0, h, half]} />
      <CuboidCollider args={[t, h, half]} position={[-half, h, 0]} />
      <CuboidCollider args={[t, h, half]} position={[half, h, 0]} />
    </RigidBody>
  )
}
