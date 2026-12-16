import type { ReactNode } from 'react'

import { GlassTabs } from '@/components/liquid-glass/glass-tabs'
import { useGlassRow } from '@/components/site/glass'
import { prose } from '@/components/site/prose'
import { StepControls } from '@/components/site/step-controls'
import { layerAnimation, type Stage, type Way } from '@/content/baryte-animation'
import { useStepPlayer } from '@/lib/use-step-player'
import { cn } from '@/lib/utils'

// The Baryte page's animation: one mixture-of-experts layer and a batch of 16 tokens. The tokens
// are routed one by one, each to 8 of 64 experts, and the experts' buckets fill unevenly. Then it
// compares ways to run them: padded into one big GEMM, one kernel per expert sized to its bucket
// (Baryte's per-expert loop, which whole models still use), and one persistent kernel working
// through a queue the GPU plans itself (planned: Baryte's MoE layer since Phase 3).
// How it plays, pauses and steps is shared with the Onyx page (src/lib/use-step-player.ts).
// The words and the script are in src/content/baryte-animation.ts.

const { routes, split, steps } = layerAnimation
const STAGES: Stage[] = ['start', 'routed', 'skew', 'padded', 'sized', 'wait', 'planned']
const reached = (stage: Stage, at: Stage) => STAGES.indexOf(stage) >= STAGES.indexOf(at)

const EXPERTS = 64
const TOKENS = routes.length
const PAIRS = routes.flat().length
/** The tokens each expert receives, in the order they arrive. */
const byExpert: number[][] = Array.from({ length: EXPERTS }, () => [])
routes.forEach((experts, t) => experts.forEach((e) => byExpert[e].push(t)))
const counts = byExpert.map((tokens) => tokens.length)
const busy = counts.filter((n) => n > 0).length
const busiest = Math.max(...counts)
const gemm = counts.filter((n) => n > split).length
const gemv = busy - gemm
/** The busy experts, in number order (one launch each), and largest first (the planned tile queue). */
const launches = counts.map((n, e) => ({ e, n })).filter(({ n }) => n > 0)
const queue = [...launches].sort((a, b) => b.n - a.n || a.e - b.e)

if (import.meta.env.DEV) {
  // The captions and the note say these numbers.
  console.assert(TOKENS === 16 && PAIRS === 128 && busy === 32 && busiest === 15, 'Baryte animation: the batch no longer matches its captions')
  console.assert(
    routes.every((r) => new Set(r).size === 8),
    'Baryte animation: a token goes to the same expert twice',
  )
}

// Timing, in ms.
const BEAT = 140 // between tokens being routed
const SETTLE = 300 // for the last token's blocks to land

// Sizes, in px, so the blocks stay whole at any text size: one block per token, 4 px each.
const UNIT = 4
const COLUMN = TOKENS * UNIT

const many = (n: number) => n.toLocaleString('en-US')

/** One row of the figure: its name and what it shows now, then the drawing. */
function Row({ name, note, children }: { name: string; note: string; children: ReactNode }) {
  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 border-b border-rule pb-2 text-sm">
        <h4 className="font-semibold">{name}</h4>
        <p className="text-muted tabular-nums">{note}</p>
      </div>
      <div className="pt-3">{children}</div>
    </div>
  )
}

function Tokens({ stage, entering }: { stage: Stage; entering: boolean }) {
  const routed = reached(stage, 'routed')
  return (
    <div aria-hidden className="flex gap-1">
      {routes.map((_, t) => (
        <span key={t} className="relative size-[14px] rounded-[3px] border border-muted">
          {routed && (
            <span
              className="absolute -inset-px animate-token-in rounded-[3px] bg-ink motion-reduce:animate-none"
              style={entering ? { animationDelay: `${t * BEAT}ms` } : undefined}
            />
          )}
        </span>
      ))}
    </div>
  )
}

