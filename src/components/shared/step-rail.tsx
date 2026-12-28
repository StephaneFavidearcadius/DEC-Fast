import { Check } from 'lucide-react'

export type StepRailProps = {
  /** Libellés des étapes, dans l'ordre de progression. */
  steps: readonly string[]
  /** Numéro (1-based) de l'étape courante. */
  current: number
  /** Nom accessible de la liste d'étapes. */
  label: string
  className?: string
}

/**
 * Indicateur compact d'étapes : coche pour les étapes terminées, numéro entouré
 * pour l'étape courante, pastille discrète pour les étapes à venir.
 * Les étapes terminées ne sont marquées comme telles qu'après validation de
 * l'étape précédente par le formulaire parent.
 */
export function StepRail({ steps, current, label, className = '' }: StepRailProps) {
  return (
    <ol aria-label={label} className={`flex items-center gap-1.5 ${className}`}>
      {steps.map((stepLabel, index) => {
        const position = index + 1
        const state = position < current ? 'done' : position === current ? 'current' : 'upcoming'
        const stateLabel = state === 'done' ? 'terminée' : state === 'current' ? 'étape courante' : 'à venir'
        return (
          <li
            key={stepLabel}
            className="flex min-w-0 flex-1 items-center gap-1.5 last:flex-none"
            aria-current={state === 'current' ? 'step' : undefined}
          >
            <span
              aria-hidden
              className={`grid size-6 shrink-0 place-items-center rounded-full text-[11px] font-bold tabular-nums ${
                state === 'done'
                  ? 'bg-[var(--brand)] text-white'
                  : state === 'current'
                    ? 'bg-[var(--surface)] text-[var(--brand-ink)] ring-2 ring-[var(--brand)]'
                    : 'bg-[var(--soft-strong)] text-[var(--muted)]'
              }`}
            >
              {state === 'done' ? <Check className="size-3.5" strokeWidth={2.5} /> : position}
            </span>
            <span className="sr-only">
              Étape {position} : {stepLabel} ({stateLabel})
            </span>
            {index < steps.length - 1 ? (
              <span
                aria-hidden
                className={`h-px min-w-1 flex-1 ${position < current ? 'bg-[var(--brand)]' : 'bg-[var(--line-strong)]'}`}
              />
            ) : null}
          </li>
        )
      })}
    </ol>
  )
}
