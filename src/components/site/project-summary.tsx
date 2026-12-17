import type { Project } from '@/content/projects'

import { ProjectStats } from './project-stats'
import { prose } from './prose'
import { TextLink } from './text-link'

/**
 * One project in brief: name, kind, summary, three figures and its two links.
 * The home page and the Projects page both use it; `heading` follows where it sits in the page's outline.
 */
export function ProjectSummary({ project, heading: Heading = 'h3' }: { project: Project; heading?: 'h2' | 'h3' }) {
  return (
    <article aria-labelledby={`${slug(project)}-title`}>
      <Heading id={`${slug(project)}-title`} className="item-title">
        {project.name}
      </Heading>
      <p className="mt-1 text-sm text-muted">
        {project.kind} · {project.languages}
        {project.status && <> · {project.status}</>}
      </p>
      <p className="mt-4 max-w-2xl leading-7">{prose(project.summary)}</p>
      <ProjectStats className="mt-8" stats={project.stats} />
      <p className="mt-8 flex flex-wrap gap-x-6 gap-y-3">
        <TextLink href={project.href} arrow="next" className="text-pine">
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
