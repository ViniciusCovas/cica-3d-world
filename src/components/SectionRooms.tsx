import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Billboard, RoundedBox, Text } from '@react-three/drei'
import { CuboidCollider, RigidBody } from '@react-three/rapier'
import { Color, Vector3 } from 'three'
import type { Mesh, MeshStandardMaterial } from 'three'
import { SECTIONS } from '../data/sections'
import type { SectionDef } from '../data/sections'
import { SECTION_ROOMS } from '../data/rooms'
import { THEME } from '../data/theme'
import { playerPosition } from '../systems/playerRef'
import { consumeInteract } from '../systems/input'
import { useGameStore } from '../store/gameStore'

/**
 * The five section sub-worlds. Each is a small, self-contained themed room
 * placed far from the campus (see data/rooms.ts). The player is teleported in
 * by walking through a campus portal, and walks into the room's glowing
 * "return" portal (or presses interact / the HUD button) to come back.
 *
 * All rooms are mounted at once on the shared physics ground; because they're
 * 1000+ units apart, only the one the player is standing in is ever on-screen.
 */
export function SectionRooms() {
  return (
    <>
      {SECTIONS.map((section) => (
        <SectionRoom key={section.id} section={section} />
      ))}
    </>
  )
}

const _returnWorld = new Vector3()
/** Where the return portal sits relative to the room origin. */
const RETURN_OFFSET: [number, number, number] = [0, 1.4, 12]
const RETURN_RADIUS = 2.4

