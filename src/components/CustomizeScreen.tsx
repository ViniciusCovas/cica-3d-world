import { Suspense, useRef } from 'react'
import type { ReactNode } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Environment } from '@react-three/drei'
import { Group } from 'three'
import { CicaCharacter } from './CicaCharacter'
import {
  ACCENT_COLORS,
  BODY_TYPES,
  CLOTH_COLORS,
  HAIR_COLORS,
  HAIR_STYLES,
  SKIN_TONES,
  useAvatarStore,
} from '../store/avatarStore'
import type { BodyType, HairStyle } from '../store/avatarStore'
import { THEME } from '../data/theme'
import './customize.css'

/**
 * Avatar customization screen. Shows a live, slowly-rotating 3D preview of the
 * exact same <CicaCharacter/> used in-world (so what you pick is what you get),
 * with swatch + chip controls bound to the persisted avatar store.
 *
 * Rendered as a DOM overlay; the caller decides when it's visible (it's shown
 * from the loading flow and reopenable from the in-game HUD).
 */
export function CustomizeScreen({ onDone }: { onDone: () => void }) {
  const config = useAvatarStore((s) => s.config)
  const set = useAvatarStore((s) => s.set)
  const randomize = useAvatarStore((s) => s.randomize)
  const reset = useAvatarStore((s) => s.reset)

  return (
    <div className="cz-root">
      <div className="cz-bg" />

      <div className="cz-panel">
        {/* ---- Live preview --------------------------------------------- */}
        <div className="cz-preview">
          <Canvas
            shadows
            camera={{ position: [0, 1.1, 3.4], fov: 35 }}
            dpr={[1, 2]}
          >
            <color attach="background" args={['#161320']} />
            <ambientLight intensity={0.5} />
            <directionalLight
              position={[3, 5, 4]}
              intensity={1.6}
              castShadow
              color="#fff0d6"
            />
            <directionalLight position={[-4, 2, -3]} intensity={0.5} color="#7fb6ff" />
            <Suspense fallback={null}>
              <group position={[0, -0.05, 0]}>
                <SpinningAvatar />
              </group>
              {/* Pedestal */}
              <mesh receiveShadow position={[0, -1.02, 0]}>
                <cylinderGeometry args={[0.9, 1, 0.1, 40]} />
                <meshStandardMaterial color={THEME.charcoal} />
              </mesh>
              <Environment preset="city" />
            </Suspense>
          </Canvas>
          <div className="cz-preview-tag">Vista previa en vivo</div>
        </div>

        {/* ---- Controls ------------------------------------------------- */}
        <div className="cz-controls">
          <header className="cz-head">
            <h2>Personaliza tu avatar</h2>
            <p>Diséñate y entra al campus Anáhuac.</p>
          </header>

          <Swatches
            label="Tono de piel"
            colors={SKIN_TONES}
            active={config.skin}
            onPick={(c) => set('skin', c)}
          />
          <Swatches
            label="Color de cabello"
            colors={HAIR_COLORS}
            active={config.hair}
            onPick={(c) => set('hair', c)}
          />
          <Chips<HairStyle>
            label="Estilo de cabello"
            options={HAIR_STYLES}
            active={config.hairStyle}
            labelFor={hairLabel}
            onPick={(v) => set('hairStyle', v)}
          />
          <Chips<BodyType>
            label="Complexión"
            options={BODY_TYPES}
            active={config.body}
            labelFor={bodyLabel}
            onPick={(v) => set('body', v)}
          />
          <Swatches
            label="Top / chamarra"
            colors={CLOTH_COLORS}
            active={config.top}
            onPick={(c) => set('top', c)}
          />
          <Swatches
            label="Pantalón"
            colors={CLOTH_COLORS}
            active={config.pants}
            onPick={(c) => set('pants', c)}
          />
          <Swatches
            label="Zapatos"
            colors={CLOTH_COLORS}
            active={config.shoes}
            onPick={(c) => set('shoes', c)}
          />
          <Swatches
            label="Acento (brillo)"
            colors={ACCENT_COLORS}
            active={config.accent}
            onPick={(c) => set('accent', c)}
          />

          <div className="cz-actions">
            <button className="cz-btn ghost" onClick={randomize}>
              Aleatorio
            </button>
            <button className="cz-btn ghost" onClick={reset}>
              Restablecer
            </button>
            <button className="cz-btn primary" onClick={onDone}>
              Entrar al campus
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

/** The preview avatar idles in place and turns slowly so you can see all sides. */
function SpinningAvatar() {
  return (
    <group rotation={[0, 0, 0]}>
      <AutoSpin>
        <CicaCharacter />
      </AutoSpin>
    </group>
  )
}

function AutoSpin({ children }: { children: ReactNode }) {
  const ref = useRef<Group>(null)
  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.y += delta * 0.6
  })
  return <group ref={ref}>{children}</group>
}

function Swatches({
  label,
  colors,
  active,
  onPick,
}: {
  label: string
  colors: readonly string[]
  active: string
  onPick: (c: string) => void
}) {
  return (
    <div className="cz-field">
      <span className="cz-label">{label}</span>
      <div className="cz-swatches">
        {colors.map((c) => (
          <button
            key={c}
            className={'cz-swatch' + (c === active ? ' is-active' : '')}
            style={{ background: c }}
            onClick={() => onPick(c)}
            aria-label={c}
          />
        ))}
      </div>
    </div>
  )
}

function Chips<T extends string>({
  label,
  options,
  active,
  labelFor,
  onPick,
}: {
  label: string
  options: readonly T[]
  active: T
  labelFor: (v: T) => string
  onPick: (v: T) => void
}) {
  return (
    <div className="cz-field">
      <span className="cz-label">{label}</span>
      <div className="cz-chips">
        {options.map((o) => (
          <button
            key={o}
            className={'cz-chip' + (o === active ? ' is-active' : '')}
            onClick={() => onPick(o)}
          >
            {labelFor(o)}
          </button>
        ))}
      </div>
    </div>
  )
}

function hairLabel(s: HairStyle): string {
  return { short: 'Corto', long: 'Largo', bun: 'Chongo', bald: 'Rapado' }[s]
}
function bodyLabel(b: BodyType): string {
  return { slim: 'Delgada', regular: 'Normal', broad: 'Robusta' }[b]
}
