import { Fragment, useMemo, useState } from 'react'

import { Switch } from '@/components/liquid-glass/controls/Switch'
import { ACCENT } from '@/components/site/glass'
import { prose } from '@/components/site/prose'
import { StepControls } from '@/components/site/step-controls'
import { animation, END, type Round } from '@/content/onyx-animation'
import { useMediaQuery } from '@/lib/use-media-query'
import { useStepPlayer } from '@/lib/use-step-player'
import { cn } from '@/lib/utils'

// The Onyx page's animation: one JSON answer written twice, by Onyx and by the target model
// alone, one target pass at a time. In each pass the draft's guesses come in one by one, then
// the target's verdict lands on all of them at once, because it checks them in one pass.
// How it plays, pauses and steps is shared with the Baryte page (src/lib/use-step-player.ts).
// The visitor can also switch the draft's grammar off.
// The words are in src/content/onyx-animation.ts.

const OUT = animation.output
/** The target alone: one pass per token, and one more for the end. */
const ALONE_PASSES = OUT.length + 1
/** The most tokens one pass writes in either script: its kept guesses and the target's own (none after the end). The bars are drawn to it. */
const MOST = Math.max(
  ...Object.values(animation.scenarios).flatMap((s) => s.rounds.map((r: Round) => r.keep + (r.draft[r.keep - 1] === END ? 0 : 1))),
)

// Timing, in ms.
const GUESS = 220 // between the draft's guesses: it writes them one after another
const CHECK = 550 // after the last guess, before the target's verdict
const FILL = 55 // between the target-alone tokens filling in at the end

/** A token's key: its place in the output. It keeps it from guess to verdict to the end, so it only comes in once. */
const at = (place: number) => `p${place}`

type State = 'draft' | 'kept' | 'own' | 'rejected' | 'settled'
type Token = { key: string; text: string; state: State; delay?: number }
/** What is on screen: Onyx's tokens, the tokens each of its passes wrote, and how many passes the target alone has made. */
type View = { onyx: Token[]; bars: number[]; alone: number; fresh: boolean; fillFrom?: number }
/** One step. A pass of Onyx first shows the draft's guesses (`guessing`), then the target's verdict (`view`). */
type Frame = { view: View; guessing?: View; caption: string }

function buildFrames(rounds: Round[], done: string): Frame[] {
  const settle = (tokens: Token[]) => tokens.map((t): Token => ({ key: t.key, text: t.text, state: 'settled' }))

  let written: Token[] = [{ key: at(0), text: OUT[0], state: 'own' }]
  let bars = [1]
  let place = 1
  const frames: Frame[] = [
    { view: { onyx: [], bars: [], alone: 0, fresh: false }, caption: animation.start },
    { view: { onyx: written, bars, alone: 1, fresh: true }, caption: animation.first },
  ]
  rounds.forEach((round, r) => {
    const before = settle(written)
    const guesses = round.draft.map((text, i): Token => ({ key: i < round.keep ? at(place + i) : `r${r}-${i}`, text, state: 'draft', delay: i * GUESS }))
    const kept = guesses.slice(0, round.keep).map((t): Token => ({ ...t, state: 'kept', delay: undefined }))
    const rejected = guesses.slice(round.keep).map((t): Token => ({ ...t, state: 'rejected', delay: undefined }))
    const next = place + round.keep
    // The target writes the next token itself, unless it has just kept the end.
    const own: Token[] = kept.at(-1)?.text === END ? [] : [{ key: at(next), text: OUT[next] ?? END, state: 'own' }]
    if (import.meta.env.DEV) {
      kept.forEach((t, i) => console.assert(t.text === (OUT[place + i] ?? END), `Onyx animation: pass ${r + 2} keeps ${t.text}, which is not in the output there`))
    }
    const guessing: View = { onyx: [...before, ...guesses], bars, alone: bars.length, fresh: false }
    bars = [...bars, kept.length + own.length]
    frames.push({ guessing, view: { onyx: [...before, ...kept, ...rejected, ...own], bars, alone: bars.length, fresh: true }, caption: round.caption })
    written = [...before, ...kept, ...own]
    place = next + own.length
  })
  frames.push({ view: { onyx: settle(written), bars, alone: ALONE_PASSES, fresh: false, fillFrom: bars.length }, caption: done })
  return frames
}

