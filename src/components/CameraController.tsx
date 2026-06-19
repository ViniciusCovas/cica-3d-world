import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { MathUtils, Vector3 } from 'three'
import { playerPosition } from '../systems/playerRef'

/**
 * Fixed isometric 3/4 follow camera (Tibia / classic RPG style).
 *
 * The camera angle never rotates — it sits at a constant offset above and
 * behind the player and simply tracks them, so the whole world is always seen
 * from the same tilted top-down perspective. Wheel / pinch only zooms in and
 * out along that fixed direction.
 */

// Fixed isometric offset direction (normalized below). A 3/4 view: high up,
// pulled back on +x/+z so we look down toward -x/-z over the player.
const OFFSET_DIR = new Vector3(1, 1.25, 1).normalize()
const BASE_DISTANCE = 26
const MIN_ZOOM = 0.6 // closer in
const MAX_ZOOM = 1.8 // pulled back for a wide overview
const LOOK_HEIGHT = 1.0 // aim slightly above the player's feet

const _target = new Vector3()
const _desiredPos = new Vector3()
const _lookAt = new Vector3()

export function CameraController() {
  const camera = useThree((s) => s.camera)
  const gl = useThree((s) => s.gl)

  const zoom = useRef(1)

  // Pinch-to-zoom bookkeeping (two-finger).
  const pinchDist = useRef(0)
  const pointers = useRef(new Map<number, { x: number; y: number }>())

  useEffect(() => {
    const el = gl.domElement

    const onDown = (e: PointerEvent) => {
      pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
      if (pointers.current.size === 2) pinchDist.current = currentPinchDistance()
    }

    const onMove = (e: PointerEvent) => {
      if (pointers.current.has(e.pointerId)) {
        pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
      }
      // Two-finger pinch zoom only — no rotation.
      if (pointers.current.size === 2) {
        const d = currentPinchDistance()
        if (pinchDist.current > 0) {
          const delta = pinchDist.current - d
          zoom.current = MathUtils.clamp(
            zoom.current + delta * 0.004,
            MIN_ZOOM,
            MAX_ZOOM,
          )
        }
        pinchDist.current = d
      }
    }

    const onUp = (e: PointerEvent) => {
      pointers.current.delete(e.pointerId)
      if (pointers.current.size < 2) pinchDist.current = 0
    }

    function currentPinchDistance() {
      const pts = [...pointers.current.values()]
      if (pts.length < 2) return 0
      return Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y)
    }

    const onWheel = (e: WheelEvent) => {
      e.preventDefault()
      zoom.current = MathUtils.clamp(
        zoom.current + e.deltaY * 0.0012,
        MIN_ZOOM,
        MAX_ZOOM,
      )
    }

    el.addEventListener('pointerdown', onDown)
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onUp)
    el.addEventListener('wheel', onWheel, { passive: false })

    return () => {
      el.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
      el.removeEventListener('wheel', onWheel)
    }
  }, [gl])

  useFrame((_, delta) => {
    _target.copy(playerPosition)
    _target.y += LOOK_HEIGHT

    // Desired position = player + fixed isometric direction * distance.
    const dist = BASE_DISTANCE * zoom.current
    _desiredPos
      .copy(OFFSET_DIR)
      .multiplyScalar(dist)
      .add(_target)

    const t = 1 - Math.exp(-9 * delta)
    camera.position.lerp(_desiredPos, t)

    // Look-at also lerps so big teleports glide instead of snapping harshly.
    _lookAt.lerp(_target, t)
    camera.lookAt(_lookAt)
  })

  return null
}
