import { useSyncExternalStore } from 'react'

/** Whether a media query matches now, kept up to date as it changes. */
export function useMediaQuery(query: string) {
  return useSyncExternalStore(
    (change) => {
      const list = matchMedia(query)
      list.addEventListener('change', change)
      return () => list.removeEventListener('change', change)
    },
    () => matchMedia(query).matches,
    () => false,
  )
}
