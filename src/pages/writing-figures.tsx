import { useState, type ReactNode } from 'react'

import { RangeSlider } from '@/components/liquid-glass/controls/RangeSlider'
import { ACCENT } from '@/components/site/glass'
import type { FigureKind } from '@/content/writing'
import { useMediaQuery } from '@/lib/use-media-query'
import { cn } from '@/lib/utils'

// Small pictures for the Writing page, one step of an article each. They are drawn in the
// site's colours, so they follow the theme, with `accent` for the one thing that matters.
// Every number comes from the article's own draft. Each is 160 × 96 units; the words a screen
// reader hears are in src/content/writing.ts. All are still but Article 10's, whose slider sets
// the temperature.

const W = 160
const H = 96
const mono = 'fill-current font-mono'

/** Article 2: GPT-4's tokenizer (cl100k_base) turns "strawberry" into three tokens, and the model gets only their IDs. */
const strawberry = [
  { text: 'str', id: 496 },
  { text: 'aw', id: 675 },
  { text: 'berry', id: 15717 },
]

/** Article 5: the attention weights for "The cat sat on the", one row per receiving token. Above the diagonal is masked. */
const prompt = ['The', 'cat', 'sat', 'on', 'the']
const weights = [
  [1],
  [0.3302, 0.6698],
  [0.4011, 0.4011, 0.1978],
  [0.7183, 0.0861, 0.1746, 0.0209],
  [0.4257, 0.2099, 0.2099, 0.051, 0.1035],
]

/** Article 9: softmax over the toy four-token vocabulary. */
const vocabulary = [
  { token: 'mat', p: 0.706104 },
  { token: 'rug', p: 0.257332 },
  { token: 'cat', p: 0.017008 },
  { token: '"."', p: 0.019556 },
]

/** Article 1: one prompt's whole path through the model, with the article's illustrative sizes. */
const path = [
  { value: 'The cat sat on the' },
  { value: '464 3797 3332 319 262' },
  { value: '5 × 4096', note: ' vectors' },
  { value: '32', note: ' blocks' },
  { value: 'mat', note: ' 68.4%' },
]

/** Article 3: three toy embeddings, drawn by their angles to "king": cosine 0.99 for queen, −0.11 for fridge. */
const embeddings = { king: [0.8, 0.5, 0.1], queen: [0.7, 0.6, 0.1], fridge: [-0.3, 0.1, 0.9] }

/** Article 4: two dimensions of the sinusoidal position code for positions 0 to 4 (the article's d_model = 3 table). */
const fastWave = [0, 0.841, 0.909, 0.141, -0.757] // dimension 0, sin(pos)
const slowWave = [0, 0.002, 0.004, 0.006, 0.009] // dimension 2, sin(pos / 464.16)

/** Article 6: the final token's state times W_Q gives its query. */
const finalState = [1, 0, -1]
const wQ = [
  [1, 0],
  [0, 1],
  [1, -1],
]
const finalQuery = wQ[0].map((_, j) => finalState.reduce((sum, x, i) => sum + x * wQ[i][j], 0)) // [0, 1]

/** Article 8: the final position's feed-forward step: widened to these four, then ReLU zeroes the negative one. */
const widened = [0.194272, 0.921724, -2.426264, 0.194272]

/** Articles 9 to 11: the four-token vocabulary, its logits, and its probabilities without position. */
const vocabularyNames = ['mat', 'rug', 'cat', '"."']
const logits = [2.437521, 1.428127, -1.288549, -1.148972]

/** Article 10's temperature: softmax of the logits divided by T. */
const atTemperature = (t: number) => {
  const top = Math.max(...logits) / t
  const e = logits.map((z) => Math.exp(z / t - top))
  const sum = e.reduce((a, b) => a + b, 0)
  return e.map((x) => x / sum)
}
if (import.meta.env.DEV) {
  // Three rows of Article 10's temperature table, which the figure must keep matching.
  const table = { 0.5: [0.881707, 0.117105, 0.000512, 0.000676], 1: [0.706104, 0.257332, 0.017008, 0.019556], 2: [0.519397, 0.313554, 0.080611, 0.086438] }
  for (const [t, row] of Object.entries(table))
    console.assert(
      atTemperature(Number(t)).every((p, i) => Math.abs(p - row[i]) < 1e-6),
      `Writing figures: T = ${t} no longer matches Article 10`,
    )
}

