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

/**
 * A section of a page: its name in a narrow column on the left (above, on a phone), its content on the right.
 * Beside the content, the name sits on the baseline of the content's first line, whatever its size.
 * `stacked` keeps the name above the content at every width, on a page whose sections don't use the column.
 */
export function Section({ id, title, stacked, children }: { id: string; title: string; stacked?: boolean; children: ReactNode }) {
  return (
    <section
      aria-labelledby={`${id}-title`}
      className={cn('grid gap-x-10 gap-y-5 border-t border-rule pt-11 pb-8 sm:pt-12 sm:pb-10', !stacked && 'sm:grid-cols-[8rem_minmax(0,1fr)] sm:items-baseline')}
    >
      <h2 id={`${id}-title`} className="text-sm font-semibold text-pine">
        {title}
      </h2>
      <div className="min-w-0">{children}</div>
    </section>
  )
}

function Monogram() {
  const rows = ['1110', '1001', '1110', '1000', '1000']
  return (
    <svg aria-hidden="true" viewBox="0 0 19 24" width="19" height="24" fill="currentColor" className="shrink-0 text-pine">
      {rows.map((row, y) =>
        [...row].map((cell, x) => (
          cell === '1' && <rect key={x} x={x * 5} y={y * 5} width="4" height="4" rx="1.1" />
        )),
      )}
    </svg>
  )
}

/**
 * The site's name, which leads home, and its pages, the current one marked: at the top of every page and again at its foot.
 * Each link has a 44 px tap area, with negative margins to keep it aligned with the reading column.
 */
function SiteLinks({ current, label }: { current: SiteSection; label: string }) {
  return (
    <>
      <a
        href="/"
        aria-current={current === 'home' ? 'page' : undefined}
        className={cn('-mx-2 -my-2.5 flex min-h-11 items-center gap-2.5 px-2 text-lg leading-6 font-semibold tracking-[-0.035em]', focusRing, 'rounded-md')}
      >
        <Monogram />
        {person.name}
      </a>
      <nav aria-label={label}>
        <ul className="flex gap-5 text-sm font-medium sm:gap-6.5 sm:text-[0.9375rem]">
          {nav.map((item) => (
            <li key={item.href}>
              <a
                href={item.href}
                aria-current={item.section === current ? 'page' : undefined}
                className={cn(
                  '-mx-2 -my-2.5 flex min-h-11 items-center px-2 text-muted transition-colors hover:text-pine aria-[current=page]:text-pine aria-[current=page]:underline aria-[current=page]:decoration-2 aria-[current=page]:underline-offset-8',
                  focusRing,
                  'rounded-md',
                )}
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
    <header className="flex items-center justify-between gap-5 border-b border-rule py-5 sm:py-6">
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

/**
 * The footer's links under the address take 44 px tall tap areas (their line is 24 px) and 6 px more
 * each side: padding, taken back by an equal negative margin, so nothing moves. Wrapped (under about
 * 330 px), their rows keep 20 px apart so the areas meet without overlapping. The address itself
 * keeps its 28 px line: padded, its focus ring would all but touch the Copy button beside it.
 */
const footerTap = '-mx-1.5 -my-2.5 px-1.5 py-2.5 rounded-md'

function Footer({ current, fullWidth }: { current: SiteSection; fullWidth: boolean }) {
  const [toaster, setToaster] = useState(false)
  return (
    <>
      <footer>
        <Section id="contact" title="Contact" stacked={fullWidth}>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <p className="leading-7">
              Email{' '}
              <TextLink href={`mailto:${links.email}`} className="font-normal">
                {links.email}
              </TextLink>
            </p>
            <CopyEmail onFirstCopy={() => setToaster(true)} />
          </div>
          <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-5">
            <li>
              <TextLink href={links.github} arrow="out" className={footerTap}>
                GitHub
              </TextLink>
            </li>
            <li>
              <TextLink href={links.linkedin} arrow="out" className={footerTap}>
                LinkedIn
              </TextLink>
            </li>
            <li>
              <TextLink href={links.resume} download={links.resumeFile} arrow="download" className={footerTap}>
                Résumé<span className="sr-only"> (PDF)</span>
              </TextLink>
            </li>
          </ul>
        </Section>
        {/* The header's links again, so the foot of a long page leads somewhere. */}
        <div className="flex items-center justify-between gap-5 border-t border-rule py-5 sm:py-6">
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

/**
 * A whole page: `current` marks where it sits in the navigation. `fullWidth` is for a page whose
 * content doesn't use the section-name column (the Projects page): its footer's Contact then puts
 * its name above its text, as on a phone, so the page keeps one left edge.
 */
export function Page({ current, fullWidth = false, children }: { current: SiteSection; fullWidth?: boolean; children: ReactNode }) {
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
      <div className="site-frame mx-auto max-w-4xl">
        <Header current={current} />
        <main id="main">{children}</main>
        <Footer current={current} fullWidth={fullWidth} />
      </div>
    </>
  )
}