/** One column per expert, a block for each token it gets. Two rows of 32 on a phone, one row of 64 from 640 px. */
function Experts({ stage, entering }: { stage: Stage; entering: boolean }) {
  const sized = reached(stage, 'sized')
  return (
    <div aria-hidden className="grid grid-cols-32 gap-y-4 sm:grid-cols-64">
      {byExpert.map((tokens, e) => (
        // The border keeps the floor's 1 px under the blocks; the floor itself is the tick below.
        <div key={e} className="relative border-b border-transparent" style={{ height: COLUMN }}>
          {/* The expert's floor, as wide as its blocks: one tick each, so all 64 experts show before
              any token arrives, where one unbroken line showed none. */}
          <span className="absolute inset-x-[1.5px] -bottom-px h-px bg-muted" />
          {/* Padded: every expert's box filled to 16 rows, used or not. */}
          <span
            className={cn(
              'absolute inset-x-[1.5px] inset-y-0 rounded-[1px] border border-dashed border-muted transition-opacity duration-300 motion-reduce:transition-none',
              stage === 'padded' ? 'opacity-100' : 'opacity-0',
            )}
          />
          {/* Where the kernels split: the GEMV up to this line, the GEMM above it. */}
          <span
            className={cn('absolute inset-x-0 border-t border-muted transition-opacity duration-300 motion-reduce:transition-none', sized ? 'opacity-100' : 'opacity-0')}
            style={{ bottom: split * UNIT - 1 }}
          />
          {/* An expert with no token. */}
          {tokens.length === 0 && reached(stage, 'skew') && (
            <span className="absolute bottom-[3px] left-1/2 size-[5px] -translate-x-1/2 animate-token-in border border-muted motion-reduce:animate-none" />
          )}
          <div className="absolute inset-x-[1.5px] bottom-0 flex flex-col-reverse">
            {reached(stage, 'routed') &&
              tokens.map((t) => (
                <span
                  key={t}
                  className={cn(
                    'mt-px h-[3px] animate-token-in rounded-[1px] transition-colors duration-300 motion-reduce:animate-none motion-reduce:transition-none',
                    sized && tokens.length > split ? 'bg-accent' : 'bg-ink',
                  )}
                  style={entering ? { animationDelay: `${t * BEAT}ms` } : undefined}
                />
              ))}
          </div>
        </div>
      ))}
    </div>
  )
}

const kernel = (n: number) => (n > split ? 'bg-accent' : 'bg-ink')

/** The kernel launches, counted, not drawn to time. */
function Launches({ stage }: { stage: Stage }) {
  const row = 'flex h-4 animate-token-in motion-reduce:animate-none'
  if (stage === 'padded') {
    // One launch: 128 real rows and the padding around them.
    return (
      <div key={stage} className={cn(row, 'gap-px')}>
        <span className="rounded-l-[3px] bg-ink" style={{ flexGrow: PAIRS }} />
        <span className="rounded-r-[3px] border border-dashed border-muted" style={{ flexGrow: EXPERTS * TOKENS - PAIRS }} />
      </div>
    )
  }
  if (stage === 'sized' || stage === 'wait') {
    // One launch per busy expert, after a wait for the CPU.
    return (
      <div key="launches" className={cn(row, 'gap-[3px]')}>
        {stage === 'wait' && <span className="mr-1 w-[14%] shrink-0 animate-token-in rounded-[3px] border border-dashed border-muted motion-reduce:animate-none" />}
        {launches.map(({ e, n }) => (
          <span key={e} className={cn('flex-1 rounded-[2px]', kernel(n))} />
        ))}
      </div>
    )
  }
  if (stage === 'planned') {
    // One persistent kernel working through the tiles, largest first.
    return (
      <div key={stage} className={cn(row, 'gap-px rounded-[3px] outline outline-offset-2 outline-ink')}>
        {queue.map(({ e, n }) => (
          <span key={e} className={kernel(n)} style={{ flexGrow: n }} />
        ))}
      </div>
    )
  }
  return <div className="h-4" />
}