const positionOff = [
  { head: 'with position', p: [0.706104, 0.257332, 0.017008, 0.019556] },
  { head: 'without', p: [0.259035, 0.674864, 0.016144, 0.049957] },
]

/** Course 2, Article 1: the loss is −ln p of the token that came next. */
const losses = [
  { token: 'mat', p: 0.706104, loss: 0.347993 },
  { token: 'rug', p: 0.257332, loss: 1.357387 },
]

/** Course 2, Article 2: the gradient of the loss for W_U, one slope per weight; W_U[2,2], on "cat", has the largest. */
const gradient = [
  [0.000466, 0.317139, -0.338847, 0.021242],
  [0.148795, 0.187264, -0.347431, 0.011372],
  [-0.149261, -0.504404, 0.686278, -0.032613],
]
const steepest = { row: 2, col: 2 }

/** A small caption in the figure. */
function Note({ x, y, anchor = 'middle', children }: { x: number; y: number; anchor?: 'start' | 'middle' | 'end'; children: ReactNode }) {
  return (
    <text x={x} y={y} textAnchor={anchor} fontSize={8} className="fill-current text-muted">
      {children}
    </text>
  )
}

/** A line with an arrowhead at its end. */
function Arrow({ x1, y1, x2, y2, className = 'stroke-muted' }: { x1: number; y1: number; x2: number; y2: number; className?: string }) {
  const angle = Math.atan2(y2 - y1, x2 - x1)
  const head = (turn: number) => `${(x2 + 3.5 * Math.cos(angle + turn)).toFixed(1)} ${(y2 + 3.5 * Math.sin(angle + turn)).toFixed(1)}`
  return (
    <path
      d={`M${x1} ${y1}L${x2} ${y2}M${head(Math.PI * 0.8)}L${x2} ${y2}L${head(-Math.PI * 0.8)}`}
      className={cn('fill-none', className)}
      strokeWidth={1}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  )
}

/** A matrix of small whole numbers in brackets, `left` at its left bracket and `middle` at its vertical centre. */
function Matrix({ left, middle, values, accent }: { left: number; middle: number; values: number[][]; accent?: boolean }) {
  const cell = 13
  const line = 12
  const width = values[0].length * cell + 6
  const top = middle - (values.length * line) / 2
  return (
    <>
      <path
        d={`M${left + 3} ${top - 2}H${left}V${top + values.length * line + 2}H${left + 3}M${left + width - 3} ${top - 2}H${left + width}V${top + values.length * line + 2}H${left + width - 3}`}
        className={cn('fill-none', accent ? 'stroke-accent' : 'stroke-muted')}
        strokeWidth={accent ? 1.5 : 1}
      />
      {values.map((row, r) =>
        row.map((value, c) => (
          <text key={`${r}-${c}`} x={left + 3 + cell * c + cell / 2} y={top + line * r + line / 2 + 3} textAnchor="middle" fontSize={9} className={`${mono} text-ink`}>
            {value < 0 ? `−${-value}` : value}
          </text>
        )),
      )}
    </>
  )
}

/** A block of small cells, `rows` by `cols`; `accent` picks the columns drawn in `accent`, `empty` the cells left as outlines. */
function Cells(props: { x: number; y: number; rows: number; cols: number; size: number; accent?: (col: number) => boolean; empty?: (row: number) => boolean }) {
  const { x, y, rows, cols, size, accent, empty } = props
  const step = size + Math.max(1, size / 5)
  return Array.from({ length: rows }, (_, r) =>
    Array.from({ length: cols }, (_, c) =>
      empty?.(r) ? (
        <rect key={`${r}-${c}`} x={x + c * step + 0.75} y={y + r * step + 0.75} width={size - 1.5} height={size - 1.5} rx={1.5} strokeWidth={1.5} className="fill-none stroke-accent" />
      ) : (
        <rect key={`${r}-${c}`} x={x + c * step} y={y + r * step} width={size} height={size} rx={1.5} fillOpacity={accent?.(c) ? 1 : 0.7} className={accent?.(c) ? 'fill-accent' : 'fill-ink'} />
      ),
    ),
  )
}

