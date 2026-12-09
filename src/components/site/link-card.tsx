import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowRight02Icon } from '@hugeicons/core-free-icons'

import { cn } from '@/lib/utils'

import { focusRing } from './text-link'

/**
 * A box that is one link: a name with an arrow, and a line about where it leads. Under the pointer
 * its border darkens and the arrow steps forward. The home page's courses and the end of a
 * project's page (its next project) use it.
 */
export function LinkCard({ href, name, note }: { href: string; name: string; note: string }) {
  return (
    <a href={href} className={cn(focusRing, 'group block h-full rounded-2xl border border-rule bg-raised px-5 py-4 transition-colors hover:border-muted')}>
      <span className="flex items-center justify-between gap-3 font-semibold">
        {name}
        <HugeiconsIcon icon={ArrowRight02Icon} aria-hidden className="size-4 shrink-0 text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-ink motion-reduce:transition-none" />
      </span>
      <span className="mt-1 block text-sm text-pretty text-muted">{note}</span>
    </a>
  )
}
