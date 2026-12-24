'use client'

import { useEffect, useState, type ReactNode } from 'react'

export type ToastTone = 'default' | 'success' | 'error'

export type ToastOptions = {
  description?: ReactNode
  duration?: number
}

export type ToastItem = {
  id: number
  title: ReactNode
  description?: ReactNode
  tone: ToastTone
}

type ToastInput = ReactNode | ((id: number) => ReactNode)

let nextId = 1
let items: ToastItem[] = []
const listeners = new Set<() => void>()

function emit() {
  for (const listener of listeners) listener()
}

function dismiss(id: number) {
  items = items.filter((item) => item.id !== id)
  emit()
}

function push(title: ToastInput, options: ToastOptions | undefined, tone: ToastTone) {
  const id = nextId++
  const resolvedTitle = typeof title === 'function' ? (title as (toastId: number) => ReactNode)(id) : title
  items = [...items, { id, title: resolvedTitle, description: options?.description, tone }]
  emit()
  const duration = options?.duration ?? 4500
  if (duration > 0 && typeof window !== 'undefined') {
    window.setTimeout(() => dismiss(id), duration)
  }
  return id
}

type ToastFn = {
  (title: ReactNode, options?: ToastOptions): number
  success: (title: ReactNode, options?: ToastOptions) => number
  error: (title: ReactNode, options?: ToastOptions) => number
  info: (title: ReactNode, options?: ToastOptions) => number
  dismiss: (id: number) => void
}

export const toast: ToastFn = Object.assign(
  (title: ReactNode, options?: ToastOptions) => push(title, options, 'default'),
  {
    success: (title: ReactNode, options?: ToastOptions) => push(title, options, 'success'),
    error: (title: ReactNode, options?: ToastOptions) => push(title, options, 'error'),
    info: (title: ReactNode, options?: ToastOptions) => push(title, options, 'default'),
    dismiss,
  },
)

export type ToasterProps = {
  side?: 'top' | 'bottom'
  align?: 'start' | 'center' | 'end'
  'aria-label'?: string
}

const TONE_BAR: Record<ToastTone, string> = {
  default: 'bg-[var(--brand)]',
  success: 'bg-[var(--brand)]',
  error: 'bg-[var(--danger)]',
}

export function Toaster({ side = 'bottom', align = 'end', 'aria-label': ariaLabel = 'Notifications' }: ToasterProps) {
  const [visible, setVisible] = useState<ToastItem[]>(items)

  useEffect(() => {
    const listener = () => setVisible([...items])
    listeners.add(listener)
    listener()
    return () => {
      listeners.delete(listener)
    }
  }, [])

  const vertical = side === 'top' ? 'top-4' : 'bottom-4'
  const horizontal =
    align === 'start' ? 'left-4 items-start' : align === 'center' ? 'left-1/2 -translate-x-1/2 items-center' : 'right-4 items-end'

  return (
    <div
      aria-label={ariaLabel}
      aria-live="polite"
      className={`pointer-events-none fixed z-[60] flex max-w-[calc(100vw-2rem)] flex-col gap-2 ${vertical} ${horizontal}`}
    >
      {visible.map((item) => (
        <div
          key={item.id}
          role="status"
          className="pointer-events-auto flex w-[min(22rem,calc(100vw-2rem))] items-start gap-3 overflow-hidden rounded-2xl border border-[var(--line-strong)] bg-[var(--surface)] p-3.5 text-[var(--ink)] shadow-[var(--popover-shadow)]"
        >
          <span aria-hidden className={`mt-0.5 h-8 w-1 shrink-0 rounded-full ${TONE_BAR[item.tone]}`} />
          <div className="min-w-0 flex-1">
            <p className="text-[13px] leading-snug font-semibold">{item.title}</p>
            {item.description ? <p className="mt-0.5 text-[12px] leading-relaxed text-[var(--muted)]">{item.description}</p> : null}
          </div>
          <button
            type="button"
            onClick={() => dismiss(item.id)}
            aria-label="Fermer la notification"
            className="grid size-6 shrink-0 cursor-pointer place-items-center rounded-full text-[var(--muted)] transition-colors hover:bg-[var(--soft-strong)] hover:text-[var(--ink)] focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:outline-none"
          >
            <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth={2.25} strokeLinecap="round" aria-hidden>
              <path d="M7 7l10 10M17 7 7 17" />
            </svg>
          </button>
        </div>
      ))}
    </div>
  )
}
