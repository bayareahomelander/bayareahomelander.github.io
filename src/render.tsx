import { StrictMode, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'

// The site's typefaces, hosted with the site: IBM Plex Sans (one variable file per script, which
// the browser fetches only for the characters a page uses) and IBM Plex Mono, regular only, the one
// weight the animations' tokens and the figures use.
import '@fontsource-variable/ibm-plex-sans'
import '@fontsource/ibm-plex-mono/400.css'
import './index.css'

/** Mounts one page. Every HTML file has its own entry in src/entries/ that calls this. */
export function render(page: ReactNode) {
  createRoot(document.getElementById('root')!).render(<StrictMode>{page}</StrictMode>)
}
