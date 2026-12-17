import { HugeiconsIcon } from '@hugeicons/react'
import { Download04Icon, GithubIcon, Linkedin01Icon, Mail01Icon } from '@hugeicons/core-free-icons'

import { GlassButton } from '@/components/liquid-glass'
import { links } from '@/content/site'

import { glassPrimary, glassSecondary, useGlassRow } from './glass'

// The home page's row of glass: the ways to reach Paco. At 375 px the four fit on one line
// at 40 px (323 of 327 px). When space runs out, keep the two icons together.
export function ContactActions() {
  const { size, square } = useGlassRow()
  return (
    // 8 px apart: the kit's gap for a row, and the least that keeps glass buttons from melting together.
    <div className="flex flex-wrap items-center gap-2 @max-[20.25rem]:max-w-58">
      <GlassButton asChild material="tinted" size={size} className={glassPrimary} icon={<HugeiconsIcon icon={Download04Icon} />}>
        <a href={links.resume} download={links.resumeFile}>
          Résumé<span className="sr-only"> (PDF)</span>
        </a>
      </GlassButton>
      <GlassButton asChild material="tinted" size={size} className={glassSecondary} icon={<HugeiconsIcon icon={Mail01Icon} />} iconPosition="start">
        <a href={`mailto:${links.email}`}>Email</a>
      </GlassButton>
      <GlassButton asChild material="tinted" size={size} className={`${glassSecondary} ${square}`}>
        <a href={links.github} aria-label="GitHub">
          <HugeiconsIcon icon={GithubIcon} />
        </a>
      </GlassButton>
      <GlassButton asChild material="tinted" size={size} className={`${glassSecondary} ${square}`}>
        <a href={links.linkedin} aria-label="LinkedIn">
          <HugeiconsIcon icon={Linkedin01Icon} />
        </a>
      </GlassButton>
    </div>
  )
}
