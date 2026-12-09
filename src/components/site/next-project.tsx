import { nextProject, projects } from '@/content/projects'

import { Section } from './layout'
import { LinkCard } from './link-card'

/**
 * The end of a project's own page: the next project in the list, so a long page leads on. After the
 * last project comes the first again.
 */
export function NextProject({ after }: { after: string }) {
  const next = projects[(projects.findIndex((project) => project.href === after) + 1) % projects.length]
  return (
    <Section id="next" title={nextProject.title}>
      {/* As wide as one of the home page's course boxes. Its status, if any, is on its own page. */}
      <div className="grid gap-3 sm:grid-cols-2">
        <LinkCard href={next.href} name={next.name} note={next.kind} />
      </div>
    </Section>
  )
}
