import { RigidBody } from '@react-three/rapier'
import type { Vector3Tuple } from 'three'

interface PropProps {
  position: Vector3Tuple
  rotation?: number
  scale?: number
}

/** Low-poly stylized tree (cone canopy + trunk) with a static collider. */
export function Tree({ position, rotation = 0, scale = 1 }: PropProps) {
  return (
    <group position={position} rotation={[0, rotation, 0]} scale={scale}>
      <RigidBody type="fixed" colliders="cuboid">
        <mesh castShadow position={[0, 0.9, 0]}>
          <cylinderGeometry args={[0.18, 0.24, 1.8, 6]} />
          <meshStandardMaterial color="#6f4a2f" flatShading />
        </mesh>
      </RigidBody>
      {/* Canopy layers — decorative, no collider needed. */}
      <mesh castShadow position={[0, 2.1, 0]}>
        <coneGeometry args={[1.1, 1.6, 7]} />
        <meshStandardMaterial color="#3fa34d" flatShading />
      </mesh>
      <mesh castShadow position={[0, 2.9, 0]}>
        <coneGeometry args={[0.85, 1.3, 7]} />
        <meshStandardMaterial color="#4fb95f" flatShading />
      </mesh>
      <mesh castShadow position={[0, 3.6, 0]}>
        <coneGeometry args={[0.55, 1, 7]} />
        <meshStandardMaterial color="#5fce6f" flatShading />
      </mesh>
    </group>
  )
}

/** Stylized bench: a seat slab on two legs, collidable. */
export function Bench({ position, rotation = 0, scale = 1 }: PropProps) {
  return (
    <RigidBody type="fixed" colliders="cuboid">
      <group position={position} rotation={[0, rotation, 0]} scale={scale}>
        <mesh castShadow position={[0, 0.45, 0]}>
          <boxGeometry args={[1.6, 0.12, 0.5]} />
          <meshStandardMaterial color="#8a5a3b" flatShading />
        </mesh>
        <mesh castShadow position={[0, 0.75, -0.22]}>
          <boxGeometry args={[1.6, 0.5, 0.1]} />
          <meshStandardMaterial color="#8a5a3b" flatShading />
        </mesh>
        <mesh position={[-0.65, 0.22, 0]}>
          <boxGeometry args={[0.12, 0.45, 0.45]} />
          <meshStandardMaterial color="#3a3a3a" />
        </mesh>
        <mesh position={[0.65, 0.22, 0]}>
          <boxGeometry args={[0.12, 0.45, 0.45]} />
          <meshStandardMaterial color="#3a3a3a" />
        </mesh>
      </group>
    </RigidBody>
  )
}

/** Glowing lamp post — pole with collider + emissive head and a point light. */
export function Lamp({ position, rotation = 0, scale = 1 }: PropProps) {
  return (
    <group position={position} rotation={[0, rotation, 0]} scale={scale}>
      <RigidBody type="fixed" colliders="cuboid">
        <mesh castShadow position={[0, 1.5, 0]}>
          <cylinderGeometry args={[0.08, 0.1, 3, 8]} />
          <meshStandardMaterial color="#222633" />
        </mesh>
      </RigidBody>
      <mesh position={[0, 3.1, 0]}>
        <sphereGeometry args={[0.22, 12, 12]} />
        <meshStandardMaterial
          color="#fff3c4"
          emissive="#ffd76a"
          emissiveIntensity={2}
          toneMapped={false}
        />
      </mesh>
      <pointLight
        position={[0, 3.1, 0]}
        color="#ffe2a0"
        intensity={8}
        distance={10}
        castShadow={false}
      />
    </group>
  )
}

/** Decorative planter box with a small hedge (collidable). */
export function Planter({ position, rotation = 0, scale = 1 }: PropProps) {
  return (
    <RigidBody type="fixed" colliders="cuboid">
      <group position={position} rotation={[0, rotation, 0]} scale={scale}>
        <mesh castShadow position={[0, 0.3, 0]}>
          <boxGeometry args={[2, 0.6, 1]} />
          <meshStandardMaterial color="#d9c7a3" flatShading />
        </mesh>
        <mesh castShadow position={[0, 0.75, 0]}>
          <boxGeometry args={[1.8, 0.5, 0.85]} />
          <meshStandardMaterial color="#4fb95f" flatShading />
        </mesh>
      </group>
    </RigidBody>
  )
}