/** Columns of horizontal bars over the four-token vocabulary; each column's favourite is drawn in `accent`. */
function BarColumns({ columns, xs, full, percent }: { columns: { head: string; p: number[] }[]; xs: number[]; full: number; percent?: boolean }) {
  const top = 24
  const row = 17
  const bar = 8
  return (
    <>
      {vocabularyNames.map((name, i) => (
        <text key={name} x={xs[0] - 6} y={top + i * row + bar - 1} textAnchor="end" fontSize={9} className={`${mono} text-muted`}>
          {name}
        </text>
      ))}
      {columns.map((column, c) => {
        const lead = column.p.indexOf(Math.max(...column.p))
        return (
          <g key={column.head}>
            <Note x={xs[c]} y={14} anchor="start">
              {column.head}
            </Note>
            {column.p.map((p, i) => {
              const length = Math.max(1.5, p * full)
              return (
                <g key={i}>
                  <rect x={xs[c]} y={top + i * row} width={length} height={bar} rx={1.5} className={i === lead ? 'fill-accent' : 'fill-ink'} />
                  {percent && i === lead && (
                    <text x={xs[c] + length + 4} y={top + i * row + bar - 1} fontSize={8} className={`${mono} text-muted`}>
                      {Math.round(p * 100)}%
                    </text>
                  )}
                </g>
              )
            })}
          </g>
        )
      })}
    </>
  )
}

function Pipeline() {
  const x = 14
  const ys = path.map((_, i) => 14 + i * 17)
  return (
    <>
      <path d={`M${x} ${ys[0]}V${ys[ys.length - 1]}`} className="stroke-muted" strokeWidth={1} />
      {path.map((step, i) => {
        const last = i === path.length - 1
        return (
          <g key={step.value}>
            <circle cx={x} cy={ys[i]} r={last ? 3.5 : 2} className={last ? 'fill-accent' : 'fill-muted'} />
            <text x={24} y={ys[i] + 3} fontSize={9}>
              <tspan className={`${mono} text-ink`}>{step.value}</tspan>
              {step.note && (
                <tspan fontSize={8} className="fill-current text-muted">
                  {step.note}
                </tspan>
              )}
            </text>
          </g>
        )
      })}
    </>
  )
}

function Vectors() {
  const length = (v: number[]) => Math.hypot(...v)
  const cosine = (a: number[], b: number[]) => a.reduce((sum, x, i) => sum + x * b[i], 0) / (length(a) * length(b))
  const { king, queen, fridge } = embeddings
  const origin = { x: 52, y: 80 }
  const base = (25 * Math.PI) / 180
  const toQueen = cosine(king, queen)
  const toFridge = cosine(king, fridge)
  const at = (v: number[], angle: number, scale = 64) => ({ x: origin.x + scale * length(v) * Math.cos(angle), y: origin.y - scale * length(v) * Math.sin(angle) })
  const k = at(king, base)
  const q = at(queen, base + Math.acos(toQueen))
  const f = at(fridge, base + Math.acos(toFridge))
  // The small angle between king and queen, in accent.
  const radius = 40
  const arc = (angle: number) => `${(origin.x + radius * Math.cos(angle)).toFixed(1)} ${(origin.y - radius * Math.sin(angle)).toFixed(1)}`
  const number = (n: number) => n.toFixed(2).replace('-', '−')
  return (
    <>
      <path d={`M${arc(base)}A${radius} ${radius} 0 0 0 ${arc(base + Math.acos(toQueen))}`} strokeWidth={2} className="fill-none stroke-accent" />
      <Arrow x1={origin.x} y1={origin.y} x2={f.x} y2={f.y} />
      <Arrow x1={origin.x} y1={origin.y} x2={k.x} y2={k.y} className="stroke-ink" />
      <Arrow x1={origin.x} y1={origin.y} x2={q.x} y2={q.y} className="stroke-ink" />
      <text x={k.x + 4} y={k.y + 6} fontSize={9} className={`${mono} text-ink`}>
        king
      </text>
      <text x={q.x + 4} y={q.y - 3} fontSize={9}>
        <tspan className={`${mono} text-ink`}>queen</tspan>
        <tspan fontSize={8} className="fill-current text-muted">
          {' '}
          {number(toQueen)}
        </tspan>
      </text>
      <text x={f.x + 6} y={f.y - 3} fontSize={9}>
        <tspan className={`${mono} text-ink`}>fridge</tspan>
        <tspan fontSize={8} className="fill-current text-muted">
          {' '}
          {number(toFridge)}
        </tspan>
      </text>
    </>
  )
}

