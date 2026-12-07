import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowLeft01Icon, ArrowRight01Icon, PauseIcon, PlayIcon, RefreshCcwIcon } from '@hugeicons/core-free-icons'

import { GlassButtonGroup, GlassButtonGroupItem } from '@/components/liquid-glass'
import type { useStepPlayer } from '@/lib/use-step-player'

import { useGlassRow } from './glass'

// The controls the site's step-through animations share. How they play is in src/lib/use-step-player.ts.

export type StepControlLabels = { label: string; back: string; play: string; pause: string; replay: string; next: string }

/** Previous, Play (Pause while playing, Play again at the end) and Next, in one body of glass, and where it is. */
export function StepControls({
  labels,
  player,
  count,
}: {
  labels: StepControlLabels
  player: Pick<ReturnType<typeof useStepPlayer>, 'step' | 'playing' | 'ended' | 'back' | 'next' | 'playOrPause'>
  count: number
}) {
  const { size } = useGlassRow()
  const { step, playing, ended } = player
  // The group's own focus ring is the kit's blue, under 3:1 on light `ink` glass; a ring in the page colour is about 14:1.
  const item = 'px-0 focus-visible:ring-page!'
  return (
    <div className="flex items-center gap-4">
      <GlassButtonGroup aria-label={labels.label} size={size} className="bg-ink text-page">
        <GlassButtonGroupItem aria-label={labels.back} disabled={step === 0} onClick={player.back} className={item}>
          <HugeiconsIcon icon={ArrowLeft01Icon} />
        </GlassButtonGroupItem>
        <GlassButtonGroupItem aria-label={playing ? labels.pause : ended ? labels.replay : labels.play} onClick={player.playOrPause} className={item}>
          <HugeiconsIcon icon={playing ? PauseIcon : ended ? RefreshCcwIcon : PlayIcon} />
        </GlassButtonGroupItem>
        <GlassButtonGroupItem aria-label={labels.next} disabled={ended} onClick={player.next} className={item}>
          <HugeiconsIcon icon={ArrowRight01Icon} />
        </GlassButtonGroupItem>
      </GlassButtonGroup>
      <p className="text-sm text-muted tabular-nums">
        Step {step + 1} of {count}
      </p>
    </div>
  )
}
