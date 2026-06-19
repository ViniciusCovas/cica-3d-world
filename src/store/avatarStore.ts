import { create } from 'zustand'

/**
 * Avatar customization state. Drives the proportional stylized human rig in
 * <CicaCharacter/>. Everything is plain colors + a couple of enumerated style
 * choices so the character is built entirely from primitives — zero external
 * assets. The chosen look is persisted to localStorage so it survives reloads.
 */

export type HairStyle = 'short' | 'long' | 'bun' | 'bald'
export type BodyType = 'slim' | 'regular' | 'broad'

export interface AvatarConfig {
  /** Skin tone. */
  skin: string
  /** Hair color. */
  hair: string
  /** Hair silhouette. */
  hairStyle: HairStyle
  /** Jacket / top color. */
  top: string
  /** Pants color. */
  pants: string
  /** Shoe color. */
  shoes: string
  /** Glowing accent (zipper / trim). */
  accent: string
  /** Overall build — subtly scales shoulders/torso width. */
  body: BodyType
}

/** Curated swatch palettes shown in the customization screen. */
export const SKIN_TONES = [
  '#ffe0c4', '#f7c79b', '#e3a877', '#c68642', '#8d5524', '#5a3620',
]
export const HAIR_COLORS = [
  '#1c1117', '#2e1f16', '#5a3a23', '#8a5a2b', '#c79a4b', '#9aa0a6',
  '#3a2a4a', '#b5477a',
]
export const CLOTH_COLORS = [
  '#2b2d6e', '#1f6f54', '#8a2846', '#384150', '#b5651d', '#5a3a78',
  '#1c1a1b', '#d7d2c8', '#ff5900',
]
export const ACCENT_COLORS = [
  '#4cc9f0', '#ff5900', '#f72585', '#7cf08a', '#ffd166', '#b5179e',
]
export const HAIR_STYLES: HairStyle[] = ['short', 'long', 'bun', 'bald']
export const BODY_TYPES: BodyType[] = ['slim', 'regular', 'broad']

const DEFAULT_AVATAR: AvatarConfig = {
  skin: '#f7c79b',
  hair: '#2e1f16',
  hairStyle: 'short',
  top: '#2b2d6e',
  pants: '#384150',
  shoes: '#1c1a1b',
  accent: '#4cc9f0',
  body: 'regular',
}

const STORAGE_KEY = 'cica-avatar'

function loadSaved(): AvatarConfig {
  if (typeof localStorage === 'undefined') return DEFAULT_AVATAR
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return DEFAULT_AVATAR
    const parsed = JSON.parse(raw) as Partial<AvatarConfig>
    // Merge over defaults so older/partial saves stay valid.
    return { ...DEFAULT_AVATAR, ...parsed }
  } catch {
    return DEFAULT_AVATAR
  }
}

function persist(cfg: AvatarConfig) {
  if (typeof localStorage === 'undefined') return
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg))
  } catch {
    /* storage full / blocked — non-fatal */
  }
}

interface AvatarState {
  config: AvatarConfig
  /** Whether the customization screen is open. */
  customizing: boolean
  set: <K extends keyof AvatarConfig>(key: K, value: AvatarConfig[K]) => void
  randomize: () => void
  reset: () => void
  openCustomizer: () => void
  closeCustomizer: () => void
}

function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]
}

export const useAvatarStore = create<AvatarState>((setState) => ({
  config: loadSaved(),
  customizing: false,

  set: (key, value) =>
    setState((s) => {
      const config = { ...s.config, [key]: value }
      persist(config)
      return { config }
    }),

  randomize: () => {
    const config: AvatarConfig = {
      skin: pick(SKIN_TONES),
      hair: pick(HAIR_COLORS),
      hairStyle: pick(HAIR_STYLES),
      top: pick(CLOTH_COLORS),
      pants: pick(CLOTH_COLORS),
      shoes: pick(CLOTH_COLORS),
      accent: pick(ACCENT_COLORS),
      body: pick(BODY_TYPES),
    }
    persist(config)
    setState({ config })
  },

  reset: () => {
    persist(DEFAULT_AVATAR)
    setState({ config: DEFAULT_AVATAR })
  },

  openCustomizer: () => setState({ customizing: true }),
  closeCustomizer: () => setState({ customizing: false }),
}))

/** Shoulder/torso width multiplier per body type. */
export const BODY_WIDTH: Record<BodyType, number> = {
  slim: 0.9,
  regular: 1,
  broad: 1.15,
}