function Waves() {
  const x = (position: number) => 26 + position * 26
  const y = (value: number) => 44 - value * 26
  const curve = (wave: (t: number) => number) =>
    Array.from({ length: 41 }, (_, i) => i / 10)
      .map((t, i) => `${i ? 'L' : 'M'}${x(t).toFixed(1)} ${y(wave(t)).toFixed(1)}`)
      .join('')
  return (
    <>
      <path d={curve((t) => Math.sin(t / 464.16))} strokeWidth={1} className="fill-none stroke-muted" />
      <path d={curve(Math.sin)} strokeWidth={1.25} className="fill-none stroke-ink" />
      {slowWave.map((value, p) => (
        <circle key={p} cx={x(p)} cy={y(value)} r={1.8} className="fill-muted" />
      ))}
      {fastWave.map((value, p) => (
        <circle key={p} cx={x(p)} cy={y(value)} r={2.5} className="fill-accent" />
      ))}
      {fastWave.map((_, p) => (
        <text key={p} x={x(p)} y={88} textAnchor="middle" fontSize={8} className={`${mono} text-muted`}>
          {p}
        </text>
      ))}
      <Note x={x(4) + 6} y={y(fastWave[4]) + 3} anchor="start">
        fast
      </Note>
      <Note x={x(4) + 6} y={y(slowWave[4]) + 3} anchor="start">
        slow
      </Note>
    </>
  )
}

function Query() {
  return (
    <>
      <Matrix left={11} middle={44} values={[finalState]} />
      <text x={63} y={47} textAnchor="middle" fontSize={10} className="fill-current text-muted">
        ×
      </text>
      <Matrix left={70} middle={44} values={wQ} />
      <text x={109} y={47} textAnchor="middle" fontSize={10} className="fill-current text-muted">
        =
      </text>
      <Matrix left={116} middle={44} values={[finalQuery]} accent />
      <Note x={33.5} y={80}>
        the
      </Note>
      <Note x={86} y={80}>
        W
        <tspan fontSize={6} dy={2}>
          Q
        </tspan>
      </Note>
      <Note x={132} y={80}>
        query
      </Note>
    </>
  )
}

function Heads() {
  const top = 26
  return (
    <>
      <Cells x={14} y={top} rows={5} cols={2} size={6} />
      <Cells x={33} y={top} rows={5} cols={2} size={6} accent={() => true} />
      <Arrow x1={51} y1={43} x2={63} y2={43} />
      <Cells x={68} y={top} rows={5} cols={4} size={6} accent={(c) => c >= 2} />
      <Arrow x1={100} y1={43} x2={112} y2={43} />
      <Note x={106} y={37}>
        W
        <tspan fontSize={6} dy={2}>
          O
        </tspan>
      </Note>
      <Cells x={117} y={top} rows={5} cols={3} size={6} />
      <Note x={30} y={74}>
        two heads
      </Note>
      <Note x={81.5} y={74}>
        5 × 4
      </Note>
      <Note x={127} y={74}>
        5 × 3
      </Note>
    </>
  )
}

