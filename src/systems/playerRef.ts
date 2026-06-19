import { Vector3 } from 'three'

/**
 * Shared, mutable world-space position of the player. Written by <Player/>
 * every physics step and read by the camera and proximity systems. Using a
 * module-level vector avoids prop drilling and per-frame React state churn.
 */
export const playerPosition = new Vector3(0, 1, 8)

/**
 * Live animation/motion state published by <Player/> and consumed by the
 * procedural character rig (<CicaCharacter/>) to blend idle/walk/run/jump.
 */
export const playerState = {
  /** Facing angle (radians, around Y) — smoothly steered toward movement. */
  facing: 0,
  /** Horizontal speed in world units/sec. */
  speed: 0,
  /** Normalized gait 0..1 (0 = idle, ~0.5 = walk, 1 = full run). */
  gait: 0,
  /** True while any movement input is held. */
  moving: false,
  /** True while airborne (drives the jump/air pose). */
  airborne: false,
  /** Spikes briefly on landing — drives a squash-and-stretch on touchdown. */
  landImpact: 0,
}

/**
 * One-shot teleport request. UI / portal logic sets `pending` to a world-space
 * target; <Player/> consumes it on the next physics step (hard-setting the
 * rigid body's translation and zeroing velocity) then clears it. Using a plain
 * object keeps this out of React state so it never causes a re-render.
 */
export const teleport: { pending: [number, number, number] | null } = {
  pending: null,
}

/** Queue a teleport to an absolute world position (consumed by <Player/>). */
export function requestTeleport(x: number, y: number, z: number) {
  teleport.pending = [x, y, z]
}
