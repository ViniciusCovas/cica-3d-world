/**
 * Anáhuac-inspired design tokens. Pulled from the university brand
 * (orange / charcoal / grey) and used sparingly so the world feels on-brand
 * without being saturated. The accent palette for portals stays varied for
 * legibility, but everything sits on a warm, neutral campus base.
 */
export const THEME = {
  /** Primary brand orange (the "A"). */
  orange: '#ff5900',
  orangeSoft: '#ff7a33',
  /** Brand charcoal / near-black. */
  charcoal: '#231f20',
  /** Brand neutral grey. */
  grey: '#565354',

  // --- Environment ---------------------------------------------------------
  sky: '#cdd9e8',
  fog: '#dde6f0',
  grass: '#7ba35c',
  plaza: '#e7e2d6', // warm limestone paving
  plazaEdge: '#c9c2b2',
  concrete: '#dad4c8',
  concreteDark: '#b9b2a4',

  // --- UI ------------------------------------------------------------------
  ink: '#1c1a1b',
  panel: '#15131a',
} as const