function FeedForward() {
  const size = 10
  const middle = 44
  const top = (n: number) => middle - (n * 12 - 2) / 2
  const columns = [
    { x: 20, n: 3, label: '3' },
    { x: 56, n: 4, label: '4' },
    { x: 92, n: 4, label: 'ReLU', relu: true },
    { x: 128, n: 3, label: '3' },
  ]
  return (
    <>
      {columns.map((column) => (
        <g key={column.x}>
          <Cells x={column.x} y={top(column.n)} rows={column.n} cols={1} size={size} empty={column.relu ? (r) => widened[r] < 0 : undefined} />
          <Note x={column.x + size / 2} y={80}>
            {column.label}
          </Note>
        </g>
      ))}
      {columns.slice(1).map((column, i) => (
        <Arrow key={column.x} x1={columns[i].x + size + 4} y1={middle} x2={column.x - 4} y2={middle} />
      ))}
    </>
  )
}

function PositionOff() {
  return <BarColumns columns={positionOff} xs={[36, 96]} full={46} percent />
}

function Loss() {
  const x = (p: number) => 24 + p * 116
  const y = (loss: number) => 78 - loss * 19
  const curve = Array.from({ length: 60 }, (_, i) => 0.05 + (0.95 * i) / 59)
    .map((p, i) => `${i ? 'L' : 'M'}${x(p).toFixed(1)} ${y(-Math.log(p)).toFixed(1)}`)
    .join('')
  return (
    <>
      <path d={`M${x(0)} ${y(0)}H${x(1)}`} strokeWidth={1} strokeOpacity={0.5} className="stroke-muted" />
      <path d={curve} strokeWidth={1.25} className="fill-none stroke-ink" />
      <text x={36} y={25} fontSize={9} className={`${mono} text-muted`}>
        −ln p
      </text>
      {losses.map((item, i) => (
        <g key={item.token}>
          <circle cx={x(item.p)} cy={y(item.loss)} r={i === 0 ? 2.8 : 2.2} className={i === 0 ? 'fill-accent' : 'fill-ink'} />
          <text x={x(item.p) + 5} y={y(item.loss) - 4} fontSize={9}>
            <tspan className={`${mono} text-ink`}>{item.token}</tspan>
            <tspan fontSize={8} className="fill-current text-muted">
              {' '}
              {item.loss.toFixed(2)}
            </tspan>
          </text>
        </g>
      ))}
      <text x={x(0)} y={88} textAnchor="middle" fontSize={8} className={`${mono} text-muted`}>
        0
      </text>
      <text x={x(1)} y={88} textAnchor="middle" fontSize={8} className={`${mono} text-muted`}>
        1
      </text>
      <Note x={x(0.5)} y={88}>
        p
      </Note>
    </>
  )
}

function Gradient() {
  // A table: the four tokens over their columns, W_U's rows numbered at the left, the slopes right-aligned.
  // 35 apart: the widest slope, "−0.50", is 27 units in Plex Mono, so the box around the steepest one clears its neighbours.
  const right = (col: number) => 46 + col * 35
  const y = (row: number) => 39 + row * 15
  const number = (n: number) => n.toFixed(2).replace('-', '−')
  const box = { x: right(steepest.col) - 26, y: y(steepest.row) - 10.5, width: 30, height: 14 }
  return (
    <>
      {vocabularyNames.map((name, col) => (
        <text key={name} x={right(col)} y={20} textAnchor="end" fontSize={9} className={`${mono} ${col === steepest.col ? 'text-ink' : 'text-muted'}`}>
          {name}
        </text>
      ))}
      {gradient.map((row, r) => (
        <g key={r}>
          <text x={11} y={y(r)} textAnchor="middle" fontSize={8} className={`${mono} text-muted`}>
            {r}
          </text>
          {row.map((slope, col) => (
            <text key={col} x={right(col)} y={y(r)} textAnchor="end" fontSize={9} className={`${mono} text-ink`}>
              {number(slope)}
            </text>
          ))}
        </g>
      ))}
      <rect {...box} rx={3} strokeWidth={1.5} className="fill-none stroke-accent" />
      <Note x={W / 2} y={88}>
        one slope per weight of W
        <tspan fontSize={6} dy={2}>
          U
        </tspan>
      </Note>
    </>
  )
}

