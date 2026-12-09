import { useEffect, useRef, useState, useSyncExternalStore } from 'react'

import { useMediaQuery } from './use-media-query'

// How the site's step-through animations play, pause and step. Their controls are in
// src/components/site/step-controls.tsx.
// Each plays by itself once its caption is on screen (not under reduced motion), until the
// visitor presses a control or it ends. It holds its step while the tab is hidden.

/** How long a step stays when playing: long enough to read its caption. */
const hold = (caption: string) => Math.max(2200, 900 + caption.split(' ').length * 180)

/** How much of the caption is on screen when playing by itself starts (all of it, give or take a rounding) and pauses (under half). */
const IN_VIEW = 0.98
const OUT_OF_VIEW = 0.5

/** Whether the page's tab is hidden: the animation holds its step until the visitor is back. */
const onVisibility = (change: () => void) => {
  document.addEventListener('visibilitychange', change)
  return () => document.removeEventListener('visibilitychange', change)
}
const usePageHidden = () =>
  useSyncExternalStore(
    onVisibility,
    () => document.hidden,
    () => false,
  )

/**
 * Plays a list of steps. A step may have an entrance (`enterMs` > 0): something that moves in
 * before it is read, such as guesses arriving one by one. It runs only going forward, with motion.
 */
export function useStepPlayer({ count, captionAt, enterMs }: { count: number; captionAt: (step: number) => string; enterMs: (step: number) => number }) {
  const reduced = useMediaQuery('(prefers-reduced-motion: reduce)')
  const hidden = usePageHidden()
  const last = count - 1

  const [{ step, entering }, setAt] = useState({ step: 0, entering: false })
  const [playing, setPlaying] = useState(false)
  const ended = step === last

  const enter = (next: number, forward: boolean) => setAt({ step: next, entering: forward && !reduced && enterMs(next) > 0 })
  /** Show a step. Going forward, with motion, its entrance runs first. */
  const go = (next: number) => {
    enter(next, next > step)
    if (next === last) setPlaying(false)
  }

  // Once the visitor presses a control, it plays only when they say so.
  const tookOver = useRef(false)
  const take = () => {
    tookOver.current = true
  }

  // The entrance's end.
  const entranceMs = entering ? enterMs(step) : 0
  useEffect(() => {
    if (!entranceMs) return
    const timer = setTimeout(() => setAt((now) => ({ ...now, entering: false })), entranceMs)
    return () => clearTimeout(timer)
  }, [entranceMs, step])

  // Playing: the next step once this one has had time to be read. While the tab is hidden it
  // holds, and once the visitor is back the step gets its full time again.
  useEffect(() => {
    if (!playing || entering || ended || hidden) return
    const timer = setTimeout(() => go(step + 1), hold(captionAt(step)))
    return () => clearTimeout(timer)
  })

  // It plays by itself while its caption is on screen, until the visitor takes over or it ends: it
  // starts once the whole caption can be read, with no delay, and pauses once less than half of it
  // is left. Watching a third of the panel instead started it with the caption still under the
  // fold (196 px for Onyx's at 1024 × 768).
  const caption = useRef<HTMLParagraphElement>(null)
  const endedRef = useRef(ended)
  useEffect(() => {
    endedRef.current = ended
    if (ended) tookOver.current = true
  }, [ended])
  useEffect(() => {
    const el = caption.current
    if (reduced || !el) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (tookOver.current || endedRef.current) return
        if (entry.intersectionRatio >= IN_VIEW) setPlaying(true)
        else if (entry.intersectionRatio < OUT_OF_VIEW) setPlaying(false)
      },
      { threshold: [OUT_OF_VIEW, IN_VIEW] },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [reduced])

  const back = () => {
    take()
    setPlaying(false)
    go(step - 1)
  }
  const next = () => {
    take()
    setPlaying(false)
    go(step + 1)
  }
  const playOrPause = () => {
    take()
    if (playing) return setPlaying(false)
    // Start at once: from the top again at the end, otherwise with the next step.
    const from = ended ? 0 : step
    enter(from + 1, true)
    setPlaying(from + 1 < last)
  }
  /** Go straight to a step, without its entrance, playing on from there or not. */
  const jump = (to: number, play: boolean) => {
    setAt({ step: to, entering: false })
    setPlaying(play)
  }

  return { step, entering, playing, ended, reduced, caption, take, back, next, playOrPause, jump }
}
