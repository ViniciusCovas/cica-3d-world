import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Billboard, Float, RoundedBox, Text } from '@react-three/drei'
import { Color, Mesh, MeshStandardMaterial, Vector3 } from 'three'
import type { Group } from 'three'
import type { SectionDef } from '../data/sections'
import { playerPosition } from '../systems/playerRef'
import { useGameStore } from '../store/gameStore'
import { consumeInteract } from '../systems/input'

/** Distance (world units) at which a portal becomes interactive. */
const TRIGGER_RADIUS = 4.5

const _portalWorld = new Vector3()

interface InteractivePanelProps {
  section: SectionDef
}

/**
 * A self-contained interactive zone: a glowing portal ring, a floating
 * info card, an in-world sign, and proximity logic that updates the store
 * and opens the section modal when the player presses interact nearby.
 */
export function InteractivePanel({ section }: InteractivePanelProps) {
  const group = useRef<Group>(null)
  const ring = useRef<Mesh>(null)
  const glow = useRef<MeshStandardMaterial>(null)
  const isNear = useRef(false)

  const setNearbySection = useGameStore((s) => s.setNearbySection)
  const enterSection = useGameStore((s) => s.enterSection)
  const accent = section.color

  useFrame((state, delta) => {
    if (!group.current) return
    group.current.getWorldPosition(_portalWorld)

    // Proximity check against the player (XZ distance only).
    const dx = _portalWorld.x - playerPosition.x
    const dz = _portalWorld.z - playerPosition.z
    const distSq = dx * dx + dz * dz
    const near = distSq < TRIGGER_RADIUS * TRIGGER_RADIUS

    if (near !== isNear.current) {
      isNear.current = near
      // Only claim/release the nearby slot for THIS section.
      const current = useGameStore.getState().nearbySection
      if (near) setNearbySection(section.id)
      else if (current === section.id) setNearbySection(null)
    }

    // Spin + pulse the portal ring.
    if (ring.current) ring.current.rotation.z += delta * 0.6
    if (glow.current) {
      const pulse = near ? 1.8 : 1
      glow.current.emissiveIntensity =
        (1.1 + Math.sin(state.clock.elapsedTime * 2) * 0.3) * pulse
    }

    // Pressing interact while near teleports into the section's sub-world.
    if (near && consumeInteract()) {
      enterSection(section.id)
    }
  })

  return (
    <group
      ref={group}
      position={section.position}
      rotation={[0, section.rotationY, 0]}
    >
      {/* --- Portal ring ------------------------------------------------ */}
      <group position={[0, 2.4, 0]}>
        <mesh ref={ring}>
          <torusGeometry args={[1.5, 0.16, 16, 48]} />
          <meshStandardMaterial
            ref={glow}
            color={accent}
            emissive={new Color(accent)}
            emissiveIntensity={1.2}
            toneMapped={false}
          />
        </mesh>
        {/* Energy disc inside the ring */}
        <mesh>
          <circleGeometry args={[1.45, 48]} />
          <meshBasicMaterial
            color={accent}
            transparent
            opacity={0.16}
            toneMapped={false}
          />
        </mesh>
      </group>

      {/* Portal accent light (cheap, no shadows). */}
      <pointLight
        position={[0, 2.4, 0.4]}
        color={accent}
        intensity={6}
        distance={9}
      />

      {/* --- Floating info card ----------------------------------------- */}
      <Float speed={2} rotationIntensity={0} floatIntensity={0.6}>
        <Billboard position={[0, 4.6, 0]}>
          <RoundedBox args={[3.4, 1.5, 0.08]} radius={0.12} smoothness={4}>
            <meshStandardMaterial color="#10121f" />
          </RoundedBox>
          {/* Accent border bar */}
          <mesh position={[0, 0.66, 0.05]}>
            <planeGeometry args={[3.4, 0.12]} />
            <meshBasicMaterial color={accent} toneMapped={false} />
          </mesh>
          <Text
            position={[0, 0.28, 0.06]}
            fontSize={0.34}
            color="#ffffff"
            anchorX="center"
            anchorY="middle"
            maxWidth={3}
          >
            {section.label}
          </Text>
          <Text
            position={[0, -0.18, 0.06]}
            fontSize={0.17}
            color="#aab0d0"
            anchorX="center"
            anchorY="middle"
            maxWidth={3}
            textAlign="center"
          >
            {section.tagline}
          </Text>
          <Text
            position={[0, -0.56, 0.06]}
            fontSize={0.14}
            color={accent}
            anchorX="center"
            anchorY="middle"
          >
            Walk closer to enter
          </Text>
        </Billboard>
      </Float>

      {/* --- In-world sign post (no copyrighted logos) ------------------ */}
      <group position={[0, 0, 2.2]}>
        <mesh castShadow position={[0, 0.75, 0]}>
          <cylinderGeometry args={[0.06, 0.06, 1.5, 8]} />
          <meshStandardMaterial color="#2b2d42" />
        </mesh>
        <mesh castShadow position={[0, 1.6, 0]}>
          <boxGeometry args={[1.8, 0.5, 0.08]} />
          <meshStandardMaterial color="#1b1d2e" />
        </mesh>
        <Text
          position={[0, 1.6, 0.06]}
          fontSize={0.22}
          color={accent}
          anchorX="center"
          anchorY="middle"
          maxWidth={1.6}
        >
          {section.label}
        </Text>
      </group>

      {/* Glowing pad on the ground marking the trigger zone. */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <ringGeometry args={[1.4, 1.7, 48]} />
        <meshBasicMaterial
          color={accent}
          transparent
          opacity={0.5}
          toneMapped={false}
        />
      </mesh>
    </group>
  )
}