function Tokens() {
  // Each letter sits in its own 7-unit slot, so the marks under the r's line up whatever the monospace font.
  const slot = 7
  const pad = 5
  const gap = 6
  const top = 20
  const height = 24
  const widths = strawberry.map((t) => t.text.length * slot + 2 * pad)
  let x = (W - widths.reduce((a, b) => a + b) - gap * (strawberry.length - 1)) / 2
  return strawberry.map((token, i) => {
    const left = x
    const mid = left + widths[i] / 2
    x += widths[i] + gap
    return (
      <g key={token.text}>
        <rect x={left} y={top} width={widths[i]} height={height} rx={4} className="fill-page stroke-muted" strokeWidth={1} />
        {[...token.text].map((letter, j) => {
          const cx = left + pad + slot * j + slot / 2
          return (
            <g key={j}>
              <text x={cx} y={top + 16} textAnchor="middle" fontSize={11} className={`${mono} text-ink`}>
                {letter}
              </text>
              {letter === 'r' && <rect x={cx - 2.5} y={top + 19} width={5} height={1.5} className="fill-accent" />}
            </g>
          )
        })}
        <path
          d={`M${mid} ${top + height + 4}v11m-3 -3l3 3l3 -3`}
          className="fill-none stroke-muted"
          strokeWidth={1}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <text x={mid} y={top + height + 31} textAnchor="middle" fontSize={11} className={`${mono} text-ink`}>
          {token.id}
        </text>
      </g>
    )
  })
}

function Attention() {
  const cell = 12
  const gap = 2
  const size = prompt.length * cell + (prompt.length - 1) * gap
  const left = 58
  const top = (H - size) / 2
  return (
    <>
      {prompt.map((token, row) => (
        <text
          key={row}
          x={left - 6}
          y={top + row * (cell + gap) + cell / 2 + 3}
          textAnchor="end"
          fontSize={9}
          className={`${mono} ${row === prompt.length - 1 ? 'text-ink' : 'text-muted'}`}
        >
          {token}
        </text>
      ))}
      {prompt.map((_, row) =>
        prompt.map((_, col) => {
          const x = left + col * (cell + gap)
          const y = top + row * (cell + gap)
          const weight = weights[row][col]
          // A masked cell (a later token) is an empty outline; the rest are as strong as their weight.
          return weight === undefined ? (
            <rect key={col} x={x + 0.5} y={y + 0.5} width={cell - 1} height={cell - 1} rx={2} strokeOpacity={0.35} className="fill-none stroke-muted" />
          ) : (
            <rect key={col} x={x} y={y} width={cell} height={cell} rx={2} fillOpacity={0.15 + 0.85 * weight} className="fill-ink" />
          )
        }),
      )}
      {/* The row the article follows: the final "the". */}
      <rect
        x={left - 2.5}
        y={top + (prompt.length - 1) * (cell + gap) - 2.5}
        width={size + 5}
        height={cell + 5}
        rx={3.5}
        strokeWidth={1.5}
        className="fill-none stroke-accent"
      />
    </>
  )
}

function Probabilities() {
  const row = 20
  const bar = 9
  const top = (H - vocabulary.length * row) / 2
  const left = 50
  const full = 78
  return vocabulary.map((item, i) => {
    const y = top + i * row + (row - bar) / 2
    const length = Math.max(1.5, item.p * full)
    return (
      <g key={item.token}>
        <text x={left - 6} y={y + bar - 1} textAnchor="end" fontSize={10} className={`${mono} ${i === 0 ? 'text-ink' : 'text-muted'}`}>
          {item.token}
        </text>
        <rect x={left} y={y} width={length} height={bar} rx={1.5} className={i === 0 ? 'fill-accent' : 'fill-ink'} />
        <text x={left + length + 5} y={y + bar - 1} fontSize={10} className={`${mono} text-muted`}>
          {Math.round(item.p * 100)}%
        </text>
      </g>
    )
  })
}