function SectionRoom({ section }: { section: SectionDef }) {
  const room = SECTION_ROOMS[section.id]
  const [ox, , oz] = room.origin
  const accent = section.color
  const half = room.half

  const ringMat = useRef<MeshStandardMaterial>(null)
  const ringMesh = useRef<Mesh>(null)
  const exitToCampus = useGameStore((s) => s.exitToCampus)

  useFrame((state, delta) => {
    // Only run interaction logic for the room the player is actually in.
    const world = useGameStore.getState().world
    if (world !== section.id) return

    _returnWorld.set(ox + RETURN_OFFSET[0], 0, oz + RETURN_OFFSET[2])
    const dx = _returnWorld.x - playerPosition.x
    const dz = _returnWorld.z - playerPosition.z
    const near = dx * dx + dz * dz < RETURN_RADIUS * RETURN_RADIUS

    if (ringMesh.current) ringMesh.current.rotation.z += delta * 0.8
    if (ringMat.current) {
      ringMat.current.emissiveIntensity =
        1.2 + Math.sin(state.clock.elapsedTime * 2.5) * 0.4 + (near ? 0.8 : 0)
    }

    // Stepping into the return portal sends you home (seamless walk-through).
    // Also consume any pending interact press so it doesn't leak to the campus.
    if (near) {
      consumeInteract()
      exitToCampus()
    }
  })

  return (
    <group position={[ox, 0, oz]}>
      {/* --- Floor platform (collidable) -------------------------------- */}
      <RigidBody type="fixed" colliders={false}>
        <CuboidCollider args={[half, 0.1, half]} position={[0, -0.1, 0]} />
        {/* Perimeter walls so you can't fall off the island. */}
        <CuboidCollider args={[half, 3, 0.5]} position={[0, 3, -half]} />
        <CuboidCollider args={[half, 3, 0.5]} position={[0, 3, half]} />
        <CuboidCollider args={[0.5, 3, half]} position={[-half, 3, 0]} />
        <CuboidCollider args={[0.5, 3, half]} position={[half, 3, 0]} />
      </RigidBody>

      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[half * 2, half * 2]} />
        <meshStandardMaterial color={THEME.plaza} roughness={0.95} />
      </mesh>
      {/* Accent inlay border on the floor. */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
        <ringGeometry args={[half - 1.2, half - 0.8, 4]} />
        <meshBasicMaterial color={accent} transparent opacity={0.5} toneMapped={false} />
      </mesh>

      {/* --- Themed walls ----------------------------------------------- */}
      {[
        [0, 3, -half] as const,
        [-half, 3, 0] as const,
        [half, 3, 0] as const,
      ].map((p, i) => (
        <mesh
          key={i}
          position={[p[0], p[1], p[2]]}
          rotation={[0, i === 0 ? 0 : Math.PI / 2, 0]}
          receiveShadow
        >
          <boxGeometry args={[half * 2, 6, 0.4]} />
          <meshStandardMaterial color={THEME.concrete} />
        </mesh>
      ))}
      {/* Glowing accent band on the back wall. */}
      <mesh position={[0, 4.6, -half + 0.25]}>
        <boxGeometry args={[half * 2 - 1, 0.4, 0.1]} />
        <meshStandardMaterial color={accent} emissive={new Color(accent)} emissiveIntensity={0.6} toneMapped={false} />
      </mesh>

      {/* --- Lighting (tinted to the section accent) -------------------- */}
      <hemisphereLight args={['#ffffff', '#202028', 0.7]} />
      <pointLight position={[0, 7, 0]} intensity={28} distance={40} color={accent} />
      <directionalLight position={[6, 12, 6]} intensity={1.1} color="#fff4e2" />

      {/* --- Title ------------------------------------------------------- */}
      <Text
        position={[0, 4.6, -half + 0.4]}
        fontSize={1.1}
        color="#ffffff"
        anchorX="center"
        anchorY="middle"
        maxWidth={half * 2 - 2}
      >
        {section.content.heading}
      </Text>

      {/* --- Content board ---------------------------------------------- */}
      <Billboard position={[0, 3.4, -half + 1]}>
        <RoundedBox args={[half * 1.6, 4.2, 0.1]} radius={0.18} smoothness={4}>
          <meshStandardMaterial color={THEME.panel} />
        </RoundedBox>
        <mesh position={[0, 1.9, 0.06]}>
          <planeGeometry args={[half * 1.6, 0.14]} />
          <meshBasicMaterial color={accent} toneMapped={false} />
        </mesh>
        <Text
          position={[0, 1.2, 0.07]}
          fontSize={0.34}
          color="#eaf0ff"
          anchorX="center"
          anchorY="middle"
          maxWidth={half * 1.4}
          textAlign="center"
        >
          {section.content.body}
        </Text>
        {section.content.bullets.map((b, i) => (
          <Text
            key={b}
            position={[-half * 0.7, 0.1 - i * 0.55, 0.07]}
            fontSize={0.26}
            color="#c7cde6"
            anchorX="left"
            anchorY="middle"
            maxWidth={half * 1.5}
          >
            {'•  ' + b}
          </Text>
        ))}
      </Billboard>

      {/* --- Return portal --------------------------------------------- */}
      <group position={RETURN_OFFSET}>
        <mesh ref={ringMesh}>
          <torusGeometry args={[1.6, 0.18, 16, 48]} />
          <meshStandardMaterial
            ref={ringMat}
            color={THEME.orange}
            emissive={new Color(THEME.orange)}
            emissiveIntensity={1.4}
            toneMapped={false}
          />
        </mesh>
        <mesh>
          <circleGeometry args={[1.55, 48]} />
          <meshBasicMaterial color={THEME.orange} transparent opacity={0.18} toneMapped={false} />
        </mesh>
        <pointLight color={THEME.orange} intensity={6} distance={9} />
        <Billboard position={[0, 2.4, 0]}>
          <Text fontSize={0.34} color="#ffd9c2" anchorX="center" anchorY="middle">
            Volver al campus
          </Text>
        </Billboard>
      </group>
      {/* Ground marker for the return portal. */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[RETURN_OFFSET[0], 0.02, RETURN_OFFSET[2]]}>
        <ringGeometry args={[1.5, 1.9, 48]} />
        <meshBasicMaterial color={THEME.orange} transparent opacity={0.55} toneMapped={false} />
      </mesh>
    </group>
  )
}
