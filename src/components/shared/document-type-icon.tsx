'use client'

import { Award, GraduationCap, School, ScrollText, type LucideIcon } from 'lucide-react'

import type { ReactNode } from 'react'

import type { DocumentTypeIcon as IconName } from '@/lib/decfast/types'

const ICONS: Record<IconName, LucideIcon> = {
  school: School,
  diploma: GraduationCap,
  certificate: Award,
  scroll: ScrollText,
}

export function DocumentTypeIcon({ icon, className = 'size-5' }: { icon: IconName; className?: string }) {
  const Icon = ICONS[icon] ?? GraduationCap
  return <Icon className={className} />
}

export function CategoryLabel({ category, children }: { category?: string; children?: ReactNode }) {
  return (
    <span className="inline-flex items-center rounded-[var(--control-radius)] border border-[var(--line)] bg-[var(--soft)] px-2.5 py-0.5 text-[11.5px] font-semibold text-[var(--muted)]">
      {children ?? category}
    </span>
  )
}