/** A probability as the figures write it: whole percents, one decimal under 1%. */
const percent = (p: number) => {
  const v = p * 100
  return v >= 99.5 ? '>99%' : v >= 1 ? `${Math.round(v)}%` : v >= 0.1 ? `${v.toFixed(1)}%` : '<0.1%'
}

/** Article 10: the probabilities at one temperature, the favourite in `accent`. The temperature itself is on the slider's row, under the figure. */
function Temperature({ t }: { t: number }) {
  const p = atTemperature(t)
  const lead = p.indexOf(Math.max(...p))
  const row = 17
  const bar = 8
  // The four bars, centred in the frame.
  const top = (H - (vocabularyNames.length - 1) * row - bar) / 2
  const left = 44
  const full = 70
  return (
    <>
      {vocabularyNames.map((name, i) => {
        const length = Math.max(1.5, p[i] * full)
        const y = top + i * row
        return (
          <g key={name}>
            <text x={left - 6} y={y + bar - 1} textAnchor="end" fontSize={9} className={`${mono} text-muted`}>
              {name}
            </text>
            <rect x={left} y={y} width={length} height={bar} rx={1.5} className={i === lead ? 'fill-accent' : 'fill-ink'} />
            <text x={left + length + 4} y={y + bar - 1} fontSize={8} className={`${mono} text-muted`}>
              {percent(p[i])}
            </text>
          </g>
        )
      })}
    </>
  )
}

const drawings: Record<Exclude<FigureKind, 'temperature'>, () => ReactNode> = {
  pipeline: Pipeline,
  tokens: Tokens,
  vectors: Vectors,
  waves: Waves,
  attention: Attention,
  query: Query,
  heads: Heads,
  feedforward: FeedForward,
  probabilities: Probabilities,
  'position-off': PositionOff,
  loss: Loss,
  gradient: Gradient,
}

const panel = 'block h-auto w-full rounded-xl border border-rule bg-raised'

/**
 * Article 10's figure, the one that moves: a slider under it sets the temperature, from 0.1 to 2,
 * and the bars follow. It starts at T = 1, the plain softmax.
 */
function TemperatureFigure({ label, className }: { label: string; className?: string }) {
  const [t, setT] = useState(1)
  const dark = useMediaQuery('(prefers-color-scheme: dark)')
  const now = atTemperature(t)
    .map((p, i) => `${vocabularyNames[i]} ${percent(p)}`)
    .join(', ')
  return (
    <div className={className}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${label} At T = ${t.toFixed(1)}: ${now}.`} className={panel}>
        <Temperature t={t} />
      </svg>
      {/* The kit's focus outline is its own blue, under 3:1 on the light page; this turns it to the site's `focus`. */}
      <div className="relative mt-3 px-1 [&_[data-slot=slider-track]:has(:focus-visible)]:outline-focus">
        <RangeSlider label="Temperature" value={t} onChange={setT} min={0.1} max={2} step={0.1} size="sm" showValue={false} color={ACCENT} theme={dark ? 'dark' : 'light'} />
        {/* The value, on the label's row at its right, as the kit's `showValue` places it; that one rounds
            to a whole number. The slider gives screen readers its value itself, and the figure's label
            says it too. */}
        <span aria-hidden className="absolute top-0 right-2 text-[13px] font-medium text-muted tabular-nums">
          {t.toFixed(1)}
        </span>
      </div>
    </div>
  )
}

/** One article's picture, on a plain raised panel. */
export function ArticleFigure({ kind, label, className }: { kind: FigureKind; label: string; className?: string }) {
  if (kind === 'temperature') return <TemperatureFigure label={label} className={className} />
  const Drawing = drawings[kind]
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} className={cn(panel, className)}>
      <Drawing />
    </svg>
  )
}
