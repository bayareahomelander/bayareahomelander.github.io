import { StrictMode, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'

import './index.css'

/** Mounts one page. Every HTML file has its own entry in src/entries/ that calls this. */
export function render(page: ReactNode) {
  createRoot(document.getElementById('root')!).render(<StrictMode>{page}</StrictMode>)
}
