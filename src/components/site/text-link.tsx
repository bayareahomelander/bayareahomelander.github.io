import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowRight02Icon, ArrowUpRight01Icon, Download04Icon } from '@hugeicons/core-free-icons'
import type { ComponentProps } from 'react'

import { cn } from '@/lib/utils'

/** Focus ring shared by every plain link on the site. */
export const focusRing = 'rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-page'

const arrows = { next: ArrowRight02Icon, out: ArrowUpRight01Icon, download: Download04Icon }

/**
 * A plain underlined link, with an arrow when it leads on (`next`), out of the site (`out`) or
 * downloads a file (`download`, the arrow the intro's Résumé button has). Its underline darkens
 * under the pointer over 150 ms, like the boxes that are links (LinkCard).
 */
export function TextLink({ arrow, className, children, ...rest }: ComponentProps<'a'> & { arrow?: keyof typeof arrows }) {
  return (
    <a
      className={cn(
        'inline-flex items-center gap-1 font-medium underline decoration-ink/30 underline-offset-4 transition-colors hover:text-pine hover:decoration-current',
        focusRing,
        className,
      )}
      {...rest}
    >
      {children}
      {arrow && <HugeiconsIcon icon={arrows[arrow]} aria-hidden className="size-4 shrink-0" />}
    </a>
  )
}
