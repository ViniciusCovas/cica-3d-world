import { useCallback, useRef, useState } from 'react'
import { clearJoystick, setJoystick } from '../systems/input'

const BASE_SIZE = 130
const KNOB_SIZE = 58
const MAX_RADIUS = (BASE_SIZE - KNOB_SIZE) / 2

/**
 * On-screen analog joystick for touch devices. Writes normalized movement
 * into the shared input layer. The Y axis is inverted so dragging up moves
 * the character forward.
 */
export function Joystick() {
  const baseRef = useRef<HTMLDivElement>(null)
  const center = useRef({ x: 0, y: 0 })
  const activeId = useRef<number | null>(null)
  const [knob, setKnob] = useState({ x: 0, y: 0 })

  const start = useCallback((e: React.PointerEvent) => {
    const rect = baseRef.current?.getBoundingClientRect()
    if (!rect) return
    center.current = {
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    }
    activeId.current = e.pointerId
    e.currentTarget.setPointerCapture(e.pointerId)
  }, [])

  const move = useCallback((e: React.PointerEvent) => {
    if (activeId.current !== e.pointerId) return
    let dx = e.clientX - center.current.x
    let dy = e.clientY - center.current.y
    const dist = Math.hypot(dx, dy)
    if (dist > MAX_RADIUS) {
      dx = (dx / dist) * MAX_RADIUS
      dy = (dy / dist) * MAX_RADIUS
    }
    setKnob({ x: dx, y: dy })
    // Normalize to [-1, 1]; invert Y for forward.
    setJoystick(dx / MAX_RADIUS, -dy / MAX_RADIUS)
  }, [])

  const end = useCallback((e: React.PointerEvent) => {
    if (activeId.current !== e.pointerId) return
    activeId.current = null
    setKnob({ x: 0, y: 0 })
    clearJoystick()
  }, [])

  return (
    <div
      ref={baseRef}
      onPointerDown={start}
      onPointerMove={move}
      onPointerUp={end}
      onPointerCancel={end}
      style={{
        position: 'absolute',
        left: 24,
        bottom: 28,
        width: BASE_SIZE,
        height: BASE_SIZE,
        borderRadius: '50%',
        background: 'rgba(20, 24, 40, 0.35)',
        border: '2px solid rgba(76, 201, 240, 0.5)',
        backdropFilter: 'blur(4px)',
        touchAction: 'none',
        pointerEvents: 'auto',
        userSelect: 'none',
      }}
    >
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: '50%',
          width: KNOB_SIZE,
          height: KNOB_SIZE,
          marginLeft: -KNOB_SIZE / 2,
          marginTop: -KNOB_SIZE / 2,
          transform: `translate(${knob.x}px, ${knob.y}px)`,
          borderRadius: '50%',
          background: 'rgba(76, 201, 240, 0.85)',
          boxShadow: '0 0 18px rgba(76, 201, 240, 0.7)',
        }}
      />
    </div>
  )
}