/** The target alone: one token for each pass it has made. */
function aloneTokens({ alone, fresh, fillFrom }: View): Token[] {
  return [...OUT, END].slice(0, alone).map((text, i) => ({
    key: at(i),
    text,
    state: fresh && i === alone - 1 ? 'own' : 'settled',
    delay: fillFrom !== undefined && i >= fillFrom ? (i - fillFrom) * FILL : undefined,
  }))
}
const looks: Record<State, string> = {
  draft: 'border-dashed border-muted text-muted',
  kept: 'border-ink text-ink',
  own: 'border-accent text-ink',
  rejected: 'border-transparent text-muted line-through decoration-ink decoration-2',
  settled: 'border-rule text-ink',
}

function TokenMark({ token }: { token: Token }) {
  const end = token.text === END
  return (
    <span
      className={cn(
        'mr-0.5 inline-block border-b-2 leading-6 whitespace-pre transition-[color,border-color] duration-300 animate-token-in motion-reduce:animate-none motion-reduce:transition-none',
        looks[token.state],
        end && 'ml-1 rounded-md border-2 px-1.5 font-sans text-xs leading-5 font-medium',
        end && token.state === 'rejected' && 'border-muted',
      )}
      style={token.delay ? { animationDelay: `${token.delay}ms` } : undefined}
    >
      {end ? 'end' : token.text}
    </span>
  )
}

/**
 * One bar for each target pass, as tall as the tokens it wrote; empty slots for the passes still to
 * come. 40 px tall for the longest pass (8 tokens, so 5 px a token): 5 tall bars against 21 short
 * ones reads at a glance. 8 px wide on a phone (21 take 248 of 285 px), 12 px from 640 px (332 of 366 px).
 */
function Bars({ heights, fillFrom }: { heights: number[]; fillFrom?: number }) {
  return (
    <div aria-hidden className="mt-3 flex h-10 items-end gap-1">
      {Array.from({ length: ALONE_PASSES }, (_, i) => (
        <span key={i} className="relative h-full w-2 border-b border-rule sm:w-3">
          <span
            className="absolute inset-x-0 bottom-0 rounded-t-[2px] bg-ink transition-[height] duration-300 ease-out motion-reduce:transition-none"
            style={{
              height: `${((heights[i] ?? 0) / MOST) * 100}%`,
              transitionDelay: fillFrom !== undefined && i >= fillFrom ? `${(i - fillFrom) * FILL}ms` : undefined,
            }}
          />
        </span>
      ))}
    </div>
  )
}

function Lane({ name, tokens, bars, fillFrom }: { name: string; tokens: Token[]; bars: number[]; fillFrom?: number }) {
  const written = tokens.filter((t) => t.state !== 'draft' && t.state !== 'rejected' && t.text !== END)
  const passes = bars.length
  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 border-b border-rule pb-2 text-sm">
        <h4 className="font-semibold">{name}</h4>
        <p className="text-muted tabular-nums">
          {passes} {passes === 1 ? 'pass' : 'passes'} · {written.length} {written.length === 1 ? 'token' : 'tokens'}
        </p>
      </div>
      <p className="sr-only">{written.length ? `Output so far: ${written.map((t) => t.text).join('')}` : 'No output yet.'}</p>
      {/* Two lines at most, at 375 px too: the height of two (26 px a line, after 12 px above) is kept
          so nothing below jumps. Plex Mono is wider than the system mono it replaced, so phones take
          it at 12 px; its tall lowercase reads about as large as the old 13 px. */}
      <div aria-hidden className="min-h-16 pt-3 font-mono text-[0.75rem] sm:text-[0.9375rem]">
        {tokens.map((token) => (
          <TokenMark key={token.key} token={token} />
        ))}
      </div>
      <Bars heights={bars} fillFrom={fillFrom} />
    </div>
  )
}

