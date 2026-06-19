import { Suspense, useEffect } from 'react'
import { Canvas } from '@react-three/fiber'
import { AdaptiveDpr, AdaptiveEvents, Preload } from '@react-three/drei'
import { Physics } from '@react-three/rapier'
import { World } from './components/World'
import { SectionRooms } from './components/SectionRooms'
import { Player } from './components/Player'
import { CameraController } from './components/CameraController'
import { UI } from './components/UI'
import { LoadingScreen } from './components/LoadingScreen'
import { CustomizeScreen } from './components/CustomizeScreen'
import { useGameStore } from './store/gameStore'
import { useAvatarStore } from './store/avatarStore'
import { installKeyboard } from './systems/input'
import './App.css'

export default function App() {
  const started = useGameStore((s) => s.started)
  const start = useGameStore((s) => s.start)
  const isMobile = useGameStore((s) => s.isMobile)
  const customizing = useAvatarStore((s) => s.customizing)
  const closeCustomizer = useAvatarStore((s) => s.closeCustomizer)

  // Global keyboard listeners live for the app's lifetime.
  useEffect(() => installKeyboard(), [])

  // Finishing customization closes the screen and (first time) starts the world.
  const handleCustomizeDone = () => {
    closeCustomizer()
    if (!started) start()
  }

  return (
    <div className="app-root">
      <Canvas
        // Flat, shadow-free render for a fast 2.5D / Tibia-style look.
        shadows={false}
        // Isometric-ish framing; the CameraController owns the actual transform.
        camera={{ position: [16, 20, 16], fov: 40, near: 0.5, far: 200 }}
        // Cap DPR for performance; AdaptiveDpr tunes it further at runtime.
        dpr={[1, isMobile ? 1.5 : 2]}
        gl={{
          antialias: !isMobile,
          powerPreference: 'high-performance',
        }}
      >
        <color attach="background" args={['#aeb9c9']} />

        <Suspense fallback={null}>
          <Physics
            // Pause physics until the player presses "Enter the campus".
            paused={!started}
            gravity={[0, -18, 0]}
            timeStep="vary"
          >
            <World />
            <SectionRooms />
            <Player spawn={[0, 1.2, 10]} />
          </Physics>

          <CameraController />

          {/* Performance helpers */}
          <AdaptiveDpr pixelated />
          <AdaptiveEvents />
          <Preload all />
        </Suspense>
      </Canvas>

      {/* DOM overlays */}
      {started && <UI />}
      <LoadingScreen />
      {customizing && <CustomizeScreen onDone={handleCustomizeDone} />}
    </div>
  )
}
