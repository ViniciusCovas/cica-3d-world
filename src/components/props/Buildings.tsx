import { RigidBody } from '@react-three/rapier'
import { Text } from '@react-three/drei'
import type { Vector3Tuple } from 'three'

/**
 * Stylized research-lab building inspired by Latin American modernist
 * campus architecture: clean concrete volumes, deep brise-soleil louvers,
 * colored accent panels and a planted terrace. All static colliders.
 */
export function ResearchLab({
  position,
  rotation = 0,
}: {
  position: Vector3Tuple
  rotation?: number
}) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <RigidBody type="fixed" colliders="cuboid">
        {/* Main mass */}
        <mesh castShadow receiveShadow position={[0, 3, 0]}>
          <boxGeometry args={[10, 6, 7]} />
          <meshStandardMaterial color="#d7d2c4" flatShading />
        </mesh>
        {/* Raised second volume (offset, Niemeyer-ish) */}
        <mesh castShadow receiveShadow position={[2.5, 7.2, -0.5]}>
          <boxGeometry args={[5, 2.4, 5]} />
          <meshStandardMaterial color="#c8c2b2" flatShading />
        </mesh>
        {/* Supporting pilotis (columns lifting the volume) */}
        {[-4, -1.5, 1.5, 4].map((x) => (
          <mesh key={x} position={[x, 1, 3.6]} castShadow>
            <cylinderGeometry args={[0.2, 0.2, 2, 8]} />
            <meshStandardMaterial color="#b5b0a2" />
          </mesh>
        ))}
      </RigidBody>

      {/* Brise-soleil louver screen (decorative). */}
      {Array.from({ length: 9 }).map((_, i) => (
        <mesh key={i} position={[-4 + i, 3, 3.55]}>
          <boxGeometry args={[0.12, 5.4, 0.4]} />
          <meshStandardMaterial color="#9a958a" />
        </mesh>
      ))}

      {/* Accent color band */}
      <mesh position={[0, 5.6, 3.56]}>
        <boxGeometry args={[10, 0.5, 0.05]} />
        <meshStandardMaterial color="#f72585" emissive="#f72585" emissiveIntensity={0.3} />
      </mesh>

      {/* Building sign (text, not a logo). */}
      <Text
        position={[-2.4, 6.6, 3.6]}
        fontSize={0.6}
        color="#2b2d42"
        anchorX="center"
        anchorY="middle"
      >
        RESEARCH LAB
      </Text>
    </group>
  )
}

/**
 * The AI Hub: a more futuristic glass-and-steel pavilion with a glowing
 * roof spire. Latin American modernism meets a tech landmark.
 */
export function AIHub({
  position,
  rotation = 0,
}: {
  position: Vector3Tuple
  rotation?: number
}) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <RigidBody type="fixed" colliders="cuboid">
        {/* Glass drum base */}
        <mesh castShadow receiveShadow position={[0, 2.5, 0]}>
          <cylinderGeometry args={[5, 5.5, 5, 10]} />
          <meshStandardMaterial
            color="#1f3b73"
            metalness={0.3}
            roughness={0.2}
            flatShading
          />
        </mesh>
        {/* Mezzanine ring */}
        <mesh castShadow position={[0, 5.2, 0]}>
          <cylinderGeometry args={[4.2, 4.2, 0.6, 10]} />
          <meshStandardMaterial color="#c8c2b2" />
        </mesh>
        {/* Roof cone */}
        <mesh castShadow position={[0, 7, 0]}>
          <coneGeometry args={[4.6, 3, 10]} />
          <meshStandardMaterial color="#15294f" flatShading />
        </mesh>
      </RigidBody>

      {/* Vertical glowing window mullions. */}
      {Array.from({ length: 10 }).map((_, i) => {
        const a = (i / 10) * Math.PI * 2
        return (
          <mesh
            key={i}
            position={[Math.sin(a) * 5.05, 2.5, Math.cos(a) * 5.05]}
            rotation={[0, a, 0]}
          >
            <boxGeometry args={[0.12, 4.4, 0.1]} />
            <meshStandardMaterial
              color="#4cc9f0"
              emissive="#4cc9f0"
              emissiveIntensity={0.8}
              toneMapped={false}
            />
          </mesh>
        )
      })}

      {/* Glowing spire. */}
      <mesh position={[0, 9.4, 0]}>
        <cylinderGeometry args={[0.08, 0.08, 2, 6]} />
        <meshStandardMaterial
          color="#4cc9f0"
          emissive="#4cc9f0"
          emissiveIntensity={3}
          toneMapped={false}
        />
      </mesh>
      <pointLight position={[0, 10.4, 0]} color="#4cc9f0" intensity={20} distance={25} />
      <mesh position={[0, 10.5, 0]}>
        <sphereGeometry args={[0.25, 12, 12]} />
        <meshBasicMaterial color="#9be7ff" toneMapped={false} />
      </mesh>

      <Text
        position={[0, 6, 5.2]}
        fontSize={0.7}
        color="#9be7ff"
        anchorX="center"
        anchorY="middle"
      >
        AI HUB
      </Text>
    </group>
  )
}