/** What each row says beside its name, at each stage. Every number is counted from the script. */
const expertNotes: Partial<Record<Stage, string>> = {
  start: `${EXPERTS} experts`,
  routed: `${busy} busy · ${EXPERTS - busy} idle`,
  skew: `${busy} busy · ${EXPERTS - busy} idle · busiest ${busiest}`,
  padded: `${EXPERTS} padded to ${TOKENS} rows`,
}
const launchNotes: Partial<Record<Stage, string>> = {
  padded: `1 · ${many(EXPERTS * TOKENS)} rows, ${PAIRS} real`,
  sized: `${busy} or more`,
  wait: `a wait, then ${busy} or more`,
  planned: '1 · no wait',
}
const notes = (stage: Stage) => ({
  tokens: reached(stage, 'routed') ? `${TOKENS} tokens · ${PAIRS} pairs` : `${TOKENS} tokens`,
  experts: expertNotes[stage] ?? `${gemm} GEMM · ${gemv} GEMV · ${EXPERTS - busy} skipped`,
  launch: launchNotes[stage] ?? '',
})

/** The way to run the layer a stage shows, if it shows one. */
const wayOf = (stage: Stage): Way | null => (stage === 'wait' ? 'sized' : stage === 'padded' || stage === 'sized' || stage === 'planned' ? stage : null)

export function BaryteAnimation() {
  const player = useStepPlayer({
    count: steps.length,
    captionAt: (step) => steps[step].caption,
    // The routing step enters token by token.
    enterMs: (step) => (steps[step].stage === 'routed' ? (TOKENS - 1) * BEAT + SETTLE : 0),
  })
  const { stage, caption } = steps[player.step]
  const note = notes(stage)
  const { rows, ways } = layerAnimation
  const { size } = useGlassRow()

  /** Go straight to a way's first step. Like any control, it stops the animation playing by itself. */
  const show = (way: Way) => {
    player.take()
    player.jump(
      steps.findIndex((s) => s.stage === way),
      false,
    )
  }

  return (
    <figure className="mt-8">
      <div className="rounded-2xl border border-rule bg-raised p-5 sm:p-7">
        <p className="text-sm leading-6 text-muted">{prose(layerAnimation.setting)}</p>

        <div className="mt-6 space-y-6">
          <Row name={rows.tokens} note={note.tokens}>
            <Tokens stage={stage} entering={player.entering} />
          </Row>
          <Row name={rows.experts} note={note.experts}>
            <Experts stage={stage} entering={player.entering} />
          </Row>
          <Row name={rows.launches} note={note.launch}>
            <Launches stage={stage} />
          </Row>
        </div>

        {/* Read aloud when the visitor steps through it, not while it plays by itself. It plays by
            itself while this is on screen (use-step-player.ts).
            Room for the longest caption, so nothing below jumps: five lines on a phone, four from
            640 px (where the column is narrowest beside the section names), three from 768 px.
            Each new caption fades in inside it, so the live region itself stays in place. */}
        <p ref={player.caption} aria-live={player.playing ? 'off' : 'polite'} className="mt-6 min-h-[8.75rem] leading-7 sm:min-h-[7rem] md:min-h-[5.25rem]">
          <span key={player.step} className="block animate-caption-in motion-reduce:animate-none">
            {prose(caption)}
          </span>
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-4 border-t border-rule pt-5">
          <StepControls labels={layerAnimation.controls} player={player} count={steps.length} />
          {/* No way is picked until the animation reaches the first; the lens then follows it as it plays.
              The kit's grey for the other options and its blue focus ring are under 4.5:1 and 3:1 on the light
              panel, so they take the site's `muted` and `focus`. */}
          <GlassTabs
            aria-label={ways.label}
            options={ways.options}
            value={wayOf(stage)}
            onValueChange={show}
            size={size}
            className="sm:ml-auto [&_[role=radio]:focus-visible]:ring-focus [&_[role=radio][aria-checked=false]]:text-muted [&_[role=radio][aria-checked=false]:hover]:text-ink"
          />
        </div>
      </div>
      <figcaption className="mt-3 max-w-2xl text-sm leading-6 text-muted">{prose(layerAnimation.note)}</figcaption>
    </figure>
  )
}
