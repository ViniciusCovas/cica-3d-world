import type { SectionId } from './sections'

/**
 * Each section has its own sub-world ("room") placed far from the main campus
 * on a private island of floor, so the player can be teleported in/out without
 * seeing the other worlds. The `origin` is the room's center on the shared
 * physics ground; `spawn` is where the player lands when entering.
 *
 * Rooms are spaced 1000 units apart so nothing ever overlaps the campus
 * (which lives near the origin) or each other.
 */
export interface RoomDef {
  /** World-space center of the room. */
  origin: [number, number, number]
  /** Where the player is teleported to when entering this room. */
  spawn: [number, number, number]
  /** Floor half-extent (square room). */
  half: number
}

const Y = 1.2
const SPACING = 1000

function room(index: number): RoomDef {
  const origin: [number, number, number] = [SPACING * (index + 1), 0, 0]
  return {
    origin,
    // Spawn on the far side of the room, well away from the return portal
    // (which sits at +12 on z) so you don't instantly walk back out.
    spawn: [origin[0], Y, origin[2] - 9],
    half: 16,
  }
}

export const SECTION_ROOMS: Record<SectionId, RoomDef> = {
  'cica-ai': room(0),
  researchers: room(1),
  publications: room(2),
  projects: room(3),
  events: room(4),
}
