import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Group, MathUtils } from 'three'
import { playerState } from '../systems/playerRef'
import { BODY_WIDTH, useAvatarStore } from '../store/avatarStore'

/**
 * Low-poly RPG "token" character (Tibia / top-down style). Instead of an
 * articulated human, it's a clean, readable game piece: a rounded body capsule
 * in the shirt color, a head with skin + simple hair, and a clear forward
 * indicator (visor + cap brim) so the facing direction is obvious from the
 * fixed isometric camera.
 *
 * It still reads all colors / hair / body from the avatar customization store
 * and reacts to `playerState` (a light bob + lean while moving, a squash on
 * landing) — no skeleton, no per-limb rig, so it stays cheap and never looks
 * "weird" from above.
 */
export function CicaCharacter() {
  const root = useRef<Group>(null)
  const lean = useRef<Group>(null)

  // Continuous phase so the bob never snaps when speed changes.
  const phase = useRef(0)

  const config = useAvatarStore((s) => s.config)
  const widthMul = BODY_WIDTH[config.body]

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 1 / 30)
    const { gait, airborne, landImpact } = playerState

    const freq = MathUtils.lerp(6, 12, gait)
    phase.current += delta * freq * (gait > 0.02 ? 1 : 0)
    const t = phase.current

    if (root.current) {
      // Hop/bob: rises on each step; tiny idle breathing when still.
      const bob = Math.abs(Math.sin(t)) * 0.12 * gait
      const breathe = gait < 0.02 && !airborne
        ? Math.sin(performance.now() * 0.002) * 0.02
        : 0
      root.current.position.y = -1 + bob + breathe

      // Squash & stretch on landing / in air for a lively pop.
      const squash = airborne ? 1.06 : 1 - landImpact * 0.25
      const stretch = airborne ? 0.94 : 1 + landImpact * 0.12
      root.current.scale.set(stretch * widthMul, squash, stretch * widthMul)
    }

    // Forward lean + side wobble that grow with speed.
    if (lean.current) {
      const targetLean = airborne ? 0.18 : gait * 0.22
      lean.current.rotation.x = MathUtils.lerp(lean.current.rotation.x, targetLean, 0.15)
      lean.current.rotation.z = Math.sin(t) * 0.06 * gait
    }
  })

  const { skin, hair, hairStyle, top, accent } = config
  const topDark = shade(top, -0.22)

  return (
    <group ref={root} position={[0, -1, 0]}>
      <group ref={lean}>
        {/* ===== Body capsule (shirt color) ============================== */}
        <mesh position={[0, 0.62, 0]}>
          <capsuleGeometry args={[0.42, 0.62, 6, 16]} />
          <meshToonMaterial color={top} />
        </mesh>
        {/* Base ring / belt accent — reads as a clean silhouette from above. */}
        <mesh position={[0, 0.28, 0]}>
          <cylinderGeometry args={[0.43, 0.46, 0.16, 18]} />
          <meshToonMaterial color={topDark} />
        </mesh>
        {/* Glowing chest accent so the team color pops. */}
        <mesh position={[0, 0.66, 0.4]}>
          <boxGeometry args={[0.16, 0.34, 0.04]} />
          <meshStandardMaterial
            color={accent}
            emissive={accent}
            emissiveIntensity={0.9}
            toneMapped={false}
          />
        </mesh>

        {/* ===== Head =================================================== */}
        <group position={[0, 1.32, 0]}>
          <mesh scale={[0.92, 0.92, 0.92]}>
            <sphereGeometry args={[0.3, 18, 18]} />
            <meshToonMaterial color={skin} />
          </mesh>
          <Hair style={hairStyle} color={hair} />
          {/* Forward indicator: a dark visor band makes facing obvious. */}
          <mesh position={[0, 0.0, 0.27]}>
            <boxGeometry args={[0.34, 0.1, 0.06]} />
            <meshBasicMaterial color="#1a1620" />
          </mesh>
          {/* Little nose cone reinforces the front direction. */}
          <mesh position={[0, -0.08, 0.3]}>
            <coneGeometry args={[0.05, 0.1, 8]} />
            <meshToonMaterial color={shade(skin, -0.1)} />
          </mesh>
        </group>

        {/* Tiny pointed foot wedge at the front so direction reads on the floor. */}
        <mesh position={[0, 0.06, 0.34]} rotation={[Math.PI / 2, 0, Math.PI / 4]}>
          <coneGeometry args={[0.14, 0.18, 4]} />
          <meshToonMaterial color={accent} />
        </mesh>
      </group>
    </group>
  )
}

function Hair({ style, color }: { style: string; color: string }) {
  if (style === 'bald') return null
  return (
    <group>
      {/* Cap shell over the crown. */}
      <mesh position={[0, 0.05, -0.01]} scale={[1, 0.95, 1]}>
        <sphereGeometry args={[0.31, 16, 16, 0, Math.PI * 2, 0, Math.PI / 1.8]} />
        <meshToonMaterial color={color} />
      </mesh>
      {style === 'long' && (
        <mesh position={[0, -0.18, -0.14]}>
          <boxGeometry args={[0.42, 0.4, 0.14]} />
          <meshToonMaterial color={color} />
        </mesh>
      )}
      {style === 'bun' && (
        <mesh position={[0, 0.2, -0.16]}>
          <sphereGeometry args={[0.14, 14, 14]} />
          <meshToonMaterial color={color} />
        </mesh>
      )}
    </group>
  )
}

/** Tint helper: shift a hex color toward black (amt<0) or white (amt>0). */
function shade(hex: string, amt: number): string {
  const n = parseInt(hex.replace('#', ''), 16)
  let r = (n >> 16) & 0xff
  let g = (n >> 8) & 0xff
  let b = n & 0xff
  const f = (c: number) =>
    Math.round(amt < 0 ? c * (1 + amt) : c + (255 - c) * amt)
  r = Math.min(255, Math.max(0, f(r)))
  g = Math.min(255, Math.max(0, f(g)))
  b = Math.min(255, Math.max(0, f(b)))
  return '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)
}
