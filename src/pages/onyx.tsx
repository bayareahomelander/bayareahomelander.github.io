import { HugeiconsIcon } from '@hugeicons/react'
import { GithubIcon, PlayIcon } from '@hugeicons/core-free-icons'

import { GlassButton } from '@/components/liquid-glass'
import { glassPrimary, glassSecondary, useGlassRow } from '@/components/site/glass'
import { Page, Section } from '@/components/site/layout'
import { NextProject } from '@/components/site/next-project'
import { ProjectStats } from '@/components/site/project-stats'
import { prose } from '@/components/site/prose'
import { onyx } from '@/content/onyx'
import { animation } from '@/content/onyx-animation'

import { OnyxAnimation } from './onyx-animation'

// Onyx's own page: what it is, the results, how they are measured, and how it works.
// The words are in src/content/onyx.ts and src/content/onyx-animation.ts.

function Intro() {
  const { size } = useGlassRow()
  return (
    <section data-rise aria-labelledby="intro-title" className="page-intro">
      <p className="intro-label">Project</p>
      <h1 id="intro-title">{onyx.name}</h1>
      <p className="intro-lead">{prose(onyx.lead)}</p>
      <p className="mt-4.75 text-sm text-muted">
        <span className="sr-only">Built with </span>
        {onyx.stack.join(' · ')}
      </p>
      {/* The page's glass: the two places it leads to, 8 px apart. */}
      <div className="intro-actions flex flex-wrap items-center gap-2">
        <GlassButton asChild material="tinted" size={size} className={glassPrimary} icon={<HugeiconsIcon icon={GithubIcon} />} iconPosition="start">
          <a href={onyx.code}>View code</a>
        </GlassButton>
        <GlassButton asChild material="tinted" size={size} className={glassSecondary} icon={<HugeiconsIcon icon={PlayIcon} />} iconPosition="start">
          <a href={onyx.demo}>Watch demo</a>
        </GlassButton>
      </div>
    </section>
  )
}

function Results() {
  const { rows, total } = onyx.results
  return (
    <Section id="results" title="Results">
      <ProjectStats stats={onyx.headline} />
      <p className="mt-12 max-w-2xl leading-7">{prose(onyx.results.intro)}</p>
      <table className="mt-6 w-full max-w-xl text-left">
        <caption className="sr-only">{onyx.results.caption}</caption>
        <thead className="text-sm text-muted">
          <tr className="border-b border-rule">
            <th scope="col" className="py-2 pr-4 font-medium">
              Workload
            </th>
            <th scope="col" className="py-2 pr-4 text-right font-medium">
              Cases
            </th>
            <th scope="col" className="py-2 text-right font-medium">
              Speedup
            </th>
          </tr>
        </thead>
        <tbody className="tabular-nums">
          {rows.map((row) => (
            <tr key={row.workload} className="border-b border-rule">
              <th scope="row" className="py-3 pr-4 font-normal">
                {row.workload}
              </th>
              <td className="py-3 pr-4 text-right text-muted">{row.cases}</td>
              <td className="py-3 text-right">{row.speedup}</td>
            </tr>
          ))}
        </tbody>
        <tfoot className="tabular-nums">
          <tr>
            <th scope="row" className="py-3 pr-4 font-semibold">
              {total.workload}
            </th>
            <td className="py-3 pr-4 text-right font-semibold">{total.cases}</td>
            <td className="py-3 text-right font-semibold">{total.speedup}</td>
          </tr>
        </tfoot>
      </table>
      <p className="mt-6 max-w-2xl leading-7">{prose(onyx.results.slower)}</p>
    </Section>
  )
}

function Benchmark() {
  return (
    <Section id="benchmark" title="Benchmark">
      <ul className="max-w-2xl list-disc space-y-3 pl-5 leading-7 marker:text-muted">
        {onyx.benchmark.map((point) => (
          <li key={point}>{prose(point)}</li>
        ))}
      </ul>
    </Section>
  )
}

function Design() {
  return (
    <Section id="design" title="Design">
      {/* Draft-then-verify is shown by the animation; the other parts get a line each. */}
      <h3 className="font-semibold">{animation.title}</h3>
      <p className="mt-2 max-w-2xl leading-7">{prose(animation.intro)}</p>
      <OnyxAnimation />
      {/* No rule under the last part: the next section's rule follows. */}
      <dl className="mt-12 max-w-2xl">
        {onyx.design.map((part) => (
          <div key={part.title} className="grid gap-x-8 gap-y-1 border-t border-rule py-5 sm:grid-cols-[12rem_minmax(0,1fr)]">
            <dt className="font-semibold">{prose(part.title)}</dt>
            <dd className="leading-7">{prose(part.body)}</dd>
          </div>
        ))}
      </dl>
    </Section>
  )
}

export function OnyxPage() {
  return (
    <Page current="projects">
      <Intro />
      <Results />
      <Benchmark />
      <Design />
      <NextProject after={onyx.href} />
    </Page>
  )
}
