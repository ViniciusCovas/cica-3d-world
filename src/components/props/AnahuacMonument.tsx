import { RigidBody } from '@react-three/rapier'
import { Text } from '@react-three/drei'
import { THEME } from '../../data/theme'

/**
 * Anáhuac plaza monument — a clean low-poly prism (a tapered triangular
 * obelisk) that reads clearly from the fixed isometric / top-down camera.
 * Instead of a thin extruded letter (which disappears edge-on from above),
 * this is a solid chunky landmark in brand orange with an "A" tablet on the
 * front face, sitting on a round limestone pedestal. Collidable.
 */
export function AnahuacMonument({
  position = [0, 0, 0],
  scale = 1,
}: {
  position?: [number, number, number]
  scale?: number
}) {
  return (
    <group position={position} scale={scale}>
      {/* --- Pedestal (collidable) --------------------------------------- */}
      <RigidBody type="fixed" colliders="cuboid">
        <mesh position={[0, 0.3, 0]}>
          <cylinderGeometry args={[2.4, 2.7, 0.6, 6]} />
          <meshToonMaterial color={THEME.plazaEdge} />
        </mesh>
        <mesh position={[0, 0.66, 0]}>
          <cylinderGeometry args={[2.0, 2.2, 0.16, 6]} />
          <meshToonMaterial color={THEME.concrete} />
        </mesh>
      </RigidBody>

      {/* --- The prism obelisk (collidable) ------------------------------ */}
      <RigidBody type="fixed" colliders="hull">
        {/* A 3-sided tapered prism = a bold triangular spire, low-poly. */}
        <mesh position={[0, 2.9, 0]} rotation={[0, Math.PI, 0]}>
          <cylinderGeometry args={[0.55, 1.5, 4.4, 3]} />
          <meshToonMaterial color={THEME.orange} />
        </mesh>
      </RigidBody>

      {/* Cap gem on top for a bit of sparkle. */}
      <mesh position={[0, 5.3, 0]} rotation={[0, Math.PI, 0]}>
        <coneGeometry args={[0.6, 0.9, 3]} />
        <meshStandardMaterial
          color={THEME.orange}
          emissive={THEME.orange}
          emissiveIntensity={0.6}
          toneMapped={false}
        />
      </mesh>

      {/* Front "A" tablet so the brand still reads up close. */}
      <Text
        position={[0, 2.6, 1.0]}
        fontSize={1.8}
        color="#ffffff"
        anchorX="center"
        anchorY="middle"
        outlineWidth={0.04}
        outlineColor={THEME.charcoal}
      >
        A
      </Text>
    </group>
  )
}
