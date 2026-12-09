import { Page } from '@/components/site/layout'
import { ProjectSummary } from '@/components/site/project-summary'
import { prose } from '@/components/site/prose'
import { projects, projectsPage } from '@/content/projects'

// The Projects page: every project in brief, each leading to its own page.
// The words are in src/content/projects.ts and each project's own file.

export function ProjectsPage() {
  return (
    // The briefs are full width, without the section-name column (their names are their headings),
    // so the footer's Contact is stacked to line up with them.
    <Page current="projects" fullWidth>
      <section data-rise aria-labelledby="intro-title" className="pt-12 pb-16 sm:pt-20 sm:pb-20">
        <p className="text-sm font-medium text-muted">{projects.length} projects</p>
        <h1 id="intro-title" className="mt-3 text-5xl font-semibold tracking-tight sm:text-6xl">
          {projectsPage.title}
        </h1>
        <p className="mt-5 max-w-2xl text-xl leading-8 sm:text-2xl sm:leading-9">{prose(projectsPage.lead)}</p>
      </section>
      {projects.map((project) => (
        <div key={project.href} className="border-t border-rule py-12 sm:py-16">
          <ProjectSummary project={project} heading="h2" />
        </div>
      ))}
    </Page>
  )
}
