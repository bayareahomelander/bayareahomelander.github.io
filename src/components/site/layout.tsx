import { HugeiconsIcon } from '@hugeicons/react'
import { Copy01Icon } from '@hugeicons/core-free-icons'
import { lazy, Suspense, useLayoutEffect, useState, type ReactNode } from 'react'

import { GlassButton } from '@/components/liquid-glass'
import { copyEmail, links, nav, person, type Section as SiteSection } from '@/content/site'
import { cn } from '@/lib/utils'

import { glassSecondary } from './glass'
import { focusRing, TextLink } from './text-link'

// The frame every page shares: skip link, header, a reading column and the footer (contact, then
// the header's links again).

/** A section of a page: its name in a narrow column on the left (above, on a phone), its content on the right. */
export function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={`${id}-title`} className="grid gap-x-10 gap-y-5 border-t border-rule py-12 sm:grid-cols-[8rem_minmax(0,1fr)] sm:py-16">
      <h2 id={`${id}-title`} className="text-sm font-semibold text-muted sm:pt-1">
        {title}
      </h2>
      <div className="min-w-0">{children}</div>
    </section>
  )
}

/** The site's name, which leads home, and its pages, the current one marked: at the top of every page and again at its foot. */
function SiteLinks({ current, label }: { current: SiteSection; label: string }) {
  return (
    <>
      <a href="/" aria-current={current === 'home' ? 'page' : undefined} className={cn('font-semibold', focusRing)}>
        {person.name}
      </a>
      <nav aria-label={label}>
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
    </>
  )
}

function Header({ current }: { current: SiteSection }) {
  return (
    <header className="flex items-center justify-between gap-6 py-6">
      <SiteLinks current={current} label="Main" />
    </header>
  )
}

// The toast's code (about 33 KB gzipped) loads only when someone presses Copy, not with every page.
const loadToast = () => import('@/components/liquid-glass/glass-toast')
const GlassToaster = lazy(() => loadToast().then((m) => ({ default: m.GlassToaster })))

/**
 * Copies the address and says so in a toast. Without the clipboard (an insecure page, a refusal) the
 * toast says it couldn't, and shows the address. The copy starts at once, inside the press, which
 * Safari requires; the toast's code loads meanwhile.
 */
function CopyEmail({ onFirstCopy }: { onFirstCopy: () => void }) {
  const copy = async () => {
    onFirstCopy()
    const copied = navigator.clipboard ? navigator.clipboard.writeText(links.email).then(() => true, () => false) : Promise.resolve(false)
    const [{ toast }, ok] = await Promise.all([loadToast(), copied])
    if (ok) toast.success(copyEmail.done)
    else toast.error(copyEmail.failed, { description: links.email })
  }
  return (
    // A 32 px row: the footer's line of text is 28 px.
    <GlassButton material="tinted" size="sm" className={glassSecondary} icon={<HugeiconsIcon icon={Copy01Icon} />} iconPosition="start" onClick={copy}>
      {copyEmail.button}
      <span className="sr-only">{copyEmail.what}</span>
    </GlassButton>
  )
}

function Footer({ current }: { current: SiteSection }) {
  const [toaster, setToaster] = useState(false)
  return (
    <>
      <footer>
        <Section id="contact" title="Contact">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <p className="leading-7">
              Email{' '}
              <TextLink href={`mailto:${links.email}`} className="font-normal">
                {links.email}
              </TextLink>
            </p>
            <CopyEmail onFirstCopy={() => setToaster(true)} />
          </div>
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
        {/* The header's links again, so the foot of a long page leads somewhere. */}
        <div className="flex items-center justify-between gap-6 border-t border-rule py-6">
          <SiteLinks current={current} label="Footer" />
        </div>
      </footer>
      {/* Where the "copied" toast comes up: at the bottom, near the button that asked for it. */}
      {toaster && (
        <Suspense>
          <GlassToaster side="bottom" align="center" />
        </Suspense>
      )}
    </>
  )
}

/** A whole page: `current` marks where it sits in the navigation. */
export function Page({ current, children }: { current: SiteSection; children: ReactNode }) {
  // A link to a part of a page (/writing/#course-1-title) arrives before the script has drawn
  // that part, so the browser finds nothing to scroll to. Go there once the page is drawn, before
  // it is shown. The visitor then sees that part at once: the rest of a page fades in after its
  // intro (index.css) only for a visitor who starts at the top.
  useLayoutEffect(() => {
    const target = document.getElementById(decodeURIComponent(location.hash.slice(1)))
    if (!target) return
    document.documentElement.dataset.deepLink = ''
    target.scrollIntoView({ behavior: 'instant' })
  }, [])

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
        <Footer current={current} />
      </div>
    </>
  )
}
