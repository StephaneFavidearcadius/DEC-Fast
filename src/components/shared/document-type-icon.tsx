'use client'

import { HugeiconsIcon } from '@hugeicons/react'
import {
  Certificate01Icon,
  DiplomaIcon,
  School01Icon,
  Scroll01Icon,
} from '@hugeicons/core-free-icons'

import type { ReactNode } from 'react'

import type { DocumentTypeIcon as IconName } from '@/lib/decfast/types'

const ICONS = {
  school: School01Icon,
  diploma: DiplomaIcon,
  certificate: Certificate01Icon,
  scroll: Scroll01Icon,
} as const

export function DocumentTypeIcon({ icon, className = 'size-5' }: { icon: IconName; className?: string }) {
  return <HugeiconsIcon icon={ICONS[icon] ?? DiplomaIcon} className={className} />
}

export function CategoryLabel({ category, children }: { category?: string; children?: ReactNode }) {
  return (
    <span className="inline-flex items-center rounded-[var(--control-radius)] border border-[var(--line)] bg-[var(--soft)] px-2.5 py-0.5 text-[11.5px] font-semibold text-[var(--muted)]">
      {children ?? category}
    </span>
  )
}
