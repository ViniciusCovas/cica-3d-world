import type { Vector3Tuple } from 'three'

export type SectionId =
  | 'cica-ai'
  | 'researchers'
  | 'publications'
  | 'projects'
  | 'events'

export interface SectionContent {
  heading: string
  body: string
  bullets: string[]
}

export interface SectionDef {
  id: SectionId
  /** Short label shown on the in-world sign / floating card. */
  label: string
  /** One-line teaser shown on the floating card. */
  tagline: string
  /** Accent color used for portal glow, card border and UI. */
  color: string
  /** World position of the portal / interactive zone. */
  position: Vector3Tuple
  /** Rotation (Y, radians) so signs face the plaza. */
  rotationY: number
  /** Rich content rendered in the section modal. */
  content: SectionContent
}

/**
 * Single source of truth for every interactive section in the world.
 * Add a new entry here and it automatically gets a portal, a floating
 * card, a HUD entry and a modal — no other wiring required.
 */
export const SECTIONS: SectionDef[] = [
  {
    id: 'cica-ai',
    label: 'CICA AI',
    tagline: 'The artificial intelligence hub',
    color: '#4cc9f0',
    position: [0, 0, -18],
    rotationY: 0,
    content: {
      heading: 'CICA AI Hub',
      body: 'The core of the campus: a center dedicated to applied artificial intelligence research, model development and human-centered AI.',
      bullets: [
        'Foundation & multimodal model research',
        'Responsible & explainable AI lab',
        'Open compute cluster for students',
        'Industry & public-sector collaborations',
      ],
    },
  },
  {
    id: 'researchers',
    label: 'Researchers',
    tagline: 'Meet the people behind the science',
    color: '#f72585',
    position: [-18, 0, -6],
    rotationY: Math.PI / 2,
    content: {
      heading: 'Researchers',
      body: 'A multidisciplinary community of professors, postdocs and students working across computer science, robotics, data and society.',
      bullets: [
        'Principal investigators & faculty',
        'Postdoctoral & doctoral researchers',
        'Visiting scholars program',
        'Undergraduate research fellowships',
      ],
    },
  },
  {
    id: 'publications',
    label: 'Publications',
    tagline: 'Papers, datasets and open knowledge',
    color: '#b5179e',
    position: [18, 0, -6],
    rotationY: -Math.PI / 2,
    content: {
      heading: 'Publications',
      body: 'Peer-reviewed papers, preprints, open datasets and reproducible artifacts produced by the campus community.',
      bullets: [
        'Conference & journal papers',
        'Open datasets & benchmarks',
        'Reproducible code & artifacts',
        'Annual research report',
      ],
    },
  },
  {
    id: 'projects',
    label: 'Projects',
    tagline: 'From prototype to real-world impact',
    color: '#7209b7',
    position: [-12, 0, 14],
    rotationY: Math.PI / 1.5,
    content: {
      heading: 'Projects',
      body: 'Flagship initiatives that turn research into deployed systems for education, health, environment and Latin American communities.',
      bullets: [
        'AI for accessibility & inclusion',
        'Climate & ecology monitoring',
        'Public-health analytics',
        'Education technology pilots',
      ],
    },
  },
  {
    id: 'events',
    label: 'Events',
    tagline: 'Talks, workshops and the annual summit',
    color: '#3a0ca3',
    position: [12, 0, 14],
    rotationY: -Math.PI / 1.5,
    content: {
      heading: 'Events',
      body: 'Seminars, hackathons, summer schools and the flagship annual summit that bring the community together.',
      bullets: [
        'Weekly research seminars',
        'Hackathons & datathons',
        'Summer school & bootcamps',
        'Annual CICA Summit',
      ],
    },
  },
]

export const SECTION_MAP: Record<SectionId, SectionDef> = SECTIONS.reduce(
  (acc, s) => {
    acc[s.id] = s
    return acc
  },
  {} as Record<SectionId, SectionDef>,
)
