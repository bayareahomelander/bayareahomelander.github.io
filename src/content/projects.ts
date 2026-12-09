// The Projects page's words, and the one list of projects the home page shows too.
// Each project's own words are in its file (onyx.ts, baryte.ts). Onyx comes first (Paco, 2026-12-07).

import { baryte } from './baryte'
import { onyx } from './onyx'

export type Project = {
  name: string
  href: string
  kind: string
  languages: string
  /** Shown beside the name while the project is unfinished. */
  status?: string
  summary: string
  stats: { value: string; label: string }[]
  code: string
}

export const projects: Project[] = [onyx, baryte]

export const projectsPage = {
  title: 'Projects',
  lead: 'Two LLM inference engines, from opposite ends. Onyx changes how tokens are decoded; Baryte rewrites the GPU kernels underneath.',
}

/** The end of each project's own page, which leads on to the next project in the list. */
export const nextProject = { title: 'Next project' }
