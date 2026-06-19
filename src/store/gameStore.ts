import { create } from 'zustand'
import type { SectionId } from '../data/sections'
import { SECTION_ROOMS } from '../data/rooms'
import { requestTeleport } from '../systems/playerRef'

/** Which "world" the player is currently in: the main campus or a sub-world. */
export type WorldId = 'campus' | SectionId

/** Where the player spawns back on campus after exiting a sub-world. */
const CAMPUS_RETURN: [number, number, number] = [0, 1.2, 12]

interface GameState {
  /** Asset/scene loading progress 0..100. */
  loadingProgress: number
  /** True once the world is ready and the loading screen is dismissed. */
  started: boolean

  /** Section the player is currently standing in range of (portal nearby). */
  nearbySection: SectionId | null
  /** Section whose info modal is currently open (null = closed). */
  activeSection: SectionId | null

  /** The world the player is currently exploring. */
  world: WorldId

  /** Whether the device is treated as touch/mobile (controls the joystick). */
  isMobile: boolean
  /** Whether the controls help overlay is visible. */
  showHelp: boolean

  setLoadingProgress: (p: number) => void
  start: () => void

  setNearbySection: (id: SectionId | null) => void
  openSection: (id: SectionId) => void
  closeSection: () => void

  /** Teleport the player into a section's sub-world. */
  enterSection: (id: SectionId) => void
  /** Teleport the player back to the main campus plaza. */
  exitToCampus: () => void

  setMobile: (v: boolean) => void
  toggleHelp: () => void
}

export const useGameStore = create<GameState>((set) => ({
  loadingProgress: 0,
  started: false,

  nearbySection: null,
  activeSection: null,
  world: 'campus',

  isMobile:
    typeof window !== 'undefined' &&
    ('ontouchstart' in window || navigator.maxTouchPoints > 0),
  showHelp: false,

  setLoadingProgress: (p) =>
    set((s) => ({ loadingProgress: Math.max(s.loadingProgress, p) })),
  start: () => set({ started: true }),

  setNearbySection: (id) =>
    set((s) => (s.nearbySection === id ? s : { nearbySection: id })),
  openSection: (id) => set({ activeSection: id }),
  closeSection: () => set({ activeSection: null }),

  enterSection: (id) => {
    const spawn = SECTION_ROOMS[id].spawn
    requestTeleport(spawn[0], spawn[1], spawn[2])
    set({ world: id, activeSection: null, nearbySection: null })
  },
  exitToCampus: () => {
    requestTeleport(CAMPUS_RETURN[0], CAMPUS_RETURN[1], CAMPUS_RETURN[2])
    set({ world: 'campus', activeSection: null, nearbySection: null })
  },

  setMobile: (v) => set({ isMobile: v }),
  toggleHelp: () => set((s) => ({ showHelp: !s.showHelp })),
}))
