import { useEffect, useState } from 'react'
import { useProgress } from '@react-three/drei'
import { useGameStore } from '../store/gameStore'
import { useAvatarStore } from '../store/avatarStore'
import './loading.css'

/**
 * Full-screen loading overlay. Tracks real asset progress via drei's
 * `useProgress`, then reveals an "Enter" button so the first interaction
 * (required for audio/pointer-lock on some browsers) starts the experience.
 */
export function LoadingScreen() {
  const { progress, active } = useProgress()
  const started = useGameStore((s) => s.started)
  const customizing = useAvatarStore((s) => s.customizing)
  const openCustomizer = useAvatarStore((s) => s.openCustomizer)
  const [ready, setReady] = useState(false)

  // Consider the world ready once loading settles near complete.
  useEffect(() => {
    if (!active && progress >= 99) {
      const t = setTimeout(() => setReady(true), 350)
      return () => clearTimeout(t)
    }
  }, [active, progress])

  // Safety net: some scenes load no async assets (so drei's progress can
  // stay at 0 / inactive forever). After a short grace period, unlock the
  // Enter button regardless so the loader never gets stuck.
  useEffect(() => {
    const t = setTimeout(() => setReady(true), 2500)
    return () => clearTimeout(t)
  }, [])

  // Show a friendly progress number that never sits at a flat 0%.
  const shownPct = Math.max(progress, ready ? 100 : 0)

  // Hide while the customizer is open or once the game has started.
  if (started || customizing) return null

  return (
    <div className="loading-root">
      <div className="loading-bg" />
      <div className="loading-content">
        <div className="loading-logo">CICA WORLD</div>
        <div className="loading-tag">
          A futuristic university research campus, in your browser
        </div>

        <div className="loading-bar">
          <div
            className="loading-fill"
            style={{ width: `${Math.min(100, shownPct)}%` }}
          />
        </div>
        <div className="loading-pct">
          {ready ? 'Ready' : `Loading ${Math.round(shownPct)}%`}
        </div>

        <button
          className="loading-enter"
          disabled={!ready}
          onClick={openCustomizer}
        >
          {ready ? 'Personaliza y entra' : 'Preparing…'}
        </button>

        <div className="loading-hint">
          Diseña tu avatar · Muévete con WASD o el joystick · Cruza los portales
          para explorar el campus
        </div>
      </div>
    </div>
  )
}
