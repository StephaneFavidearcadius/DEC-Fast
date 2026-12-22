'use client'

import { HugeiconsIcon } from '@hugeicons/react'
import { Moon02Icon, Sun03Icon } from '@hugeicons/core-free-icons'

import type { GlassTabOption } from '@/components/liquid-glass'
import type { Theme } from '@/components/providers/AppProvider'

export const THEME_OPTIONS: readonly GlassTabOption<Theme>[] = [
  { value: 'light', label: 'Clair', icon: <HugeiconsIcon icon={Sun03Icon} /> },
  { value: 'dark', label: 'Sombre', icon: <HugeiconsIcon icon={Moon02Icon} /> },
]

export function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <div className={`flex min-w-0 items-center gap-2.5 ${compact ? 'justify-center' : ''}`}>
      <img
        src="/brand/dec-fast-logo.png"
        alt=""
        width={36}
        height={36}
        draggable={false}
        className="block size-9 shrink-0 rounded-[10px] object-contain select-none"
      />
      {!compact && (
        <span className="flex min-w-0 flex-col">
          <span className="text-[17px] leading-none font-semibold tracking-[-0.02em]">DEC Fast</span>
          <span className="mt-1 text-[11px] leading-none text-[var(--muted)]">Diplômes et attestations</span>
        </span>
      )}
    </div>
  )
}
