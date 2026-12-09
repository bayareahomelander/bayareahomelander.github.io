import type { ReactNode } from 'react'

/** A word with a number and a hyphen or a dash in it: 4-bit, Qwen3-8B, OLMoE-1B-7B, 30.5B-parameter, 2.1–2.4×. */
const NUMBERED_COMPOUND = /(\S*(?:\d\S*[-–]|[-–]\S*\d)\S*)/

/**
 * Running text from src/content/, set so that no line ends inside a word with a number and a hyphen
 * or a dash in it ("4-" above "bit", "Qwen3-" above "8B"). A browser may break a line after any
 * hyphen, and a non-breaking hyphen is no help: IBM Plex has no glyph for one, so it would come
 * from another font. Such a word is kept whole instead; words without a number break as usual.
 */
export function prose(text: string): ReactNode {
  const parts = text.split(NUMBERED_COMPOUND)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 ? (
      <span key={i} className="whitespace-nowrap">
        {part}
      </span>
    ) : (
      part
    ),
  )
}
