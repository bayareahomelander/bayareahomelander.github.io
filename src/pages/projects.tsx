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
      <section data-rise aria-labelledby="intro-title" className="page-intro">
        <p className="intro-label">{projects.length} projects</p>
        <h1 id="intro-title">{projectsPage.title}</h1>
        <p className="intro-lead">{prose(projectsPage.lead)}</p>
      </section>
      {projects.map((project) => (
        <div key={project.href} className="border-t border-rule pt-11 pb-8 sm:pt-12 sm:pb-10">
          <ProjectSummary project={project} heading="h2" />
        </div>
      ))}
    </Page>
  )
}
