import { useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { CapsuleCollider, RigidBody, useRapier } from '@react-three/rapier'
import type { RapierRigidBody } from '@react-three/rapier'
import { Group, MathUtils, Vector3 } from 'three'
import { consumeJump, input } from '../systems/input'
import { playerPosition, playerState, teleport } from '../systems/playerRef'
import { CicaCharacter } from './CicaCharacter'

const WALK_SPEED = 4.5
const RUN_SPEED = 9
const JUMP_VELOCITY = 7
const ACCEL = 14 // ground responsiveness
const AIR_ACCEL = 4 // looser air control

// Capsule: half-height 0.5 + radius 0.5 => bottom ~1.0 below center.
const GROUND_RAY_LEN = 1.15

// Scratch vectors reused every frame (no per-frame allocations).
const _desired = new Vector3()
const _camForward = new Vector3()
const _camRight = new Vector3()
const _linvel = new Vector3()

interface PlayerProps {
  /** Where the player spawns in the world. */
  spawn?: [number, number, number]
}

export function Player({ spawn = [0, 1.2, 8] }: PlayerProps) {
  const body = useRef<RapierRigidBody>(null)
  const mesh = useRef<Group>(null)
  const camera = useThree((s) => s.camera)
  const { rapier, world } = useRapier()

  const grounded = useRef(false)
  const wasAirborne = useRef(false)

  useFrame((_, rawDelta) => {
    const rb = body.current
    if (!rb) return
    const delta = Math.min(rawDelta, 1 / 30)

    // --- Consume a pending teleport (portal in/out) ----------------------
    if (teleport.pending) {
      const [tx, ty, tz] = teleport.pending
      teleport.pending = null
      rb.setTranslation({ x: tx, y: ty, z: tz }, true)
      rb.setLinvel({ x: 0, y: 0, z: 0 }, true)
      playerPosition.set(tx, ty, tz)
      return // skip this frame's movement; resume next step at the new spot
    }

    // --- Ground check via a short downward ray (reliable airborne flag) --
    const origin = rb.translation()
    const ray = new rapier.Ray(
      { x: origin.x, y: origin.y, z: origin.z },
      { x: 0, y: -1, z: 0 },
    )
    const hit = world.castRay(
      ray,
      GROUND_RAY_LEN,
      true,
      undefined,
      undefined,
      undefined,
      rb,
    )
    // Treat a hit just below the capsule as "grounded".
    const onGround = hit !== null && hit.timeOfImpact <= GROUND_RAY_LEN
    grounded.current = onGround

    // --- Camera-relative movement basis (flattened to XZ plane) ----------
    camera.getWorldDirection(_camForward)
    _camForward.y = 0
    _camForward.normalize()
    _camRight.set(_camForward.z, 0, -_camForward.x)

    _desired.set(0, 0, 0)
    _desired.addScaledVector(_camForward, input.move.y)
    _desired.addScaledVector(_camRight, input.move.x)

    const inputMag = Math.min(1, _desired.length()) // analog joystick aware
    const hasInput = inputMag > 0.01
    if (hasInput) _desired.normalize()

    // Run only when actually pushing hard (joystick) or holding shift (keys).
    const wantRun = input.run || inputMag > 0.85
    const speed = (wantRun ? RUN_SPEED : WALK_SPEED) * inputMag
    const targetVx = _desired.x * speed
    const targetVz = _desired.z * speed

    // --- Steer horizontal velocity toward target (frame-rate independent) -
    const cur = rb.linvel()
    const accel = onGround ? ACCEL : AIR_ACCEL
    const tt = 1 - Math.exp(-accel * delta)
    _linvel.set(
      MathUtils.lerp(cur.x, targetVx, tt),
      cur.y,
      MathUtils.lerp(cur.z, targetVz, tt),
    )

    // --- Jump (only when grounded) ---------------------------------------
    if (consumeJump() && onGround) {
      _linvel.y = JUMP_VELOCITY
      grounded.current = false
    }

    rb.setLinvel(_linvel, true)

    // --- Publish position + motion state ---------------------------------
    playerPosition.set(origin.x, origin.y, origin.z)

    const horizSpeed = Math.hypot(_linvel.x, _linvel.z)
    playerState.speed = horizSpeed
    // Map measured speed to a 0..1 gait (idle -> walk -> run).
    const targetGait = MathUtils.clamp(horizSpeed / RUN_SPEED, 0, 1)
    playerState.gait = MathUtils.lerp(playerState.gait, targetGait, 1 - Math.exp(-10 * delta))
    playerState.moving = hasInput
    playerState.airborne = !onGround

    // Landing detection -> squash impulse that decays each frame.
    if (onGround && wasAirborne.current) {
      playerState.landImpact = Math.min(1, Math.abs(cur.y) / JUMP_VELOCITY + 0.4)
    }
    playerState.landImpact = Math.max(0, playerState.landImpact - delta * 4)
    wasAirborne.current = !onGround

    // Hard floor safety net: if the player falls through, respawn.
    if (origin.y < -10) {
      rb.setTranslation({ x: spawn[0], y: spawn[1], z: spawn[2] }, true)
      rb.setLinvel({ x: 0, y: 0, z: 0 }, true)
    }

    // --- Orient the visible mesh toward movement direction (shortest arc) -
    if (hasInput && mesh.current) {
      const targetFacing = Math.atan2(_desired.x, _desired.z)
      playerState.facing = dampAngle(playerState.facing, targetFacing, delta * 14)
      mesh.current.rotation.y = playerState.facing
    }
  })

  return (
    <RigidBody
      ref={body}
      colliders={false}
      position={spawn}
      enabledRotations={[false, false, false]}
      linearDamping={0.2}
      friction={0.4}
      canSleep={false}
      ccd
    >
      <CapsuleCollider args={[0.5, 0.5]} />
      <group ref={mesh}>
        <CicaCharacter />
      </group>
    </RigidBody>
  )
}

/** Lerp between two angles taking the shortest path (avoids spin-arounds). */
function dampAngle(current: number, target: number, t: number): number {
  let diff = ((target - current + Math.PI) % (Math.PI * 2)) - Math.PI
  if (diff < -Math.PI) diff += Math.PI * 2
  return current + diff * Math.min(1, t)
}
