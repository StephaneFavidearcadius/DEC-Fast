import type { HTMLAttributes, ReactNode } from 'react'

import type { StatusTone } from '@/lib/decfast/workflow'

export function Panel({ className = '', children, ...rest }: HTMLAttributes<HTMLElement> & { className?: string; children: ReactNode }) {
  return (
    <section {...rest} className={`dec-panel min-w-0 ${className}`}>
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
    <section className="dec-panel flex flex-col gap-6 p-5 text-[var(--ink)] sm:p-6 lg:flex-row lg:items-end lg:justify-between lg:gap-10 lg:p-8">
      <div className="max-w-3xl min-w-0">
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] font-semibold tracking-[0.16em] text-[var(--muted)] uppercase">
          <span aria-hidden className="size-1.5 rounded-[var(--control-radius)] bg-[var(--brand)]" />
          {eyebrow}
        </p>
        <h2 className="mt-3 text-[30px] leading-[1.05] font-semibold tracking-[-0.035em] sm:text-[36px] xl:text-[42px]">
          {title}
        </h2>
        <p className="mt-3 text-[14px] leading-relaxed text-[var(--muted)]">{description}</p>
      </div>
      {children ? (
        <div className="flex w-full shrink-0 flex-col gap-3 sm:flex-row lg:w-auto lg:flex-col lg:items-end">{children}</div>
      ) : null}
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
    <article className="dec-panel flex min-w-0 flex-col justify-between gap-4 p-5 text-[var(--ink)]">
      <h3 className="flex items-center gap-2.5 text-[13px] font-medium text-[var(--muted)]">
        {icon ? (
          <span className="grid size-8 shrink-0 place-items-center rounded-[var(--control-radius)] bg-[var(--brand-soft)] text-[var(--brand-ink)]">
            {icon}
          </span>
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
  warning: 'bg-[var(--warning-soft)] text-[var(--warning-ink)]',
  danger: 'bg-[var(--danger-soft)] text-[var(--danger-ink)]',
}

type StatusPillProps = {
  children: ReactNode
  tone?: StatusTone
  dot?: boolean
}

export function StatusPill({ children, tone = 'neutral', dot = true }: StatusPillProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-[var(--control-radius)] px-2.5 py-1 text-[12px] font-semibold whitespace-nowrap ${TONE_CLASS[tone]}`}
    >
      {dot ? <span aria-hidden className="size-1.5 rounded-[var(--control-radius)] bg-current" /> : null}
      {children}
    </span>
  )
}

export const linkClass =
  'rounded-[var(--control-radius)] font-semibold text-[var(--brand-ink)] underline decoration-1 underline-offset-4 transition hover:decoration-2 focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface)] focus-visible:outline-none'

export const textActionClass = 'dec-text-action'

export const backLinkClass =
  'inline-flex min-h-11 w-fit items-center gap-2 rounded-[var(--control-radius)] px-2 text-[13px] font-semibold text-[var(--muted)] transition-colors hover:text-[var(--ink)] focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface)] focus-visible:outline-none'

export const focusRing =
  'focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface)] focus-visible:outline-none'

export const fieldLabelClass = 'dec-label'
export const helperTextClass = 'dec-help'
export const errorTextClass = 'dec-error'

export const primaryButtonClass = 'dec-btn dec-btn-primary'

export const secondaryButtonClass = 'dec-btn dec-btn-secondary'

export const ghostButtonClass = 'dec-btn dec-btn-ghost'

export const dangerButtonClass = 'dec-btn dec-btn-danger'

export const outlineDangerButtonClass = 'dec-btn dec-btn-outline-danger'

export const iconButtonClass = 'dec-btn dec-btn-secondary dec-btn-icon'

export const smallButtonClass = 'dec-btn-sm'

export function PageLoading({ label = 'Chargement' }: { label?: string }) {
  return (
    <div role="status" aria-live="polite" className="grid min-h-[60vh] place-items-center px-4">
      <div className="flex flex-col items-center gap-3 text-center">
        <span
          aria-hidden
          className="size-9 animate-spin rounded-[var(--control-radius)] border-[3px] border-[var(--line-strong)] border-t-[var(--brand)] motion-reduce:animate-none"
        />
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
    <div className="dec-panel flex flex-col items-center justify-center gap-3 border-dashed px-6 py-12 text-center">
      {icon ? (
        <span className="grid size-12 place-items-center rounded-[var(--control-radius)] bg-[var(--brand-soft)] text-[var(--brand-ink)]">{icon}</span>
      ) : null}
      <h3 className="text-[17px] font-semibold tracking-[-0.01em]">{title}</h3>
      <p className="max-w-md text-[13px] leading-relaxed text-[var(--muted)]">{description}</p>
      {children ? <div className="mt-2 flex flex-wrap justify-center gap-2">{children}</div> : null}
    </div>
  )
}

export function InfoNote({ children, tone = 'neutral' }: { children: ReactNode; tone?: 'neutral' | 'brand' | 'warning' | 'danger' }) {
  const classes =
    tone === 'brand'
      ? 'border-[var(--brand-soft)] bg-[var(--brand-soft)] text-[var(--brand-ink)]'
      : tone === 'warning'
        ? 'border-[var(--warning-line)] bg-[var(--warning-soft)] text-[var(--warning-ink)]'
        : tone === 'danger'
          ? 'border-[var(--danger-line)] bg-[var(--danger-soft)] text-[var(--danger-ink)]'
          : 'border-[var(--line)] bg-[var(--soft)] text-[var(--muted)]'
  return <div className={`rounded-[var(--control-radius)] border px-4 py-3 text-[12.5px] leading-relaxed ${classes}`}>{children}</div>
}
