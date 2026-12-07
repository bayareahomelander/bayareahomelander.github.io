import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowRight02Icon, ArrowUpRight01Icon } from '@hugeicons/core-free-icons'
import type { ComponentProps } from 'react'

import { cn } from '@/lib/utils'

/** Focus ring shared by every plain link on the site. */
export const focusRing = 'rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-page'

/** A plain underlined link, with an arrow when it leads on (`next`) or out of the site (`out`). */
export function TextLink({ arrow, className, children, ...rest }: ComponentProps<'a'> & { arrow?: 'next' | 'out' }) {
  return (
    <a
      className={cn(
        'inline-flex items-center gap-1 font-medium underline decoration-ink/30 underline-offset-4 hover:decoration-ink',
        focusRing,
        className,
      )}
      {...rest}
    >
      {children}
      {arrow && <HugeiconsIcon icon={arrow === 'next' ? ArrowRight02Icon : ArrowUpRight01Icon} aria-hidden className="size-4 shrink-0" />}
    </a>
  )
}
