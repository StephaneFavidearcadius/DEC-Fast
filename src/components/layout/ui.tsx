import type { ReactNode } from 'react'

import type { StatusTone } from '@/lib/decfast/workflow'

export function Panel({ className = '', children }: { className?: string; children: ReactNode }) {
  return (
    <section className={`rounded-3xl border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] ${className}`}>
      {children}
    </section>
  )
}

type PageLeadProps = {
  eyebrow: string
  title: string
  description: string
  children?: ReactNode
}

/** Ouverture de page : contexte à gauche, actions à droite. */
export function PageLead({ eyebrow, title, description, children }: PageLeadProps) {
  return (
    <section className="flex flex-col gap-6 rounded-3xl border border-[var(--line)] bg-[var(--surface)] p-5 text-[var(--ink)] sm:p-6 lg:flex-row lg:items-end lg:justify-between lg:gap-10 lg:p-8">
      <div className="min-w-0 max-w-3xl">
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] font-semibold tracking-[0.16em] text-[var(--muted)] uppercase">
          <span aria-hidden className="size-1.5 rounded-full bg-[var(--brand)]" />
          {eyebrow}
        </p>
        <h2 className="mt-3 text-[30px] leading-[1.05] font-semibold tracking-[-0.035em] sm:text-[36px] xl:text-[42px]">
          {title}
        </h2>
        <p className="mt-3 text-[14px] leading-relaxed text-[var(--muted)]">{description}</p>
      </div>
      {children ? <div className="flex w-full shrink-0 flex-col gap-3 sm:flex-row lg:w-auto lg:flex-col lg:items-end">{children}</div> : null}
    </section>
  )
}

type StatCardProps = {
  label: string
  value: string
  unit?: string
  caption?: ReactNode
  hint?: string
  icon?: ReactNode
}

export function StatCard({ label, value, unit, caption, hint, icon }: StatCardProps) {
  return (
    <article className="flex min-w-0 flex-col justify-between gap-4 rounded-3xl border border-[var(--line)] bg-[var(--surface)] p-5 text-[var(--ink)]">
      <h3 className="flex items-center gap-2.5 text-[13px] font-medium text-[var(--muted)]">
        {icon ? (
          <span className="grid size-8 shrink-0 place-items-center rounded-[10px] bg-[var(--brand-soft)] text-[var(--brand-ink)]">{icon}</span>
        ) : null}
        {label}
      </h3>
      <div>
        <p className="flex flex-wrap items-baseline gap-x-2 text-[28px] leading-none font-semibold tracking-[-0.03em] tabular-nums">
          {value}
          {unit ? <span className="text-[12px] font-semibold tracking-[0.02em] text-[var(--faint)]">{unit}</span> : null}
        </p>
        {caption || hint ? (
          <p className="mt-3 text-[12px] leading-snug text-[var(--muted)]">
            {caption}
            {caption && hint ? ' · ' : null}
            {hint}
          </p>
        ) : null}
      </div>
    </article>
  )
}

const TONE_CLASS: Record<StatusTone, string> = {
  neutral: 'bg-[var(--soft-strong)] text-[var(--ink)]',
  muted: 'bg-[var(--soft-strong)] text-[var(--muted)]',
  info: 'bg-[var(--soft)] text-[var(--ink)]',
  accent: 'bg-[var(--brand-soft)] text-[var(--brand-ink)]',
  success: 'bg-[var(--brand-soft)] text-[var(--brand-ink)]',
  warning: 'bg-amber-500/15 text-amber-800 dark:bg-amber-400/15 dark:text-amber-200',
  danger: 'bg-red-500/10 text-red-700 dark:bg-red-400/15 dark:text-red-200',
}

type StatusPillProps = {
  children: ReactNode
  tone?: StatusTone
  dot?: boolean
}

export function StatusPill({ children, tone = 'neutral', dot = true }: StatusPillProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-semibold whitespace-nowrap ${TONE_CLASS[tone]}`}
    >
      {dot ? <span aria-hidden className="size-1.5 rounded-full bg-current" /> : null}
      {children}
    </span>
  )
}

export const linkClass =
  'rounded-sm font-semibold text-[var(--brand-ink)] underline decoration-1 underline-offset-4 transition hover:decoration-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface)]'

export const focusRing =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface)]'

export const primaryButtonClass =
  'inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-full border border-[var(--brand-deep)] bg-[var(--brand)] px-5 text-sm font-semibold text-white transition-colors hover:bg-[var(--brand-deep)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface)] disabled:cursor-not-allowed disabled:opacity-50'

export const secondaryButtonClass =
  'inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-full border border-[var(--line-strong)] bg-[var(--surface)] px-5 text-sm font-semibold text-[var(--ink)] transition-colors hover:bg-[var(--soft-strong)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface)] disabled:cursor-not-allowed disabled:opacity-50'

export function PageLoading({ label = 'Chargement de la démonstration' }: { label?: string }) {
  return (
    <div role="status" aria-live="polite" className="grid min-h-[60vh] place-items-center px-4">
      <div className="flex flex-col items-center gap-3 text-center">
        <span aria-hidden className="size-9 animate-spin rounded-full border-[3px] border-[var(--line-strong)] border-t-[var(--brand)] motion-reduce:animate-none" />
        <p className="text-sm font-medium text-[var(--muted)]">{label}</p>
      </div>
    </div>
  )
}

type EmptyStateProps = {
  icon?: ReactNode
  title: string
  description: string
  children?: ReactNode
}

export function EmptyState({ icon, title, description, children }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-3xl border border-dashed border-[var(--line-strong)] bg-[var(--surface)] px-6 py-12 text-center">
      {icon ? (
        <span className="grid size-12 place-items-center rounded-2xl bg-[var(--brand-soft)] text-[var(--brand-ink)]">{icon}</span>
      ) : null}
      <h3 className="text-[17px] font-semibold tracking-[-0.01em]">{title}</h3>
      <p className="max-w-md text-[13px] leading-relaxed text-[var(--muted)]">{description}</p>
      {children ? <div className="mt-2 flex flex-wrap justify-center gap-2">{children}</div> : null}
    </div>
  )
}

export function DemoBadge({ children = 'Démonstration' }: { children?: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--brand-soft)] bg-[var(--brand-soft)] px-2.5 py-1 text-[11px] font-semibold text-[var(--brand-ink)]">
      <span aria-hidden className="size-1.5 rounded-full bg-[var(--brand)]" />
      {children}
    </span>
  )
}

export function InfoNote({ children, tone = 'neutral' }: { children: ReactNode; tone?: 'neutral' | 'brand' | 'warning' | 'danger' }) {
  const classes =
    tone === 'brand'
      ? 'border-[var(--brand-soft)] bg-[var(--brand-soft)] text-[var(--brand-ink)]'
      : tone === 'warning'
        ? 'border-amber-500/30 bg-amber-500/10 text-amber-900 dark:text-amber-100'
        : tone === 'danger'
          ? 'border-red-500/25 bg-red-500/10 text-red-800 dark:text-red-100'
          : 'border-[var(--line)] bg-[var(--soft)] text-[var(--muted)]'
  return <div className={`rounded-2xl border px-4 py-3 text-[12.5px] leading-relaxed ${classes}`}>{children}</div>
}