/**
 * A caption, with the tokens between its backticks drawn as code. `leading-none` keeps the code from
 * making its line taller: Plex Mono's ascent and descent differ from Plex Sans's, so at the caption's
 * 28 px line height the code's box reached past the line, and a caption that filled its space grew
 * by about 1 px for each line with code in it (85 or 86 px in the 84 px space at 768 px wide).
 */
function Caption({ text }: { text: string }) {
  return text.split('`').map((part, i) =>
    i % 2 ? (
      <code key={i} className="rounded bg-page px-1 py-0.5 font-mono text-[0.875em] leading-none whitespace-pre">
        {part}
      </code>
    ) : (
      <Fragment key={i}>{prose(part)}</Fragment>
    ),
  )
}

export function OnyxAnimation() {
  const dark = useMediaQuery('(prefers-color-scheme: dark)')

  const [aware, setAware] = useState(true)
  const scenario = aware ? animation.scenarios.aware : animation.scenarios.plain
  const frames = useMemo(() => buildFrames(scenario.rounds, scenario.done), [scenario])

  // A pass of Onyx enters with the draft's guesses, one by one, before the target's verdict.
  const player = useStepPlayer({
    count: frames.length,
    captionAt: (step) => frames[step].caption,
    enterMs: (step) => {
      const guesses = frames[step].guessing?.onyx.filter((t) => t.state === 'draft').length ?? 0
      return guesses ? (guesses - 1) * GUESS + CHECK : 0
    },
  })
  const { step, entering, ended } = player
  const frame = frames[step]
  const view = entering && frame.guessing ? frame.guessing : frame.view

  const flip = (on: boolean) => {
    player.take()
    setAware(on)
    // At the end, stay there and let the totals change. Otherwise, start over and watch it.
    // The start, the first pass, one step for each round and the target alone finishing.
    if (ended) return player.jump((on ? animation.scenarios.aware : animation.scenarios.plain).rounds.length + 2, false)
    player.jump(0, !player.reduced)
  }

  return (
    <figure className="mt-8">
      <div className="rounded-2xl border border-rule bg-raised p-5 sm:p-7">
        <div className="space-y-1 text-sm leading-6">
          <p>
            <span className="font-semibold">Prompt</span> <span className="text-muted">{animation.prompt}</span>
          </p>
          <p>
            <span className="font-semibold">Schema</span> <code className="font-mono text-[0.8125rem] text-muted">{animation.schema}</code>
          </p>
        </div>

        <div className="mt-6 space-y-6">
          <Lane name={animation.lanes.onyx} tokens={view.onyx} bars={view.bars} />
          <Lane name={animation.lanes.alone} tokens={aloneTokens(view)} bars={Array(view.alone).fill(1)} fillFrom={view.fillFrom} />
        </div>

        {/* Read aloud when the visitor steps through it, not while it plays by itself. It plays by
            itself while this is on screen (use-step-player.ts).
            Room for the longest caption, so nothing below jumps: five lines on a phone, four from
            640 px (where the column is narrowest beside the section names), three from 768 px.
            Each new caption fades in inside it, so the live region itself stays in place. */}
        <p ref={player.caption} aria-live={player.playing ? 'off' : 'polite'} className="mt-6 min-h-[8.75rem] leading-7 sm:min-h-[7rem] md:min-h-[5.25rem]">
          <span key={step} className="block animate-caption-in motion-reduce:animate-none">
            <Caption text={frame.caption} />
          </span>
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-4 border-t border-rule pt-5">
          <StepControls labels={animation.controls} player={player} count={frames.length} />
          {/* The kit's focus outline is its own blue, under 3:1 on the light panel; this turns it to the site's `focus`. */}
          <div className="sm:ml-auto [&_[role=switch]:focus-visible]:outline-focus">
            <Switch label={animation.toggle} checked={aware} onChange={flip} color={ACCENT} theme={dark ? 'dark' : 'light'} />
          </div>
        </div>
      </div>
      <figcaption className="mt-3 max-w-2xl text-sm leading-6 text-muted">{prose(animation.note)}</figcaption>
    </figure>
  )
}
