import { useEffect } from 'react'
import { useGameStore } from '../store/gameStore'
import { useAvatarStore } from '../store/avatarStore'
import { SECTION_MAP, SECTIONS } from '../data/sections'
import { Joystick } from './Joystick'
import { requestInteract } from '../systems/input'
import './ui.css'

/**
 * Full DOM UI overlay layered above the WebGL canvas: brand HUD, section
 * navigation chips, contextual interact prompt, mobile joystick + action
 * buttons, and the section info modal. Everything here is responsive and
 * does not block canvas input except where `pointer-events: auto` is set.
 */
export function UI() {
  const isMobile = useGameStore((s) => s.isMobile)
  const nearbySection = useGameStore((s) => s.nearbySection)
  const enterSection = useGameStore((s) => s.enterSection)
  const exitToCampus = useGameStore((s) => s.exitToCampus)
  const world = useGameStore((s) => s.world)
  const openCustomizer = useAvatarStore((s) => s.openCustomizer)

  const inCampus = world === 'campus'
  const currentRoom = world !== 'campus' ? SECTION_MAP[world] : null

  // Escape returns to campus when inside a sub-world.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && useGameStore.getState().world !== 'campus') {
        exitToCampus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [exitToCampus])

  const near = nearbySection ? SECTION_MAP[nearbySection] : null

  return (
    <div className="ui-root">
      {/* Brand */}
      <div className="hud-top">
        <div>
          <div className="hud-brand">CICA WORLD</div>
          <div className="hud-sub">
            {currentRoom ? currentRoom.label : 'Campus Anáhuac · interactivo'}
          </div>
        </div>
        <button className="hud-customize" onClick={openCustomizer}>
          ✦ Avatar
        </button>
      </div>

      {/* Section navigation chips — teleport straight into a sub-world. */}
      <nav className="hud-sections">
        {SECTIONS.map((s) => (
          <button
            key={s.id}
            className={`section-chip${
              world === s.id ? ' active' : nearbySection === s.id ? ' active' : ''
            }`}
            style={{ color: s.color }}
            onClick={() => enterSection(s.id)}
            title={s.tagline}
          >
            <span className="dot" style={{ background: s.color }} />
            <span style={{ color: '#eef1ff' }}>{s.label}</span>
          </button>
        ))}
      </nav>

      {/* Back-to-campus button while inside a sub-world. */}
      {currentRoom && (
        <button className="back-campus" onClick={exitToCampus}>
          ← Volver al campus
        </button>
      )}

      {/* Contextual interact prompt (desktop, only on campus). */}
      {inCampus && near && !isMobile && (
        <div className="interact-prompt" style={{ borderColor: near.color }}>
          <span className="interact-key" style={{ background: near.color }}>
            E
          </span>
          <span>
            Entrar a <strong>{near.label}</strong>
          </span>
        </div>
      )}

      {/* Desktop controls hint */}
      {!isMobile && (
        <div className="hud-help">
          WASD / flechas para moverte · Arrastra para mirar · Shift corre ·
          Espacio salta · E entra al portal
        </div>
      )}

      {/* Mobile controls */}
      {isMobile && (
        <>
          <Joystick />
          <div className="mobile-actions">
            {inCampus && near && (
              <button
                className="action-btn interact"
                style={{ borderColor: near.color }}
                onPointerDown={requestInteract}
              >
                ENTRAR
              </button>
            )}
          </div>
        </>
      )}
    </div>
  )
}
