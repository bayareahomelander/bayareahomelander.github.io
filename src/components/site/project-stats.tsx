import type { Project } from '@/content/projects'
import { cn } from '@/lib/utils'

import { prose } from './prose'

/** The same presentation for the summary figures and a project's detailed results.
 * The column is narrowest beside a section label on a small tablet. */
export function ProjectStats({ stats, className }: { stats: Project['stats']; className?: string }) {
  return (
    <ul className={cn('project-stats @container grid gap-y-6 [--stat-gap:1.25rem] sm:grid-cols-3 sm:gap-x-(--stat-gap) min-[46rem]:[--stat-gap:2rem]', className)}>
      {stats.map((stat) => (
        <li key={stat.value} className="group relative">
          <p className="text-[2.0625rem] leading-[1.15] font-[550] tracking-[-0.035em] tabular-nums group-first:text-pine sm:text-[clamp(1.5rem,6cqw,2.375rem)]">
            {prose(stat.value)}
          </p>
          <p className="mt-1 text-sm leading-6 text-muted">{prose(stat.label)}</p>
        </li>
      ))}
    </ul>
  )
}
