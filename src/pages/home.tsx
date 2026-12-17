import { ContactActions } from '@/components/site/contact-actions'
import { Page, Section } from '@/components/site/layout'
import { LinkCard } from '@/components/site/link-card'
import { ProjectSummary } from '@/components/site/project-summary'
import { prose } from '@/components/site/prose'
import { focusRing, TextLink } from '@/components/site/text-link'
import { education, experience, intro, writing } from '@/content/home'
import { projects } from '@/content/projects'
import { person } from '@/content/site'
import { cn } from '@/lib/utils'

// The home page. Its words are in src/content/.

function Intro() {
  const roleEnd = intro.lead.indexOf('.') + 1
  // Keep the verb and the model type together when the lead wraps.
  const description = intro.lead.slice(roleEnd).split(/(I fine-tune|large language models)/)
  return (
    // On a phone the contact row comes before the about paragraph, so a recruiter finds it on the
    // first screen (at 375 × 667 it started at 680 px, under ten lines of text).
    <section data-rise aria-labelledby="intro-title" className="page-intro max-sm:flex max-sm:flex-col sm:pt-18 sm:pb-12">
      {/* On a phone the status line doesn't fit in one line, so the location gets its own, without the dot. */}
      <p className="intro-label pl-6">
        <span aria-hidden className="mr-3 mb-px -ml-5 inline-block size-2 rounded-full bg-status ring-4 ring-pine/10" />
        {intro.status}
        <span className="mx-1.25 font-normal text-muted max-sm:hidden">
          {' ·'}
        </span>
        <span className="font-normal text-muted max-sm:block"> {person.location}</span>
      </p>
      <h1 id="intro-title">{person.name}</h1>
      <p className="intro-lead">
        <strong className="font-[580]">{prose(intro.lead.slice(0, roleEnd))}</strong>
        {description.map((part, i) =>
          i % 2 ? <span key={part} className="whitespace-nowrap">{prose(part)}</span> : prose(part),
        )}
      </p>
      {/* Last on a phone, so it also rises last there: index.css times each line by its place in the markup. */}
      <p className="mt-4.75 max-w-2xl leading-7 text-muted max-sm:order-last max-sm:mt-7 max-sm:[animation-delay:280ms]!">{prose(intro.about)}</p>
      <div className="intro-actions @container max-sm:[animation-delay:210ms]!">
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
                <li key={point}>{prose(point)}</li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
      {/* Labelled like the home page's "Selected articles", so the degree doesn't read as a third job. */}
      <h3 className="mt-10 text-sm font-semibold text-muted">{education.heading}</h3>
      <div className="mt-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h4 className="font-semibold">
          {education.degree}, {education.school}
        </h4>
        <p className="text-sm text-muted">{education.dates}</p>
      </div>
      <p className="text-sm text-muted">{education.place}</p>
    </Section>
  )
}

function Writing() {
  return (
    <Section id="writing" title="Writing">
      <p className="max-w-2xl leading-7">{prose(writing.intro)}</p>
      <ul className="mt-6 grid gap-3 sm:grid-cols-2">
        {writing.courses.map((course) => (
          <li key={course.name}>
            {/* The whole box leads to the course on the Writing page. */}
            <LinkCard href={course.href} name={course.name} note={course.note} />
          </li>
        ))}
      </ul>
      <h3 className="mt-10 text-sm font-semibold text-muted">Selected articles</h3>
      <ul className="mt-2 divide-y divide-rule">
        {writing.featured.map((article) => (
          <li key={article.title}>
            {/* Underlined at rest like every other link: a phone has no pointer to reveal it. The row
                reaches 12 px past the column at each end, so its focus ring clears the text. */}
            <a
              href={article.href}
              className={cn('group -mx-3 flex flex-col gap-1 px-3 py-4 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6', focusRing, 'rounded-lg')}
            >
              <span className="font-medium text-pine underline decoration-ink/30 underline-offset-4 transition-colors group-hover:decoration-current">{prose(article.title)}</span>
              <span className="shrink-0 text-sm text-muted">{article.meta}</span>
            </a>
          </li>
        ))}
      </ul>
      <p className="mt-6">
        <TextLink href="/writing/" arrow="next" className="text-pine">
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
