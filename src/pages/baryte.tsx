import { HugeiconsIcon } from '@hugeicons/react'
import { GithubIcon } from '@hugeicons/core-free-icons'

import { GlassButton } from '@/components/liquid-glass'
import { glassPrimary, useGlassRow } from '@/components/site/glass'
import { Page, Section } from '@/components/site/layout'
import { NextProject } from '@/components/site/next-project'
import { prose } from '@/components/site/prose'
import { TextLink } from '@/components/site/text-link'
import { baryte, type Phase, type ReportLink } from '@/content/baryte'
import { layerAnimation } from '@/content/baryte-animation'
import { cn } from '@/lib/utils'

import { BaryteAnimation } from './baryte-animation'

// Baryte's own page: what it is, the results so far, how they are measured, how it works,
// and what is left. The words are in src/content/baryte.ts and src/content/baryte-animation.ts.

function Intro() {
  const { size } = useGlassRow()
  return (
    <section data-rise aria-labelledby="intro-title" className="pt-12 pb-16 sm:pt-20 sm:pb-20">
      <p className="text-sm font-medium text-muted">Project · {baryte.status}</p>
      <h1 id="intro-title" className="mt-3 text-5xl font-semibold tracking-tight sm:text-6xl">
        {baryte.name}
      </h1>
      <p className="mt-5 max-w-2xl text-xl leading-8 sm:text-2xl sm:leading-9">{prose(baryte.lead)}</p>
      <p className="mt-5 text-sm text-muted">
        <span className="sr-only">Built with </span>
        {baryte.stack.join(' · ')}
      </p>
      {/* The page's one glass: the code. The reports are linked where their numbers are. */}
      <div className="mt-9">
        <GlassButton asChild material="tinted" size={size} className={glassPrimary} icon={<HugeiconsIcon icon={GithubIcon} />} iconPosition="start">
          <a href={baryte.code}>View code</a>
        </GlassButton>
      </div>
    </section>
  )
}

/** The reports behind one part of the results, as plain links under it. */
function Reports({ links }: { links: ReportLink[] }) {
  return (
    <p className="mt-6 flex flex-wrap gap-x-6 gap-y-3">
      {links.map((report) => (
        <TextLink key={report.href} href={report.href} arrow="out">
          {report.label}
        </TextLink>
      ))}
    </p>
  )
}

