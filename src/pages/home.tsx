import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowRight02Icon } from '@hugeicons/core-free-icons'

import { ContactActions } from '@/components/site/contact-actions'
import { Page, Section } from '@/components/site/layout'
import { ProjectSummary } from '@/components/site/project-summary'
import { focusRing, TextLink } from '@/components/site/text-link'
import { education, experience, intro, writing } from '@/content/home'
import { projects } from '@/content/projects'
import { person } from '@/content/site'
import { cn } from '@/lib/utils'

// The home page. Its words are in src/content/.

function Intro() {
  return (
    <section data-rise aria-labelledby="intro-title" className="pt-12 pb-16 sm:pt-24 sm:pb-24">
      {/* On a phone the status line doesn't fit in one line, so the location gets its own, without the dot. */}
      <p className="text-sm font-medium text-muted">
        {intro.status}
        <span className="max-sm:hidden">
          {' ·'}
        </span>
        <span className="max-sm:block"> {person.location}</span>
      </p>
      <h1 id="intro-title" className="mt-3 text-5xl font-semibold tracking-tight sm:text-6xl">
        {person.name}
      </h1>
      <p className="mt-5 max-w-2xl text-xl leading-8 sm:text-2xl sm:leading-9">{intro.lead}</p>
      <p className="mt-5 max-w-2xl leading-7 text-muted">{intro.about}</p>
      <div className="mt-9">
        <ContactActions />
      </div>
    </section>
  )
}

function Projects() {
  return (
    <Section id="projects" title="Projects">
      <ul className="space-y-14">
        {projects.map((project) => (
          <li key={project.href}>
            <ProjectSummary project={project} />
          </li>
        ))}
      </ul>
    </Section>
  )
}

function Experience() {
  return (
    <Section id="experience" title="Experience">
      <ol className="space-y-10">
        {experience.map((job) => (
          <li key={job.org}>
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <h3 className="font-semibold">
                {job.role}, {job.org}
              </h3>
              <p className="text-sm text-muted">{job.dates}</p>
            </div>
            <p className="text-sm text-muted">{job.place}</p>
            <ul className="mt-3 list-disc space-y-2 pl-5 leading-7 marker:text-muted">
              {job.points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
      <div className="mt-10 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h3 className="font-semibold">
          {education.degree}, {education.school}
        </h3>
        <p className="text-sm text-muted">{education.dates}</p>
      </div>
      <p className="text-sm text-muted">{education.place}</p>
    </Section>
  )
}

function Writing() {
  return (
    <Section id="writing" title="Writing">
      <p className="max-w-2xl leading-7">{writing.intro}</p>
      <ul className="mt-6 grid gap-3 sm:grid-cols-2">
        {writing.courses.map((course) => (
          <li key={course.name}>
            {/* The whole box leads to the course on the Writing page; its border darkens under the pointer. */}
            <a href={course.href} className={cn(focusRing, 'group block h-full rounded-2xl border border-rule bg-raised px-5 py-4 transition-colors hover:border-muted')}>
              <span className="flex items-center justify-between gap-3 font-semibold">
                {course.name}
                <HugeiconsIcon icon={ArrowRight02Icon} aria-hidden className="size-4 shrink-0 text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-ink motion-reduce:transition-none" />
              </span>
              <span className="mt-1 block text-sm text-muted">{course.note}</span>
            </a>
          </li>
        ))}
      </ul>
      <h3 className="mt-10 text-sm font-semibold text-muted">Selected articles</h3>
      <ul className="mt-2 divide-y divide-rule">
        {writing.featured.map((article) => (
          <li key={article.title}>
            <a href={article.href} className={cn('group flex flex-col gap-1 py-4 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6', focusRing)}>
              <span className="font-medium underline decoration-transparent underline-offset-4 group-hover:decoration-ink/40">{article.title}</span>
              <span className="shrink-0 text-sm text-muted">{article.meta}</span>
            </a>
          </li>
        ))}
      </ul>
      <p className="mt-6">
        <TextLink href="/writing/" arrow="next">
          All writing
        </TextLink>
      </p>
    </Section>
  )
}

export function HomePage() {
  return (
    <Page current="home">
      <Intro />
      <Projects />
      <Experience />
      <Writing />
    </Page>
  )
}
