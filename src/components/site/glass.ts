import { useMediaQuery } from '@/lib/use-media-query'

// How the site's glass buttons look. Every glass control on the site is tinted,
// because the page is one flat colour and clear glass would have nothing to bend.

// The focus ring is an outline: the kit draws its ring as a box-shadow, and its own stylesheet
// removes every glass host's box-shadow once the glass is drawn (glass-layer.tsx), so the
// kit's ring never shows. An outline is left alone. The `focus` colour is 3:1 or more on both themes.
const focus = 'focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-focus'

/** The main action: ink glass. */
export const glassPrimary = `bg-ink text-page ${focus}`
/** The other actions: raised glass with a hairline. */
export const glassSecondary = `border border-rule bg-raised text-ink ${focus}`

/** The `accent` token as a hex: the kit's Switch and RangeSlider take a colour, not a CSS variable. */
export const ACCENT = '#4a8a6a'

/** One height per row: 48 px from 640 px wide, 40 px below that. `square` sizes an icon-only button. */
export function useGlassRow() {
  const wide = useMediaQuery('(min-width: 640px)')
  return wide ? ({ size: 'lg', square: 'w-12 !px-0' } as const) : ({ size: 'md', square: 'w-10 !px-0' } as const)
}
