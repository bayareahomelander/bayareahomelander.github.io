import type { ReactNode } from 'react'

import { links, nav, person, type Section as SiteSection } from '@/content/site'
import { cn } from '@/lib/utils'

import { focusRing, TextLink } from './text-link'

// The frame every page shares: skip link, header, a reading column and the contact footer.

/** A section of a page: its name in a narrow column on the left (above, on a phone), its content on the right. */
export function Section({ id, title, children, as: Tag = 'section' }: { id: string; title: string; children: ReactNode; as?: 'section' | 'footer' }) {
  return (
    <Tag aria-labelledby={`${id}-title`} className="grid gap-x-10 gap-y-5 border-t border-rule py-12 sm:grid-cols-[8rem_minmax(0,1fr)] sm:py-16">
      <h2 id={`${id}-title`} className="text-sm font-semibold text-muted sm:pt-1">
        {title}
      </h2>
      <div className="min-w-0">{children}</div>
    </Tag>
  )
}

function Header({ current }: { current: SiteSection }) {
  return (
    <header className="flex items-center justify-between gap-6 py-6">
      <a href="/" aria-current={current === 'home' ? 'page' : undefined} className={cn('font-semibold', focusRing)}>
        {person.name}
      </a>
      <nav aria-label="Main">
        <ul className="flex gap-5 text-sm font-medium">
          {nav.map((item) => (
            <li key={item.href}>
              <a
                href={item.href}
                aria-current={item.section === current ? 'page' : undefined}
                className={cn('text-muted hover:text-ink aria-[current=page]:text-ink aria-[current=page]:underline aria-[current=page]:underline-offset-8', focusRing)}
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  )
}

function Footer() {
  return (
    <Section id="contact" title="Contact" as="footer">
      <p className="leading-7">
        Email{' '}
        <TextLink href={`mailto:${links.email}`} className="font-normal">
          {links.email}
        </TextLink>
      </p>
      <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-3">
        <li>
          <TextLink href={links.github} arrow="out">
            GitHub
          </TextLink>
        </li>
        <li>
          <TextLink href={links.linkedin} arrow="out">
            LinkedIn
          </TextLink>
        </li>
        <li>
          <TextLink href={links.resume} download={links.resumeFile}>
            Résumé<span className="sr-only"> (PDF)</span>
          </TextLink>
        </li>
      </ul>
    </Section>
  )
}

/** A whole page: `current` marks where it sits in the navigation. */
export function Page({ current, children }: { current: SiteSection; children: ReactNode }) {
  return (
    <>
      <a
        href="#main"
        className="sr-only rounded-md bg-ink px-3 py-2 text-sm font-semibold text-page focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-focus"
      >
        Skip to content
      </a>
      <div className="mx-auto max-w-4xl px-6">
        <Header current={current} />
        <main id="main">{children}</main>
        <Footer />
      </div>
    </>
  )
}