function Results() {
  const { models, moe, kernels, quantization } = baryte
  return (
    <Section id="results" title="Results">
      <ul className="grid gap-x-10 gap-y-8 sm:grid-cols-3">
        {baryte.headline.map((stat) => (
          <li key={stat.value}>
            <p className="text-4xl font-semibold tracking-tight tabular-nums">{prose(stat.value)}</p>
            <p className="mt-1 text-sm leading-6 text-muted">{prose(stat.label)}</p>
          </li>
        ))}
      </ul>

      <h3 className="mt-12 font-semibold">{models.title}</h3>
      <p className="mt-2 max-w-2xl leading-7">{prose(models.intro)}</p>
      <table className="mt-6 w-full max-w-xl text-left">
        <caption className="sr-only">{models.caption}</caption>
        <thead className="text-sm text-muted">
          <tr className="border-b border-rule">
            <th scope="col" className="py-2 pr-4 font-medium">
              {models.columns.model}
            </th>
            <th scope="col" className="py-2 pr-4 text-right font-medium">
              {models.columns.memory}
            </th>
            <th scope="col" className="py-2 text-right font-medium">
              {models.columns.decode}
            </th>
          </tr>
        </thead>
        <tbody className="tabular-nums">
          {models.rows.map((row) => (
            <tr key={row.model} className="border-b border-rule">
              <th scope="row" className="py-3 pr-4 font-normal">
                {row.model}
                <span className="block text-sm text-muted">{row.detail}</span>
              </th>
              <td className="py-3 pr-4 text-right">{row.memory}</td>
              <td className="py-3 text-right whitespace-nowrap">{row.decode}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-6 max-w-2xl leading-7">{prose(models.after)}</p>
      <Reports links={models.reports} />

      <h3 className="mt-12 font-semibold">{moe.title}</h3>
      <p className="mt-2 max-w-2xl leading-7">{prose(moe.intro)}</p>
      <table className="mt-6 w-full max-w-xl text-left">
        <caption className="sr-only">{moe.caption}</caption>
        <thead className="text-sm text-muted">
          <tr className="border-b border-rule">
            <th scope="col" className="py-2 pr-4 font-medium">
              {moe.columns.baseline}
            </th>
            <th scope="col" className="py-2 text-right font-medium">
              {moe.columns.speedup}
            </th>
          </tr>
        </thead>
        <tbody className="tabular-nums">
          {moe.rows.map((row) => (
            <tr key={row.baseline} className="border-b border-rule">
              <th scope="row" className="py-3 pr-4 font-normal">
                {row.baseline}
                <span className="block text-sm text-muted">{row.detail}</span>
              </th>
              <td className="py-3 text-right whitespace-nowrap">{row.speedup}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-6 max-w-2xl leading-7">{prose(moe.thinnest)}</p>
      <p className="mt-4 max-w-2xl leading-7">{prose(moe.deterministic)}</p>
      <Reports links={moe.reports} />

      <h3 className="mt-12 font-semibold">{kernels.title}</h3>
      <p className="mt-2 max-w-2xl leading-7">{prose(kernels.intro)}</p>
      <table className="mt-6 w-full max-w-xl text-left">
        <caption className="sr-only">{kernels.caption}</caption>
        <thead className="text-sm text-muted">
          <tr className="border-b border-rule">
            <th scope="col" className="py-2 pr-4 font-medium">
              {kernels.columns.matrix}
            </th>
            <th scope="col" className="py-2 pr-4 text-right font-medium">
              {kernels.columns.tokens}
            </th>
            <th scope="col" className="py-2 text-right font-medium">
              {kernels.columns.speedup}
            </th>
          </tr>
        </thead>
        <tbody className="tabular-nums">
          {kernels.rows.map((row) => (
            <tr key={`${row.matrix}-${row.tokens}`} className="border-b border-rule">
              <th scope="row" className="py-3 pr-4 font-normal">
                {row.matrix}
                <span className="block text-sm text-muted">{row.shape}</span>
              </th>
              <td className="py-3 pr-4 text-right text-muted">{row.tokens}</td>
              <td className="py-3 text-right">{row.speedup}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-6 max-w-2xl leading-7">{prose(kernels.slower)}</p>
      <p className="mt-4 max-w-2xl leading-7">{prose(kernels.turing)}</p>
      <Reports links={kernels.reports} />

      <h3 className="mt-12 font-semibold">{quantization.title}</h3>
      <p className="mt-2 max-w-2xl leading-7">{prose(quantization.intro)}</p>
      <ul className="mt-4 max-w-2xl list-disc space-y-3 pl-5 leading-7 marker:text-muted">
        {quantization.findings.map((finding) => (
          <li key={finding}>{prose(finding)}</li>
        ))}
      </ul>
      <Reports links={quantization.reports} />
    </Section>
  )
}

function Method() {
  return (
    <Section id="method" title="Method">
      <ul className="max-w-2xl list-disc space-y-3 pl-5 leading-7 marker:text-muted">
        {baryte.method.map((point) => (
          <li key={point}>{prose(point)}</li>
        ))}
      </ul>
    </Section>
  )
}

function Design() {
  return (
    <Section id="design" title="Design">
      {/* Why a batch needs a kernel per expert is shown by the animation; the other parts get a line each. */}
      <h3 className="font-semibold">{layerAnimation.title}</h3>
      <p className="mt-2 max-w-2xl leading-7">{prose(layerAnimation.intro)}</p>
      <BaryteAnimation />
      {/* No rule under the last part: the next section's rule follows. */}
      <dl className="mt-12 max-w-2xl">
        {baryte.design.map((part) => (
          <div key={part.title} className="grid gap-x-8 gap-y-1 border-t border-rule py-5 sm:grid-cols-[12rem_minmax(0,1fr)]">
            <dt className="font-semibold">{prose(part.title)}</dt>
            <dd className="leading-7">{prose(part.body)}</dd>
          </div>
        ))}
      </dl>
    </Section>
  )
}

/** A mark for a phase's status, told apart by shape as well as colour: full, half, empty. The status is also written out. */
function StatusMark({ status }: { status: Phase['status'] }) {
  return (
    <span
      aria-hidden
      className={cn(
        'inline-block size-2.5 shrink-0 rounded-full border-[1.5px]',
        status === 'Done' && 'border-accent bg-accent',
        status === 'In progress' && 'border-accent bg-[linear-gradient(90deg,var(--color-accent)_50%,transparent_50%)]',
        status === 'Planned' && 'border-muted',
      )}
    />
  )
}

function Roadmap() {
  const { roadmap } = baryte
  return (
    <Section id="roadmap" title="Roadmap">
      <p className="max-w-2xl leading-7">{prose(roadmap.intro)}</p>
      {/* No rule under the last phase: the next section's rule follows. */}
      <ol className="mt-6 max-w-2xl">
        {roadmap.phases.map((phase) => (
          <li key={phase.name} className="grid gap-x-8 gap-y-1 border-t border-rule py-5 sm:grid-cols-[12rem_minmax(0,1fr)]">
            <div>
              <h3 className="font-semibold">{prose(phase.name)}</h3>
              <p className="mt-1 flex items-center gap-2 text-sm text-muted">
                <StatusMark status={phase.status} />
                {phase.status}
              </p>
            </div>
            <p className="leading-7">{prose(phase.body)}</p>
          </li>
        ))}
      </ol>
    </Section>
  )
}

export function BarytePage() {
  return (
    <Page current="projects">
      <Intro />
      <Results />
      <Method />
      <Design />
      <Roadmap />
      <NextProject after={baryte.href} />
    </Page>
  )
}
