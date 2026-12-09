import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowUpRight01Icon } from '@hugeicons/core-free-icons'

import { GlassButton } from '@/components/liquid-glass'
import { glassPrimary, useGlassRow } from '@/components/site/glass'
import { Page, Section } from '@/components/site/layout'
import { prose } from '@/components/site/prose'
import { focusRing } from '@/components/site/text-link'
import { links } from '@/content/site'
import { type Course, courses, progress, series } from '@/content/writing'
import { cn } from '@/lib/utils'

import { ArticleFigure } from './writing-figures'

// The Writing page: the Medium series, one section per course, every published article in order.
// The words are in src/content/writing.ts.

function Intro() {
  const { size } = useGlassRow()
  const total = courses.reduce((n, course) => n + course.articles.length, 0)
  return (
    <section data-rise aria-labelledby="intro-title" className="pt-12 pb-16 sm:pt-20 sm:pb-20">
      <p className="text-sm font-medium text-muted">
        {total} articles · {courses.length} courses
      </p>
      <h1 id="intro-title" className="mt-3 text-5xl font-semibold tracking-tight sm:text-6xl">
        Writing
      </h1>
      <p className="mt-5 max-w-2xl text-xl leading-8 sm:text-2xl sm:leading-9">{prose(series.intro)}</p>
      <p className="mt-5 max-w-2xl leading-7 text-muted">{prose(series.about)}</p>
      {/* The page's one glass: where the series lives. */}
      <div className="mt-9">
        <GlassButton asChild material="tinted" size={size} className={glassPrimary} icon={<HugeiconsIcon icon={ArrowUpRight01Icon} />}>
          <a href={links.medium}>{series.more}</a>
        </GlassButton>
      </div>
    </section>
  )
}

function CourseSection({ course }: { course: Course }) {
  return (
    <Section id={`course-${course.number}`} title={`Course ${course.number}`}>
      <h3 className="text-2xl font-semibold tracking-tight">{course.name}</h3>
      <p className="mt-1 text-sm text-muted">{progress(course)}</p>
      <p className="mt-4 max-w-2xl leading-7">{prose(course.mission)}</p>
      {/* A numbered list, so a screen reader already says each article's number; the visible one is hidden from it.
          No rule under the last article: the next section's rule follows. */}
      <ol className="mt-8 divide-y divide-rule border-t border-rule">
        {course.articles.map((article) => (
          <li
            key={article.number}
            className={cn(
              'grid grid-cols-[1.75rem_minmax(0,1fr)] items-baseline gap-x-3 py-5 sm:grid-cols-[2.5rem_minmax(0,1fr)]',
              article.figure && 'lg:grid-cols-[2.5rem_minmax(0,1fr)_16.5rem]',
            )}
          >
            <span aria-hidden className="text-sm text-muted tabular-nums">
              {article.number}
            </span>
            <div>
              <h4 className="leading-7">
                <a href={article.href} className={cn('font-medium underline decoration-ink/30 underline-offset-4 transition-colors hover:decoration-ink', focusRing)}>
                  {prose(article.title)}
                </a>
              </h4>
              <p className="mt-1 max-w-2xl text-sm leading-6 text-muted">{prose(article.summary)}</p>
            </div>
            {/* Under the summary, beside it once the column is wide enough (1024 px). 240 px wide either way,
                so a figure's smallest words (8 units) stay 12 px; beside the summary they were 192 px and 9.6 px. */}
            {article.figure && (
              <ArticleFigure {...article.figure} className="col-start-2 mt-4 w-full max-w-60 self-start lg:col-start-3 lg:row-start-1 lg:mt-1 lg:justify-self-end" />
            )}
          </li>
        ))}
      </ol>
    </Section>
  )
}

export function WritingPage() {
  return (
    <Page current="writing">
      <Intro />
      {courses.map((course) => (
        <CourseSection key={course.number} course={course} />
      ))}
    </Page>
  )
}
