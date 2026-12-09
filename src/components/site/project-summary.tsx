import type { Project } from '@/content/projects'

import { prose } from './prose'
import { TextLink } from './text-link'

/**
 * One project in brief: name, kind, summary, three figures and its two links.
 * The home page and the Projects page both use it; `heading` follows where it sits in the page's outline.
 */
export function ProjectSummary({ project, heading: Heading = 'h3' }: { project: Project; heading?: 'h2' | 'h3' }) {
  return (
    <article aria-labelledby={`${slug(project)}-title`}>
      <Heading id={`${slug(project)}-title`} className="text-2xl font-semibold tracking-tight">
        {project.name}
      </Heading>
      <p className="mt-1 text-sm text-muted">
        {project.kind} · {project.languages}
        {project.status && <> · {project.status}</>}
      </p>
      <p className="mt-4 max-w-2xl leading-7">{prose(project.summary)}</p>
      <ul className="mt-8 grid gap-6 sm:grid-cols-3">
        {project.stats.map((stat) => (
          <li key={stat.value}>
            <p className="text-3xl font-semibold tracking-tight tabular-nums">{prose(stat.value)}</p>
            <p className="mt-1 text-sm leading-6 text-muted">{prose(stat.label)}</p>
          </li>
        ))}
      </ul>
      <p className="mt-8 flex flex-wrap gap-x-6 gap-y-3">
        <TextLink href={project.href} arrow="next">
          More about {project.name}
        </TextLink>
        <TextLink href={project.code} arrow="out">
          Code on GitHub
        </TextLink>
      </p>
    </article>
  )
}

const slug = (project: Project) => project.name.toLowerCase()
